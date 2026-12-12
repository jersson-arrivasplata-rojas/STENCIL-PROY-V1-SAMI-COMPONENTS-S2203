import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de servicio, característica o sector: número de orden («01»),
 * icono o imagen, título, descripción, viñetas, insignia y un enlace.
 * Con `href`, toda la tarjeta es clicable (un solo enlace, en el título).
 *
 * @slot - Contenido extra al final (precio, botones propios).
 */
@Component({
  tag: 'sami-feature-card',
  styleUrl: 'feature-card.scss',
})
export class FeatureCard {
  /** Título. */
  @Prop() heading: string = '';

  /** Descripción corta. */
  @Prop() description?: string;

  /** Número de orden visible («01», «02»…). */
  @Prop() number?: string;

  /** Icono (nombre de sami-icon). */
  @Prop() icon?: string;

  /** Imagen superior (URL); decorativa. */
  @Prop() image?: string;

  /** Viñetas: array o JSON `["Planos", "Montaje"]`. */
  @Prop() items: string | string[] = [];

  /** Insignia junto al título («Nuevo», «Popular»). */
  @Prop() badge?: string;

  /** Destino: convierte la tarjeta en enlace. */
  @Prop() href?: string;

  /** Texto del enlace visible al pie (por defecto «Ver más»). */
  @Prop() linkLabel?: string;

  /** Nivel del título. */
  @Prop() level: 2 | 3 | 4 = 3;

  /** Aspecto. */
  @Prop({ reflect: true }) variant: 'outline' | 'filled' | 'plain' = 'outline';

  render() {
    const items = parseJson<string[]>(this.items, []);
    const href = safeUrl(this.href);
    const img = safeUrl(this.image, { images: true });
    const level = [2, 3, 4].indexOf(Number(this.level)) >= 0 ? Number(this.level) : 3;
    const Tag = `h${level}` as any;
    return (
      <Host>
        <article class={{ 'sami-feature': true, [`sami-feature--${this.variant}`]: true, 'sami-feature--link': !!href }}>
          {img ? (
            <div class="sami-feature__media">
              <img src={img} alt="" loading="lazy" decoding="async" />
            </div>
          ) : null}
          <div class="sami-feature__body">
            {this.number || this.icon ? (
              <div class="sami-feature__top">
                {this.icon ? (
                  <span class="sami-feature__icon" aria-hidden="true">
                    <sami-icon name={this.icon} size={22}></sami-icon>
                  </span>
                ) : null}
                {this.number ? (
                  <span class="sami-feature__num" aria-hidden="true">
                    {this.number}
                  </span>
                ) : null}
              </div>
            ) : null}
            <Tag class="sami-feature__title">
              {href ? (
                <a class="sami-feature__link" href={href}>
                  {this.heading}
                </a>
              ) : (
                this.heading
              )}
              {this.badge ? <span class="sami-feature__badge">{this.badge}</span> : null}
            </Tag>
            {this.description ? <p class="sami-feature__desc">{this.description}</p> : null}
            {items.length ? (
              <ul class="sami-feature__list">
                {items.map(it => (
                  <li>
                    <sami-icon name="check" size={14}></sami-icon>
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <slot></slot>
            {href ? (
              <span class="sami-feature__more" aria-hidden="true">
                {this.linkLabel || t('featureMore')}
                <sami-icon name="arrow-right" size={14}></sami-icon>
              </span>
            ) : null}
          </div>
        </article>
      </Host>
    );
  }
}
