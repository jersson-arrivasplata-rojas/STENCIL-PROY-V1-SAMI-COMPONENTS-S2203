import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { beginPointerDrag, moveInArray } from '../../../utils/drag';

export interface SortableItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  /** Texto corto a la derecha (fecha, importe…). */
  meta?: string;
}

export interface SortableChange {
  items: SortableItem[];
  item: SortableItem;
  from: number;
  to: number;
  /** id del sami-sortable de origen cuando el elemento llega desde otra lista. */
  fromList?: string;
}

/**
 * Lista reordenable con arrastre (ratón, táctil) y con teclado: en el asa,
 * Espacio levanta, ↑/↓ mueven, Espacio suelta y Esc cancela.
 * Listas con el mismo `group` intercambian elementos; con teclado,
 * ←/→ pasan el elemento levantado a la lista anterior o siguiente del grupo.
 */
@Component({
  tag: 'sami-sortable',
  styleUrl: 'sortable.scss',
})
export class Sortable {
  @Element() host: HTMLElement;

  /** Elementos: array o JSON `[{ "id": "1", "label": "…", "description": "…" }]`. */
  @Prop({ mutable: true }) items: string | SortableItem[] = [];

  /** Nombre accesible de la lista. */
  @Prop() label?: string;

  /** Listas con el mismo group comparten elementos. */
  @Prop({ reflect: true }) group?: string;

  /** Solo se arrastra desde el asa (deja el resto del elemento para clics y selección de texto). */
  @Prop() handle: boolean = true;

  /** Texto cuando la lista está vacía. */
  @Prop() emptyText?: string;

  /** En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500). */
  @Prop() pressDelay: number = 300;

  /** Se emite tras reordenar o recibir un elemento; detalle con la lista nueva. */
  @Event() samiChange: EventEmitter<SortableChange>;

  /** Grabbed: índice del elemento levantado con teclado. */
  @State() grabbed = -1;
  @State() announce = '';

  private id = uniqueId('sami-sort');
  private origin?: { list: SortableItem[]; index: number };

  private list(): SortableItem[] {
    return parseJson<SortableItem[]>(this.items, []);
  }

  private peers(): HTMLElement[] {
    if (!this.group) return [this.host];
    return Array.from(document.querySelectorAll<HTMLElement>('sami-sortable')).filter(el => el.getAttribute('group') === this.group);
  }

  /** Inserta un elemento llegado desde otra lista del grupo (uso interno). */
  @Method()
  async receive(item: SortableItem, index: number, fromList?: string, focus = false) {
    const list = this.list().filter(it => it.id !== item.id);
    const to = Math.max(0, Math.min(index, list.length));
    list.splice(to, 0, item);
    this.items = list;
    this.samiChange.emit({ items: list, item, from: -1, to, fromList });
    if (focus) {
      this.grabbed = to;
      this.focusHandle(to);
    }
  }

  /** Quita un elemento sin emitir (uso interno al moverlo a otra lista). */
  @Method()
  async release(id: string) {
    const list = this.list();
    const from = list.findIndex(it => it.id === id);
    if (from < 0) return;
    const item = list[from];
    const next = list.filter(it => it.id !== id);
    this.items = next;
    this.samiChange.emit({ items: next, item, from, to: -1 });
  }

  private reorder(from: number, to: number) {
    const list = this.list();
    if (from === to || from < 0) return;
    const next = moveInArray(list, from, to);
    this.items = next;
    this.samiChange.emit({ items: next, item: list[from], from, to });
  }

  private async transfer(from: number, target: HTMLElement, index: number, focus = false) {
    const item = this.list()[from];
    if (!item) return;
    await this.release(item.id);
    await (target as any).receive(item, index, this.host.id || this.label, focus);
  }

  private onPointerDown(ev: PointerEvent, index: number) {
    if (this.grabbed >= 0) return;
    const itemEl = (ev.currentTarget as HTMLElement).closest('.sami-sortable__item') as HTMLElement;
    if (!itemEl) return;
    if (!this.handle && (ev.target as HTMLElement).closest('a, button:not(.sami-sortable__handle), input, select, textarea')) return;
    beginPointerDrag(ev, {
      item: itemEl,
      itemSelector: '.sami-sortable__item',
      longPress: this.pressDelay,
      containers: () => this.peers().map(p => p.querySelector('.sami-sortable') as HTMLElement).filter(Boolean),
      onDrop: ({ container, index: to }) => {
        const targetHost = container.closest('sami-sortable') as HTMLElement;
        if (targetHost === this.host) this.reorder(index, to);
        else this.transfer(index, targetHost, to);
      },
    });
  }

  private pendingFocus = -1;

  private focusHandle(i: number) {
    this.pendingFocus = i;
    requestAnimationFrame(() => this.flushFocus());
  }

  private flushFocus() {
    if (this.pendingFocus < 0) return;
    const el = this.host.querySelectorAll<HTMLElement>('.sami-sortable__handle')[this.pendingFocus];
    if (el) {
      this.pendingFocus = -1;
      if (document.activeElement !== el) el.focus();
    }
  }

  componentDidRender() {
    this.flushFocus();
  }

  private onHandleKey(ev: KeyboardEvent, i: number) {
    const list = this.list();
    const item = list[i];
    const total = list.length;
    if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      if (this.grabbed === i) {
        this.grabbed = -1;
        this.origin = undefined;
        this.announce = t('itemDropped', { item: item.label, n: i + 1, total });
      } else {
        this.grabbed = i;
        this.origin = { list, index: i };
        this.announce = t('itemGrabbed', { item: item.label, n: i + 1, total });
      }
      return;
    }
    if (this.grabbed !== i) return;
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      const to = ev.key === 'ArrowUp' ? i - 1 : i + 1;
      if (to < 0 || to >= total) return;
      this.reorder(i, to);
      this.grabbed = to;
      this.announce = t('itemMoved', { item: item.label, n: to + 1, total });
      this.focusHandle(to);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      const peers = this.peers();
      const pos = peers.indexOf(this.host);
      const target = peers[pos + (ev.key === 'ArrowLeft' ? -1 : 1)];
      if (!target) return;
      ev.preventDefault();
      this.grabbed = -1;
      this.origin = undefined;
      this.announce = '';
      const name = target.getAttribute('label') || '';
      this.transfer(i, target, i, true).then(() => {
        const live = target.querySelector('.sami-sortable__live');
        if (live) live.textContent = t('itemMovedTo', { item: item.label, list: name });
      });
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      if (this.origin) {
        this.items = this.origin.list;
        this.samiChange.emit({ items: this.origin.list, item, from: i, to: this.origin.index });
        this.focusHandle(this.origin.index);
      }
      this.grabbed = -1;
      this.origin = undefined;
    }
  }

  render() {
    const list = this.list();
    return (
      <Host
        onFocusout={() => {
          // Si el foco sale de la lista con un elemento levantado, se suelta donde está
          setTimeout(() => {
            if (this.grabbed >= 0 && !this.host.contains(document.activeElement)) {
              this.grabbed = -1;
              this.origin = undefined;
            }
          }, 60);
        }}
      >
        <ul class={{ 'sami-sortable': true, 'is-empty': !list.length }} aria-label={this.label} id={`${this.id}-list`} data-empty={this.emptyText || ''}>
          {list.map((it, i) => (
            <li
              key={it.id}
              class={{ 'sami-sortable__item': true, 'is-grabbed': this.grabbed === i, 'is-handle-free': !this.handle }}
              data-id={it.id}
              onPointerDown={!this.handle ? (ev: PointerEvent) => this.onPointerDown(ev, i) : undefined}
            >
              <button
                type="button"
                class="sami-sortable__handle"
                data-drag-handle
                aria-label={t('dragHandle', { item: it.label })}
                aria-pressed={this.grabbed === i ? 'true' : 'false'}
                onPointerDown={this.handle ? (ev: PointerEvent) => this.onPointerDown(ev, i) : undefined}
                onKeyDown={(ev: KeyboardEvent) => this.onHandleKey(ev, i)}
              >
                <sami-icon name="grip-vertical" size={16}></sami-icon>
              </button>
              {it.icon ? <sami-icon class="sami-sortable__icon" name={it.icon} size={16}></sami-icon> : null}
              <span class="sami-sortable__text">
                <span class="sami-sortable__label">{it.label}</span>
                {it.description ? <span class="sami-sortable__desc">{it.description}</span> : null}
              </span>
              {it.meta ? <span class="sami-sortable__meta">{it.meta}</span> : null}
            </li>
          ))}
        </ul>
        <span id={`${this.id}-live`} class="sami-visually-hidden sami-sortable__live" role="status" aria-live="assertive">
          {this.announce}
        </span>
      </Host>
    );
  }
}
