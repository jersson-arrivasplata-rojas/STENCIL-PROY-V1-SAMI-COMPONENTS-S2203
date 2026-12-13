import { Component, Element, h, Host, Prop } from '@stencil/core';
import { hostChildren } from '../../../utils/slots';

/**
 * Encabezado de una sección de sitio web: antetítulo, título (h2 por defecto),
 * descripción y acciones. Para el título de la página de una app usa
 * sami-page-header; para la portada, sami-hero.
 *
 * @slot actions - Enlaces o botones junto al encabezado («Ver todos»).
 * @slot - Contenido extra bajo la descripción.
 */
@Component({
  tag: 'sami-section-heading',
  styleUrl: 'section-heading.scss',
})
export class SectionHeading {
  @Element() host: HTMLElement;

  /** Antetítulo corto sobre el título («Servicios», «Blog»). */
  @Prop() eyebrow?: string;

  /** Título de la sección. */
  @Prop() heading: string = '';

  /** Texto de apoyo bajo el título. */
  @Prop() description?: string;

  /** id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. */
  @Prop() headingId?: string;

  /** Nivel del título (2–4) para respetar la jerarquía de la página. */
  @Prop() level: 2 | 3 | 4 = 2;

  /** Alineación. */
  @Prop({ reflect: true }) align: 'start' | 'center' = 'start';

  private hasActions = false;

  componentWillLoad() {
    this.hasActions = hostChildren(this.host).some(c => c.getAttribute('slot') === 'actions');
  }

  render() {
    const level = [2, 3, 4].indexOf(Number(this.level)) >= 0 ? Number(this.level) : 2;
    const Tag = `h${level}` as any;
    return (
      <Host>
        <header class={{ 'sami-sh': true, [`sami-sh--${this.align}`]: true, 'sami-sh--actions': this.hasActions }}>
          <div class="sami-sh__text">
            {this.eyebrow ? <p class="sami-sh__eyebrow">{this.eyebrow}</p> : null}
            <Tag class="sami-sh__title" id={this.headingId || undefined}>
              {this.heading}
            </Tag>
            {this.description ? <p class="sami-sh__desc">{this.description}</p> : null}
            <slot></slot>
          </div>
          {this.hasActions ? (
            <div class="sami-sh__actions">
              <slot name="actions"></slot>
            </div>
          ) : null}
        </header>
      </Host>
    );
  }
}
