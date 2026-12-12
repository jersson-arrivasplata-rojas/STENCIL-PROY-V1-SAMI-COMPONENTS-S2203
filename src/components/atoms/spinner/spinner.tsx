import { Component, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Indicador de carga para esperas cortas sin forma conocida (para contenido
 * con forma conocida usa sami-skeleton). Anuncia `label` a lectores de pantalla.
 */
@Component({
  tag: 'sami-spinner',
  styleUrl: 'spinner.scss',
})
export class Spinner {
  /** Tamaño: sm 16px, md 24px, lg 40px o un número en píxeles. */
  @Prop() size: 'sm' | 'md' | 'lg' | number = 'md';

  /** Forma: anillo que gira o tres puntos que laten. */
  @Prop() variant: 'ring' | 'dots' = 'ring';

  /** Color: acento, el del texto que lo rodea o apagado. */
  @Prop() tone: 'accent' | 'current' | 'muted' = 'accent';

  /** Texto para lectores de pantalla (por defecto «Cargando…»). */
  @Prop() label?: string;

  /** Muestra `label` también en pantalla, junto al indicador. */
  @Prop() showLabel: boolean = false;

  render() {
    const px = typeof this.size === 'number' || /^\d+$/.test(String(this.size)) ? Number(this.size) : { sm: 16, md: 24, lg: 40 }[this.size as string] || 24;
    const label = this.label || t('loading');
    return (
      <Host>
        <span class={`sami-spinner sami-spinner--${this.variant} sami-spinner--${this.tone}`} role="status" style={{ '--sami-spinner-size': `${px}px` }}>
          {this.variant === 'dots' ? (
            <span class="sami-spinner__dots" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </span>
          ) : (
            <span class="sami-spinner__ring" aria-hidden="true"></span>
          )}
          <span class={this.showLabel ? 'sami-spinner__label' : 'sami-visually-hidden'}>{label}</span>
        </span>
      </Host>
    );
  }
}
