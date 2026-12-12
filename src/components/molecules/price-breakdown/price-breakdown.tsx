import { Component, h, Host, Prop, State } from '@stencil/core';
import { moneyFormat, parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface PriceLine {
  label: string;
  /** Importe (negativo para descuentos). */
  amount: number;
  /** Aclaración bajo la etiqueta («S/ 420 × 2 personas»). */
  hint?: string;
  /** `discount` en verde, `muted` en gris (p. ej. comisiones informativas). */
  tone?: 'default' | 'discount' | 'muted';
  /** Icono a la izquierda. */
  icon?: string;
  /** Línea informativa que no suma al total. */
  info?: boolean;
  /** Texto en lugar del importe («Gratis», «Se calcula después»). */
  value?: string;
}

/**
 * Desglose de precio: líneas (precio × noches, tasas, descuentos, comisiones)
 * y total. Para la columna de reserva, el resumen del pago o el detalle de
 * cómo se reparte un cobro (adelanto, saldo pendiente…).
 * El total se calcula sumando las líneas que no son `info` (o se fija con `total`).
 *
 * @slot - Nota o botón bajo el total.
 */
@Component({
  tag: 'sami-price-breakdown',
  styleUrl: 'price-breakdown.scss',
})
export class PriceBreakdown {
  /** Líneas (array o JSON). */
  @Prop() lines: string | PriceLine[] = [];

  /** Total (por defecto, la suma). */
  @Prop() total?: number;

  /** Etiqueta del total. */
  @Prop() totalLabel?: string;

  /** Moneda (ISO 4217). */
  @Prop() currency: string = 'PEN';

  /** Título sobre las líneas. */
  @Prop() heading?: string;

  /** Las líneas se pliegan tras «Ver desglose» (el total siempre se ve). */
  @Prop() collapsible: boolean = false;

  /** Línea destacada tras el total («Pagas hoy», «Saldo pendiente»). */
  @Prop() dueLabel?: string;

  /** Importe de la línea destacada. */
  @Prop() dueAmount?: number;

  @State() open = false;

  private id = uniqueId('sami-pbd');

  private money(v: number) {
    const abs = Math.abs(v);
    const s = moneyFormat(this.currency, { minimumFractionDigits: abs % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(abs);
    return v < 0 ? `−${s}` : s;
  }

  render() {
    const lines = parseJson<PriceLine[]>(this.lines, []);
    const total = this.total != null ? Number(this.total) : lines.filter(l => !l.info).reduce((s, l) => s + (Number(l.amount) || 0), 0);
    const showLines = !this.collapsible || this.open;
    const listId = `${this.id}-l`;
    return (
      <Host>
        <section class="sami-pbd" aria-label={this.heading || t('priceDetails')}>
          {this.heading ? <h3 class="sami-pbd__title">{this.heading}</h3> : null}
          {this.collapsible ? (
            <button type="button" class="sami-pbd__toggle" aria-expanded={this.open ? 'true' : 'false'} aria-controls={listId} onClick={() => (this.open = !this.open)}>
              {this.open ? t('priceHideDetails') : t('priceShowDetails')}
              <sami-icon name="chevron-down" size={14}></sami-icon>
            </button>
          ) : null}
          <dl class="sami-pbd__list" id={listId} hidden={!showLines}>
            {lines.map(l => (
              <div class={{ 'sami-pbd__row': true, [`is-${l.tone || 'default'}`]: true, 'is-info': !!l.info }}>
                <dt>
                  {l.icon ? <sami-icon name={l.icon} size={16}></sami-icon> : null}
                  <span>
                    {l.label}
                    {l.hint ? <span class="sami-pbd__hint">{l.hint}</span> : null}
                  </span>
                </dt>
                <dd class={{ 'is-text': !!l.value }}>{l.value || this.money(Number(l.amount) || 0)}</dd>
              </div>
            ))}
          </dl>
          <div class="sami-pbd__total">
            <span>{this.totalLabel || t('total')}</span>
            <strong>{this.money(total)}</strong>
          </div>
          {this.dueLabel && this.dueAmount != null ? (
            <div class="sami-pbd__due">
              <span>{this.dueLabel}</span>
              <strong>{this.money(Number(this.dueAmount))}</strong>
            </div>
          ) : null}
          <div class="sami-pbd__extra">
            <slot></slot>
          </div>
        </section>
      </Host>
    );
  }
}
