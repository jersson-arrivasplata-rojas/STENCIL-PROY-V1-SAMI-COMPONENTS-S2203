import { Component, h, Host, Prop } from '@stencil/core';
import { formatDate, parseISODate } from '../../../utils/date';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de artículo, noticia o entrada de blog: imagen, categoría, fecha
 * (formateada con Intl en el idioma de la página), tiempo de lectura, extracto,
 * etiquetas y autor. Un único enlace (en el título) cubre toda la tarjeta.
 */
@Component({
  tag: 'sami-post-card',
  styleUrl: 'post-card.scss',
})
export class PostCard {
  /** Título del artículo. */
  @Prop() heading: string = '';

  /** Destino del artículo. */
  @Prop() href?: string;

  /** Imagen de portada (URL); decorativa. */
  @Prop() image?: string;

  /** Categoría o sección («Arquitectura», «Derecho de familia»). */
  @Prop() category?: string;

  /** Fecha de publicación (ISO `2026-03-14`). */
  @Prop() date?: string;

  /** Minutos de lectura. */
  @Prop() readTime?: number;

  /** Extracto (2–3 líneas; se recorta con puntos suspensivos). */
  @Prop() excerpt?: string;

  /** Etiquetas: array o JSON `["Stencil", "Accesibilidad"]`. */
  @Prop() tags: string | string[] = [];

  /** Autor. */
  @Prop() author?: string;

  /** `vertical` (rejilla) u `horizontal` (lista). */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  /** Nivel del título. */
  @Prop() level: 2 | 3 | 4 = 3;

  render() {
    const tags = parseJson<string[]>(this.tags, []);
    const href = safeUrl(this.href);
    const img = safeUrl(this.image, { images: true });
    const d = parseISODate(this.date);
    const level = [2, 3, 4].indexOf(Number(this.level)) >= 0 ? Number(this.level) : 3;
    const Tag = `h${level}` as any;
    const mins = Number(this.readTime);
    return (
      <Host>
        <article class={{ 'sami-post': true, [`sami-post--${this.layout}`]: true, 'sami-post--link': !!href }}>
          {img ? (
            <div class="sami-post__media">
              <img src={img} alt="" loading="lazy" decoding="async" />
            </div>
          ) : null}
          <div class="sami-post__body">
            {this.category || d || mins > 0 ? (
              <p class="sami-post__meta">
                {this.category ? <span class="sami-post__cat">{this.category}</span> : null}
                {d ? <time dateTime={this.date}>{formatDate(d, 'medium')}</time> : null}
                {mins > 0 ? <span>{t('postReadTime', { n: Math.round(mins) })}</span> : null}
              </p>
            ) : null}
            <Tag class="sami-post__title">
              {href ? (
                <a class="sami-post__link" href={href}>
                  {this.heading}
                </a>
              ) : (
                this.heading
              )}
            </Tag>
            {this.excerpt ? <p class="sami-post__excerpt">{this.excerpt}</p> : null}
            {tags.length ? (
              <ul class="sami-post__tags" aria-label={t('tags')}>
                {tags.map(x => (
                  <li>{x}</li>
                ))}
              </ul>
            ) : null}
            {this.author ? <p class="sami-post__author">{t('postBy', { name: this.author })}</p> : null}
          </div>
        </article>
      </Host>
    );
  }
}
