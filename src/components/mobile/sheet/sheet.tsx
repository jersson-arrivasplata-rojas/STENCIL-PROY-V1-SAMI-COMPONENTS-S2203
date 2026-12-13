import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { haptic, onBackButton } from '../../../utils/platform';
import { hostChildren } from '../../../utils/slots';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

/**
 * Hoja inferior con alturas de parada (bottom sheet): sube desde abajo y se queda en
 * una de sus alturas (`breakpoints`, fracciones de la pantalla). Se arrastra por el asa
 * o la cabecera; al soltar va a la altura más cercana y, si se baja del todo, se cierra.
 * Con teclado, el asa es un botón: Enter cambia de altura y ↑ ↓ suben o bajan.
 * Se cierra con Esc, con el fondo, con el botón «atrás» de Android o con `dismiss()`.
 *
 * @slot - Contenido de la hoja (hace scroll si no cabe).
 * @slot footer - Acciones fijas al pie (Cancelar, Listo…).
 */
@Component({
  tag: 'sami-sheet',
  styleUrl: 'sheet.scss',
})
export class Sheet {
  @Element() host: HTMLElement;

  /** Abierta. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Título de la hoja. */
  @Prop() heading?: string;

  /**
   * Alturas de parada, de 0 a 1 (fracción del alto de la pantalla): JSON o array.
   * `auto`: la hoja toma el alto de su contenido y solo se arrastra hacia abajo para cerrar.
   */
  @Prop() breakpoints: string | number[] = [0.5, 1];

  /** Altura al abrir (una de `breakpoints`; por defecto la primera). */
  @Prop() initialBreakpoint?: number;

  /** Muestra el asa para arrastrar. */
  @Prop() handle: boolean = true;

  /** Se puede cerrar con el fondo, Esc o arrastrando hacia abajo. */
  @Prop() dismissible: boolean = true;

  /** Muestra el botón Cerrar en la cabecera. */
  @Prop() closeButton: boolean = true;

  /** Se emite al abrir. */
  @Event() samiOpen: EventEmitter<void>;

  /** Se emite al cerrar. */
  @Event() samiClose: EventEmitter<void>;

  /** Se emite al cambiar de altura: `{ value }`. */
  @Event() samiBreakpoint: EventEmitter<{ value: number }>;

  @State() current = 0;
  @State() dragPx: number | null = null;
  @State() hasFooter = false;

  private dialogEl?: HTMLDialogElement;
  private panelEl?: HTMLElement;
  private titleId = uniqueId('sami-sheet-title');
  private offBack?: () => void;
  private startY = 0;
  private startH = 0;
  private lastY = 0;
  private lastT = 0;
  private speed = 0;
  private pointerId?: number;

  componentWillLoad() {
    this.current = this.startPoint();
    this.hasFooter = hostChildren(this.host).some((c: Element) => c.getAttribute('slot') === 'footer');
  }

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    unlockScroll(this);
    if (this.offBack) this.offBack();
    this.offBack = undefined;
  }

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      this.current = this.startPoint();
      this.dragPx = null;
      openDialog(dlg, () => this.dismissible && (this.open = false));
      lockScroll(this);
      this.offBack = onBackButton(() => {
        if (this.dismissible) this.open = false;
      }, 100);
      this.samiOpen.emit();
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Abre la hoja. */
  @Method()
  async present() {
    this.open = true;
  }

  /** Cierra la hoja. */
  @Method()
  async dismiss() {
    this.open = false;
  }

  /** Lleva la hoja a una de sus alturas. */
  @Method()
  async setBreakpoint(value: number) {
    const list = this.points();
    const v = list.reduce((a, b) => (Math.abs(b - value) < Math.abs(a - value) ? b : a), list[0]);
    this.snapTo(v);
  }

  /** Altura actual (fracción de la pantalla). */
  @Method()
  async getBreakpoint(): Promise<number> {
    return this.current;
  }

  private isAuto() {
    return this.breakpoints === 'auto';
  }

  private points(): number[] {
    if (this.isAuto()) return [1];
    const raw = parseJson<number[]>(this.breakpoints, [0.5, 1]);
    const list = (Array.isArray(raw) ? raw : [raw])
      .map(Number)
      .filter(n => n > 0 && n <= 1)
      .sort((a, b) => a - b);
    return list.length ? list : [1];
  }

  private startPoint(): number {
    const list = this.points();
    return this.initialBreakpoint !== undefined && list.indexOf(this.initialBreakpoint) >= 0 ? this.initialBreakpoint : list[0];
  }

  private snapTo(v: number) {
    this.dragPx = null;
    if (v === this.current) return;
    this.current = v;
    haptic('selection');
    this.samiBreakpoint.emit({ value: v });
  }

  private onNativeClose = () => {
    unlockScroll(this);
    if (this.offBack) this.offBack();
    this.offBack = undefined;
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  // La tecla Esc dispara «cancel»; JSX de Stencil no tipa ese evento en <dialog>
  private setDialog = (el?: HTMLElement) => {
    if (el && el !== this.dialogEl) el.addEventListener('cancel', this.onCancel);
    this.dialogEl = el as HTMLDialogElement;
  };

  private onCancel = (ev: Event) => {
    if (!this.dismissible) ev.preventDefault();
  };

  private onBackdrop = (ev: MouseEvent) => {
    if (ev.target === this.dialogEl && this.dismissible) this.open = false;
  };

  private viewport() {
    return window.innerHeight || document.documentElement.clientHeight || 800;
  }

  private onPointerDown = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    // En la cabecera se arrastra salvo encima del botón Cerrar
    if ((ev.target as Element).closest('.sami-sheet__close')) return;
    this.pointerId = ev.pointerId;
    this.startY = this.lastY = ev.clientY;
    this.lastT = ev.timeStamp;
    this.speed = 0;
    this.startH = this.panelEl ? this.panelEl.getBoundingClientRect().height : this.current * this.viewport();
  };

  private onPointerMove = (ev: PointerEvent) => {
    if (this.pointerId !== ev.pointerId) return;
    const dy = ev.clientY - this.startY;
    if (this.dragPx === null && Math.abs(dy) < 4) return;
    // Se captura al empezar a arrastrar (no al pulsar): así un toque sigue siendo un clic en el asa
    if (this.dragPx === null) (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
    const max = this.isAuto() ? this.startH : this.points()[this.points().length - 1] * this.viewport();
    let h = this.startH - dy;
    // Resistencia por encima de la altura máxima
    if (h > max) h = max + (h - max) * 0.2;
    this.dragPx = Math.max(0, h);
    const dt = ev.timeStamp - this.lastT;
    if (dt > 0) this.speed = (ev.clientY - this.lastY) / dt;
    this.lastY = ev.clientY;
    this.lastT = ev.timeStamp;
  };

  private onPointerUp = (ev: PointerEvent) => {
    if (this.pointerId !== ev.pointerId) return;
    this.pointerId = undefined;
    if (this.dragPx === null) return;
    if (this.isAuto()) {
      const close = this.dismissible && (this.dragPx < this.startH * 0.65 || this.speed > 0.6);
      this.dragPx = null;
      if (close) this.open = false;
      return;
    }
    const vh = this.viewport();
    const frac = this.dragPx / vh;
    const list = this.points();
    // Un gesto rápido sigue la dirección; si no, la altura más cercana
    let target = list.reduce((a, b) => (Math.abs(b - frac) < Math.abs(a - frac) ? b : a), list[0]);
    if (Math.abs(this.speed) > 0.6) {
      const up = this.speed < 0;
      const next = up ? list.filter(p => p > frac)[0] : list.filter(p => p < frac).pop();
      target = next !== undefined ? next : up ? list[list.length - 1] : -1;
    }
    if (this.dismissible && (target === -1 || frac < list[0] * 0.6)) {
      this.dragPx = null;
      this.open = false;
      return;
    }
    if (target === -1) target = list[0];
    this.snapTo(target);
    this.dragPx = null;
  };

  private cycle = () => {
    const list = this.points();
    const i = list.indexOf(this.current);
    this.snapTo(list[(i + 1) % list.length]);
  };

  private onHandleKey = (ev: KeyboardEvent) => {
    const list = this.points();
    const i = list.indexOf(this.current);
    if (ev.key === 'ArrowUp' && i < list.length - 1) {
      ev.preventDefault();
      this.snapTo(list[i + 1]);
    } else if (ev.key === 'ArrowDown' && i > 0) {
      ev.preventDefault();
      this.snapTo(list[i - 1]);
    }
  };

  render() {
    const list = this.points();
    const dragging = this.dragPx !== null;
    const height = dragging ? `${Math.round(this.dragPx)}px` : this.isAuto() ? undefined : `calc(${this.current} * var(--sami-sheet-vh, 100vh))`;
    const pct = Math.round(this.current * 100);
    return (
      <Host>
        <dialog
          ref={this.setDialog}
          class="sami-sheet"
          aria-labelledby={this.heading ? this.titleId : undefined}
          aria-label={this.heading ? undefined : t('sheetLabel')}
          onClose={this.onNativeClose}
          onClick={this.onBackdrop}
        >
          <div ref={el => (this.panelEl = el)} class={{ 'sami-sheet__panel': true, 'has-foot': this.hasFooter, 'is-dragging': dragging, 'is-full': !dragging && !this.isAuto() && this.current >= 1 }} style={{ height }}>
            <div class="sami-sheet__grip" onPointerDown={this.onPointerDown} onPointerMove={this.onPointerMove} onPointerUp={this.onPointerUp} onPointerCancel={this.onPointerUp}>
              {this.handle && list.length > 1 && !this.isAuto() ? (
                <button type="button" class="sami-sheet__handle" aria-label={t('sheetHandle', { pct })} onClick={this.cycle} onKeyDown={this.onHandleKey}></button>
              ) : this.handle ? (
                <span class="sami-sheet__handle is-static" aria-hidden="true"></span>
              ) : null}
              {this.heading || this.closeButton ? (
                <header class="sami-sheet__head">
                  {this.heading ? (
                    <h2 class="sami-sheet__title" id={this.titleId}>
                      {this.heading}
                    </h2>
                  ) : (
                    <span></span>
                  )}
                  {this.closeButton && this.dismissible ? (
                    <button type="button" class="sami-sheet__close" aria-label={t('close')} onClick={() => (this.open = false)}>
                      <sami-icon name="x" size={20}></sami-icon>
                    </button>
                  ) : null}
                </header>
              ) : null}
            </div>
            <div class="sami-sheet__body">
              <slot></slot>
            </div>
            <div class="sami-sheet__foot" hidden={!this.hasFooter}>
              <slot name="footer"></slot>
            </div>
          </div>
        </dialog>
      </Host>
    );
  }
}
