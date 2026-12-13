import { Component, h, Host, Prop } from '@stencil/core';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de portada: foto a todo el ancho con el nombre encima, sobre un
 * degradado oscuro. Para destinos («Cusco», «Puno»), ciudades, colecciones o
 * categorías destacadas. Con `href` toda la tarjeta es un enlace y muestra una
 * flecha; el texto sigue siendo el nombre del enlace.
 *
 * @slot - Contenido extra sobre la foto, arriba (insignias, «Nuevo»).
 */
@Component({
  tag: 'sami-cover-card',
  styleUrl: 'cover-card.scss',
})
export class CoverCard {
  /** Nombre («Cusco»). */
  @Prop() heading!: string;

  /** Enlace de toda la tarjeta. */
  @Prop() href?: string;

  /** Foto de fondo. */
  @Prop() image?: string;

  /** Texto alternativo de la foto; vacía si es decorativa (por defecto). */
  @Prop() imageAlt: string = '';

  /** Icono antes del nombre (p. ej. `map-pin`). */
  @Prop() icon?: string;

  /** Línea pequeña sobre el nombre («Región sur»). */
  @Prop() eyebrow?: string;

  /** Línea bajo el nombre («36 servicios · 74 lugares»). */
  @Prop() description?: string;

  /** Proporción de la foto. */
  @Prop() ratio: string = '4 / 3';

  /** Muestra la flecha cuando hay enlace. */
  @Prop() arrow: boolean = true;

  /** Nivel del título. */
  @Prop() level: 2 | 3 | 4 = 3;

  render() {
    const Tag = (`h${Number(this.level) || 3}`) as any;
    const url = this.href ? safeUrl(this.href) : undefined;
    return (
      <Host>
        <article class={{ 'sami-cover': true, 'is-link': !!url }} style={{ '--sami-cover-ratio': this.ratio }}>
          {this.image ? <img class="sami-cover__img" src={this.image} alt={this.imageAlt} loading="lazy" decoding="async" /> : null}
          <div class="sami-cover__top">
            <slot></slot>
          </div>
          <div class="sami-cover__body">
            {this.eyebrow ? <p class="sami-cover__eyebrow">{this.eyebrow}</p> : null}
            <Tag class="sami-cover__title">
              {this.icon ? <sami-icon name={this.icon} size={20}></sami-icon> : null}
              {url ? (
                <a class="sami-cover__link" href={url}>
                  {this.heading}
                </a>
              ) : (
                <span>{this.heading}</span>
              )}
            </Tag>
            {this.description ? <p class="sami-cover__desc">{this.description}</p> : null}
          </div>
          {url && this.arrow ? (
            <span class="sami-cover__arrow" aria-hidden="true">
              <sami-icon name="arrow-right" size={18}></sami-icon>
            </span>
          ) : null}
        </article>
      </Host>
    );
  }
}
