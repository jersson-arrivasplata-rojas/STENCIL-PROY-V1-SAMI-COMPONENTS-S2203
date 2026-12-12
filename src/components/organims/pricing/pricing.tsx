import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { moneyFormat, parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface PlanFeature {
  text: string;
  included?: boolean;
  hint?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  description?: string;
  /** Precio fijo, o `{ monthly, annual }` (anual = total del año). */
  price: number | { monthly?: number; annual?: number };
  /** Precio anterior (por mes) para tachar. */
  oldPrice?: number;
  currency?: string;
  /** Unidad del precio («por persona»). */
  unit?: string;
  badge?: string;
  /** Plan destacado (borde y botón de acento). */
  highlighted?: boolean;
  features?: Array<string | PlanFeature>;
  cta?: string;
  href?: string;
  /** Nota bajo el precio. */
  note?: string;
  /** Plazas: muestra un selector de cantidad. */
  seats?: { min: number; max: number; label?: string };
  /** Texto en lugar del precio («A medida», «Consultar»). */
  priceLabel?: string;
  /** Es el plan que la persona ya tiene: el botón queda desactivado. */
  current?: boolean;
}

/**
 * Tabla de planes y precios: facturación mensual o anual (con «Ahorra
 * 40 %»), plan destacado, precio tachado, características incluidas y no
 * incluidas, nota, plazas para planes de equipo y botón por plan. El precio
 * anual se muestra por mes y con el total del año debajo.
 */
@Component({
  tag: 'sami-pricing',
  styleUrl: 'pricing.scss',
})
export class Pricing {
  /** Planes (array o JSON). */
  @Prop() plans: string | PricingPlan[] = [];

  /** Facturación. */
  @Prop({ mutable: true, reflect: true }) billing: 'monthly' | 'annual' = 'monthly';

  /** Muestra el selector mensual/anual (por defecto, si algún plan tiene los dos precios). */
  @Prop() showToggle?: boolean;

  /** Texto de ahorro junto a «Anual» («Ahorra 40 %»). */
  @Prop() annualNote?: string;

  /** Moneda por defecto. */
  @Prop() currency: string = 'USD';

  /** Al elegir un plan. */
  @Event() samiSelect: EventEmitter<{ plan: PricingPlan; billing: 'monthly' | 'annual'; seats?: number; price: number }>;

  /** Al cambiar la facturación. */
  @Event() samiChange: EventEmitter<'monthly' | 'annual'>;

  @State() seats: Record<string, number> = {};

  private list(): PricingPlan[] {
    return parseJson<PricingPlan[]>(this.plans, []);
  }

  private money(n: number, cur: string) {
    return moneyFormat(cur, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  }

  private priceOf(p: PricingPlan): { perMonth: number; year?: number; fixed: boolean } {
    if (typeof p.price === 'number') return { perMonth: p.price, fixed: true };
    const annual = p.price.annual;
    const monthly = p.price.monthly;
    if (this.billing === 'annual' && annual != null) return { perMonth: annual / 12, year: annual, fixed: false };
    if (monthly != null) return { perMonth: monthly, fixed: false };
    return { perMonth: (annual || 0) / 12, year: annual, fixed: false };
  }

  render() {
    const plans = this.list();
    const toggle = this.showToggle ?? plans.some(p => typeof p.price === 'object' && p.price.monthly != null && p.price.annual != null);
    return (
      <Host>
        <div class="sami-pricing">
          {toggle ? (
            <div class="sami-pricing__toggle">
              <sami-segmented
                label={t('pricingBilling')}
                options={[
                  { value: 'monthly', label: t('pricingMonthly') },
                  { value: 'annual', label: t('pricingAnnual') },
                ]}
                value={this.billing}
                onSamiChange={(ev: CustomEvent<string>) => {
                  ev.stopPropagation();
                  this.billing = ev.detail as any;
                  this.samiChange.emit(this.billing);
                }}
              ></sami-segmented>
              {this.annualNote ? <span class="sami-pricing__save">{this.annualNote}</span> : null}
            </div>
          ) : null}
          <ul class="sami-pricing__plans">
            {plans.map(p => {
              const cur = p.currency || this.currency;
              const pr = this.priceOf(p);
              const seats = p.seats ? this.seats[p.id] ?? p.seats.min : undefined;
              const mult = seats || 1;
              const feats = (p.features || []).map(f => (typeof f === 'string' ? { text: f, included: true } : { included: true, ...f }));
              return (
                <li class={{ 'sami-pricing__plan': true, 'is-highlighted': !!p.highlighted, 'is-current': !!p.current }}>
                  {p.badge || p.current ? <span class="sami-pricing__badge">{p.badge || t('pricingYourPlan')}</span> : null}
                  <h3 class="sami-pricing__name">{p.name}</h3>
                  {p.description ? <p class="sami-pricing__desc">{p.description}</p> : null}
                  {p.priceLabel ? (
                    <p class="sami-pricing__price">
                      <strong>{p.priceLabel}</strong>
                    </p>
                  ) : (
                  <p class="sami-pricing__price">
                    {p.oldPrice ? (
                      <s class="sami-pricing__old">
                        <span class="sami-visually-hidden">{t('priceBefore')} </span>
                        {this.money(p.oldPrice * mult, cur)}
                      </s>
                    ) : null}
                    <strong>{pr.perMonth === 0 ? t('free') : this.money(Math.round(pr.perMonth * mult * 100) / 100, cur)}</strong>
                    {pr.perMonth === 0 ? null : <span class="sami-pricing__per">{p.unit ? `/ ${p.unit}` : pr.fixed && !p.unit ? '' : t('perMonth')}</span>}
                  </p>
                  )}
                  {pr.year && !p.priceLabel ? <p class="sami-pricing__note">{t('pricingBilledYear', { amount: this.money(pr.year * mult, cur) })}</p> : p.note ? <p class="sami-pricing__note">{p.note}</p> : null}
                  {p.seats ? (
                    <div class="sami-pricing__seats">
                      <span>{p.seats.label || t('pricingSeats')}</span>
                      <sami-quantity-stepper
                        size="sm"
                        variant="outline"
                        collapsible={false}
                        min={p.seats.min}
                        max={p.seats.max}
                        value={seats}
                        name={p.name}
                        onSamiChange={(ev: CustomEvent<number>) => {
                          ev.stopPropagation();
                          this.seats = { ...this.seats, [p.id]: ev.detail };
                        }}
                      ></sami-quantity-stepper>
                    </div>
                  ) : null}
                  {p.current ? (
                    <sami-button block disabled>
                      {p.cta || t('pricingCurrent')}
                    </sami-button>
                  ) : p.href ? (
                    <sami-button block variant={p.highlighted ? 'primary' : 'secondary'} href={safeUrl(p.href)}>
                      {p.cta || t('pricingChoose')}
                    </sami-button>
                  ) : (
                    <sami-button block variant={p.highlighted ? 'primary' : 'secondary'} onClick={() => this.samiSelect.emit({ plan: p, billing: this.billing, seats, price: pr.perMonth * mult })}>
                      {p.cta || t('pricingChoose')}
                    </sami-button>
                  )}
                  {feats.length ? (
                    <ul class="sami-pricing__feats">
                      {feats.map(f => (
                        <li class={{ 'is-off': !f.included }}>
                          <sami-icon name={f.included ? 'check' : 'x'} size={16}></sami-icon>
                          <span>
                            {f.included ? null : <span class="sami-visually-hidden">{t('notIncluded')}: </span>}
                            {f.text}
                            {f.hint ? <span class="sami-pricing__hint">{f.hint}</span> : null}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </Host>
    );
  }
}
