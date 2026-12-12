import { Component, h, Host, Prop } from '@stencil/core';
import { safeUrl } from '../../../utils/sanitize';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Botón del sistema. Renderiza <button> o, con `href`, un <a>.
 * Estados: hover, active (scale .97), focus-visible, disabled y loading.
 *
 * @slot - Texto del botón.
 */
@Component({
  tag: 'sami-button',
  styleUrl: 'button.scss',
})
export class Button {
  /** Variante visual: primary (acción principal, una por zona), secondary, ghost, danger, danger-ghost. */
  @Prop({ reflect: true }) variant: ButtonVariant = 'secondary';

  /** Tamaño: sm (30px), md (36px), lg (44px). */
  @Prop({ reflect: true }) size: ButtonSize = 'md';

  /** Icono antes del texto (nombre de sami-icon). */
  @Prop() icon?: string;

  /** Icono después del texto. */
  @Prop() iconEnd?: string;

  /** Botón solo-icono: cuadrado. Requiere `label` para lectores de pantalla. */
  @Prop() iconOnly: boolean = false;

  /**
   * Texto del botón. Úsalo en vez de cambiar `textContent` (que borraría el botón interno).
   * En botones solo-icono es el nombre accesible y el tooltip nativo.
   */
  @Prop() label?: string;

  /** Muestra un indicador de carga, bloquea el botón y anuncia aria-busy. */
  @Prop({ reflect: true }) loading: boolean = false;

  /** Deshabilita el botón. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Convierte el botón en enlace. */
  @Prop() href?: string;

  /** Destino del enlace. */
  @Prop() target?: string;

  /** Tipo nativo del botón. */
  @Prop() type: 'button' | 'submit' | 'reset' = 'button';

  /** Ocupa todo el ancho disponible. */
  @Prop({ reflect: true }) block: boolean = false;

  /** Estado presionado (botones de alternancia, p. ej. "Destacar"). */
  @Prop() pressed?: boolean;

  /** Indica que el botón abre un menú (lo gestiona sami-popover). */
  @Prop() haspopup?: string;

  /** Forma: esquinas del sistema, píldora, o círculo (para botones solo-icono). */
  @Prop() shape: 'default' | 'pill' | 'circle' = 'default';

  render() {
    const classes = {
      'sami-btn': true,
      [`sami-btn--${this.variant}`]: true,
      [`sami-btn--${this.size}`]: true,
      'sami-btn--icon-only': this.iconOnly,
      'sami-btn--loading': this.loading,
      'sami-btn--block': this.block,
      'sami-btn--pill': this.shape === 'pill',
      'sami-btn--circle': this.shape === 'circle',
    };
    const iconSize = this.size === 'sm' ? 14 : this.size === 'lg' ? 18 : 16;
    const content = [
      this.loading ? <span class="sami-btn__spinner" aria-hidden="true"></span> : null,
      this.icon ? <sami-icon class="sami-btn__icon" name={this.icon} size={iconSize}></sami-icon> : null,
      <span class={{ 'sami-btn__label': true, 'sami-visually-hidden': this.iconOnly && !!this.label }}>
        <slot></slot>
        {this.label ? this.label : null}
      </span>,
      this.iconEnd ? <sami-icon class="sami-btn__icon" name={this.iconEnd} size={iconSize}></sami-icon> : null,
    ];

    const inactive = this.disabled || this.loading;

    if (this.href) {
      return (
        <Host>
          <a
            class={classes}
            href={safeUrl(inactive ? undefined : this.href)}
            target={this.target}
            rel={this.target === '_blank' ? 'noopener noreferrer' : undefined}
            aria-disabled={inactive ? 'true' : undefined}
            aria-busy={this.loading ? 'true' : undefined}
            title={this.iconOnly ? this.label : undefined}
          >
            {content}
          </a>
        </Host>
      );
    }
    return (
      <Host>
        <button
          class={classes}
          type={this.type}
          disabled={this.disabled}
          aria-disabled={this.loading ? 'true' : undefined}
          aria-busy={this.loading ? 'true' : undefined}
          aria-pressed={this.pressed === undefined ? undefined : String(this.pressed)}
          aria-haspopup={this.haspopup}
          title={this.iconOnly ? this.label : undefined}
          onClick={(ev: MouseEvent) => {
            if (this.loading) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
            }
          }}
        >
          {content}
        </button>
      </Host>
    );
  }
}
