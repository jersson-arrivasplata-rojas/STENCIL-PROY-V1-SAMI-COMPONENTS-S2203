import { Component, h, Host, Prop } from '@stencil/core';
import { moneyFormat } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de evento (concierto, teatro, deporte, taller): foto con el bloque
 * de fecha, categoría, título, lugar y ciudad, hora, «+N fechas», precio
 * desde y estado (agotado, últimas entradas, nuevo, cancelado,
 * reprogramado).
 */
@Component({
  tag: 'sami-event-card',
  styleUrl: 'event-card.scss',
})
export class EventCard {
  /** Nombre del evento. */
  @Prop() heading!: string;

  /** Foto. */
  @Prop() image?: string;

  /** Fecha y hora de inicio (ISO). */
  @Prop() date!: string;

  /** Funciones adicionales («+3 fechas»). */
  @Prop() moreDates: number = 0;

  /** Lugar. */
  @Prop() venue?: string;

  /** Ciudad. */
  @Prop() city?: string;

  /** Categoría. */
  @Prop() category?: string;

  /** Precio desde. */
  @Prop() priceFrom?: number;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Estado. */
  @Prop({ reflect: true }) status: 'available' | 'few' | 'soldout' | 'new' | 'cancelled' | 'postponed' = 'available';

  /** Enlace. */
  @Prop() href?: string;

  /** `vertical` u `horizontal`. */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  render() {
    const d = new Date(this.date);
    const ok = !isNaN(+d);
    const loc = getLocale();
    const day = ok ? d.toLocaleDateString(loc, { day: 'numeric' }) : '';
    const month = ok ? d.toLocaleDateString(loc, { month: 'short' }).replace('.', '') : '';
    const wd = ok ? d.toLocaleDateString(loc, { weekday: 'short' }).replace('.', '') : '';
    const time = ok && /T\d/.test(this.date) ? d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }) : '';
    const full = ok ? d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const off = this.status === 'soldout' || this.status === 'cancelled';
    const badge = this.status === 'available' ? '' : t('evStatus_' + this.status);
    return (
      <Host>
        <article class={{ 'sami-ev': true, 'has-link': !!this.href, 'is-off': off }}>
          <div class="sami-ev__media">
            {this.image ? <img src={this.image} alt="" loading="lazy" decoding="async" /> : null}
            <time class="sami-ev__date" dateTime={this.date} aria-label={full}>
              <span class="sami-ev__wd">{wd}</span>
              <span class="sami-ev__day">{day}</span>
              <span class="sami-ev__mon">{month}</span>
            </time>
            {badge ? <span class={`sami-ev__status is-${this.status}`}>{badge}</span> : null}
          </div>
          <div class="sami-ev__body">
            {this.category ? <p class="sami-ev__cat">{this.category}</p> : null}
            <h3 class="sami-ev__title">
              {this.href ? (
                <a class="sami-ev__link" href={safeUrl(this.href)}>
                  {this.heading}
                </a>
              ) : (
                this.heading
              )}
            </h3>
            <ul class="sami-ev__meta">
              {this.venue || this.city ? (
                <li>
                  <sami-icon name="map-pin" size={14}></sami-icon>
                  {[this.venue, this.city].filter(Boolean).join(', ')}
                </li>
              ) : null}
              {time || this.moreDates ? (
                <li>
                  <sami-icon name="clock" size={14}></sami-icon>
                  {[time, this.moreDates ? t(this.moreDates === 1 ? 'evMoreDate' : 'evMoreDates', { n: this.moreDates }) : ''].filter(Boolean).join(' · ')}
                </li>
              ) : null}
            </ul>
            {this.priceFrom != null && !off ? (
              <p class="sami-ev__price">
                <span>{t('priceFrom')}</span> {this.priceFrom === 0 ? t('free') : moneyFormat(this.currency, { maximumFractionDigits: this.priceFrom % 1 ? 2 : 0, minimumFractionDigits: this.priceFrom % 1 ? 2 : 0 }).format(this.priceFrom)}
              </p>
            ) : null}
          </div>
        </article>
      </Host>
    );
  }
}
