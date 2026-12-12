import { Component, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Botón de cerrar (×) para paneles, avisos o chips propios. Solo icono, con
 * nombre accesible y área táctil de 32px como mínimo. El clic es el nativo.
 */
@Component({
  tag: 'sami-close-button',
  styleUrl: 'close-button.scss',
})
export class CloseButton {
  /** Nombre accesible (por defecto «Cerrar»). Concreta si hay varios: «Cerrar aviso». */
  @Prop() label?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Para fondos oscuros o de acento. */
  @Prop() inverse: boolean = false;

  /** Deshabilitado. */
  @Prop({ reflect: true }) disabled: boolean = false;

  render() {
    const icon = { sm: 14, md: 16, lg: 20 }[this.size] || 16;
    return (
      <Host>
        <button type="button" class={{ 'sami-close': true, [`sami-close--${this.size}`]: true, 'sami-close--inverse': this.inverse }} aria-label={this.label || t('close')} disabled={this.disabled}>
          <sami-icon name="x" size={icon}></sami-icon>
        </button>
      </Host>
    );
  }
}
