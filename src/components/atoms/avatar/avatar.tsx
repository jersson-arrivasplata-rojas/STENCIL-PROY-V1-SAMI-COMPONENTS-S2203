import { Component, h, Host, Prop, State } from '@stencil/core';
import { initials } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Avatar con imagen o iniciales. Si la imagen falla, cae a las iniciales.
 */
@Component({
  tag: 'sami-avatar',
  styleUrl: 'avatar.scss',
})
export class Avatar {
  /** Nombre de la persona: genera las iniciales y el texto alternativo. */
  @Prop() name: string = '';

  /** URL de la imagen. */
  @Prop() src?: string;

  /** Tamaño en px. */
  @Prop() size: number = 32;

  /** Estado de presencia. */
  @Prop() status?: 'online' | 'away' | 'busy' | 'offline';

  /** Forma: círculo o cuadrado redondeado (organizaciones). */
  @Prop() shape: 'circle' | 'square' = 'circle';

  /** Decorativo: cuando el nombre ya aparece al lado. */
  @Prop() decorative: boolean = false;

  @State() failed = false;

  private statusLabel() {
    return this.status ? t(`status_${this.status}`) : '';
  }

  render() {
    const showImg = this.src && !this.failed;
    const label = this.decorative ? undefined : [this.name, this.statusLabel()].filter(Boolean).join(' · ');
    return (
      <Host style={{ '--sami-avatar-size': `${this.size}px` }}>
        <span
          class={`sami-avatar sami-avatar--${this.shape}`}
          role={this.decorative ? undefined : 'img'}
          aria-label={label}
          aria-hidden={this.decorative ? 'true' : undefined}
        >
          {showImg ? (
            <img class="sami-avatar__img" src={this.src} alt="" loading="lazy" decoding="async" onError={() => (this.failed = true)} />
          ) : (
            <span class="sami-avatar__initials" aria-hidden="true">
              {initials(this.name)}
            </span>
          )}
          {this.status ? <span class={`sami-avatar__status sami-avatar__status--${this.status}`} aria-hidden="true"></span> : null}
        </span>
      </Host>
    );
  }
}
