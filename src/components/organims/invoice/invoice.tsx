import { Component, h, Host, Method, Prop } from '@stencil/core';
import { initials, parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { amountInWords } from '../../../utils/words';

export interface InvoiceParty {
  name: string;
  /** Nombre comercial (solo emisor). */
  tradeName?: string;
  /** Tipo de documento: RUC, DNI, NIF, RFC… */
  idType?: string;
  /** Número de documento. */
  id?: string;
  address?: string;
  phone?: string;
  email?: string;
  /** Web de consulta del comprobante (solo emisor). */
  website?: string;
  /** Logo (URL o data URL; solo emisor). */
  logo?: string;
}

export interface InvoiceItem {
  code?: string;
  description: string;
  quantity: number;
  unit?: string;
  /** Precio unitario (con o sin impuesto según `prices-include-tax`). */
  price: number;
  /** Concepto exonerado: no lleva impuesto. */
  exempt?: boolean;
}

export interface InvoiceTotals {
  /** Base imponible (operaciones gravadas). */
  taxable: number;
  /** Operaciones exoneradas. */
  exempt: number;
  tax: number;
  total: number;
  /** Importe en letras. */
  words: string;
}

const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

/**
 * Comprobante de pago listo para ver, imprimir o enviar: boleta, factura, nota
 * de crédito, proforma… En formato A4 (cabecera con el recuadro del documento,
 * cliente, detalle, totales con impuesto e importe en letras, QR y resumen) o
 * ticket de 80 mm para el punto de venta.
 *
 * Calcula los totales a partir de los conceptos; los precios pueden llevar el
 * impuesto dentro (`prices-include-tax`) o no. Con `status="void"` muestra la
 * marca de agua «ANULADO». La hoja de estilos de impresión deja solo el documento.
 */
@Component({
  tag: 'sami-invoice',
  styleUrl: 'invoice.scss',
})
export class Invoice {
  /** Nombre del documento: «Factura electrónica», «Boleta de venta electrónica»… */
  @Prop() documentTitle: string = '';

  /** Serie y número. */
  @Prop() number: string = '';

  /** Emisor: objeto o JSON `{name, idType, id, address, phone, email, website, logo}`. */
  @Prop() issuer: string | InvoiceParty = {} as InvoiceParty;

  /** Cliente: objeto o JSON `{name, idType, id, address, email}`. */
  @Prop() customer: string | InvoiceParty = {} as InvoiceParty;

  /** Conceptos: array o JSON `[{description, quantity, unit, price, code?, exempt?}]`. */
  @Prop() items: string | InvoiceItem[] = [];

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Nombre de la moneda para el importe en letras. */
  @Prop() currencyName: string = 'SOLES';

  /** Idioma y formato de números y fechas. */
  @Prop() locale: string = 'es-PE';

  /** Tasa del impuesto (0,18 = 18 %). */
  @Prop() taxRate: number = 0.18;

  /** Nombre del impuesto: IGV, IVA, VAT… */
  @Prop() taxLabel: string = 'IGV';

  /** Los precios de `items` llevan el impuesto dentro. */
  @Prop() pricesIncludeTax: boolean = true;

  /** El detalle muestra valores sin impuesto (habitual en facturas). */
  @Prop() netPrices: boolean = false;

  /** Fecha de emisión (AAAA-MM-DD). */
  @Prop() issueDate: string = '';

  /** Fecha de vencimiento (AAAA-MM-DD). */
  @Prop() dueDate: string = '';

  /** Forma de pago («Contado», «Crédito»…). */
  @Prop() paymentTerms: string = '';

  /** Observaciones. */
  @Prop() notes: string = '';

  /** Texto del código QR (vacío: sin QR). */
  @Prop() qrValue: string = '';

  /** Resumen o firma del documento. */
  @Prop() hash: string = '';

  /** Leyenda legal al pie. */
  @Prop() legend: string = '';

  /** Mensaje final del ticket. */
  @Prop() thanks: string = '';

  /** A4 o ticket de 80 mm. */
  @Prop({ reflect: true }) format: 'a4' | 'ticket' = 'a4';

  /** Estado: `void` (anulado) o `draft` (borrador) muestran una marca de agua. */
  @Prop({ reflect: true }) status: '' | 'void' | 'draft' = '';

  /** Totales calculados (base, exonerado, impuesto, total y en letras). */
  @Method()
  async getTotals(): Promise<InvoiceTotals> {
    return this.totals();
  }

  private list(): InvoiceItem[] {
    return parseJson<InvoiceItem[]>(this.items, []).filter(Boolean);
  }

  private party(v: string | InvoiceParty): InvoiceParty {
    return parseJson<InvoiceParty>(v, {} as InvoiceParty) || ({} as InvoiceParty);
  }

  private lang() {
    return (this.locale || getLocale()).toLowerCase().indexOf('en') === 0 ? 'en' : 'es';
  }

  /** Importe de la línea, con o sin impuesto. */
  private line(it: InvoiceItem, net: boolean) {
    const qty = Number(it.quantity) || 0;
    const price = Number(it.price) || 0;
    const rate = it.exempt ? 0 : this.taxRate;
    let unit = price;
    if (net && this.pricesIncludeTax) unit = price / (1 + rate);
    if (!net && !this.pricesIncludeTax) unit = price * (1 + rate);
    return { unit, amount: qty * unit };
  }

  private totals(): InvoiceTotals {
    let gross = 0;
    let exempt = 0;
    this.list().forEach(it => {
      const amount = (Number(it.quantity) || 0) * (Number(it.price) || 0);
      if (it.exempt) exempt += amount;
      else gross += amount;
    });
    let taxable: number;
    let tax: number;
    if (this.pricesIncludeTax) {
      const totalTaxed = r2(gross);
      taxable = r2(totalTaxed / (1 + this.taxRate));
      tax = r2(totalTaxed - taxable);
    } else {
      taxable = r2(gross);
      tax = r2(taxable * this.taxRate);
    }
    exempt = r2(exempt);
    const total = r2(taxable + tax + exempt);
    return { taxable, exempt, tax, total, words: amountInWords(total, this.currencyName, this.lang()) };
  }

  private money(v: number) {
    try {
      return new Intl.NumberFormat(this.locale, { style: 'currency', currency: this.currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
    } catch (e) {
      return `${this.currency} ${v.toFixed(2)}`;
    }
  }

  private num(v: number, digits = 2) {
    return new Intl.NumberFormat(this.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  }

  private qty(v: number) {
    return new Intl.NumberFormat(this.locale, { maximumFractionDigits: 3 }).format(Number(v) || 0);
  }

  private date(iso: string) {
    if (!iso) return '—';
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) return iso;
    try {
      return new Intl.DateTimeFormat(this.locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    } catch (e) {
      return `${m[3]}/${m[2]}/${m[1]}`;
    }
  }

  private currencyLabel() {
    try {
      const dn = new (Intl as any).DisplayNames([this.locale], { type: 'currency' });
      const name = dn.of(this.currency);
      return name ? name.charAt(0).toUpperCase() + name.slice(1) : this.currency;
    } catch (e) {
      return this.currency;
    }
  }

  private logo(iss: InvoiceParty, size: number) {
    if (iss.logo) return <img class="sami-invoice__logo" src={iss.logo} alt="" width={size} height={size} />;
    return (
      <span class="sami-invoice__logo sami-invoice__logo--initials" aria-hidden="true" style={{ width: `${size}px`, height: `${size}px` }}>
        {initials(iss.tradeName || iss.name || '')}
      </span>
    );
  }

  private watermark() {
    if (!this.status) return null;
    return (
      <span class="sami-invoice__watermark" aria-hidden="true">
        {this.status === 'void' ? t('invoiceVoid') : t('invoiceDraft')}
      </span>
    );
  }

  private a4() {
    const iss = this.party(this.issuer);
    const cus = this.party(this.customer);
    const items = this.list();
    const tot = this.totals();
    const net = this.netPrices;
    const ratePct = this.num(this.taxRate * 100, Number.isInteger(this.taxRate * 100) ? 0 : 2);
    const dl = (pairs: [string, string][]) => (
      <dl class="sami-invoice__dl">
        {pairs.map(([k, v]) => [<dt>{k}</dt>, <dd>{v}</dd>])}
      </dl>
    );
    const left: [string, string][] = [[t('invoiceCustomer'), cus.name || '—']];
    if (cus.id || cus.idType) left.push([cus.idType || t('invoiceDocument'), cus.id || '—']);
    if (cus.address) left.push([t('invoiceAddress'), cus.address]);
    const right: [string, string][] = [[t('invoiceIssueDate'), this.date(this.issueDate)]];
    if (this.dueDate) right.push([t('invoiceDueDate'), this.date(this.dueDate)]);
    right.push([t('invoiceCurrency'), this.currencyLabel()]);
    if (this.paymentTerms) right.push([t('invoicePayment'), this.paymentTerms]);
    return (
      <article class="sami-invoice sami-invoice--a4" aria-label={`${this.documentTitle} ${this.number}`.trim()}>
        {this.watermark()}
        <header class="sami-invoice__head">
          <div class="sami-invoice__issuer">
            {this.logo(iss, 44)}
            <div class="sami-invoice__issuer-text">
              <p class="sami-invoice__name">{iss.name}</p>
              {iss.address ? <p>{iss.address}</p> : null}
              {iss.phone || iss.email ? <p>{[iss.phone, iss.email].filter(Boolean).join(' · ')}</p> : null}
            </div>
          </div>
          <div class="sami-invoice__box">
            {iss.id ? (
              <span class="sami-invoice__box-id">
                {iss.idType || t('invoiceTaxId')} {iss.id}
              </span>
            ) : null}
            <span class="sami-invoice__box-title">{this.documentTitle}</span>
            <span class="sami-invoice__box-number">{this.number}</span>
          </div>
        </header>
        <section class="sami-invoice__parties">
          <div>{dl(left)}</div>
          <div>{dl(right)}</div>
        </section>
        <div class="sami-invoice__table-wrap">
          <table class="sami-invoice__table">
            <caption class="sami-visually-hidden">{t('invoiceDetail', { n: this.number })}</caption>
            <thead>
              <tr>
                <th scope="col" class="is-num">
                  {t('invoiceLineNo')}
                </th>
                <th scope="col" class="is-num">
                  {t('invoiceQty')}
                </th>
                <th scope="col">{t('invoiceUnit')}</th>
                <th scope="col" class="is-desc">
                  {t('invoiceDescription')}
                </th>
                <th scope="col" class="is-num">
                  {net ? t('invoiceUnitValue') : t('invoiceUnitPrice')}
                </th>
                <th scope="col" class="is-num">
                  {net ? t('invoiceNetAmount') : t('invoiceAmount')}
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length ? (
                items.map((it, i) => {
                  const l = this.line(it, net);
                  return (
                    <tr>
                      <td class="is-num">{i + 1}</td>
                      <td class="is-num">{this.qty(it.quantity)}</td>
                      <td>{it.unit || t('invoiceUnitDefault')}</td>
                      <td class="is-desc">
                        {it.description || '—'}
                        {it.code ? <span class="sami-invoice__code"> · {it.code}</span> : null}
                      </td>
                      <td class="is-num">{this.num(l.unit)}</td>
                      <td class="is-num">{this.num(l.amount)}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} class="sami-invoice__empty">
                    {t('invoiceNoItems')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <section class="sami-invoice__foot">
          <div class="sami-invoice__foot-text">
            <p class="sami-invoice__words">
              {t('invoiceInWords')}: {tot.words}
            </p>
            {this.notes ? (
              <p>
                <span class="sami-invoice__muted">{t('invoiceNotes')}: </span>
                {this.notes}
              </p>
            ) : null}
            {this.dueDate ? (
              <p>
                <span class="sami-invoice__muted">{t('invoiceInstallment')}: </span>
                {t('invoiceInstallmentText', { amount: this.money(tot.total), date: this.date(this.dueDate) })}
              </p>
            ) : null}
            <div class="sami-invoice__verify">
              {this.qrValue ? <sami-qr-code value={this.qrValue} size={96} margin={2} label={t('invoiceQr', { n: this.number })}></sami-qr-code> : null}
              <div class="sami-invoice__muted">
                {this.hash ? (
                  <p>
                    {t('invoiceHash')}: <span class="sami-invoice__mono">{this.hash}</span>
                  </p>
                ) : null}
                {this.legend ? <p>{this.legend}</p> : null}
              </div>
            </div>
          </div>
          <dl class="sami-invoice__totals">
            <dt>{t('invoiceTaxable')}</dt>
            <dd>{this.money(tot.taxable)}</dd>
            {tot.exempt ? <dt>{t('invoiceExempt')}</dt> : null}
            {tot.exempt ? <dd>{this.money(tot.exempt)}</dd> : null}
            <dt>
              {this.taxLabel} ({ratePct} %)
            </dt>
            <dd>{this.money(tot.tax)}</dd>
            <dt class="is-total">{t('invoiceTotal')}</dt>
            <dd class="is-total">{this.money(tot.total)}</dd>
          </dl>
        </section>
      </article>
    );
  }

  private ticket() {
    const iss = this.party(this.issuer);
    const cus = this.party(this.customer);
    const items = this.list();
    const tot = this.totals();
    const ratePct = this.num(this.taxRate * 100, Number.isInteger(this.taxRate * 100) ? 0 : 2);
    const row = (k: string, v: string, strong = false) => (
      <div class={{ 'sami-invoice__row': true, 'is-total': strong }}>
        <span>{k}</span>
        <span>{v}</span>
      </div>
    );
    return (
      <article class="sami-invoice sami-invoice--ticket" aria-label={`${this.documentTitle} ${this.number}`.trim()}>
        {this.watermark()}
        <header class="sami-invoice__center">
          <p class="sami-invoice__name">{iss.name}</p>
          {iss.id ? (
            <p>
              {iss.idType || t('invoiceTaxId')} {iss.id}
            </p>
          ) : null}
          {iss.address ? <p>{iss.address}</p> : null}
          {iss.phone ? <p>{iss.phone}</p> : null}
        </header>
        <hr />
        <div class="sami-invoice__center">
          <p class="sami-invoice__strong sami-invoice__upper">{this.documentTitle}</p>
          <p class="sami-invoice__strong">{this.number}</p>
        </div>
        <hr />
        <p>
          {t('invoiceDate')}: {this.date(this.issueDate)}
        </p>
        <p>
          {t('invoiceCustomer')}: {cus.name || '—'}
        </p>
        {cus.id ? (
          <p>
            {cus.idType || t('invoiceDocument')}: {cus.id}
          </p>
        ) : null}
        <hr />
        {items.length ? (
          items.map(it => {
            const l = this.line(it, false);
            return [<p class="sami-invoice__break">{it.description || '—'}</p>, row(`${this.qty(it.quantity)} x ${this.num(l.unit)}`, this.num(l.amount))];
          })
        ) : (
          <p class="sami-invoice__muted">{t('invoiceNoItems')}</p>
        )}
        <hr />
        {row(t('invoiceTaxable'), this.money(tot.taxable))}
        {tot.exempt ? row(t('invoiceExempt'), this.money(tot.exempt)) : null}
        {row(`${this.taxLabel} ${ratePct} %`, this.money(tot.tax))}
        {row(t('invoiceTotal').toUpperCase(), this.money(tot.total), true)}
        <p class="sami-invoice__words">
          {t('invoiceInWords')}: {tot.words}
        </p>
        {this.paymentTerms ? (
          <p>
            {t('invoicePayment')}: {this.paymentTerms}
          </p>
        ) : null}
        {this.notes ? <p class="sami-invoice__break">{this.notes}</p> : null}
        <hr />
        <footer class="sami-invoice__center sami-invoice__ticket-foot">
          {this.qrValue ? <sami-qr-code value={this.qrValue} size={112} margin={2} label={t('invoiceQr', { n: this.number })}></sami-qr-code> : null}
          {this.hash ? <p class="sami-invoice__break">{this.hash}</p> : null}
          {this.legend ? <p>{this.legend}</p> : null}
          {this.thanks ? <p class="sami-invoice__strong">{this.thanks}</p> : null}
        </footer>
      </article>
    );
  }

  render() {
    return <Host>{this.format === 'ticket' ? this.ticket() : this.a4()}</Host>;
  }
}
