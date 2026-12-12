import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { getLocale, t } from '../../../../utils/i18n';

const STAR = 'M12 2.5l2.94 5.96 6.56.95-4.75 4.63 1.12 6.54L12 17.49l-5.87 3.09 1.12-6.54L2.5 9.41l6.56-.95L12 2.5z';

/**
 * Valoración con estrellas.
 * - Editable: grupo de radios nativos (flechas para cambiar, como cualquier
 *   radio). Pulsar la estrella elegida, o Supr/Retroceso, la quita (`clearable`).
 * - `readonly`: imagen con texto alternativo («4,5 de 5») y medias estrellas.
 */
@Component({
  tag: 'sami-rating',
  styleUrl: 'rating.scss',
})
export class Rating {
  /** Etiqueta (pregunta o criterio). */
  @Prop() label?: string;

  /** Oculta la etiqueta visible. */
  @Prop() hideLabel: boolean = false;

  /** Valor (0 = sin valorar). En `readonly` admite decimales. */
  @Prop({ mutable: true, reflect: true }) value: number = 0;

  /** Número de estrellas. */
  @Prop() max: number = 5;

  /** Solo lectura (muestra un promedio). */
  @Prop() readonly: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Permite quitar la valoración. */
  @Prop() clearable: boolean = true;

  /** Muestra el número junto a las estrellas. */
  @Prop() showValue: boolean = false;

  /** Texto tras el número en `readonly` (p. ej. «(128 reseñas)»). */
  @Prop() caption?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Nombre para formularios. */
  @Prop() name?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Se emite al cambiar; detalle: el nuevo valor (0 al quitar). */
  @Event() samiChange: EventEmitter<number>;

  @State() hover = 0;

  private id = uniqueId('sami-rating');

  private set(v: number) {
    if (this.disabled || this.readonly) return;
    this.value = v;
    this.samiChange.emit(v);
  }

  private num(v: number): string {
    try {
      return new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1 }).format(v);
    } catch (e) {
      return String(v);
    }
  }

  private starLabel(n: number): string {
    const rule = typeof Intl.PluralRules === 'function' ? new Intl.PluralRules(getLocale()).select(n) : n === 1 ? 'one' : 'other';
    return t(rule === 'one' ? 'starOne' : 'starOther', { n });
  }

  private star(fill: number) {
    // fill: 0..1 — capa rellena recortada sobre la vacía (medias estrellas)
    return (
      <span class="sami-rating__star" aria-hidden="true">
        <svg viewBox="0 0 24 24" class="sami-rating__empty">
          <path d={STAR}></path>
        </svg>
        {fill > 0 ? (
          <span class="sami-rating__fill" style={{ width: `${Math.round(fill * 100)}%` }}>
            <svg viewBox="0 0 24 24">
              <path d={STAR}></path>
            </svg>
          </span>
        ) : null}
      </span>
    );
  }

  render() {
    const max = Math.max(1, Math.round(this.max));
    const value = Math.max(0, Math.min(max, Number(this.value) || 0));
    const stars = Array.from({ length: max }, (_, i) => i + 1);
    const cls = { 'sami-rating': true, [`sami-rating--${this.size}`]: true, 'is-readonly': this.readonly, 'is-disabled': this.disabled };

    if (this.readonly) {
      const alt = `${this.label ? this.label + ': ' : ''}${t('ratingValue', { n: this.num(value), max })}`;
      return (
        <Host>
          <span class={cls}>
            <span class="sami-rating__stars" role="img" aria-label={alt}>
              {stars.map(n => this.star(Math.max(0, Math.min(1, value - (n - 1)))))}
            </span>
            {this.showValue ? (
              <span class="sami-rating__value" aria-hidden="true">
                {this.num(value)}
              </span>
            ) : null}
            {this.caption ? <span class="sami-rating__caption">{this.caption}</span> : null}
          </span>
        </Host>
      );
    }

    const shown = this.hover || value;
    const hintId = this.hint ? `${this.id}-hint` : undefined;
    return (
      <Host>
        <fieldset class={cls} disabled={this.disabled} aria-describedby={hintId}>
          {this.label ? <legend class={{ 'sami-field__label': true, 'sami-rating__legend': true, 'sami-visually-hidden': this.hideLabel }}>{this.label}</legend> : null}
          <span class="sami-rating__row">
            <span class="sami-rating__stars" onPointerLeave={() => (this.hover = 0)}>
              {stars.map(n => (
                <label class={{ 'sami-rating__option': true, 'is-on': n <= shown, 'is-preview': this.hover > 0 }} onPointerEnter={() => !this.disabled && (this.hover = n)}>
                  <input
                    class="sami-rating__input"
                    type="radio"
                    name={this.name || this.id}
                    value={String(n)}
                    checked={n === value}
                    aria-label={this.starLabel(n)}
                    onChange={() => this.set(n)}
                    onClick={() => {
                      // Clic en la estrella ya elegida: la quita
                      if (this.clearable && n === value && this.lastValue === value) this.set(0);
                      this.lastValue = this.value;
                    }}
                    onPointerDown={() => (this.lastValue = value)}
                    onKeyDown={(ev: KeyboardEvent) => {
                      if (this.clearable && (ev.key === 'Delete' || ev.key === 'Backspace')) {
                        ev.preventDefault();
                        this.set(0);
                      }
                    }}
                  />
                  {this.star(n <= shown ? 1 : 0)}
                </label>
              ))}
            </span>
            {this.showValue ? (
              <span class="sami-rating__value" aria-live="polite">
                {value ? t('ratingValue', { n: this.num(value), max }) : ''}
              </span>
            ) : null}
          </span>
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
        </fieldset>
      </Host>
    );
  }

  /** Valor antes del clic, para distinguir «elegir» de «volver a pulsar para quitar». */
  private lastValue = -1;
}
