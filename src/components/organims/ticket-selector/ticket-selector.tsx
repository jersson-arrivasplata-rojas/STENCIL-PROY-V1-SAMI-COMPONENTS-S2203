import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { moneyFormat, parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface TicketType {
  id: string;
  name: string;
  description?: string;
  price: number;
  /** Cargo por servicio, por entrada. */
  fee?: number;
  /** Entradas que quedan (muestra «Quedan N» si son pocas). */
  available?: number;
  /** Máximo por compra de este tipo. */
  max?: number;
  /** `soldout`, `soon` (próximamente) o `ended` (venta terminada). */
  status?: 'available' | 'soldout' | 'soon' | 'ended';
  /** Texto del estado o fin de la venta («Hasta el 15 dic»). */
  note?: string;
}

export interface TicketLine {
  ticket: TicketType;
  quantity: number;
  subtotal: number;
  fees: number;
}

/**
 * Selector de entradas por tipo (general, VIP, preferencial, preventa):
 * precio, cargo por servicio, entradas restantes, agotado o próximamente,
 * cantidad con − y +, máximo por compra y total con cargos. El botón emite
 * `samiCheckout` con las líneas elegidas.
 */
@Component({
  tag: 'sami-ticket-selector',
  styleUrl: 'ticket-selector.scss',
})
export class TicketSelector {
  /** Tipos de entrada (array o JSON). */
  @Prop() tickets: string | TicketType[] = [];

  /** Cantidades: `{ id: n }` (objeto o JSON). */
  @Prop({ mutable: true }) value: string | Record<string, number> = {};

  /** Máximo de entradas por compra (todas juntas). */
  @Prop() maxTotal: number = 10;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Muestra «Quedan N» por debajo de este número. */
  @Prop() fewThreshold: number = 20;

  /** Título. */
  @Prop() heading?: string;

  /** Texto del botón (vacío: sin botón). */
  @Prop() checkoutLabel?: string;

  /** Al cambiar cantidades. */
  @Event() samiChange: EventEmitter<{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number }>;

  /** Al pulsar el botón. */
  @Event() samiCheckout: EventEmitter<{ value: Record<string, number>; lines: TicketLine[]; total: number; count: number }>;

  private list(): TicketType[] {
    return parseJson<TicketType[]>(this.tickets, []);
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }

  private detail() {
    const v = parseJson<Record<string, number>>(this.value, {}) || {};
    const lines: TicketLine[] = this.list()
      .filter(tk => v[tk.id] > 0)
      .map(tk => ({ ticket: tk, quantity: v[tk.id], subtotal: tk.price * v[tk.id], fees: (tk.fee || 0) * v[tk.id] }));
    const count = lines.reduce((s, l) => s + l.quantity, 0);
    const total = lines.reduce((s, l) => s + l.subtotal + l.fees, 0);
    return { value: { ...v }, lines, total, count };
  }

  private set(id: string, n: number) {
    const v = { ...(parseJson<Record<string, number>>(this.value, {}) || {}) };
    if (n > 0) v[id] = n;
    else delete v[id];
    this.value = v;
    this.samiChange.emit(this.detail());
  }

  render() {
    const d = this.detail();
    const nf = new Intl.NumberFormat(getLocale());
    const fees = d.lines.reduce((s, l) => s + l.fees, 0);
    return (
      <Host>
        <section class="sami-tsel" aria-label={this.heading || t('tickets')}>
          {this.heading ? <h3 class="sami-tsel__title">{this.heading}</h3> : null}
          <ul class="sami-tsel__list">
            {this.list().map(tk => {
              const q = d.value[tk.id] || 0;
              const st = tk.status || (tk.available === 0 ? 'soldout' : 'available');
              const sellable = st === 'available';
              const room = this.maxTotal - (d.count - q);
              const max = Math.max(0, Math.min(tk.max ?? 10, tk.available ?? 99, room));
              return (
                <li class={{ 'sami-tsel__item': true, 'is-off': !sellable, 'is-on': q > 0 }}>
                  <div class="sami-tsel__info">
                    <p class="sami-tsel__name">{tk.name}</p>
                    {tk.description ? <p class="sami-tsel__desc">{tk.description}</p> : null}
                    <p class="sami-tsel__price">
                      <strong>{tk.price === 0 ? t('free') : this.money(tk.price)}</strong>
                      {tk.fee ? <span> + {t('ticketFee', { amount: this.money(tk.fee) })}</span> : null}
                    </p>
                    {sellable && tk.available != null && tk.available <= this.fewThreshold ? <p class="sami-tsel__few">{t('ticketsLeft', { n: nf.format(tk.available) })}</p> : null}
                    {tk.note ? <p class="sami-tsel__desc">{tk.note}</p> : null}
                  </div>
                  {sellable ? (
                    <sami-quantity-stepper
                      size="sm"
                      variant="outline"
                      collapsible={false}
                      min={0}
                      max={Math.max(q, max)}
                      value={q}
                      name={tk.name}
                      onSamiChange={(ev: CustomEvent<number>) => {
                        ev.stopPropagation();
                        this.set(tk.id, ev.detail);
                      }}
                    ></sami-quantity-stepper>
                  ) : (
                    <span class={`sami-tsel__state is-${st}`}>{t('ticketStatus_' + st)}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {d.count >= this.maxTotal ? (
            <p class="sami-tsel__limit" role="status">
              <sami-icon name="info" size={14}></sami-icon>
              {t('ticketsMax', { n: this.maxTotal })}
            </p>
          ) : null}
          <div class="sami-tsel__foot">
            <div class="sami-tsel__sum" aria-live="polite">
              <span>{d.count ? t(d.count === 1 ? 'ticketsOne' : 'ticketsN', { n: nf.format(d.count) }) : t('ticketsNone')}</span>
              <strong>{this.money(d.total)}</strong>
              {fees ? <span class="sami-tsel__fees">{t('ticketFeesIncluded', { amount: this.money(fees) })}</span> : null}
            </div>
            {this.checkoutLabel ? (
              <sami-button variant="primary" size="lg" disabled={!d.count} onClick={() => this.samiCheckout.emit(this.detail())}>
                {this.checkoutLabel}
              </sami-button>
            ) : null}
          </div>
        </section>
      </Host>
    );
  }
}
