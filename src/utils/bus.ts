/**
 * Bus de eventos para microfrontends y microapps.
 *
 * - Misma página: viaja como evento DOM en `window`, así que lo reciben todas las
 *   apps aunque cada una tenga su propio bundle, versión de SAMI o framework
 *   (React, Angular, Vue, HTML). No hace falta compartir una instancia.
 * - Recuerda el último valor de cada tema: una microapp que carga tarde puede
 *   pedirlo con `{ replay: true }` (usuario, carrito, idioma…).
 * - Entre pestañas: `crossTab: true` usa BroadcastChannel si existe.
 * - Con iframes: `connectFrame(win, origin)` reenvía por postMessage y solo
 *   acepta mensajes de los orígenes que indiques.
 * - Petición y respuesta: `request(tema, datos)` devuelve una promesa con lo que
 *   conteste quien registró `reply(tema, fn)` (otra app, otro iframe, otra pestaña).
 * - `scope('pagos')` da la misma API con los temas bajo «pagos/…», para que cada
 *   equipo use sus nombres sin chocar con los demás.
 *
 *   const bus = createBus('tienda');
 *   const off = bus.on('carrito:actualizado', d => pintar(d.total), { replay: true });
 *   bus.emit('carrito:actualizado', { items: 3, total: 120 });
 *   off();
 *
 * Los datos deben poder clonarse (objetos, listas, textos, números, fechas):
 * nada de funciones ni nodos DOM, porque entre pestañas e iframes se copian.
 */

export type BusHandler<T = any> = (detail: T, meta: BusMeta) => void;

export interface BusMeta {
  topic: string;
  /** Quién lo emitió (`source` de createBus) o «frame» / «tab». */
  source: string;
  /** Momento de la emisión (ms). */
  time: number;
  id: string;
}

export interface BusOptions {
  /** Nombre de quien emite (para depurar y para ignorar los propios). */
  source?: string;
  /** También entre pestañas del mismo origen (BroadcastChannel). */
  crossTab?: boolean;
}

export interface OnOptions {
  /** Recibe enseguida el último valor emitido de ese tema, si lo hay. */
  replay?: boolean;
  /** Ignora los mensajes que emitió este mismo bus. */
  ignoreSelf?: boolean;
}

export interface RequestOptions {
  /** Milisegundos de espera antes de rechazar la promesa (5000 por defecto). */
  timeout?: number;
}

/** Contesta a `request()`: lo que devuelva (o la promesa que resuelva) es la respuesta. */
export type ReplyHandler<T = any, R = any> = (detail: T, meta: BusMeta) => R | Promise<R>;

/** Lo común al bus y a sus ámbitos (`scope`). */
export interface SamiBusApi {
  emit<T = any>(topic: string, detail?: T): void;
  on<T = any>(topic: string, handler: BusHandler<T>, options?: OnOptions): () => void;
  once<T = any>(topic: string, handler: BusHandler<T>): () => void;
  /** Último valor emitido de un tema (o `undefined`). */
  last<T = any>(topic: string): T | undefined;
  /**
   * Pide algo a otra app y espera su respuesta (la primera que llegue). Se rechaza si
   * nadie contesta a tiempo o si quien contesta lanza un error.
   */
  request<R = any, T = any>(topic: string, detail?: T, options?: RequestOptions): Promise<R>;
  /** Contesta las peticiones de un tema. Devuelve la función para dejar de contestar. */
  reply<T = any, R = any>(topic: string, handler: ReplyHandler<T, R>): () => void;
  /** La misma API con los temas bajo «prefijo/…». */
  scope(prefix: string): SamiBusApi;
}

export interface SamiBus extends SamiBusApi {
  readonly name: string;
  /** Reenvía un evento DOM (p. ej. `samiChange` de un componente) como tema del bus. */
  forward(target: EventTarget, eventName: string, topic: string): () => void;
  /** Conecta un iframe (o la ventana padre) por postMessage. */
  connectFrame(win: Window, origin: string): () => void;
  destroy(): void;
}

const EVENT = 'sami:bus';
const TOPIC_RE = /^[\w.:/-]{1,120}$/;
/** Sufijo del tema por el que vuelven las respuestas de `request()`. */
const REPLY = '/reply';

interface Envelope {
  __samiBus: string;
  topic: string;
  detail: any;
  meta: BusMeta;
}

/** Almacén global compartido por todos los bundles de la página. */
function store(name: string): { last: Record<string, any>; seen: Record<string, number> } {
  const w = (typeof window !== 'undefined' ? window : {}) as any;
  const root = (w.__samiBus = w.__samiBus || {});
  return (root[name] = root[name] || { last: {}, seen: {} });
}

let counter = 0;
function newId(): string {
  counter += 1;
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '-' + counter;
}

function checkTopic(topic: string) {
  if (!TOPIC_RE.test(topic || '')) throw new Error(`[sami] bus: tema no válido «${topic}» (letras, números y . : / - _).`);
}

function fire(env: Envelope) {
  if (typeof window === 'undefined') return;
  let ev: Event;
  try {
    ev = new CustomEvent(EVENT, { detail: env });
  } catch (e) {
    ev = document.createEvent('CustomEvent');
    (ev as CustomEvent).initCustomEvent(EVENT, false, false, env);
  }
  window.dispatchEvent(ev);
}

/** Crea (o se une a) un bus con nombre. Todas las apps que usen el mismo nombre se oyen. */
export function createBus(name: string = 'sami', options: BusOptions = {}): SamiBus {
  const source = options.source || 'app-' + Math.random().toString(36).slice(2, 7);
  const st = store(name);
  const cleanups: Array<() => void> = [];
  let channel: any = null;

  /** Entrega local: guarda el último valor y lo anuncia en la página (una sola vez por id). */
  const deliver = (env: Envelope) => {
    if (st.seen[env.meta.id]) return;
    st.seen[env.meta.id] = env.meta.time;
    // Limpia ids antiguos para no crecer sin fin
    const ids = Object.keys(st.seen);
    if (ids.length > 500) ids.slice(0, 250).forEach(k => delete st.seen[k]);
    st.last[env.topic] = env.detail;
    fire(env);
  };

  const frames: Array<{ win: Window; origin: string }> = [];

  const broadcast = (env: Envelope, except?: Window) => {
    if (channel) {
      try {
        channel.postMessage(env);
      } catch (e) {
        /* datos no clonables: solo en esta página */
      }
    }
    frames.forEach(f => {
      if (f.win === except) return;
      try {
        f.win.postMessage(env, f.origin);
      } catch (e) {
        /* ventana cerrada o datos no clonables */
      }
    });
  };

  if (options.crossTab && typeof window !== 'undefined' && (window as any).BroadcastChannel) {
    channel = new (window as any).BroadcastChannel('sami-bus:' + name);
    channel.onmessage = (m: MessageEvent) => {
      const env = m.data as Envelope;
      if (env && env.__samiBus === name && TOPIC_RE.test(env.topic)) deliver(env);
    };
  }

  /** Emite y devuelve el id del mensaje (lo usa `request` para casar la respuesta). */
  const send = (topic: string, detail: any, id: string = newId()): string => {
    checkTopic(topic);
    const env: Envelope = { __samiBus: name, topic, detail, meta: { topic, source, time: Date.now(), id } };
    deliver(env);
    broadcast(env);
    return env.meta.id;
  };

  const bus: SamiBus = {
    name,
    emit(topic, detail) {
      send(topic, detail);
    },
    on(topic, handler, opts = {}) {
      if (topic !== '*') checkTopic(topic);
      const listener = (ev: Event) => {
        const env = (ev as CustomEvent).detail as Envelope;
        if (!env || env.__samiBus !== name) return;
        if (topic !== '*' && env.topic !== topic) return;
        if (opts.ignoreSelf && env.meta.source === source) return;
        handler(env.detail, env.meta);
      };
      window.addEventListener(EVENT, listener);
      if (opts.replay && topic !== '*' && Object.prototype.hasOwnProperty.call(st.last, topic)) {
        handler(st.last[topic], { topic, source: 'replay', time: Date.now(), id: 'replay' });
      }
      const off = () => window.removeEventListener(EVENT, listener);
      cleanups.push(off);
      return off;
    },
    once(topic, handler) {
      const off = bus.on(topic, (d, m) => {
        off();
        handler(d, m);
      });
      return off;
    },
    last(topic) {
      return st.last[topic];
    },
    request(topic, detail, opts = {}) {
      checkTopic(topic + REPLY);
      const timeout = opts.timeout == null ? 5000 : opts.timeout;
      return new Promise((resolve, reject) => {
        // El id va antes de emitir: una respuesta síncrona (un error inmediato) ya lo encuentra
        const id = newId();
        let timer: any = null;
        // Se escucha antes de emitir: quien contesta en la misma página lo hace enseguida
        const off = bus.on(topic + REPLY, (d: any) => {
          if (!d || d.re !== id) return;
          off();
          clearTimeout(timer);
          if (d.ok) resolve(d.value);
          else reject(new Error(d.error || `[sami] bus: «${topic}» respondió con un error.`));
        });
        send(topic, detail, id);
        timer = setTimeout(() => {
          off();
          reject(new Error(`[sami] bus: nadie respondió a «${topic}» en ${timeout} ms.`));
        }, timeout);
      });
    },
    reply(topic, handler) {
      checkTopic(topic + REPLY);
      return bus.on(topic, (d, meta) => {
        let out: any;
        try {
          out = handler(d, meta);
        } catch (e) {
          send(topic + REPLY, { re: meta.id, ok: false, error: String((e && (e as Error).message) || e) });
          return;
        }
        Promise.resolve(out).then(
          value => send(topic + REPLY, { re: meta.id, ok: true, value }),
          e => send(topic + REPLY, { re: meta.id, ok: false, error: String((e && e.message) || e) }),
        );
      });
    },
    scope(prefix) {
      return scoped(bus, prefix);
    },
    forward(target, eventName, topic) {
      checkTopic(topic);
      const l = (ev: Event) => bus.emit(topic, (ev as CustomEvent).detail);
      target.addEventListener(eventName, l);
      const off = () => target.removeEventListener(eventName, l);
      cleanups.push(off);
      return off;
    },
    connectFrame(win, origin) {
      if (!origin || origin === '*') throw new Error('[sami] bus: connectFrame necesita un origen concreto (no «*»).');
      const entry = { win, origin };
      frames.push(entry);
      const onMsg = (m: MessageEvent) => {
        if (m.source !== win || m.origin !== origin) return;
        const env = m.data as Envelope;
        if (!env || env.__samiBus !== name || !TOPIC_RE.test(env.topic) || !env.meta || !env.meta.id) return;
        deliver(env);
        broadcast(env, win);
      };
      window.addEventListener('message', onMsg);
      const off = () => {
        window.removeEventListener('message', onMsg);
        const i = frames.indexOf(entry);
        if (i >= 0) frames.splice(i, 1);
      };
      cleanups.push(off);
      return off;
    },
    destroy() {
      cleanups.splice(0).forEach(f => f());
      if (channel) channel.close();
      channel = null;
    },
  };
  return bus;
}

/** Ámbito: la misma API con los temas bajo «prefijo/…» (el comodín * solo oye los suyos). */
function scoped(base: SamiBusApi, prefix: string): SamiBusApi {
  checkTopic(prefix);
  const p = prefix + '/';
  const full = (topic: string) => p + topic;
  const api: SamiBusApi = {
    emit: (topic, detail) => base.emit(full(topic), detail),
    on(topic, handler, opts) {
      if (topic !== '*') return base.on(full(topic), handler, opts);
      return base.on(
        '*',
        (d, m) => {
          if (m.topic.indexOf(p) === 0) handler(d, { topic: m.topic.slice(p.length), source: m.source, time: m.time, id: m.id });
        },
        opts,
      );
    },
    once: (topic, handler) => base.once(full(topic), handler),
    last: topic => base.last(full(topic)),
    request: (topic, detail, opts) => base.request(full(topic), detail, opts),
    reply: (topic, handler) => base.reply(full(topic), handler),
    scope: sub => scoped(api, sub),
  };
  return api;
}
