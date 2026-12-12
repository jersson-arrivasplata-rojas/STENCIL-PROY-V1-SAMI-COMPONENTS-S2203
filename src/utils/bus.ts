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

export interface SamiBus {
  readonly name: string;
  emit<T = any>(topic: string, detail?: T): void;
  on<T = any>(topic: string, handler: BusHandler<T>, options?: OnOptions): () => void;
  once<T = any>(topic: string, handler: BusHandler<T>): () => void;
  /** Último valor emitido de un tema (o `undefined`). */
  last<T = any>(topic: string): T | undefined;
  /** Reenvía un evento DOM (p. ej. `samiChange` de un componente) como tema del bus. */
  forward(target: EventTarget, eventName: string, topic: string): () => void;
  /** Conecta un iframe (o la ventana padre) por postMessage. */
  connectFrame(win: Window, origin: string): () => void;
  destroy(): void;
}

const EVENT = 'sami:bus';
const TOPIC_RE = /^[\w.:/-]{1,120}$/;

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

  const bus: SamiBus = {
    name,
    emit(topic, detail) {
      checkTopic(topic);
      const env: Envelope = { __samiBus: name, topic, detail, meta: { topic, source, time: Date.now(), id: newId() } };
      deliver(env);
      broadcast(env);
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
