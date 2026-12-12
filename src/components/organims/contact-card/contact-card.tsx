import { Component, Element, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { initials } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { maskPhone, whatsappUrl } from '../../../utils/links';



/**
 * Tarjeta de contacto de un anunciante, agente, profesional o empresa:
 * foto o logo, nombre, cargo, verificado, tiempo de respuesta, horario,
 * dirección, teléfono oculto hasta pulsar «Ver teléfono», WhatsApp con el
 * mensaje ya escrito, correo y una acción principal («Solicitar visita»).
 */
@Component({
  tag: 'sami-contact-card',
  styleUrl: 'contact-card.scss',
})
export class ContactCard {
  @Element() el: HTMLElement;

  /** Nombre. */
  @Prop() name!: string;

  /** Foto (redonda). */
  @Prop() avatar?: string;

  /** Logo de la empresa (cuadrado). */
  @Prop() logo?: string;

  /** Cargo o rol. */
  @Prop() role?: string;

  /** Empresa. */
  @Prop() company?: string;

  /** Identidad verificada. */
  @Prop() verified: boolean = false;

  /** «Responde en ~1 h». */
  @Prop() responseTime?: string;

  /** Horario de atención. */
  @Prop() hours?: string;

  /** Dirección. */
  @Prop() address?: string;

  /** Teléfono. */
  @Prop() phone?: string;

  /** Oculta el teléfono hasta pulsar «Ver teléfono». */
  @Prop() maskPhone: boolean = true;

  /** Número de WhatsApp (con código de país). */
  @Prop() whatsapp?: string;

  /** Mensaje que se escribe en WhatsApp. */
  @Prop() whatsappMessage?: string;

  /** Correo. */
  @Prop() email?: string;

  /** Texto de la acción principal (vacío: sin botón). */
  @Prop() actionLabel?: string;

  /** Icono de la acción principal. */
  @Prop() actionIcon: string = 'calendar';

  /** `card` (bloque) o `inline` (fila compacta). */
  @Prop({ reflect: true }) layout: 'card' | 'inline' = 'card';

  /** Al mostrar el teléfono. */
  @Event() samiReveal: EventEmitter<{ phone: string }>;

  /** Al pulsar cualquier canal o la acción principal. */
  @Event() samiContact: EventEmitter<{ channel: 'phone' | 'whatsapp' | 'email' | 'action' }>;

  @State() revealed = false;

  private focusPhone = false;

  componentDidRender() {
    if (!this.focusPhone) return;
    this.focusPhone = false;
    (this.el.querySelector('.sami-contact__phone') as HTMLElement)?.focus();
  }

  render() {
    const phoneShown = !this.maskPhone || this.revealed;
    const avatar = this.logo || this.avatar;
    return (
      <Host>
        <section class="sami-contact" aria-label={t('contactOf', { name: this.name })}>
          <div class="sami-contact__who">
            <span class={{ 'sami-contact__avatar': true, 'is-logo': !!this.logo }} aria-hidden="true">
              {avatar ? <img src={avatar} alt="" loading="lazy" decoding="async" /> : initials(this.name)}
            </span>
            <div class="sami-contact__id">
              <p class="sami-contact__name">
                {this.name}
                {this.verified ? (
                  <span class="sami-contact__verified" title={t('verified')}>
                    <sami-icon name="shield-check" size={14}></sami-icon>
                    <span class="sami-visually-hidden">{t('verified')}</span>
                  </span>
                ) : null}
              </p>
              {this.role || this.company ? <p class="sami-contact__role">{[this.role, this.company].filter(Boolean).join(' · ')}</p> : null}
              {this.responseTime ? (
                <p class="sami-contact__meta">
                  <sami-icon name="zap" size={12}></sami-icon>
                  {this.responseTime}
                </p>
              ) : null}
            </div>
          </div>

          {this.hours || this.address ? (
            <ul class="sami-contact__info">
              {this.address ? (
                <li>
                  <sami-icon name="map-pin" size={14}></sami-icon>
                  {this.address}
                </li>
              ) : null}
              {this.hours ? (
                <li>
                  <sami-icon name="clock" size={14}></sami-icon>
                  {this.hours}
                </li>
              ) : null}
            </ul>
          ) : null}

          <div class="sami-contact__actions">
            {this.actionLabel ? (
              <sami-button variant="primary" block icon={this.actionIcon} onClick={() => this.samiContact.emit({ channel: 'action' })}>
                {this.actionLabel}
              </sami-button>
            ) : null}
            {this.whatsapp ? (
              <a
                class="sami-contact__btn sami-contact__wa"
                href={whatsappUrl(this.whatsapp, this.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => this.samiContact.emit({ channel: 'whatsapp' })}
              >
                <sami-icon name="message-square" size={16}></sami-icon>
                <span>{t('contactWhatsapp')}</span>
                <span class="sami-visually-hidden"> ({t('opensNewWindow')})</span>
              </a>
            ) : null}
            {this.phone ? (
              phoneShown ? (
                <a class="sami-contact__btn sami-contact__phone" href={`tel:${this.phone.replace(/[^\d+]/g, '')}`} onClick={() => this.samiContact.emit({ channel: 'phone' })}>
                  <sami-icon name="phone" size={16}></sami-icon>
                  <span>{this.phone}</span>
                </a>
              ) : (
                <button
                  type="button"
                  class="sami-contact__btn sami-contact__phone"
                  onClick={() => {
                    this.revealed = true;
                    this.focusPhone = true;
                    this.samiReveal.emit({ phone: this.phone });
                  }}
                >
                  <sami-icon name="phone" size={16}></sami-icon>
                  <span aria-hidden="true">{maskPhone(this.phone)}</span>
                  <span class="sami-contact__reveal">{t('contactShowPhone')}</span>
                </button>
              )
            ) : null}
            {this.email ? (
              <a class="sami-contact__mail" href={`mailto:${this.email}`} onClick={() => this.samiContact.emit({ channel: 'email' })}>
                <sami-icon name="mail" size={14}></sami-icon>
                {this.email}
              </a>
            ) : null}
          </div>
        </section>
      </Host>
    );
  }
}
