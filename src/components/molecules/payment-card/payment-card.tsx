import { Component, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

export type PaymentCardBrand = 'visa' | 'mastercard' | 'amex' | 'other';
const BRANDS: Record<PaymentCardBrand, string> = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', other: '' };
const SHORT: Record<PaymentCardBrand, string> = { visa: 'VISA', mastercard: 'mastercard', amex: 'AMEX', other: '' };

/**
 * Tarjeta de pago dibujada: vista previa en el formulario de pago, tarjetas
 * guardadas o virtuales. Es una imagen (role="img") con un nombre que dice
 * marca, últimas cifras, titular y vencimiento; no muestra el número completo
 * salvo con `reveal`. `flipped` gira la tarjeta para enseñar el CVC.
 */
@Component({
  tag: 'sami-payment-card',
  styleUrl: 'payment-card.scss',
})
export class PaymentCard {
  /** Marca. */
  @Prop() brand: PaymentCardBrand = 'visa';

  /** Últimas 4 cifras. */
  @Prop({ attribute: 'last4' }) last4: string = '';

  /** Número completo (solo se muestra con `reveal`). */
  @Prop() number?: string;

  /** Muestra el número completo en lugar de •••• 1234. */
  @Prop() reveal: boolean = false;

  /** Titular. */
  @Prop() holder: string = '';

  /** Vencimiento («MM/AA»). */
  @Prop() expiry: string = '';

  /** Banco o emisor (arriba a la izquierda). */
  @Prop() bank?: string;

  /** Color. */
  @Prop({ reflect: true }) theme: 'blue' | 'dark' | 'green' | 'violet' = 'blue';

  /** Muestra el reverso (banda y CVC). */
  @Prop({ reflect: true }) flipped: boolean = false;

  /** CVC que se dibuja en el reverso (se enmascara con puntos). */
  @Prop() cvc?: string;

  /** Congelada: se ve apagada y lo dice en el nombre accesible. */
  @Prop({ reflect: true }) frozen: boolean = false;

  /** Nombre accesible propio (si no, se compone con los datos). */
  @Prop() label?: string;

  private name() {
    if (this.label) return this.label;
    const parts = [t('payCardEnding', { brand: BRANDS[this.brand] || t('payCardGeneric'), last4: this.last4 || '····' })];
    if (this.holder) parts.push(t('payCardHolderOf', { name: this.holder }));
    if (this.expiry) parts.push(t('payCardExpiresOn', { date: this.expiry }));
    if (this.frozen) parts.push(t('payCardFrozen'));
    return parts.join(', ');
  }

  private digits() {
    if (this.reveal && this.number) return this.number;
    return this.brand === 'amex' ? `•••• •••••• •${this.last4}` : `•••• •••• •••• ${this.last4}`;
  }

  render() {
    return (
      <Host>
        <div class={{ 'sami-pcard': true, 'sami-pcard--flipped': this.flipped, 'sami-pcard--frozen': this.frozen }} role="img" aria-label={this.name()}>
          <div class="sami-pcard__inner" aria-hidden="true">
            <div class={`sami-pcard__face sami-pcard__face--front sami-pcard--${this.theme}`}>
              <div class="sami-pcard__top">
                <span class="sami-pcard__bank">{this.bank || ''}</span>
                <svg class="sami-pcard__nfc" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M8.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M12 6a8.5 8.5 0 0 1 0 12" />
                  <path d="M15.5 3.5a12 12 0 0 1 0 17" />
                </svg>
              </div>
              <svg class="sami-pcard__chip" viewBox="0 0 40 30">
                <rect x=".5" y=".5" width="39" height="29" rx="6" fill="#e9c46a" stroke="#b8902f" />
                <path d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30" stroke="#b8902f" stroke-width="1.2" fill="none" />
              </svg>
              <p class="sami-pcard__num">{this.digits()}</p>
              <div class="sami-pcard__bottom">
                <span class="sami-pcard__field sami-pcard__field--grow">
                  <small>{t('payCardHolder')}</small>
                  {this.holder}
                </span>
                <span class="sami-pcard__field">
                  <small>{t('payCardExpires')}</small>
                  {this.expiry}
                </span>
                <span class="sami-pcard__brand">{SHORT[this.brand]}</span>
              </div>
              {this.frozen ? (
                <span class="sami-pcard__frozen">
                  <sami-icon name="lock" size={14}></sami-icon> Congelada
                </span>
              ) : null}
            </div>
            <div class={`sami-pcard__face sami-pcard__face--back sami-pcard--${this.theme}`}>
              <div class="sami-pcard__stripe"></div>
              <div class="sami-pcard__cvc">{this.cvc ? this.cvc.replace(/./g, '•') : 'CVC'}</div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
