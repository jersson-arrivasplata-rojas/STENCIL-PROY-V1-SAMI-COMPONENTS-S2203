import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { moneyFormat, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { loanInstallment } from '../../../utils/numbers';

export interface LoanResult {
  currency: string;
  price: number;
  downPercent: number;
  downAmount: number;
  financed: number;
  years: number;
  /** Tasa efectiva anual (%). */
  rate: number;
  /** Cuota mensual sin seguro. */
  installment: number;
  /** Seguro mensual (promedio). */
  insurance: number;
  /** Cuota mensual con seguro. */
  monthly: number;
  totalInterest: number;
  totalPaid: number;
}

export interface AmortizationYear {
  year: number;
  paid: number;
  interest: number;
  principal: number;
  balance: number;
}


/**
 * Simulador de crédito hipotecario o vehicular: precio (en una o varias
 * monedas), cuota inicial (%), plazo (años), tasa efectiva anual y seguro de
 * desgravamen opcional. Muestra la cuota mensual, el monto financiado, los
 * intereses, la proporción capital/intereses y el cronograma por año.
 * Es un cálculo referencial (sistema francés).
 */
@Component({
  tag: 'sami-loan-calculator',
  styleUrl: 'loan-calculator.scss',
})
export class LoanCalculator {
  /** Precio del inmueble o bien. */
  @Prop({ mutable: true }) price: number = 450000;

  /** Moneda. */
  @Prop({ mutable: true }) currency: string = 'PEN';

  /** Monedas para elegir (lista separada por comas). Vacío: sin selector. */
  @Prop() currencies: string = 'PEN,USD';

  /** Cuota inicial (%). */
  @Prop({ mutable: true }) downPayment: number = 20;

  /** Cuota inicial mínima (%). */
  @Prop() downMin: number = 10;

  /** Cuota inicial máxima (%). */
  @Prop() downMax: number = 50;

  /** Tasa efectiva anual (%). */
  @Prop({ mutable: true }) rate: number = 9.5;

  /** Plazo en años. */
  @Prop({ mutable: true }) years: number = 20;

  /** Plazo mínimo (años). */
  @Prop() yearsMin: number = 5;

  /** Plazo máximo (años). */
  @Prop() yearsMax: number = 30;

  /** Incluye el seguro de desgravamen. */
  @Prop({ mutable: true }) insurance: boolean = true;

  /** Seguro mensual, % del saldo. */
  @Prop() insuranceRate: number = 0.028;

  /** Título. */
  @Prop() heading?: string;

  /** Nota legal bajo el resultado. */
  @Prop() disclaimer?: string;

  /** Al cambiar cualquier dato; detalle: el resultado. */
  @Event() samiChange: EventEmitter<LoanResult>;

  @State() showTable = false;

  private id = uniqueId('sami-loan');

  /** Símbolo de la moneda (S/, US$…) para el campo del precio. */
  private symbol(): string {
    try {
      const part = (moneyFormat(this.currency) as any).formatToParts(0).find((x: any) => x.type === 'currency');
      return part ? part.value : this.currency;
    } catch (e) {
      return this.currency;
    }
  }

  private money(n: number, dec = 0) {
    return moneyFormat(this.currency, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  }

  private schedule(): { result: LoanResult; years: AmortizationYear[] } {
    const price = Math.max(0, Number(this.price) || 0);
    const down = Math.max(0, Math.min(100, Number(this.downPayment) || 0));
    const downAmount = (price * down) / 100;
    const financed = price - downAmount;
    const months = Math.max(1, Math.round((Number(this.years) || 1) * 12));
    const rate = Math.max(0, Number(this.rate) || 0);
    const installment = loanInstallment(financed, rate, months);
    const i = Math.pow(1 + rate / 100, 1 / 12) - 1;
    let balance = financed;
    let interestSum = 0;
    let insSum = 0;
    const out: AmortizationYear[] = [];
    let row: AmortizationYear = { year: 1, paid: 0, interest: 0, principal: 0, balance };
    for (let m = 1; m <= months; m++) {
      const interest = balance * i;
      const principal = Math.min(balance, installment - interest);
      const ins = this.insurance ? (balance * this.insuranceRate) / 100 : 0;
      balance = Math.max(0, balance - principal);
      interestSum += interest;
      insSum += ins;
      row.paid += installment + ins;
      row.interest += interest;
      row.principal += principal;
      row.balance = balance;
      if (m % 12 === 0 || m === months) {
        out.push(row);
        row = { year: row.year + 1, paid: 0, interest: 0, principal: 0, balance };
      }
    }
    const insurance = insSum / months;
    const result: LoanResult = {
      currency: this.currency,
      price,
      downPercent: down,
      downAmount,
      financed,
      years: months / 12,
      rate,
      installment,
      insurance,
      monthly: installment + insurance,
      totalInterest: interestSum,
      totalPaid: installment * months + insSum + downAmount,
    };
    return { result, years: out };
  }

  /** Resultado actual. */
  @Method()
  async getResult(): Promise<LoanResult> {
    return this.schedule().result;
  }

  private changed() {
    this.samiChange.emit(this.schedule().result);
  }

  private stop = (ev: Event) => ev.stopPropagation();

  render() {
    const { result: r, years } = this.schedule();
    const raw = String(this.currencies || '').trim();
    let curs: string[] = [];
    if (raw.charAt(0) === '[') {
      try {
        curs = JSON.parse(raw).map((s: any) => String(s));
      } catch (e) {
        curs = [];
      }
    } else curs = raw.split(',').map(s => s.trim()).filter(Boolean);
    const pct = r.financed + r.totalInterest > 0 ? (r.financed / (r.financed + r.totalInterest)) * 100 : 100;
    const nf = new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1 });
    return (
      <Host>
        <section class="sami-loan" aria-labelledby={`${this.id}-h`}>
          <div class="sami-loan__head">
            <h3 class="sami-loan__title" id={`${this.id}-h`}>
              {this.heading || t('loanHeading')}
            </h3>
            {curs.length > 1 ? (
              <sami-segmented
                size="sm"
                label={t('localeCurrency')}
                options={curs.map(c => ({ value: c, label: c }))}
                value={this.currency}
                onSamiChange={(ev: CustomEvent<string>) => {
                  this.stop(ev);
                  this.currency = ev.detail;
                  this.changed();
                }}
              ></sami-segmented>
            ) : null}
          </div>

          <div class="sami-loan__fields">
            <sami-number-field
              label={t('loanPrice')}
              currency={this.currency}
              prefixText={this.symbol()}
              valueFormat="currency"
              min={0}
              step={1000}
              value={this.price}
              onSamiChange={(ev: CustomEvent<number | null>) => {
                this.stop(ev);
                this.price = ev.detail || 0;
                this.changed();
              }}
              onSamiInput={this.stop}
            ></sami-number-field>
            <sami-number-field
              label={t('loanRate')}
              suffixText="%"
              min={0}
              max={40}
              step={0.1}
              value={this.rate}
              onSamiChange={(ev: CustomEvent<number | null>) => {
                this.stop(ev);
                this.rate = ev.detail || 0;
                this.changed();
              }}
              onSamiInput={this.stop}
            ></sami-number-field>
            <sami-range
              label={t('loanDown', { amount: this.money(r.downAmount) })}
              min={this.downMin}
              max={this.downMax}
              step={5}
              suffix="%"
              show-value
              value={this.downPayment}
              onSamiInput={(ev: CustomEvent<number | number[]>) => {
                this.stop(ev);
                this.downPayment = Number(ev.detail);
              }}
              onSamiChange={(ev: CustomEvent<number | number[]>) => {
                this.stop(ev);
                this.downPayment = Number(ev.detail);
                this.changed();
              }}
            ></sami-range>
            <sami-range
              label={t('loanYears')}
              min={this.yearsMin}
              max={this.yearsMax}
              step={1}
              suffix={` ${t('loanYearsUnit')}`}
              show-value
              value={this.years}
              onSamiInput={(ev: CustomEvent<number | number[]>) => {
                this.stop(ev);
                this.years = Number(ev.detail);
              }}
              onSamiChange={(ev: CustomEvent<number | number[]>) => {
                this.stop(ev);
                this.years = Number(ev.detail);
                this.changed();
              }}
            ></sami-range>
            <sami-switch
              class="sami-loan__ins"
              label={t('loanInsurance')}
              checked={this.insurance}
              onSamiChange={(ev: CustomEvent<boolean>) => {
                this.stop(ev);
                this.insurance = ev.detail;
                this.changed();
              }}
            ></sami-switch>
          </div>

          <div class="sami-loan__result" aria-live="polite">
            <p class="sami-loan__label">{t('loanMonthly')}</p>
            <p class="sami-loan__monthly">{this.money(r.monthly, 2)}</p>
            {this.insurance ? <p class="sami-loan__note">{t('loanIncludesIns', { amount: this.money(r.insurance, 2) })}</p> : null}

            <div class="sami-loan__split" role="img" aria-label={t('loanSplit', { a: nf.format(pct), b: nf.format(100 - pct) })}>
              <span class="is-principal" style={{ width: `${pct}%` }}></span>
              <span class="is-interest" style={{ width: `${100 - pct}%` }}></span>
            </div>
            <dl class="sami-loan__sum">
              <div>
                <dt>
                  <i class="is-principal" aria-hidden="true"></i>
                  {t('loanFinanced')}
                </dt>
                <dd>{this.money(r.financed)}</dd>
              </div>
              <div>
                <dt>
                  <i class="is-interest" aria-hidden="true"></i>
                  {t('loanInterest')}
                </dt>
                <dd>{this.money(r.totalInterest)}</dd>
              </div>
              <div>
                <dt>{t('loanDownShort')}</dt>
                <dd>{this.money(r.downAmount)}</dd>
              </div>
              <div class="is-total">
                <dt>{t('loanTotal')}</dt>
                <dd>{this.money(r.totalPaid)}</dd>
              </div>
            </dl>
          </div>

          <button type="button" class="sami-loan__toggle" aria-expanded={this.showTable ? 'true' : 'false'} aria-controls={`${this.id}-tbl`} onClick={() => (this.showTable = !this.showTable)}>
            <sami-icon name={this.showTable ? 'chevron-up' : 'chevron-down'} size={16}></sami-icon>
            {this.showTable ? t('loanHideSchedule') : t('loanShowSchedule')}
          </button>
          <div class="sami-tbl-wrap sami-loan__tbl" id={`${this.id}-tbl`} hidden={!this.showTable}>
            <table class="sami-tbl">
              <caption class="sami-visually-hidden">{t('loanSchedule')}</caption>
              <thead>
                <tr>
                  <th scope="col">{t('loanYear')}</th>
                  <th scope="col" class="is-num">
                    {t('loanPaid')}
                  </th>
                  <th scope="col" class="is-num">
                    {t('loanInterest')}
                  </th>
                  <th scope="col" class="is-num">
                    {t('loanPrincipal')}
                  </th>
                  <th scope="col" class="is-num">
                    {t('loanBalance')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {years.map(y => (
                  <tr>
                    <th scope="row">{y.year}</th>
                    <td class="is-num">{this.money(y.paid)}</td>
                    <td class="is-num">{this.money(y.interest)}</td>
                    <td class="is-num">{this.money(y.principal)}</td>
                    <td class="is-num">{this.money(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p class="sami-loan__disclaimer">{this.disclaimer || t('loanDisclaimer')}</p>
        </section>
      </Host>
    );
  }
}
