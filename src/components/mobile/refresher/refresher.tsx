import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { haptic } from '../../../utils/platform';

export interface RefreshDetail {
  /** Llámala cuando terminen de llegar los datos: oculta el indicador. */
  complete: () => void;
}

type RefState = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done';

/** El contenedor con scroll más cercano (o el documento). */
function scrollParent(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return (document.scrollingElement as HTMLElement) || document.documentElement;
}

/**
 * Deslizar para actualizar (pull to refresh). Envuelve el contenido de una lista:
 * al tirar hacia abajo estando arriba del todo aparece el indicador y, al soltar
 * pasado el umbral, emite `samiRefresh`. Llama a `detail.complete()` (o al método
 * `complete()`) cuando lleguen los datos. Funciona con el dedo y con el ratón.
 *
 * Sin gestos (teclado o lector de pantalla), ofrece la misma acción con el método
 * `refresh()`: pon un botón «Actualizar» en la barra.
 *
 * @slot - El contenido que se actualiza (lista, tarjetas…).
 */
@Component({
  tag: 'sami-refresher',
  styleUrl: 'refresher.scss',
})
export class Refresher {
  @Element() host: HTMLElement;

  /** Distancia (px) que hay que tirar para actualizar. */
  @Prop() threshold: number = 72;

  /** Desactiva el gesto. */
  @Prop() disabled: boolean = false;

  /** Texto mientras se tira. */
  @Prop() pullText?: string;

  /** Texto cuando ya se puede soltar. */
  @Prop() releaseText?: string;

  /** Texto mientras se actualiza. */
  @Prop() refreshingText?: string;

  /** Se emite al soltar pasado el umbral (o con `refresh()`). Llama a `detail.complete()` al terminar. */
  @Event() samiRefresh: EventEmitter<RefreshDetail>;

  /** Avance del gesto, de 0 a 1 (para animaciones propias). */
  @Event() samiPull: EventEmitter<{ progress: number }>;

  @State() distance = 0;
  @State() state: RefState = 'idle';

  private startY = 0;
  private startX = 0;
  private tracking = false;
  private scroller?: HTMLElement;
  private passed = false;

  connectedCallback() {
    this.host.addEventListener('touchstart', this.onTouchStart, { passive: true });
    this.host.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.host.addEventListener('touchend', this.onEnd);
    this.host.addEventListener('touchcancel', this.onEnd);
    this.host.addEventListener('mousedown', this.onMouseDown);
  }

  disconnectedCallback() {
    this.host.removeEventListener('touchstart', this.onTouchStart);
    this.host.removeEventListener('touchmove', this.onTouchMove);
    this.host.removeEventListener('touchend', this.onEnd);
    this.host.removeEventListener('touchcancel', this.onEnd);
    this.host.removeEventListener('mousedown', this.onMouseDown);
    this.stopMouse();
  }

  /** Actualiza sin gesto (botón «Actualizar», teclado). */
  @Method()
  async refresh() {
    if (this.state === 'refreshing') return;
    this.startRefresh();
  }

  /** Termina la actualización y oculta el indicador. */
  @Method()
  async complete() {
    if (this.state !== 'refreshing') return;
    this.state = 'done';
    this.distance = 0;
    window.setTimeout(() => {
      if (this.state === 'done') this.state = 'idle';
    }, 300);
  }

  private begin(x: number, y: number) {
    if (this.disabled || this.state === 'refreshing') return false;
    this.scroller = scrollParent(this.host);
    if (this.scroller.scrollTop > 0) return false;
    this.startX = x;
    this.startY = y;
    this.tracking = true;
    this.passed = false;
    return true;
  }

  /** Devuelve si el gesto es de tirar (y entonces hay que impedir el scroll). */
  private move(x: number, y: number): boolean {
    if (!this.tracking) return false;
    const dy = y - this.startY;
    const dx = x - this.startX;
    if (this.state === 'idle') {
      // Hacia arriba o en horizontal: es scroll normal, no tirar
      if (dy < 6 || Math.abs(dx) > Math.abs(dy)) {
        if (dy < 0 || Math.abs(dx) > 10) this.tracking = false;
        return false;
      }
      if (this.scroller && this.scroller.scrollTop > 0) {
        this.tracking = false;
        return false;
      }
    }
    // Resistencia: cuanto más se tira, menos avanza
    const max = this.threshold * 2.2;
    const d = Math.min(max, dy <= 0 ? 0 : dy * 0.55 - (dy * dy) / (max * 12));
    this.distance = Math.max(0, d);
    const ready = this.distance >= this.threshold;
    this.state = ready ? 'ready' : 'pulling';
    if (ready && !this.passed) haptic('light');
    this.passed = ready;
    this.samiPull.emit({ progress: Math.min(1, this.distance / this.threshold) });
    return true;
  }

  private finish() {
    if (!this.tracking) return;
    this.tracking = false;
    if (this.state === 'ready') this.startRefresh();
    else if (this.state === 'pulling') {
      this.state = 'idle';
      this.distance = 0;
    }
  }

  private startRefresh() {
    this.state = 'refreshing';
    this.distance = this.threshold * 0.85;
    this.samiRefresh.emit({ complete: () => this.complete() });
  }

  private onTouchStart = (ev: TouchEvent) => {
    if (ev.touches.length === 1) this.begin(ev.touches[0].clientX, ev.touches[0].clientY);
  };

  private onTouchMove = (ev: TouchEvent) => {
    if (ev.touches.length !== 1) return;
    if (this.move(ev.touches[0].clientX, ev.touches[0].clientY) && ev.cancelable) ev.preventDefault();
  };

  private onEnd = () => this.finish();

  private onMouseDown = (ev: MouseEvent) => {
    if (ev.button !== 0 || !this.begin(ev.clientX, ev.clientY)) return;
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
  };

  private onMouseMove = (ev: MouseEvent) => {
    if (this.move(ev.clientX, ev.clientY)) ev.preventDefault();
  };

  private onMouseUp = () => {
    this.stopMouse();
    this.finish();
  };

  private stopMouse() {
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
  }

  render() {
    const s = this.state;
    const text =
      s === 'refreshing' ? this.refreshingText || t('refRefreshing') : s === 'ready' ? this.releaseText || t('refRelease') : this.pullText || t('refPull');
    const moving = this.tracking && (s === 'pulling' || s === 'ready');
    const progress = Math.min(1, this.distance / this.threshold);
    return (
      <Host class={{ 'is-active': s !== 'idle' }}>
        <div class={{ 'sami-refresher__indicator': true, [`is-${s}`]: true }} style={{ height: `${this.distance}px`, transition: moving ? 'none' : undefined }} aria-hidden={s === 'idle' ? 'true' : undefined}>
          <span class="sami-refresher__icon" style={{ opacity: String(Math.max(0.25, progress)) }}>
            {s === 'refreshing' ? <sami-spinner size="sm" label={text}></sami-spinner> : <sami-icon name="arrow-down" size={20} style={{ transform: `rotate(${s === 'ready' ? 180 : 0}deg)` }}></sami-icon>}
          </span>
          <span class="sami-refresher__text">{s === 'idle' || s === 'done' ? '' : text}</span>
        </div>
        <span class="sami-visually-hidden" role="status" aria-live="polite">
          {s === 'refreshing' ? text : ''}
        </span>
        <div class="sami-refresher__content" style={{ transform: this.distance ? `translateY(${this.distance}px)` : undefined, transition: moving ? 'none' : undefined }}>
          <slot></slot>
        </div>
      </Host>
    );
  }
}
