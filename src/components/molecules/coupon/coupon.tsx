import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { getLocale, t } from '../../../utils/i18n';

/**
 * Cupón con forma de vale: a la izquierda el beneficio («-20 %», «S/ 15»,
 * «2×1»), a la derecha el título, las condiciones, el vencimiento y el código
 * para copiar. `status` lo marca aplicado, usado o vencido; la acción emite
 * `samiApply`.
 */
@Component({
  tag: 'sami-coupon',
  styleUrl: 'coupon.scss',
})
export class Coupon {
  /** Beneficio en grande («-20 %», «S/ 15», «2×1»). */
  @Prop() value!: string;

  /** Texto bajo el beneficio («DSCTO», «de regalo»). */
  @Prop() valueLabel?: string;

  /** Título. */
  @Prop() heading!: string;

  /** Condiciones («Pedido mínimo S/ 40. Solo delivery»). */
  @Prop() description?: string;

  /** Código para copiar. */
  @Prop() code?: string;

  /** Vencimiento (fecha ISO). */
  @Prop() expires?: string;

  /** Estado. */
  @Prop({ reflect: true }) status: 'available' | 'applied' | 'used' | 'expired' = 'available';

  /** Tono de la parte izquierda. */
  @Prop({ reflect: true }) tone: 'accent' | 'success' | 'warning' | 'danger' = 'accent';

  /** Texto del botón (vacío: sin botón). */
  @Prop() actionLabel?: string;

  /** Al pulsar el botón. */
  @Event() samiApply: EventEmitter<{ code?: string }>;

  private expiry(): { text: string; soon: boolean } {
    if (!this.expires) return { text: '', soon: false };
    const d = new Date(/T/.test(this.expires) ? this.expires : `${this.expires}T23:59:59`);
    if (isNaN(+d)) return { text: '', soon: false };
    const days = Math.ceil((+d - Date.now()) / 86400000);
    if (days < 0) return { text: t('couponExpired'), soon: false };
    if (days <= 3) return { text: days <= 0 ? t('couponEndsToday') : t(days === 1 ? 'couponDayLeft' : 'couponDaysLeft', { n: days }), soon: true };
    return { text: t('couponValidUntil', { date: d.toLocaleDateString(getLocale(), { day: 'numeric', month: 'short' }) }), soon: false };
  }

  render() {
    const off = this.status === 'used' || this.status === 'expired';
    const { text: exp, soon } = this.expiry();
    return (
      <Host>
        <article class={{ 'sami-coupon': true, 'is-off': off }}>
          <div class="sami-coupon__value">
            <strong>{this.value}</strong>
            {this.valueLabel ? <span>{this.valueLabel}</span> : null}
          </div>
          <div class="sami-coupon__body">
            <h3 class="sami-coupon__title">{this.heading}</h3>
            {this.description ? <p class="sami-coupon__desc">{this.description}</p> : null}
            {exp ? (
              <p class={{ 'sami-coupon__exp': true, 'is-soon': soon && !off }}>
                <sami-icon name="clock" size={12}></sami-icon>
                {exp}
              </p>
            ) : null}
            <div class="sami-coupon__foot">
              {this.code ? (
                <span class="sami-coupon__code">
                  <span class="sami-visually-hidden">{t('couponCode')}: </span>
                  {this.code}
                  {off ? null : <sami-copy-button text={this.code} icon-only size="sm" variant="ghost" label={t('couponCopy', { code: this.code })}></sami-copy-button>}
                </span>
              ) : null}
              {this.status === 'applied' ? (
                <span class="sami-coupon__state is-applied">
                  <sami-icon name="check" size={14}></sami-icon>
                  {t('couponApplied')}
                </span>
              ) : this.status === 'used' ? (
                <span class="sami-coupon__state">{t('couponUsed')}</span>
              ) : this.status === 'expired' ? (
                <span class="sami-coupon__state">{t('couponExpired')}</span>
              ) : this.actionLabel ? (
                <sami-button size="sm" variant="secondary" onClick={() => this.samiApply.emit({ code: this.code })}>
                  {this.actionLabel}
                </sami-button>
              ) : null}
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
