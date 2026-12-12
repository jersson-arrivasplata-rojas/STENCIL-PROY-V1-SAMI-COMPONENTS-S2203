import { Component, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Botón de la cuenta para la barra superior: avatar, nombre, cargo y flecha.
 * Se usa como disparador de un menú: `<sami-popover><sami-account-button slot="trigger" …>`.
 * En pantallas estrechas (o con `compact`) solo se ve el avatar.
 */
@Component({
  tag: 'sami-account-button',
  styleUrl: 'account-button.scss',
})
export class AccountButton {
  /** Nombre de la persona. */
  @Prop() name!: string;

  /** Segunda línea: cargo, correo o espacio de trabajo. */
  @Prop() description?: string;

  /** Foto (si no, iniciales). */
  @Prop() src?: string;

  /** Estado de presencia del avatar. */
  @Prop() status?: 'online' | 'away' | 'busy' | 'offline';

  /** Solo el avatar, a cualquier ancho. */
  @Prop({ reflect: true }) compact: boolean = false;

  /** Nombre accesible. Por defecto «Cuenta de {nombre}». */
  @Prop() label?: string;

  render() {
    return (
      <Host>
        <button type="button" class="sami-account" aria-label={this.label || t('accountOf', { name: this.name })}>
          <sami-avatar name={this.name} src={this.src} size={32} status={this.status} decorative></sami-avatar>
          <span class="sami-account__text" aria-hidden="true">
            <span class="sami-account__name">{this.name}</span>
            {this.description ? <span class="sami-account__desc">{this.description}</span> : null}
          </span>
          <sami-icon class="sami-account__chevron" name="chevron-down" size={14}></sami-icon>
        </button>
      </Host>
    );
  }
}
