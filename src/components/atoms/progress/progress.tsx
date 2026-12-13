import { Component, h, Host, Prop } from '@stencil/core';
import { formatValue, parseJson } from '../../../utils/format';
import { resolveTone, ToneOrStatus } from '../../../utils/status';

/**
 * Medidor: el relleno lleva la severidad y la pista es un paso más claro
 * de la misma rampa, así el estado se lee en toda la barra.
 */
@Component({
  tag: 'sami-progress',
  styleUrl: 'progress.scss',
})
export class Progress {
  /** Valor actual. */
  @Prop() value: number = 0;

  /** Valor máximo. */
  @Prop() max: number = 100;

  /** Etiqueta visible (y nombre accesible). */
  @Prop() label?: string;

  /** Muestra el porcentaje a la derecha de la etiqueta. */
  @Prop() showValue: boolean = true;

  /**
   * Tono o estado (`processing`, `completed`, `failed`, `degraded`, `critical`…).
   * `auto` pasa a warning ≥ 80 % y a danger ≥ 95 %.
   */
  @Prop() tone: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'critical' | 'neutral' | 'discovery' | 'auto' | ToneOrStatus = 'accent';

  /** Texto alternativo del valor (p. ej. "6.800 de 10.000 créditos"). */
  @Prop() valueText?: string;

  /** Grosor de la barra. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Relleno con rayas diagonales. */
  @Prop() striped: boolean = false;

  /** Rayas en movimiento (implica `striped`; se detiene con «reducir movimiento»). */
  @Prop() animated: boolean = false;

  /** Progreso sin valor conocido (carga en curso). */
  @Prop() indeterminate: boolean = false;

  /**
   * Varios tramos en la misma barra (p. ej. almacenamiento por tipo):
   * array o JSON `[{ "label": "Fotos", "value": 30 }]`. Colores de serie en orden; muestra leyenda.
   */
  @Prop() segments?: string | Array<{ label: string; value: number }>;

  private pct(): number {
    if (!this.max) return 0;
    return Math.min(100, Math.max(0, (this.value / this.max) * 100));
  }

  private resolvedTone(): string {
    if (this.tone !== 'auto') return resolveTone(this.tone, 'accent');
    const p = this.pct();
    return p >= 95 ? 'danger' : p >= 80 ? 'warning' : 'accent';
  }

  private renderSegments(list: Array<{ label: string; value: number }>) {
    const total = list.reduce((a, b) => a + (b.value || 0), 0);
    const used = Math.min(total, this.max || total);
    const text = this.valueText || formatValue(this.max ? (used / this.max) * 100 : 100, 'percent', { maximumFractionDigits: 0 });
    return (
      <div class={`sami-progress sami-progress--${this.size} sami-progress--segmented`}>
        {this.label || this.showValue ? (
          <div class="sami-progress__head">
            {this.label ? <span class="sami-progress__label">{this.label}</span> : <span></span>}
            {this.showValue ? <span class="sami-progress__value">{text}</span> : null}
          </div>
        ) : null}
        <div class="sami-progress__track sami-progress__track--segments" role="img" aria-label={`${this.label ? this.label + ': ' : ''}${list.map(sg => `${sg.label} ${formatValue(sg.value, 'number')}`).join(', ')}`}>
          {list.map((sg, i) => (
            <div class="sami-progress__seg" style={{ width: `${this.max ? (sg.value / this.max) * 100 : (sg.value / (total || 1)) * 100}%`, background: `var(--sami-series-${(i % 8) + 1})` }}></div>
          ))}
        </div>
        <ul class="sami-progress__legend">
          {list.map((sg, i) => (
            <li>
              <i style={{ background: `var(--sami-series-${(i % 8) + 1})` }}></i>
              {sg.label}
              <span>{formatValue(sg.value, 'number')}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  render() {
    const segs = this.segments ? parseJson<Array<{ label: string; value: number }>>(this.segments, []) : [];
    if (segs.length) return <Host>{this.renderSegments(segs)}</Host>;
    const pct = this.pct();
    const text = this.valueText || formatValue(pct, 'percent', { maximumFractionDigits: 0 });
    return (
      <Host>
        <div
          class={{
            'sami-progress': true,
            [`sami-progress--${this.resolvedTone()}`]: true,
            [`sami-progress--${this.size}`]: true,
            'sami-progress--striped': this.striped || this.animated,
            'sami-progress--animated': this.animated,
            'sami-progress--indeterminate': this.indeterminate,
          }}
        >
          {this.label || this.showValue ? (
            <div class="sami-progress__head">
              {this.label ? <span class="sami-progress__label">{this.label}</span> : <span></span>}
              {this.showValue && !this.indeterminate ? <span class="sami-progress__value">{text}</span> : null}
            </div>
          ) : null}
          <div
            class="sami-progress__track"
            role="progressbar"
            aria-label={this.label}
            aria-valuemin={0}
            aria-valuemax={this.max}
            aria-valuenow={this.indeterminate ? undefined : this.value}
            aria-valuetext={this.indeterminate ? undefined : text}
            aria-busy={this.indeterminate ? 'true' : undefined}
          >
            <div class="sami-progress__fill" style={this.indeterminate ? undefined : { transform: `scaleX(${pct / 100})` }}></div>
          </div>
        </div>
      </Host>
    );
  }
}
