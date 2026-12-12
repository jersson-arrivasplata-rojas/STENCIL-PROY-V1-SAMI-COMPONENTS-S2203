import { Component, h, Host, Prop } from '@stencil/core';

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

/**
 * Etiqueta de estado o contador. El color nunca va solo: el texto (y opcionalmente
 * el punto o el icono) nombra el estado.
 *
 * @slot - Texto de la etiqueta.
 */
@Component({
  tag: 'sami-badge',
  styleUrl: 'badge.scss',
})
export class Badge {
  /** Tono semántico. */
  @Prop({ reflect: true }) tone: Tone = 'neutral';

  /** soft (fondo tenue), solid (contadores) u outline. */
  @Prop({ reflect: true }) variant: 'soft' | 'solid' | 'outline' = 'soft';

  /** Muestra un punto de estado antes del texto. */
  @Prop() dot: boolean = false;

  /** Icono opcional antes del texto. */
  @Prop() icon?: string;

  /** Tamaño. */
  @Prop({ reflect: true }) size: 'sm' | 'md' = 'md';

  /** Forma: píldora (por defecto) o esquinas rectas para etiquetas de categoría. */
  @Prop() shape: 'pill' | 'square' = 'pill';

  render() {
    return (
      <Host>
        <span class={`sami-badge sami-badge--${this.tone} sami-badge--${this.variant} sami-badge--${this.size} sami-badge--${this.shape}`}>
          {this.dot ? <span class="sami-badge__dot" aria-hidden="true"></span> : null}
          {this.icon ? <sami-icon name={this.icon} size={12}></sami-icon> : null}
          <slot></slot>
        </span>
      </Host>
    );
  }
}
