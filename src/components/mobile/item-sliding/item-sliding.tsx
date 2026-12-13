import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { haptic } from '../../../utils/platform';

export interface SlidingAction {
  /** Texto (visible bajo el icono y para lectores de pantalla). */
  label: string;
  /** Valor que llega en `samiAction` (por defecto, el texto). */
  value?: string;
  icon?: string;
  /** Color de fondo. */
  tone?: 'accent' | 'danger' | 'success' | 'warning' | 'neutral';
  /** Deslizar del todo la ejecuta sin tocarla (la primera acción del lado). */
  expandable?: boolean;
}

export type SlidingSide = 'start' | 'end';

/** Abiertos ahora: al abrir uno se cierran los demás, como en las listas nativas. */
const openItems = new Set<ItemSliding>();

const ACTION_WIDTH = 76;

/**
 * Elemento de lista con acciones al deslizar (swipe), como en el correo del móvil:
 * hacia la izquierda muestra `end-actions` (archivar, eliminar) y hacia la derecha
 * `start-actions` (marcar, fijar). Deslizar del todo ejecuta la acción `expandable`.
 *
 * Con teclado: Tab llega a las acciones y el elemento se abre solo; Esc lo cierra.
 * Funciona con el dedo y con el ratón. Al abrir uno, se cierran los demás.
 *
 * @slot - El contenido del elemento (texto, avatar, `sami-list-item`…).
 */
@Component({
  tag: 'sami-item-sliding',
  styleUrl: 'item-sliding.scss',
})
export class ItemSliding {
  @Element() host: HTMLElement;

  /** Acciones a la izquierda (se ven al deslizar hacia la derecha). JSON o array. */
  @Prop() startActions: string | SlidingAction[] = [];

  /** Acciones a la derecha (se ven al deslizar hacia la izquierda). JSON o array. */
  @Prop() endActions: string | SlidingAction[] = [];

  /** Desactiva el gesto. */
  @Prop() disabled: boolean = false;

  /** Se emite al usar una acción: `{ value, side }`. El elemento se cierra solo. */
  @Event() samiAction: EventEmitter<{ value: string; side: SlidingSide }>;

  /** Se emite al abrir (`side`) o cerrar (`side: null`). */
  @Event() samiOpenChange: EventEmitter<{ side: SlidingSide | null }>;

  @State() offset = 0;
  @State() dragging = false;

  private startX = 0;
  private startY = 0;
  private base = 0;
  private decided: 'h' | 'v' | null = null;
  private pointerId?: number;
  private side: SlidingSide | null = null;
  private armed = false;

  disconnectedCallback() {
    openItems.delete(this);
  }

  /** Abre un lado. */
  @Method()
  async open(side: SlidingSide = 'end') {
    this.setOffset(side === 'end' ? -this.width('end') : this.width('start'));
  }

  /** Cierra el elemento. */
  @Method()
  async close() {
    this.setOffset(0);
  }

  private actions(side: SlidingSide): SlidingAction[] {
    const list = parseJson<SlidingAction[]>(side === 'start' ? this.startActions : this.endActions, []);
    return Array.isArray(list) ? list.filter(a => a && typeof a.label === 'string') : [];
  }

  private width(side: SlidingSide) {
    return this.actions(side).length * ACTION_WIDTH;
  }

  private setOffset(px: number) {
    this.offset = px;
    const side: SlidingSide | null = px < 0 ? 'end' : px > 0 ? 'start' : null;
    if (side !== this.side) {
      this.side = side;
      if (side) {
        openItems.forEach(o => o !== this && o.close());
        openItems.add(this);
      } else openItems.delete(this);
      this.samiOpenChange.emit({ side });
    }
  }

  private onPointerDown = (ev: PointerEvent) => {
    if (this.disabled || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    if ((ev.target as Element).closest('.sami-sliding__actions')) return;
    this.startX = ev.clientX;
    this.startY = ev.clientY;
    this.base = this.offset;
    this.decided = null;
    this.pointerId = ev.pointerId;
    this.armed = false;
  };

  private onPointerMove = (ev: PointerEvent) => {
    if (this.pointerId !== ev.pointerId) return;
    const dx = ev.clientX - this.startX;
    const dy = ev.clientY - this.startY;
    if (!this.decided) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      this.decided = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      if (this.decided === 'h') {
        this.dragging = true;
        try {
          (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
        } catch (e) {
          /* sin captura */
        }
      }
    }
    if (this.decided !== 'h') return;
    ev.preventDefault();
    const endW = this.width('end');
    const startW = this.width('start');
    const full = this.host.clientWidth || 320;
    let x = this.base + dx;
    // Sin acciones en un lado, no se abre hacia ese lado
    if (!endW) x = Math.max(0, x);
    if (!startW) x = Math.min(0, x);
    // Más allá del ancho de las acciones avanza con resistencia, hasta el ancho del elemento
    const limit = (w: number) => (Math.abs(x) > w ? Math.sign(x) * (w + (Math.abs(x) - w) * 0.6) : x);
    x = x < 0 ? limit(endW) : limit(startW);
    x = Math.max(-full, Math.min(full, x));
    const expand = this.expandableFor(x < 0 ? 'end' : 'start');
    const armed = !!expand && Math.abs(x) > full * 0.6;
    if (armed !== this.armed) haptic(armed ? 'medium' : 'selection');
    this.armed = armed;
    this.offset = x;
  };

  private onPointerUp = (ev: PointerEvent) => {
    if (this.pointerId !== ev.pointerId) return;
    this.pointerId = undefined;
    if (this.decided !== 'h') return;
    this.dragging = false;
    const x = this.offset;
    const side: SlidingSide = x < 0 ? 'end' : 'start';
    if (this.armed) {
      const a = this.expandableFor(side);
      this.armed = false;
      if (a) {
        this.run(a, side);
        return;
      }
    }
    const w = this.width(side);
    // Pasada la mitad de las acciones queda abierto; si no, se cierra
    this.setOffset(Math.abs(x) > w / 2 ? (side === 'end' ? -w : w) : 0);
  };

  private expandableFor(side: SlidingSide): SlidingAction | undefined {
    const list = this.actions(side);
    const a = side === 'end' ? list[list.length - 1] : list[0];
    return a && a.expandable ? a : undefined;
  }

  private run(a: SlidingAction, side: SlidingSide) {
    haptic('light');
    this.samiAction.emit({ value: a.value !== undefined ? a.value : a.label, side });
    this.setOffset(0);
  }

  private onFocusIn = (ev: FocusEvent) => {
    const box = (ev.target as Element).closest('.sami-sliding__actions');
    if (box) this.open(box.classList.contains('is-start') ? 'start' : 'end');
  };

  private onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' && this.offset) {
      this.close();
      const item = this.host.querySelector('.sami-sliding__item') as HTMLElement;
      if (item) item.focus();
    }
  };

  private renderActions(side: SlidingSide) {
    const list = this.actions(side);
    if (!list.length) return null;
    const shown = side === 'end' ? Math.max(0, -this.offset) : Math.max(0, this.offset);
    return (
      <div class={{ 'sami-sliding__actions': true, [`is-${side}`]: true, 'is-armed': this.armed && this.side === side }} style={{ width: `${Math.max(shown, 0)}px` }} role="group" aria-label={t('slideActions')}>
        {list.map(a => (
          <button type="button" class={`sami-sliding__action is-${a.tone || 'neutral'}`} onClick={() => this.run(a, side)}>
            {a.icon ? <sami-icon name={a.icon} size={20}></sami-icon> : null}
            <span>{a.label}</span>
          </button>
        ))}
      </div>
    );
  }

  render() {
    return (
      <Host class={{ 'is-open': this.offset !== 0, 'is-dragging': this.dragging }} onFocusin={this.onFocusIn} onKeyDown={this.onKeyDown}>
        {this.renderActions('start')}
        {this.renderActions('end')}
        <div
          class="sami-sliding__item"
          tabIndex={-1}
          style={{ transform: this.offset ? `translateX(${this.offset}px)` : undefined }}
          onPointerDown={this.onPointerDown}
          onPointerMove={this.onPointerMove}
          onPointerUp={this.onPointerUp}
          onPointerCancel={this.onPointerUp}
          onClickCapture={(ev: MouseEvent) => {
            // Tras arrastrar, el clic no abre el elemento; con el elemento abierto, el clic lo cierra
            if (this.decided === 'h') {
              ev.preventDefault();
              ev.stopPropagation();
              this.decided = null;
            } else if (this.offset) {
              ev.preventDefault();
              ev.stopPropagation();
              this.close();
            }
          }}
        >
          <slot></slot>
        </div>
      </Host>
    );
  }
}
