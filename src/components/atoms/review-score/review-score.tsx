import { Component, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { numberFormat } from '../../../utils/format';

/**
 * Nota de reseñas: una cifra destacada (sobre 10 o sobre 5) con su valoración
 * en palabras y el número de comentarios. «9,1 · Fantástico · 1.284 comentarios».
 * La palabra sale sola según la nota (o se fija con `text`).
 */
@Component({
  tag: 'sami-review-score',
  styleUrl: 'review-score.scss',
})
export class ReviewScore {
  /** Nota. */
  @Prop() score!: number;

  /** Escala: 10 (nota con recuadro) o 5 (estrella y nota). */
  @Prop() scale: 5 | 10 = 10;

  /** Número de comentarios. */
  @Prop() reviews?: number;

  /** Valoración en palabras (por defecto, según la nota). */
  @Prop() text?: string;

  /** `inline`: todo en una línea. `stacked`: palabra y comentarios en dos líneas junto a la cifra. */
  @Prop() layout: 'inline' | 'stacked' = 'stacked';

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Oculta la valoración en palabras. */
  @Prop() hideText: boolean = false;

  private word(v10: number) {
    if (v10 >= 9.5) return t('scoreExceptional');
    if (v10 >= 9) return t('scoreSuperb');
    if (v10 >= 8.5) return t('scoreExcellent');
    if (v10 >= 8) return t('scoreVeryGood');
    if (v10 >= 7) return t('scoreGood');
    if (v10 >= 6) return t('scorePleasant');
    return t('scoreFair');
  }

  render() {
    const scale = Number(this.scale) === 5 ? 5 : 10;
    const v = Math.max(0, Math.min(scale, Number(this.score) || 0));
    const fmt = numberFormat({ minimumFractionDigits: 1, maximumFractionDigits: scale === 5 ? 2 : 1 });
    const num = fmt.format(v);
    const word = this.hideText ? '' : this.text || this.word((v / scale) * 10);
    const count = this.reviews != null ? t('reviewsCount', { n: numberFormat().format(this.reviews) }) : '';
    const sr = [t('scoreOf', { score: num, scale }), word, count].filter(Boolean).join(', ');
    return (
      <Host>
        <span class={{ 'sami-score': true, [`sami-score--${this.size}`]: true, [`sami-score--${this.layout}`]: true, [`sami-score--of${scale}`]: true }} role="img" aria-label={sr}>
          {scale === 5 ? (
            <span class="sami-score__star" aria-hidden="true">
              <sami-icon name="star" size={this.size === 'lg' ? 18 : 14}></sami-icon>
              <span class="sami-score__num">{num}</span>
            </span>
          ) : (
            <span class="sami-score__badge" aria-hidden="true">
              {num}
            </span>
          )}
          {word || count ? (
            <span class="sami-score__meta" aria-hidden="true">
              {word ? <span class="sami-score__word">{word}</span> : null}
              {count ? <span class="sami-score__count">{count}</span> : null}
            </span>
          ) : null}
        </span>
      </Host>
    );
  }
}
