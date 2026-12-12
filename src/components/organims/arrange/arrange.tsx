import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, Watch } from '@stencil/core';
import { beginPointerDrag } from '../../../utils/drag';
import { t } from '../../../utils/i18n';

export interface ArrangeChange {
  /** Orden nuevo de este contenedor (ids). */
  order: string[];
  /** Id del elemento movido. */
  id: string;
  from: number;
  to: number;
  /** Contenedor de origen si llegó desde otro `sami-arrange` del mismo grupo. */
  source?: HTMLElement;
}

const STORE_PREFIX = 'sami-arrange:';

/**
 * Área ordenable: cualquier componente o bloque que pongas dentro (tarjetas,
 * paneles, gráficos, menús, secciones) se puede mover arrastrándolo cuando el
 * área está en modo edición. Fuera de ese modo el diseño queda fijo.
 *
 * - Cada hijo directo es un elemento. Su id sale de `data-arrange-id` (o `id`).
 * - `data-arrange-label` le da un nombre para el lector de pantalla.
 * - `data-arrange-lock` lo deja fijo aunque el área esté en edición.
 * - `data-arrange-span="2"`, `"3"` o `"full"` ocupa varias columnas en `layout="grid"`
 *   (2 desde 560 px de ancho del área y 3 desde 840 px; en pantallas estrechas, una).
 * - Con `storage-key` el orden se guarda en el navegador y se restaura al volver.
 * - Con `group` se puede pasar elementos entre áreas del mismo grupo (p. ej.
 *   «arriba», «cuerpo» y «abajo»).
 *
 * Teclado (en edición): Tab hasta el elemento, Espacio para levantarlo,
 * flechas para moverlo, Espacio para soltarlo y Esc para cancelar.
 */
@Component({
  tag: 'sami-arrange',
  styleUrl: 'arrange.scss',
})
export class Arrange {
  @Element() host!: HTMLElement;

  /** Modo edición: los elementos se pueden arrastrar. Sin él, el diseño queda fijo. */
  @Prop({ mutable: true, reflect: true }) editing: boolean = false;

  /** Disposición: `stack` (columna), `row` (fila que se parte), `grid` (rejilla) o `none` (solo ordena). */
  @Prop({ reflect: true }) layout: 'stack' | 'row' | 'grid' | 'none' = 'stack';

  /** Ancho mínimo de columna en `grid`. */
  @Prop() minColumn: string = '280px';

  /** Separación entre elementos. */
  @Prop() gap: string = 'var(--sami-space-4)';

  /** Guarda el orden en el navegador con esta clave (vacío: no se guarda). */
  @Prop() storageKey?: string;

  /** Áreas con el mismo grupo intercambian elementos. */
  @Prop({ reflect: true }) group?: string;

  /** Nombre accesible del área. */
  @Prop() label?: string;

  /** Al soltar un elemento en otra posición. */
  @Event() samiChange: EventEmitter<ArrangeChange>;

  /** Al entrar o salir del modo edición; detalle: `editing`. */
  @Event() samiEditChange: EventEmitter<boolean>;

  private initial: string[] = [];
  private lifted: HTMLElement | null = null;
  private liftedFrom = -1;
  private observer?: MutationObserver;

  @Watch('editing')
  onEditing(v: boolean) {
    this.syncItems();
    if (!v && this.lifted) this.drop(false);
    this.samiEditChange.emit(v);
  }

  componentWillLoad() {
    this.ensureIds();
    this.initial = this.order();
    this.restore();
  }

  componentDidLoad() {
    this.syncItems();
    // Segunda pasada: recupera elementos guardados aquí que empiezan en otra área del grupo
    // (cuando todas las áreas ya existen).
    if (this.group && this.storageKey) setTimeout(() => this.restore(true), 0);
    if (typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver(() => {
        this.ensureIds();
        this.syncItems();
      });
      this.observer.observe(this.host, { childList: true });
    }
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  /** Orden actual (ids). */
  @Method()
  async getOrder(): Promise<string[]> {
    return this.order();
  }

  /** Aplica un orden (ids desconocidos se ignoran; los que falten quedan al final). */
  @Method()
  async setOrder(ids: string[]) {
    this.apply(ids);
    this.save();
  }

  /** Vuelve al orden original del HTML y borra el guardado. */
  @Method()
  async reset() {
    this.apply(this.initial, true);
    if (this.storageKey) {
      try {
        localStorage.removeItem(STORE_PREFIX + this.storageKey);
      } catch (e) {
        /* almacenamiento no disponible */
      }
    }
    this.announce(t('arrangeReset'));
  }

  /** Mueve el elemento `id` a la posición `to`. */
  @Method()
  async move(id: string, to: number) {
    const el = this.items().find(i => this.idOf(i) === id);
    if (!el) return;
    const from = this.items().indexOf(el);
    this.place(el, to);
    this.finish(el, from, this.host);
  }

  /* ---------------------------------------------------------- utilidades */

  private items(container: HTMLElement = this.host): HTMLElement[] {
    return Array.from(container.children).filter(
      el => el.nodeType === 1 && !el.hasAttribute('slot') && el.tagName !== 'SCRIPT' && el.tagName !== 'TEMPLATE',
    ) as HTMLElement[];
  }

  private idOf(el: HTMLElement) {
    return el.getAttribute('data-arrange-id') || el.id || '';
  }

  private ensureIds() {
    let n = 0;
    this.items().forEach(el => {
      if (!this.idOf(el)) el.setAttribute('data-arrange-id', `item-${++n}-${(el.tagName || 'x').toLowerCase()}`);
    });
  }

  private order(container: HTMLElement = this.host) {
    return this.items(container).map(el => this.idOf(el));
  }

  private nameOf(el: HTMLElement) {
    const explicit = el.getAttribute('data-arrange-label') || el.getAttribute('aria-label') || el.getAttribute('heading') || el.getAttribute('label');
    if (explicit) return explicit;
    const hd = el.querySelector('h1, h2, h3, h4, h5, h6, [class*="title"]');
    const txt = (hd ? hd.textContent : el.textContent) || '';
    return txt.trim().replace(/\s+/g, ' ').slice(0, 60) || this.idOf(el);
  }

  /** Otras áreas del mismo grupo. */
  private peers(): HTMLElement[] {
    if (!this.group) return [];
    return Array.from(document.querySelectorAll<HTMLElement>('sami-arrange')).filter(p => p !== this.host && p.getAttribute('group') === this.group);
  }

  /** Ordena; con `withPeers`, los ids que estén en otra área del grupo se traen aquí. */
  private apply(ids: string[], withPeers = false) {
    const items = this.items();
    const byId = new Map(items.map(el => [this.idOf(el), el] as [string, HTMLElement]));
    if (withPeers) {
      const want = new Set(ids);
      this.peers().forEach(p =>
        this.items(p).forEach(el => {
          const id = this.idOf(el);
          if (want.has(id) && !byId.has(id)) byId.set(id, el);
        }),
      );
    }
    const seen = new Set<string>();
    const sorted: HTMLElement[] = [];
    ids.forEach(id => {
      const el = byId.get(id);
      if (el && !seen.has(id)) {
        sorted.push(el);
        seen.add(id);
      }
    });
    items.forEach(el => {
      if (!seen.has(this.idOf(el))) sorted.push(el);
    });

    sorted.forEach(el => this.host.appendChild(el));
  }

  private restore(withPeers = false) {
    if (!this.storageKey) return;
    try {
      const raw = localStorage.getItem(STORE_PREFIX + this.storageKey);
      if (raw) this.apply(JSON.parse(raw), withPeers);
    } catch (e) {
      /* almacenamiento no disponible o JSON inválido */
    }
  }

  private save(container: HTMLElement = this.host) {
    const key = container === this.host ? this.storageKey : (container as any).storageKey;
    if (!key) return;
    try {
      localStorage.setItem(STORE_PREFIX + key, JSON.stringify(this.order(container)));
    } catch (e) {
      /* almacenamiento no disponible */
    }
  }

  private syncItems() {
    if (this.editing) {
      const hint = this.shared(this.hintId, false);
      if (hint) hint.textContent = t('arrangeHint');
    }
    const items = this.items();
    items.forEach((el, i) => {
      const locked = el.hasAttribute('data-arrange-lock');
      if (this.editing && !locked) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('aria-roledescription', t('arrangeItem'));
        el.setAttribute('aria-label', t('arrangeItemLabel', { name: this.nameOf(el), n: i + 1, total: items.length }));
        el.setAttribute('aria-describedby', this.hintId);
        el.classList.add('sami-arrange__item');
      } else {
        if (el.classList.contains('sami-arrange__item')) {
          el.removeAttribute('tabindex');
          el.removeAttribute('aria-roledescription');
          el.removeAttribute('aria-label');
          el.removeAttribute('aria-describedby');
        }
        el.classList.remove('sami-arrange__item', 'is-lifted');
      }
    });
  }

  private hintId = 'sami-arrange-hint';

  /** Nodos compartidos fuera del área (no pueden ser hijos: serían elementos ordenables). */
  private shared(id: string, live: boolean): HTMLElement | null {
    if (typeof document === 'undefined' || !document.body) return null;
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'sami-visually-hidden';
      if (live) el.setAttribute('aria-live', 'assertive');
      document.body.appendChild(el);
    }
    return el;
  }

  private announce(msg: string) {
    const live = this.shared('sami-arrange-live', true);
    if (!live) return;
    live.textContent = '';
    setTimeout(() => (live.textContent = msg), 30);
  }

  private containers(): HTMLElement[] {
    if (!this.group) return [this.host];
    return Array.from(document.querySelectorAll<HTMLElement>(`sami-arrange[group="${CSS.escape(this.group)}"]`)).filter(c => (c as any).editing !== false);
  }

  private place(el: HTMLElement, to: number, container: HTMLElement = this.host) {
    const others = this.items(container).filter(i => i !== el);
    const ref = others[Math.max(0, Math.min(to, others.length))] || null;
    container.insertBefore(el, ref);
  }

  private finish(el: HTMLElement, from: number, source: HTMLElement) {
    const container = el.parentElement as HTMLElement;
    const to = this.items(container).indexOf(el);
    const id = this.idOf(el);
    const detail: ArrangeChange = { order: this.order(container), id, from, to };
    const emit = (el: HTMLElement, d: ArrangeChange) => (el === this.host ? this.samiChange.emit(d) : el.dispatchEvent(new CustomEvent('samiChange', { bubbles: true, composed: true, detail: d })));
    if (source !== container) {
      detail.source = source;
      this.save(source);
      // El área de origen también avisa: perdió un elemento (to = -1)
      emit(source, { order: this.order(source), id, from, to: -1 });
    }
    this.save(container);
    emit(container, detail);
    if (from !== to || source !== container) this.announce(t('arrangeMoved', { name: this.nameOf(el), n: to + 1, total: this.items(container).length }));
  }

  /* ------------------------------------------------------------- puntero */

  @Listen('pointerdown', { passive: false })
  onPointerDown(ev: PointerEvent) {
    if (!this.editing) return;
    const item = this.itemFrom(ev.target as HTMLElement);
    if (!item || item.hasAttribute('data-arrange-lock')) return;
    const source = this.host;
    const from = this.items().indexOf(item);
    ev.preventDefault();
    beginPointerDrag(ev, {
      item,
      containers: () => this.containers(),
      itemSelector: ':scope > :not([slot])',
      axis: this.layout === 'stack' ? 'y' : 'xy',
      longPress: 250,
      onDrop: target => {
        this.place(item, target.index, target.container);
        this.finish(item, from, source);
        item.focus({ preventScroll: true });
      },
    });
  }

  private itemFrom(node: HTMLElement | null): HTMLElement | null {
    let el = node;
    while (el && el.parentElement !== this.host) el = el.parentElement;
    return el && el.parentElement === this.host ? el : null;
  }

  /* ------------------------------------------------------------- teclado */

  @Listen('keydown')
  onKey(ev: KeyboardEvent) {
    if (!this.editing) return;
    const item = ev.target as HTMLElement;
    if (!item || item.parentElement !== this.host || item.hasAttribute('data-arrange-lock')) return;
    const items = this.items();
    const i = items.indexOf(item);
    if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      if (this.lifted === item) this.drop(true);
      else this.lift(item, i);
      return;
    }
    if (ev.key === 'Escape' && this.lifted) {
      ev.preventDefault();
      ev.stopPropagation();
      this.drop(false);
      return;
    }
    if (this.lifted !== item) return;
    const back = ev.key === 'ArrowUp' || ev.key === 'ArrowLeft';
    const fwd = ev.key === 'ArrowDown' || ev.key === 'ArrowRight';
    const toEnd = ev.key === 'End';
    const toStart = ev.key === 'Home';
    if (!back && !fwd && !toEnd && !toStart) return;
    ev.preventDefault();
    const to = toStart ? 0 : toEnd ? items.length - 1 : Math.max(0, Math.min(items.length - 1, i + (back ? -1 : 1)));
    if (to === i) return;
    this.place(item, to);
    item.focus({ preventScroll: false });
    this.announce(t('arrangeMoving', { name: this.nameOf(item), n: to + 1, total: items.length }));
  }

  private lift(item: HTMLElement, i: number) {
    if (this.lifted) this.drop(true);
    this.lifted = item;
    this.liftedFrom = i;
    item.classList.add('is-lifted');
    this.announce(t('arrangeLifted', { name: this.nameOf(item), n: i + 1, total: this.items().length }));
  }

  private drop(commit: boolean) {
    const item = this.lifted;
    if (!item) return;
    this.lifted = null;
    item.classList.remove('is-lifted');
    if (!commit) {
      this.place(item, this.liftedFrom);
      item.focus();
      this.announce(t('arrangeCancelled'));
      return;
    }
    this.finish(item, this.liftedFrom, this.host);
    this.syncItems();
  }

  render() {
    return (
      <Host
        role={this.label ? 'group' : undefined}
        aria-label={this.label}
        class={{ 'sami-arrange': true, 'is-editing': this.editing }}
        style={{ '--sami-arrange-min': this.minColumn, '--sami-arrange-gap': this.gap }}
      
></Host>
    );
  }
}
