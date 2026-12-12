import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Estado vacío que enseña la interfaz: dice qué pasó y cuál es el siguiente paso.
 *
 * @slot - Acciones (p. ej. "Limpiar búsqueda", "Nuevo informe").
 */
@Component({
  tag: 'sami-empty-state',
  styleUrl: 'empty-state.scss',
})
export class EmptyState {
  /** Icono. */
  @Prop() icon: string = 'inbox';

  /** Titular corto. */
  @Prop() heading: string = '';

  /** Explicación y siguiente paso. */
  @Prop() description?: string;

  /** compact: dentro de tablas, gráficos y paneles pequeños. */
  @Prop() size: 'md' | 'compact' = 'md';

  render() {
    return (
      <Host>
        <div class={`sami-empty sami-empty--${this.size}`} role="status">
          <span class="sami-empty__icon" aria-hidden="true">
            <sami-icon name={this.icon} size={this.size === 'compact' ? 18 : 22}></sami-icon>
          </span>
          {this.heading ? <p class="sami-empty__heading">{this.heading}</p> : null}
          {this.description ? <p class="sami-empty__desc">{this.description}</p> : null}
          <div class="sami-empty__actions">
            <slot></slot>
          </div>
        </div>
      </Host>
    );
  }
}
