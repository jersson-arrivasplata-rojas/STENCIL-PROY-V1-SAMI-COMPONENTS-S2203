import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Encabezado de página: título (h1), descripción y acciones a la derecha.
 *
 * @slot actions - Botones de la página (la acción principal al final).
 * @slot - Contenido bajo la descripción (metadatos, contadores).
 */
@Component({
  tag: 'sami-page-header',
  styleUrl: 'page-header.scss',
})
export class PageHeader {
  /** Título de la página. */
  @Prop() heading: string = '';

  /** Descripción (máx. ~65 caracteres por línea). */
  @Prop() description?: string;

  render() {
    return (
      <Host>
        <div class="sami-page-header">
          <div class="sami-page-header__text">
            <h1 class="sami-page-header__title">{this.heading}</h1>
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
