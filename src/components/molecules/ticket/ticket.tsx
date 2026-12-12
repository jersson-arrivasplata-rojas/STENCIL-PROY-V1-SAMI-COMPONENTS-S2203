import { Component, h, Host, Prop } from '@stencil/core';
import { getLocale, t } from '../../../utils/i18n';

/**
 * Entrada electrónica: evento, fecha y hora, lugar, zona, fila y asiento,
 * puerta, titular, código y QR en un talón con línea perforada. `status`
 * la marca usada o anulada. Se imprime en una página sin cortarse.
 */
@Component({
  tag: 'sami-ticket',
  styleUrl: 'ticket.scss',
})
export class Ticket {
  /** Evento. */
  @Prop() heading!: string;

  /** Fecha y hora (ISO). */
  @Prop() date?: string;

  /** Lugar. */
  @Prop() venue?: string;

  /** Zona. */
  @Prop() zone?: string;

  /** Fila. */
  @Prop() row?: string;

  /** Asiento. */
  @Prop() seat?: string;

  /** Puerta o acceso. */
  @Prop() gate?: string;

  /** Titular. */
  @Prop() holder?: string;

  /** Tipo de entrada («General», «VIP»). */
  @Prop() kind?: string;

  /** Código de la entrada. */
  @Prop() code!: string;

  /** Contenido del QR (por defecto, el código). */
  @Prop() qrValue?: string;

  /** Foto o cartel. */
  @Prop() image?: string;

  /** Estado. */
  @Prop({ reflect: true }) status: 'valid' | 'used' | 'cancelled' = 'valid';

  /** `horizontal` (talón a la derecha) o `vertical` (talón abajo, para móvil). */
  @Prop({ reflect: true }) layout: 'horizontal' | 'vertical' = 'horizontal';

  render() {
    const d = this.date ? new Date(this.date) : null;
    const ok = d && !isNaN(+d);
    const loc = getLocale();
    const fields: Array<[string, string | undefined]> = [
      [t('ticketDate'), ok ? d!.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : undefined],
      [t('ticketTime'), ok && /T\d/.test(this.date!) ? d!.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }) : undefined],
      [t('ticketZone'), this.zone],
      [t('ticketRow'), this.row],
      [t('ticketSeat'), this.seat],
      [t('ticketGate'), this.gate],
    ];
    return (
      <Host>
        <article class="sami-ticket" aria-label={t('ticketFor', { name: this.heading })}>
          <div class="sami-ticket__main">
            {this.image ? <img class="sami-ticket__img" src={this.image} alt="" decoding="async" /> : null}
            <div class="sami-ticket__info">
              {this.kind ? <p class="sami-ticket__kind">{this.kind}</p> : null}
              <h3 class="sami-ticket__title">{this.heading}</h3>
              {this.venue ? (
                <p class="sami-ticket__venue">
                  <sami-icon name="map-pin" size={14}></sami-icon>
                  {this.venue}
                </p>
              ) : null}
              <dl class="sami-ticket__fields">
                {fields
                  .filter(f => f[1])
                  .map(([k, v]) => (
                    <div>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
              {this.holder ? (
                <p class="sami-ticket__holder">
                  <sami-icon name="user" size={14}></sami-icon>
                  {this.holder}
                </p>
              ) : null}
            </div>
          </div>
          <div class="sami-ticket__stub">
            <sami-qr-code value={this.qrValue || this.code} size={120} margin={1} label={t('ticketQr')}></sami-qr-code>
            <p class="sami-ticket__code">{this.code}</p>
            {this.status !== 'valid' ? <p class={`sami-ticket__status is-${this.status}`}>{t('ticketState_' + this.status)}</p> : <p class="sami-ticket__hint">{t('ticketShowQr')}</p>}
          </div>
        </article>
      </Host>
    );
  }
}
