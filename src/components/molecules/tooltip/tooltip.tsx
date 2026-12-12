import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../utils/format';

/**
 * Pista breve sobre un control: aparece al pasar el ratón (tras `delay` ms) o al
 * enfocarlo con teclado, y se cierra con Esc. Queda enlazada con aria-describedby.
 *
 * Solo para información complementaria: en pantallas táctiles no hay hover,
 * así que nada imprescindible debe vivir únicamente en un tooltip.
 * Un botón solo-icono ya muestra su `label` como tooltip nativo.
 *
 * @slot - El elemento que dispara la pista (botón, icono, enlace…).
 */
@Component({
  tag: 'sami-tooltip',
  styleUrl: 'tooltip.scss',
})
export class Tooltip {
  @Element() host: HTMLElement;

  /** Texto de la pista. */
  @Prop() text: string = '';

  /** Posición preferida; si no cabe, se coloca en el lado opuesto. */
  @Prop() placement: 'top' | 'bottom' | 'left' | 'right' = 'top';

  /** Retraso antes de mostrarse con el ratón (ms). Con teclado aparece al instante. */
  @Prop() delay: number = 400;

  /**
   * Enlaza la pista con aria-describedby. Desactívalo cuando la pista solo repite
   * el nombre accesible del control (p. ej. iconos de una barra lateral contraída),
   * para que el lector de pantalla no lo lea dos veces.
   */
  @Prop() describe: boolean = true;

  @State() visible = false;
  @State() pos: { x: number; y: number; side: 'top' | 'bottom' | 'left' | 'right' } = { x: 0, y: 0, side: 'top' };

  private id = uniqueId('sami-tip');
  private timer?: any;
  private tipEl?: HTMLElement;

  componentDidLoad() {
    const target = this.target();
    if (target && this.describe) {
      const prev = target.getAttribute('aria-describedby');
      if (!prev || prev.split(' ').indexOf(this.id) < 0) target.setAttribute('aria-describedby', `${prev ? prev + ' ' : ''}${this.id}`);
    }
  }

  disconnectedCallback() {
    this.clear();
    document.removeEventListener('keydown', this.onKey, true);
  }

  /** Elemento enfocable dentro del slot (o el primer hijo). */
  private target(): HTMLElement | null {
    const focusable = this.host.querySelector('a[href], button, input, select, textarea, [tabindex]') as HTMLElement | null;
    return focusable || (this.host.firstElementChild as HTMLElement | null);
  }

  private clear() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private show = (immediate: boolean) => {
    if (!this.text) return;
    this.clear();
    const open = () => {
      this.place();
      this.visible = true;
      document.addEventListener('keydown', this.onKey, true);
    };
    if (immediate) open();
    else this.timer = setTimeout(open, this.delay);
  };

  private hide = () => {
    this.clear();
    this.visible = false;
    document.removeEventListener('keydown', this.onKey, true);
  };

  private onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' || ev.key === 'Esc') this.hide();
  };

  private place() {
    const target = this.target() || this.host;
    const r = target.getBoundingClientRect();
    const gap = 8;
    const estimate = 36;
    const estimateW = Math.min(260, this.text.length * 7 + 20);
    let side = this.placement;
    if (side === 'top' && r.top < estimate + gap) side = 'bottom';
    else if (side === 'bottom' && window.innerHeight - r.bottom < estimate + gap) side = 'top';
    else if (side === 'left' && r.left < estimateW + gap) side = 'right';
    else if (side === 'right' && window.innerWidth - r.right < estimateW + gap) side = 'left';
    if (side === 'left' || side === 'right') {
      this.pos = { x: side === 'left' ? r.left - gap : r.right + gap, y: r.top + r.height / 2, side };
    } else {
      this.pos = { x: r.left + r.width / 2, y: side === 'top' ? r.top - gap : r.bottom + gap, side };
    }
  }

  componentDidRender() {
    // Evita que la pista se salga por los lados de la ventana
    if (!this.visible || !this.tipEl || this.pos.side === 'left' || this.pos.side === 'right') return;
    const w = this.tipEl.offsetWidth;
    const min = 8 + w / 2;
    const max = window.innerWidth - 8 - w / 2;
    const x = Math.min(Math.max(this.pos.x, min), max);
    if (Math.abs(x - this.pos.x) > 0.5) this.tipEl.style.left = `${x}px`;
  }

  render() {
    return (
      <Host
        onMouseEnter={() => this.show(false)}
        onMouseLeave={this.hide}
        onFocusin={() => this.show(true)}
        onFocusout={this.hide}
      >
        <slot></slot>
        <span
          ref={el => (this.tipEl = el)}
          id={this.id}
          role={this.describe ? 'tooltip' : undefined}
          aria-hidden={this.describe ? undefined : 'true'}
          class={{ 'sami-tooltip': true, [`sami-tooltip--${this.pos.side}`]: true, 'is-visible': this.visible }}
          style={{ left: `${this.pos.x}px`, top: `${this.pos.y}px` }}
        >
          {this.text}
        </span>
      </Host>
    );
  }
}
