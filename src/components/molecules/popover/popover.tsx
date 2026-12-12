import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';

/**
 * Menú desplegable o panel flotante anclado a un disparador.
 * - Escapa de contenedores con overflow (position: fixed, se recoloca al hacer scroll).
 * - Se abre hacia arriba si no cabe abajo; transform-origin en el disparador.
 * - Teclado: Enter/Espacio/↓ abre, ↑↓ Home End recorren, Esc cierra y devuelve el foco, Tab cierra.
 * - Clic fuera cierra. Seleccionar un <sami-menu-item> cierra (close-on-select).
 *
 * @slot trigger - El disparador (normalmente un <sami-button>).
 * @slot - Contenido del panel (<sami-menu-item>, .sami-menu-separator, .sami-menu-label…).
 */
@Component({
  tag: 'sami-popover',
  styleUrl: 'popover.scss',
})
export class Popover {
  @Element() host: HTMLElement;

  /**
   * Alineación respecto al disparador. `top-*` abre hacia arriba (menú de usuario al pie
   * de una barra lateral); `right-start` abre al lado (barra lateral contraída).
   * Si no cabe en el lado pedido, se coloca en el opuesto.
   */
  @Prop() placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' | 'right-start' = 'bottom-end';

  /** menu: lista de acciones (role=menu). dialog: panel con contenido libre (notificaciones). */
  @Prop({ reflect: true }) kind: 'menu' | 'dialog' = 'menu';

  /** Nombre accesible del panel. */
  @Prop() label?: string;

  /**
   * Selector de un ancestro al que alinear el panel en vez del disparador
   * (p. ej. `sami-button-group` en un botón dividido). El panel mide al menos lo que él.
   */
  @Prop() anchor?: string;

  /** Ancho del panel (CSS). */
  @Prop() width: string = '220px';

  /** Abierto/cerrado. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Cierra al elegir un ítem. */
  @Prop() closeOnSelect: boolean = true;

  @State() pos: { top: number; left: number; origin: string; minWidth?: number } = { top: -9999, left: -9999, origin: 'top right' };

  /** Se abrió el panel. */
  @Event() samiOpen: EventEmitter<void>;

  /** Se cerró el panel. */
  @Event() samiClose: EventEmitter<void>;

  private triggerEl?: HTMLElement;
  private panelEl?: HTMLElement;
  private panelId = uniqueId('sami-pop');

  @Watch('open')
  onOpenChange(open: boolean) {
    this.syncTriggerAria();
    if (open) {
      // scroll en cualquier contenedor (captura) recoloca el panel
      window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
      this.position();
      requestAnimationFrame(() => this.position());
      this.samiOpen.emit();
    } else {
      window.removeEventListener('scroll', this.onScroll, true);
      this.samiClose.emit();
    }
  }

  componentDidLoad() {
    this.syncTriggerAria();
    // los hijos (sami-button) pueden renderizar su <button> después
    setTimeout(() => this.syncTriggerAria(), 0);
  }

  /** Abre el panel. */
  @Method()
  async show(focusFirst = false) {
    this.open = true;
    if (focusFirst) requestAnimationFrame(() => this.focusItem(0));
  }

  /** Cierra el panel. */
  @Method()
  async hide(returnFocus = false) {
    this.open = false;
    if (returnFocus) this.focusTrigger();
  }

  @Listen('pointerdown', { target: 'document' })
  onDocPointer(ev: PointerEvent) {
    if (!this.open) return;
    const path = ev.composedPath ? ev.composedPath() : [];
    if (!path.includes(this.host)) this.open = false;
  }

  @Listen('keydown', { target: 'document' })
  onDocKey(ev: KeyboardEvent) {
    if (!this.open) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      this.hide(true);
    }
  }

  @Listen('resize', { target: 'window' })
  onResize() {
    if (this.open) this.position();
  }

  private onScroll = () => {
    if (this.open) this.position();
  };

  disconnectedCallback() {
    window.removeEventListener('scroll', this.onScroll, true);
  }

  @Listen('samiSelect')
  onSelect(ev: CustomEvent<{ type?: string }>) {
    // Las casillas se marcan sin cerrar: se suelen activar varias seguidas.
    if (ev.detail && ev.detail.type === 'checkbox') return;
    if (this.closeOnSelect) this.hide(true);
  }

  private getFocusableTrigger(): HTMLElement | null {
    if (!this.triggerEl) return null;
    return this.triggerEl.querySelector('button, a[href], [tabindex]:not([tabindex="-1"])') as HTMLElement | null;
  }

  private syncTriggerAria() {
    const el = this.getFocusableTrigger();
    if (!el) return;
    el.setAttribute('aria-haspopup', this.kind === 'menu' ? 'menu' : 'dialog');
    el.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    el.setAttribute('aria-controls', this.panelId);
  }

  private focusTrigger() {
    this.getFocusableTrigger()?.focus();
  }

  private items(): HTMLElement[] {
    if (!this.panelEl) return [];
    return Array.from(this.panelEl.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"]), .sami-popover__focusable'));
  }

  private focusItem(index: number) {
    const items = this.items();
    if (!items.length) {
      this.panelEl?.focus();
      return;
    }
    const i = (index + items.length) % items.length;
    items[i].focus();
  }

  private position() {
    if (!this.triggerEl || !this.panelEl) return;
    const anchorEl = this.anchor && this.host.parentElement ? (this.host.parentElement.closest(this.anchor) as HTMLElement | null) : null;
    const r = (anchorEl || this.triggerEl).getBoundingClientRect();
    const minWidth = anchorEl ? Math.round(r.width) : undefined;
    const pw = Math.max(this.panelEl.offsetWidth, minWidth || 0);
    const ph = this.panelEl.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    if (this.placement === 'right-start') {
      const rtl = getComputedStyle(this.host).direction === 'rtl';
      let left = rtl ? r.left - gap - pw : r.right + gap;
      let side = rtl ? 'right' : 'left';
      if (!rtl && left + pw > vw - 8 && r.left - gap - pw > 8) {
        left = r.left - gap - pw;
        side = 'right';
      } else if (rtl && left < 8 && r.right + gap + pw < vw - 8) {
        left = r.right + gap;
        side = 'left';
      }
      // alinea el primer ítem con el disparador (descuenta el relleno del panel)
      const top = Math.max(8, Math.min(r.top - 4, vh - ph - 8));
      this.pos = { top: Math.round(top), left: Math.round(left), origin: `top ${side}`, minWidth };
      return;
    }
    const below = r.bottom + gap;
    const above = r.top - gap - ph;
    const fitsBelow = below + ph <= vh - 8;
    const fitsAbove = above >= 8;
    const up = this.placement.indexOf('top') === 0 ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;
    const top = up ? above : below;
    const vertical = up ? 'bottom' : 'top';
    const end = this.placement.slice(-3) === 'end';
    let left = end ? r.right - pw : r.left;
    left = Math.max(8, Math.min(left, vw - pw - 8));
    this.pos = { top: Math.round(top), left: Math.round(left), origin: `${vertical} ${end ? 'right' : 'left'}`, minWidth };
  }

  private onTriggerClick = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement;
    if (target.closest && target.closest('[disabled]')) return;
    const keyboard = ev.detail === 0;
    if (this.open) this.hide(false);
    else this.show(keyboard);
  };

  private onTriggerKey = (ev: KeyboardEvent) => {
    const opens = this.placement === 'right-start' ? ['ArrowDown', getComputedStyle(this.host).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'] : ['ArrowDown'];
    if (opens.indexOf(ev.key) >= 0 && this.kind === 'menu') {
      ev.preventDefault();
      this.show(true);
    }
  };

  private onPanelKey = (ev: KeyboardEvent) => {
    const items = this.items();
    const idx = items.indexOf(document.activeElement as HTMLElement);
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.focusItem(idx + 1);
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.focusItem(idx < 0 ? -1 : idx - 1);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      this.focusItem(0);
    } else if (ev.key === 'End') {
      ev.preventDefault();
      this.focusItem(-1);
    } else if (this.placement === 'right-start' && ev.key === (getComputedStyle(this.host).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft')) {
      ev.preventDefault();
      this.hide(true);
    } else if (ev.key === 'Tab' && this.kind === 'menu') {
      this.hide(false);
    }
  };

  render() {
    return (
      <Host>
        <div class="sami-popover__trigger" ref={el => (this.triggerEl = el)} onClick={this.onTriggerClick} onKeyDown={this.onTriggerKey}>
          <slot name="trigger"></slot>
        </div>
        <div
          id={this.panelId}
          ref={el => (this.panelEl = el)}
          class={{ 'sami-popover__panel': true, [`sami-popover__panel--${this.kind}`]: true }}
          role={this.kind === 'menu' ? 'menu' : 'dialog'}
          aria-label={this.label}
          tabIndex={-1}
          data-open={this.open ? 'true' : 'false'}
          style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px`, width: this.width, minWidth: this.pos.minWidth ? `${this.pos.minWidth}px` : undefined, transformOrigin: this.pos.origin }}
          onKeyDown={this.onPanelKey}
        >
          <slot></slot>
        </div>
      </Host>
    );
  }
}
