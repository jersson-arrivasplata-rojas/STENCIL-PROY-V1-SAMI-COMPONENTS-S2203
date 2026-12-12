import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Comparador «antes / después»: dos imágenes superpuestas y un divisor que se
 * arrastra (o se mueve con las flechas, Inicio y Fin) para descubrir una u otra.
 * El divisor es un `input type="range"` nativo, así que funciona con teclado,
 * lectores de pantalla y táctil sin código extra.
 */
@Component({
  tag: 'sami-compare-slider',
  styleUrl: 'compare-slider.scss',
})
export class CompareSlider {
  /** Imagen «antes» (a la izquierda). */
  @Prop() beforeSrc!: string;

  /** Imagen «después» (a la derecha). */
  @Prop() afterSrc!: string;

  /** Texto alternativo de la imagen «antes». */
  @Prop() beforeAlt: string = '';

  /** Texto alternativo de la imagen «después». */
  @Prop() afterAlt: string = '';

  /** Etiqueta visible sobre «antes» (vacío: la traducción de «Antes»). */
  @Prop() beforeLabel?: string;

  /** Etiqueta visible sobre «después». */
  @Prop() afterLabel?: string;

  /** Posición del divisor, 0–100. */
  @Prop({ mutable: true, reflect: true }) value: number = 50;

  /** Proporción del marco. */
  @Prop() ratio: string = '16 / 9';

  /** Oculta las etiquetas «Antes» y «Después». */
  @Prop() hideLabels: boolean = false;

  /** Nombre accesible del control (por defecto «Comparar antes y después»). */
  @Prop() label?: string;

  /** Al mover el divisor; detalle: posición 0–100. */
  @Event() samiChange: EventEmitter<number>;

  private id = uniqueId('sami-cmp');

  private onInput = (ev: Event) => {
    const v = Number((ev.target as HTMLInputElement).value);
    this.value = Math.max(0, Math.min(100, isFinite(v) ? v : 50));
    this.samiChange.emit(this.value);
  };

  render() {
    const v = Math.max(0, Math.min(100, Number(this.value) || 0));
    const bl = this.beforeLabel || t('before');
    const al = this.afterLabel || t('after');
    return (
      <Host>
        <div class="sami-compare" style={{ aspectRatio: this.ratio, '--sami-compare-pos': `${v}%` }}>
          <img class="sami-compare__img sami-compare__img--after" src={this.afterSrc} alt={this.afterAlt} decoding="async" />
          <div class="sami-compare__before" aria-hidden={this.beforeAlt ? undefined : 'true'}>
            <img class="sami-compare__img" src={this.beforeSrc} alt={this.beforeAlt} decoding="async" />
          </div>
          {!this.hideLabels ? (
            <span class="sami-compare__tag sami-compare__tag--before" aria-hidden="true">
              {bl}
            </span>
          ) : null}
          {!this.hideLabels ? (
            <span class="sami-compare__tag sami-compare__tag--after" aria-hidden="true">
              {al}
            </span>
          ) : null}
          <input
            id={this.id}
            class="sami-compare__range"
            type="range"
            min="0"
            max="100"
            step="1"
            value={String(v)}
            aria-label={this.label || t('compareImages')}
            aria-valuetext={t('compareValue', { before: bl, a: Math.round(v), after: al, b: Math.round(100 - v) })}
            onInput={this.onInput}
          />
          <span class="sami-compare__divider" aria-hidden="true">
            <span class="sami-compare__handle">
              <sami-icon name="chevron-left" size={16}></sami-icon>
              <sami-icon name="chevron-right" size={16}></sami-icon>
            </span>
          </span>
        </div>
      </Host>
    );
  }
}
