import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { moneyFormat, relativeTime, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { PromoResult } from '../../molecules/promo-code/promo-code';

export interface ConversionDetail {
  /** `buy-base`: el cliente compra la moneda base (envía la otra). `sell-base`: la vende. */
  direction: 'buy-base' | 'sell-base';
  send: number;
  sendCurrency: string;
  receive: number;
  receiveCurrency: string;
  /** Tipo de cambio usado. */
  rate: number;
  /** Ahorro frente al banco, en la moneda cotizada (0 si no se conocen las tasas del banco). */
  savings: number;
}

/**
 * Calculadora de cambio de moneda para casas de cambio en línea: tipo de
 * compra y venta, «Envías» y «Recibes» (los dos se pueden escribir), botón
 * para invertir la operación, ahorro frente al banco, cupón de tipo de cambio
 * preferencial y aviso de actualización (con cuenta atrás opcional).
 */
@Component({
  tag: 'sami-currency-converter',
  styleUrl: 'currency-converter.scss',
})
export class CurrencyConverter {
  @Element() el: HTMLElement;

  /** Moneda base (la que se compra o vende). */
  @Prop() base: string = 'USD';

  /** Moneda cotizada (en la que se expresa el tipo de cambio). */
  @Prop() quote: string = 'PEN';

  /** Compra: lo que se paga por 1 unidad de la base cuando el cliente la vende. */
  @Prop() buy: number = 3.712;

  /** Venta: lo que cuesta 1 unidad de la base cuando el cliente la compra. */
  @Prop() sell: number = 3.745;

  /** Compra del banco (para calcular el ahorro). */
  @Prop() bankBuy?: number;

  /** Venta del banco (para calcular el ahorro). */
  @Prop() bankSell?: number;

  /** Ajuste del tipo de cambio con cupón (se suma a la compra y se resta a la venta). */
  @Prop({ mutable: true }) bonus: number = 0;

  /** Operación. */
  @Prop({ mutable: true, reflect: true }) direction: 'buy-base' | 'sell-base' = 'buy-base';

  /** Monto que se envía. */
  @Prop({ mutable: true }) amount: number = 1000;

  /** Fecha de la cotización (ISO); muestra «Actualizado hace 2 min». */
  @Prop() updatedAt?: string;

  /** Segundos hasta refrescar la cotización (0: sin cuenta atrás). Al llegar a 0 emite `samiRefresh`. */
  @Prop() refresh: number = 0;

  /** Muestra el campo de cupón. */
  @Prop() coupon: boolean = false;

  /** Valida el cupón; si es válido y devuelve `bonus`, se aplica. */
  @Prop() couponValidate?: (code: string) => (PromoResult & { bonus?: number }) | Promise<PromoResult & { bonus?: number }>;

  /** Texto del botón (vacío: sin botón). */
  @Prop() actionLabel?: string;

  /** Al cambiar montos u operación. */
  @Event() samiChange: EventEmitter<ConversionDetail>;

  /** Al pulsar el botón. */
  @Event() samiSubmit: EventEmitter<ConversionDetail>;

  /** Cuando termina la cuenta atrás de `refresh`. */
  @Event() samiRefresh: EventEmitter<void>;

  @State() left = 0;
  @State() receiveDraft: string | null = null;
  @State() sendDraft: string | null = null;

  private id = uniqueId('sami-fx');
  private timer?: number;

  connectedCallback() {
    this.restart();
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
  }

  @Watch('refresh')
  @Watch('updatedAt')
  restart() {
    window.clearInterval(this.timer);
    if (!this.refresh) return;
    this.left = this.refresh;
    this.timer = window.setInterval(() => {
      this.left = Math.max(0, this.left - 1);
      if (this.left === 0) {
        this.samiRefresh.emit();
        this.left = this.refresh;
      }
    }, 1000);
  }

  private rate() {
    return this.direction === 'buy-base' ? Math.max(0, this.sell - this.bonus) : this.buy + this.bonus;
  }

  private calc(send = this.amount): ConversionDetail {
    const r = this.rate();
    const buyBase = this.direction === 'buy-base';
    const receive = buyBase ? (r ? send / r : 0) : send * r;
    let savings = 0;
    if (buyBase && this.bankSell) savings = receive * (this.bankSell - r);
    if (!buyBase && this.bankBuy) savings = send * (r - this.bankBuy);
    return {
      direction: this.direction,
      send,
      sendCurrency: buyBase ? this.quote : this.base,
      receive: Math.round(receive * 100) / 100,
      receiveCurrency: buyBase ? this.base : this.quote,
      rate: r,
      savings: Math.max(0, Math.round(savings * 100) / 100),
    };
  }

  /** Resultado actual. */
  @Method()
  async getDetail(): Promise<ConversionDetail> {
    return this.calc();
  }

  private parse(s: string): number {
    const loc = getLocale();
    const dec = (1.5).toLocaleString(loc).charAt(1);
    const clean = s.replace(new RegExp(`[^0-9${dec === ',' ? ',' : '.'}]`, 'g'), '').replace(',', '.');
    const n = parseFloat(clean);
    return Number.isFinite(n) ? n : 0;
  }

  private fmt(n: number, dec = 2) {
    return n.toLocaleString(getLocale(), { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  private emit() {
    this.samiChange.emit(this.calc());
  }

  private swap() {
    const d = this.calc();
    this.direction = this.direction === 'buy-base' ? 'sell-base' : 'buy-base';
    this.amount = d.receive;
    this.sendDraft = this.receiveDraft = null;
    this.emit();
  }

  private field(kind: 'send' | 'receive', d: ConversionDetail) {
    const fid = `${this.id}-${kind}`;
    const value = kind === 'send' ? (this.sendDraft ?? this.fmt(d.send)) : (this.receiveDraft ?? this.fmt(d.receive));
    const cur = kind === 'send' ? d.sendCurrency : d.receiveCurrency;
    return (
      <div class="sami-fx__field">
        <label class="sami-fx__label" htmlFor={fid}>
          {kind === 'send' ? t('fxSend') : t('fxReceive')}
        </label>
        <div class="sami-fx__control">
          <input
            id={fid}
            class="sami-fx__input"
            inputmode="decimal"
            autocomplete="off"
            value={value}
            onFocus={(e: any) => e.target.select()}
            onInput={(e: any) => {
              const v = e.target.value;
              const n = this.parse(v);
              if (kind === 'send') {
                this.sendDraft = v;
                this.receiveDraft = null;
                this.amount = n;
              } else {
                this.receiveDraft = v;
                this.sendDraft = null;
                const r = this.rate();
                this.amount = Math.round((this.direction === 'buy-base' ? n * r : r ? n / r : 0) * 100) / 100;
              }
              this.emit();
            }}
            onBlur={() => {
              this.sendDraft = this.receiveDraft = null;
            }}
          />
          <span class="sami-fx__cur">
            <span class="sami-fx__code">{cur}</span>
          </span>
        </div>
      </div>
    );
  }

  render() {
    const d = this.calc();
    const buyBase = this.direction === 'buy-base';
    const mm = Math.floor(this.left / 60);
    const ss = String(this.left % 60).padStart(2, '0');
    const sym = (c: string) => {
      try {
        const part = moneyFormat(c).formatToParts(0).find(p => p.type === 'currency');
        return part ? part.value : c;
      } catch (e) {
        return c;
      }
    };
    return (
      <Host>
        <section class="sami-fx" aria-label={t('fxHeading')}>
          <sami-segmented
            block
            label={t('fxOperation')}
            options={[
              { value: 'buy-base', label: t('fxWant', { cur: this.base }) },
              { value: 'sell-base', label: t('fxWant', { cur: this.quote }) },
            ]}
            value={this.direction}
            onSamiChange={(ev: CustomEvent<string>) => {
              ev.stopPropagation();
              if (ev.detail !== this.direction) {
                this.direction = ev.detail as any;
                this.emit();
              }
            }}
          ></sami-segmented>

          <dl class="sami-fx__rates">
            <div class={{ 'is-active': !buyBase }}>
              <dt>{t('fxBuy')}</dt>
              <dd>{this.fmt(this.buy + this.bonus, 3)}</dd>
            </div>
            <div class={{ 'is-active': buyBase }}>
              <dt>{t('fxSell')}</dt>
              <dd>{this.fmt(Math.max(0, this.sell - this.bonus), 3)}</dd>
            </div>
          </dl>

          <div class="sami-fx__pair">
            {this.field('send', d)}
            <button type="button" class="sami-fx__swap" aria-label={t('fxSwap')} title={t('fxSwap')} onClick={() => this.swap()}>
              <sami-icon name="arrow-up-down" size={18}></sami-icon>
            </button>
            {this.field('receive', d)}
          </div>

          <p class="sami-fx__line" aria-live="polite">
            {t('fxRateUsed', { base: this.base, rate: `${sym(this.quote)} ${this.fmt(d.rate, 3)}` })}
            {this.bonus ? <span class="sami-fx__bonus">{t('fxPreferential')}</span> : null}
          </p>

          {d.savings > 0 ? (
            <p class="sami-fx__savings">
              <sami-icon name="hand-coins" size={16}></sami-icon>
              {t('fxSavings', { amount: `${sym(this.quote)} ${this.fmt(d.savings)}` })}
            </p>
          ) : null}

          {this.coupon ? (
            <sami-promo-code
              collapsed
              label={t('fxCoupon')}
              validate={async (code: string) => {
                const r: any = this.couponValidate ? await this.couponValidate(code) : { ok: true };
                if (r && r.ok && typeof r.bonus === 'number') {
                  this.bonus = r.bonus;
                  this.emit();
                }
                return r;
              }}
              onSamiRemove={(ev: CustomEvent) => {
                ev.stopPropagation();
                this.bonus = 0;
                this.emit();
              }}
            ></sami-promo-code>
          ) : null}

          {this.actionLabel ? (
            <sami-button variant="primary" size="lg" block disabled={!(d.send > 0)} onClick={() => this.samiSubmit.emit(this.calc())}>
              {this.actionLabel}
            </sami-button>
          ) : null}

          {this.updatedAt || this.refresh ? (
            <p class="sami-fx__updated">
              <span class="sami-fx__upd">
                <span class="sami-fx__live" aria-hidden="true"></span>
                {this.updatedAt ? t('fxUpdated', { when: relativeTime(this.updatedAt) }) : null}
              </span>
              {this.refresh ? (
                <span>
                  {t('fxRefreshIn')} <span class="sami-fx__timer">{`${mm}:${ss}`}</span>
                </span>
              ) : null}
            </p>
          ) : null}
        </section>
      </Host>
    );
  }
}
