import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson } from '../../../utils/format';

export interface SegmentedOption {
  value: string;
  label: string;
  /** Texto largo para lectores de pantalla / tooltip (p. ej. "Últimos 3 meses" para "3M"). */
  title?: string;
  icon?: string;
  disabled?: boolean;
}

/**
 * Control segmentado (radiogroup): rangos de fecha, vistas, frecuencias.
 * Teclado: flechas mueven y seleccionan, Home/End van a los extremos.
 */
@Component({
  tag: 'sami-segmented',
  styleUrl: 'segmented.scss',
})
export class Segmented {
  @Element() host: HTMLElement;

  /** Opciones (array o JSON). */
  @Prop() options: string | SegmentedOption[] = [];

  /** Valor seleccionado. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Nombre accesible del grupo (obligatorio si no hay etiqueta visible). */
  @Prop() label?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Ocupa todo el ancho con segmentos iguales. */
  @Prop() block: boolean = false;

  /** Solo iconos (usa `title` como nombre accesible). */
  @Prop() iconOnly: boolean = false;

  /** Se emite al seleccionar un valor. */
  @Event() samiChange: EventEmitter<string>;

  @State() indicator: { x: number; w: number } | null = null;

  private ro?: ResizeObserver;
  private buttons: HTMLButtonElement[] = [];

  @Watch('value')
  onValue() {
    requestAnimationFrame(() => this.measure());
  }

  componentDidLoad() {
    requestAnimationFrame(() => this.measure());
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.measure());
      this.ro.observe(this.host);
    } else {
      // Navegadores sin ResizeObserver: se vuelve a medir al cambiar la ventana
      window.addEventListener('resize', this.onWinResize);
    }
  }

  private onWinResize = () => this.measure();

  disconnectedCallback() {
    this.ro?.disconnect();
    window.removeEventListener('resize', this.onWinResize);
  }

  private getOptions(): SegmentedOption[] {
    return parseJson<Array<SegmentedOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  }

  private measure() {
    const opts = this.getOptions();
    const idx = opts.findIndex(o => o.value === this.value);
    const btn = this.buttons[idx];
    if (!btn) {
      this.indicator = null;
      return;
    }
    const next = { x: btn.offsetLeft, w: btn.offsetWidth };
    if (!this.indicator || this.indicator.x !== next.x || this.indicator.w !== next.w) this.indicator = next;
  }

  private select(opt: SegmentedOption, focus = false) {
    if (opt.disabled) return;
    if (opt.value !== this.value) {
      this.value = opt.value;
      this.samiChange.emit(opt.value);
    }
    if (focus) {
      const idx = this.getOptions().indexOf(opt);
      this.buttons[idx]?.focus();
    }
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    const opts = this.getOptions().filter(o => !o.disabled);
    const all = this.getOptions();
    const current = opts.findIndex(o => o.value === this.value);
    let next = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (current + 1) % opts.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (current - 1 + opts.length) % opts.length;
    else if (ev.key === 'Home') next = 0;
    else if (ev.key === 'End') next = opts.length - 1;
    if (next >= 0) {
      ev.preventDefault();
      this.select(all[all.indexOf(opts[next])], true);
    }
  };

  render() {
    const opts = this.getOptions();
    const hasSelection = opts.some(o => o.value === this.value);
    this.buttons = [];
    return (
      <Host>
        <div
          class={{ 'sami-seg': true, [`sami-seg--${this.size}`]: true, 'sami-seg--block': this.block }}
          role="radiogroup"
          aria-label={this.label}
          onKeyDown={this.onKeyDown}
        >
          {this.indicator ? (
            <span class="sami-seg__indicator" aria-hidden="true" style={{ transform: `translateX(${this.indicator.x}px)`, width: `${this.indicator.w}px` }}></span>
          ) : null}
          {opts.map((o, i) => {
            const checked = o.value === this.value;
            const tabbable = checked || (!hasSelection && i === 0);
            return (
              <button
                ref={el => (this.buttons[i] = el)}
                type="button"
                role="radio"
                class={{ 'sami-seg__btn': true, 'sami-seg__btn--checked': checked }}
                aria-checked={checked ? 'true' : 'false'}
                aria-label={this.iconOnly ? o.title || o.label : o.title && o.title !== o.label ? o.title : undefined}
                title={o.title}
                tabIndex={tabbable ? 0 : -1}
                disabled={o.disabled}
                onClick={() => this.select(o)}
              >
                {o.icon ? <sami-icon name={o.icon} size={this.size === 'sm' ? 14 : 16}></sami-icon> : null}
                {this.iconOnly ? null : <span>{o.label}</span>}
              </button>
            );
          })}
        </div>
      </Host>
    );
  }
}
