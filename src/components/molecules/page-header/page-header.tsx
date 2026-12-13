import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Encabezado de página: migas, antetítulo, título (h1), descripción y acciones a la derecha.
 * Úsalo una vez por página, al principio del contenido.
 *
 * @slot breadcrumbs - Migas de pan sobre el título (`sami-breadcrumbs`).
 * @slot actions - Botones de la página (la acción principal al final).
 * @slot - Contenido bajo la descripción: una descripción con enlaces o código, metadatos, contadores, botones.
 */
@Component({
  tag: 'sami-page-header',
  styleUrl: 'page-header.scss',
})
export class PageHeader {
  /** Título de la página. */
  @Prop() heading: string = '';

  /** Descripción (máx. ~65 caracteres por línea). Si lleva enlaces o código, ponla en el slot. */
  @Prop() description?: string;

  /** Antetítulo sobre el título: sección, categoría o versión («Componentes · Formularios»). */
  @Prop() eyebrow?: string;

  /** Icono del antetítulo (nombre de sami-icon). */
  @Prop() eyebrowIcon?: string;

  /** id del título, para enlazarlo (`#…`) o para `aria-labelledby` de la sección que lo contiene. */
  @Prop() headingId?: string;

  /** Tamaño del título: `lg` (por defecto) o `md`, más contenido, para páginas de una guía. */
  @Prop({ reflect: true }) size: 'md' | 'lg' = 'lg';

  render() {
    return (
      <Host>
        <div class="sami-page-header__crumbs">
          <slot name="breadcrumbs"></slot>
        </div>
        <div class="sami-page-header">
          <div class="sami-page-header__text">
            {this.eyebrow ? (
              <p class="sami-page-header__eyebrow">
                {this.eyebrowIcon ? <sami-icon name={this.eyebrowIcon} size={14} aria-hidden="true"></sami-icon> : null}
                {this.eyebrow}
              </p>
            ) : null}
            <h1 class="sami-page-header__title" id={this.headingId || undefined}>
              {this.heading}
            </h1>
            {this.description ? <p class="sami-page-header__desc">{this.description}</p> : null}
            <div class="sami-page-header__extra">
              <slot></slot>
            </div>
          </div>
          <div class="sami-page-header__actions">
            <slot name="actions"></slot>
          </div>
        </div>
      </Host>
    );
  }
}
