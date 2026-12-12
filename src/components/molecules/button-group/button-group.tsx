import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Agrupa botones relacionados en una sola pieza (bordes unidos) con
 * role="group". Admite sami-button, sami-copy-button y sami-popover con un
 * botón dentro (botón dividido con menú).
 *
 * Para elegir una opción entre varias usa sami-segmented: este grupo es para acciones.
 *
 * @slot - Los botones.
 */
@Component({
  tag: 'sami-button-group',
  styleUrl: 'button-group.scss',
})
export class ButtonGroup {
  /** Nombre accesible del grupo (p. ej. «Formato de texto»). */
  @Prop() label?: string;

  /** Disposición. */
  @Prop({ reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';

  /** Separa los botones en lugar de unirlos. */
  @Prop({ reflect: true }) detached: boolean = false;

  render() {
    return (
      <Host role="group" aria-label={this.label} aria-orientation={this.orientation === 'vertical' ? 'vertical' : undefined}>
        <slot></slot>
      </Host>
    );
  }
}
