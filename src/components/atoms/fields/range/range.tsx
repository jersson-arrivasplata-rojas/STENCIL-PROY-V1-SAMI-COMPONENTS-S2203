import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { formatValue, parseJson, uniqueId, ValueFormat } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';

/**
 * Deslizador sobre <input type="range"> nativo (teclado, táctil y lectores de
 * pantalla sin trabajo extra). Con `dual` elige un intervalo con dos tiradores.
 *
 * Úsalo para valores aproximados (presupuesto, umbral); si el número exacto
 * importa, acompáñalo de un campo numérico.
 */
@Component({
  tag: 'sami-range',
  styleUrl: 'range.scss',
})
export class Range {
  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente. */
  @Prop() hideLabel: boolean = false;

  /** Mínimo. */
  @Prop() min: number = 0;

  /** Máximo. */
  @Prop() max: number = 100;

  /** Paso. */
  @Prop() step: number = 1;

  /** Valor: número, o `[desde, hasta]` (array o JSON) con `dual`. */
  @Prop({ mutable: true }) value: number | string | number[] = 0;

  /** Dos tiradores para elegir un intervalo. */
  @Prop() dual: boolean = false;

  /** Muestra el valor actual junto a la etiqueta. */
  @Prop() showValue: boolean = true;

  /** Formato del valor mostrado. */
  @Prop() valueFormat: ValueFormat = 'number';

  /** Moneda para valueFormat="currency". */
  @Prop() currency: string = 'USD';

  /** Sufijo tras el valor (p. ej. " GB"). */
  @Prop() suffix: string = '';

  /** Muestra el mínimo y el máximo bajo la pista. */
  @Prop() showLimits: boolean = true;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** name para formularios (con `dual` se envían `name` dos veces). */
  @Prop() name?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Mientras se arrastra; detalle: número o [desde, hasta]. */
  @Event() samiInput: EventEmitter<number | number[]>;

  /** Al soltar; detalle: número o [desde, hasta]. */
  @Event() samiChange: EventEmitter<number | number[]>;

  private id = uniqueId('sami-range');

  private values(): [number, number] {
    const clamp = (n: number) => Math.min(this.max, Math.max(this.min, isNaN(n) ? this.min : n));
    if (this.dual) {
      const v = parseJson<number[] | number>(this.value, [this.min, this.max]);
      const arr = Array.isArray(v) ? v : [this.min, Number(v)];
      const a = clamp(Number(arr[0]));
      const b = clamp(Number(arr[1] ?? this.max));
      return a <= b ? [a, b] : [b, a];
    }
    return [this.min, clamp(Number(this.value))];
  }

  private fmt(n: number): string {
    return formatValue(n, this.valueFormat, { currency: this.currency }) + this.suffix;
  }

  private pct(n: number): number {
    return this.max === this.min ? 0 : ((n - this.min) / (this.max - this.min)) * 100;
  }

  private update(which: 0 | 1, raw: string, commit: boolean) {
    const n = Number(raw);
    const [a, b] = this.values();
    let detail: number | number[];
    if (this.dual) {
      // Un tirador no puede cruzar al otro
      const next: [number, number] = which === 0 ? [Math.min(n, b), b] : [a, Math.max(n, a)];
      this.value = next;
      detail = next.slice();
    } else {
      this.value = n;
      detail = n;
    }
    (commit ? this.samiChange : this.samiInput).emit(detail);
  }

  render() {
    const [a, b] = this.values();
    const labelId = `${this.id}-label`;
    const hintId = this.hint ? `${this.id}-hint` : undefined;
    const fill = this.dual ? { left: `${this.pct(a)}%`, width: `${this.pct(b) - this.pct(a)}%` } : { left: '0%', width: `${this.pct(b)}%` };
    const valueText = this.dual ? `${this.fmt(a)} – ${this.fmt(b)}` : this.fmt(b);
    const input = (which: 0 | 1, v: number, name: string) => (
      <input
        id={which === 1 || !this.dual ? `${this.id}-input` : `${this.id}-from`}
        class={{ 'sami-range__input': true, 'is-top': this.dual && which === 0 && a >= this.max - (this.max - this.min) * 0.02 }}
        type="range"
        min={this.min}
        max={this.max}
        step={this.step}
        value={String(v)}
        name={this.name}
        disabled={this.disabled}
        aria-labelledby={this.dual ? undefined : labelId}
        aria-label={this.dual ? `${this.label ? this.label + ': ' : ''}${name}` : undefined}
        aria-valuetext={this.fmt(v)}
        aria-describedby={hintId}
        onInput={(ev: Event) => this.update(which, (ev.target as HTMLInputElement).value, false)}
        onChange={(ev: Event) => this.update(which, (ev.target as HTMLInputElement).value, true)}
      />
    );
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-range': true, 'sami-range--dual': this.dual, 'sami-field--disabled': this.disabled }}>
          {this.label || this.showValue ? (
            <div class="sami-range__head">
              {this.label ? (
                this.dual ? (
                  <span id={labelId} class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }}>
                    {this.label}
                  </span>
                ) : (
                  <label id={labelId} class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={`${this.id}-input`}>
                    {this.label}
                  </label>
                )
              ) : null}
              {this.showValue ? (
                <output class="sami-range__value" htmlFor={this.dual ? `${this.id}-from ${this.id}-input` : `${this.id}-input`} aria-live="off">
                  {valueText}
                </output>
              ) : null}
            </div>
          ) : null}
          <div class="sami-range__track-wrap">
            <span class="sami-range__track" aria-hidden="true">
              <span class="sami-range__fill" style={fill}></span>
            </span>
            {this.dual ? input(0, a, t('rangeFrom')) : null}
            {input(1, b, t('rangeTo'))}
          </div>
          {this.showLimits ? (
            <div class="sami-range__limits" aria-hidden="true">
              <span>{this.fmt(this.min)}</span>
              <span>{this.fmt(this.max)}</span>
            </div>
          ) : null}
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}
