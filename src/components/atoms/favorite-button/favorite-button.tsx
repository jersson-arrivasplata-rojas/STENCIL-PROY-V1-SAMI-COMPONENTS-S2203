import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Botón «Guardar en favoritos» (corazón). Es un botón de alternar
 * (`aria-pressed`): al marcarlo, el corazón se rellena con un pequeño latido.
 * `overlay` lo prepara para ir sobre una foto (fondo translúcido).
 */
@Component({
  tag: 'sami-favorite-button',
  styleUrl: 'favorite-button.scss',
})
export class FavoriteButton {
  /** Marcado. */
  @Prop({ mutable: true, reflect: true }) pressed: boolean = false;

  /** Nombre accesible (p. ej. «Guardar Tour a Machu Picchu»). Por defecto «Guardar en favoritos». */
  @Prop() label?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Estilo para ir encima de una imagen. */
  @Prop({ reflect: true }) overlay: boolean = false;

  /** Muestra el texto junto al icono («Guardar» / «Guardado»). */
  @Prop() showLabel: boolean = false;

  @Prop() disabled: boolean = false;

  @State() pop = false;

  /** Al cambiar; detalle: marcado. */
  @Event() samiChange: EventEmitter<boolean>;

  private toggle = (ev: MouseEvent) => {
    // Suele ir dentro de una tarjeta enlazada: el clic no debe navegar
    ev.preventDefault();
    ev.stopPropagation();
    if (this.disabled) return;
    this.pressed = !this.pressed;
    this.pop = this.pressed;
    this.samiChange.emit(this.pressed);
  };

  render() {
    const px = this.size === 'sm' ? 16 : this.size === 'lg' ? 22 : 18;
    const name = this.label || t('favoriteSave');
    return (
      <Host>
        <button
          type="button"
          class={{ 'sami-fav': true, [`sami-fav--${this.size}`]: true, 'is-pop': this.pop, 'has-label': this.showLabel }}
          aria-pressed={this.pressed ? 'true' : 'false'}
          aria-label={this.showLabel ? undefined : name}
          title={this.showLabel ? undefined : name}
          disabled={this.disabled}
          onClick={this.toggle}
          onAnimationEnd={() => (this.pop = false)}
        >
          <svg class="sami-fav__icon" width={px} height={px} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.8 4 7.4 4c2 0 3.5 1.1 4.6 2.6C13.1 5.1 14.6 4 16.6 4c3.6 0 5.8 3.6 4.6 7.1-1.7 4.8-9.2 9.4-9.2 9.4z" />
          </svg>
          {this.showLabel ? <span class="sami-fav__text">{this.pressed ? t('favoriteSaved') : t('favoriteSaveShort')}</span> : null}
        </button>
      </Host>
    );
  }
}
