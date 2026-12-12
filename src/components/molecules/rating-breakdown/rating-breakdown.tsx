import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface RatingCategory {
  label: string;
  /** Media de la categoría (sobre `scale`). */
  value: number;
  icon?: string;
}

/**
 * Resumen de reseñas: la media grande, cuántas hay, el reparto por
 * estrellas (barras 5 → 1) y la media de cada aspecto (limpieza, ubicación,
 * relación calidad-precio…). Cada barra tiene su texto para lectores de pantalla.
 */
@Component({
  tag: 'sami-rating-breakdown',
  styleUrl: 'rating-breakdown.scss',
})
export class RatingBreakdown {
  /** Media general (se calcula del reparto si falta). */
  @Prop() average?: number;

  /**
   * Reparto: `{ "5": 820, "4": 120, "3": 30, "2": 8, "1": 4 }` o, como lista,
   * de 5 a 1 estrellas: `[820, 120, 30, 8, 4]` (objeto, array o JSON).
   */
  @Prop() distribution: string | Record<string, number> | number[] = {};

  /** Medias por aspecto (array o JSON). */
  @Prop() categories: string | RatingCategory[] = [];

  /** Escala de las medias (5 o 10). */
  @Prop() scale: number = 5;

  /** Título (por defecto, «Reseñas»). */
  @Prop() heading?: string;

  render() {
    const raw = parseJson<Record<string, number> | number[]>(this.distribution, {});
    const dist: Record<string, number> = Array.isArray(raw) ? Object.fromEntries(raw.slice(0, 5).map((n, i) => [String(5 - i), n])) : raw;
    const stars = [5, 4, 3, 2, 1];
    const total = stars.reduce((s, k) => s + (Number(dist[k]) || 0), 0);
    const avg = this.average != null ? Number(this.average) : total ? stars.reduce((s, k) => s + k * (Number(dist[k]) || 0), 0) / total : 0;
    const cats = parseJson<RatingCategory[]>(this.categories, []);
    const loc = getLocale();
    const f1 = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
    const nf = new Intl.NumberFormat(loc);
    const scale = this.scale === 10 ? 10 : 5;
    return (
      <Host>
        <section class="sami-rbd" aria-label={this.heading || t('reviews')}>
          <div class="sami-rbd__summary">
            <p class="sami-rbd__avg">
              <sami-icon name="star" size={22}></sami-icon>
              <span>{f1.format(avg)}</span>
            </p>
            <p class="sami-rbd__total">{t('reviewsCount', { n: nf.format(total) })}</p>
          </div>
          {total ? (
            <ul class="sami-rbd__bars" aria-label={t('ratingDistribution')}>
              {stars.map(k => {
                const n = Number(dist[k]) || 0;
                const pct = total ? (n / total) * 100 : 0;
                return (
                  <li class="sami-rbd__bar">
                    <span class="sami-rbd__k" aria-hidden="true">
                      {k}
                    </span>
                    <span class="sami-rbd__track" aria-hidden="true">
                      <span class="sami-rbd__fill" style={{ width: `${pct}%` }}></span>
                    </span>
                    <span class="sami-rbd__n" aria-hidden="true">
                      {nf.format(n)}
                    </span>
                    <span class="sami-visually-hidden">{t('ratingBarLabel', { k, n: nf.format(n), pct: Math.round(pct) })}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {cats.length ? (
            <ul class="sami-rbd__cats">
              {cats.map(c => {
                const v = Math.max(0, Math.min(scale, Number(c.value) || 0));
                return (
                  <li class="sami-rbd__cat">
                    <span class="sami-rbd__cat-label">
                      {c.icon ? <sami-icon name={c.icon} size={16}></sami-icon> : null}
                      {c.label}
                    </span>
                    <span class="sami-rbd__cat-track" aria-hidden="true">
                      <span class="sami-rbd__cat-fill" style={{ width: `${(v / scale) * 100}%` }}></span>
                    </span>
                    <span class="sami-rbd__cat-v">
                      <span class="sami-visually-hidden">{t('scoreOf', { score: f1.format(v), scale })}</span>
                      <span aria-hidden="true">{f1.format(v)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      </Host>
    );
  }
}
