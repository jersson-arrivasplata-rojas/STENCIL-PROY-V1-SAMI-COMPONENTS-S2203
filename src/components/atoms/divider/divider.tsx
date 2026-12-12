import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Separador entre bloques: una línea, o una línea con texto en medio
 * («o», «Hoy», «Mensajes nuevos»). En vertical separa elementos de una fila.
 */
@Component({
  tag: 'sami-divider',
  styleUrl: 'divider.scss',
})
export class Divider {
  /** Texto en medio de la línea (solo en horizontal). */
  @Prop() label?: string;

  /** Orientación. */
  @Prop({ reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';

  /** Espacio antes y después: none, sm (8 px), md (16 px) o lg (24 px). */
  @Prop() spacing: 'none' | 'sm' | 'md' | 'lg' = 'md';

  /** Posición del texto. */
  @Prop() align: 'start' | 'center' | 'end' = 'center';

  render() {
    const vertical = this.orientation === 'vertical';
    const text = !vertical && this.label ? this.label : '';
    const cls = {
      'sami-divider': true,
      [`sami-divider--${this.orientation}`]: true,
      [`sami-divider--space-${this.spacing}`]: true,
      [`sami-divider--${this.align}`]: !!text,
      'sami-divider--label': !!text,
    };
    return (
      <Host>
        <div class={cls} role="separator" aria-orientation={this.orientation} aria-label={text || undefined}>
          {text ? (
            <span class="sami-divider__label" aria-hidden="true">
              {text}
            </span>
          ) : null}
        </div>
      </Host>
    );
  }
}
