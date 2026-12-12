import { Component, Event, EventEmitter, h, Host, Prop, Watch } from '@stencil/core';
import { moneyFormat, parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { PromoResult } from '../../molecules/promo-code/promo-code';

export interface CartItem {
  id: string;
  name: string;
  image?: string;
  /** Resumen de opciones («Grande, Papas fritas»). */
  options?: string;
  /** Nota del cliente. */
  note?: string;
  /** Precio unitario. */
  price: number;
  /** Precio unitario anterior (tachado). */
  oldPrice?: number;
  quantity: number;
  max?: number;
}

export interface CartTotals {
  count: number;
  subtotal: number;
  discount: number;
  delivery: number;
  service: number;
  total: number;
  /** Lo que falta para el pedido mínimo (0 si ya se alcanzó). */
  missingForMin: number;
}

/**
 * Carrito o resumen del pedido: productos con foto, opciones y cantidad,
 * subtotal, descuento, envío (gratis desde un monto, con barra de progreso),
 * tarifa de servicio y total. Avisa si falta para el pedido mínimo y bloquea
 * el pago hasta alcanzarlo. Opcionalmente incluye el campo de cupón.
 */
@Component({
  tag: 'sami-cart',
  styleUrl: 'cart.scss',
})
export class Cart {
  /** Productos (array o JSON). */
  @Prop({ mutable: true }) items: string | CartItem[] = [];

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Título. */
  @Prop() heading?: string;

  /** Negocio (segunda línea del título). */
  @Prop() merchant?: string;

  /** Costo de envío (vacío: no se muestra). */
  @Prop() deliveryFee?: number;

  /** Envío gratis desde este subtotal. */
  @Prop() freeDeliveryFrom?: number;

  /** Tarifa de servicio. */
  @Prop() serviceFee?: number;

  /** Descuento aplicado (positivo). */
  @Prop() discount: number = 0;

  /** Texto del descuento («Cupón BIENVENIDO»). */
  @Prop() discountLabel?: string;

  /** Pedido mínimo (subtotal). */
  @Prop() minOrder?: number;

  /** Muestra el campo de cupón. */
  @Prop() promo: boolean = false;

  /** Validador del cupón (ver `sami-promo-code`). */
  @Prop() promoValidate?: (code: string) => PromoResult | Promise<PromoResult>;

  /** Texto del botón de pago. */
  @Prop() checkoutLabel?: string;

  /** Oculta el botón de pago (resumen de un pedido ya hecho). */
  @Prop() hideCheckout: boolean = false;

  /** Oculta el resumen de importes (cuando la página lo muestra aparte, p. ej. en el pago). */
  @Prop() hideSummary: boolean = false;

  /** Permite cambiar cantidades y quitar productos. */
  @Prop() editable: boolean = true;

  /** Al cambiar productos o cantidades. */
  @Event() samiChange: EventEmitter<{ items: CartItem[]; totals: CartTotals }>;

  /** Al quitar un producto. */
  @Event() samiRemove: EventEmitter<{ item: CartItem }>;

  /** Al pulsar el botón de pago. */
  @Event() samiCheckout: EventEmitter<{ items: CartItem[]; totals: CartTotals }>;

  private list(): CartItem[] {
    return parseJson<CartItem[]>(this.items, []);
  }

  @Watch('items')
  normalize() {
    if (typeof this.items === 'string') this.items = this.list();
  }

  componentWillLoad() {
    this.normalize();
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  }

  private totals(items = this.list()): CartTotals {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const free = this.freeDeliveryFrom != null && subtotal >= this.freeDeliveryFrom;
    const delivery = this.deliveryFee != null && !free ? this.deliveryFee : 0;
    const service = this.serviceFee || 0;
    const discount = Math.min(this.discount || 0, subtotal);
    return {
      count,
      subtotal,
      discount,
      delivery,
      service,
      total: Math.max(0, subtotal - discount + delivery + service),
      missingForMin: this.minOrder ? Math.max(0, this.minOrder - subtotal) : 0,
    };
  }

  private setQty(item: CartItem, n: number) {
    let items = this.list();
    if (n <= 0) {
      items = items.filter(i => i.id !== item.id);
      this.samiRemove.emit({ item });
    } else items = items.map(i => (i.id === item.id ? { ...i, quantity: n } : i));
    this.items = items;
    this.samiChange.emit({ items, totals: this.totals(items) });
  }

  render() {
    const items = this.list();
    const tt = this.totals(items);
    const nf = new Intl.NumberFormat(getLocale());
    const heading = this.heading || t('cartHeading');
    if (!items.length) {
      return (
        <Host>
          <section class="sami-cart" aria-label={heading}>
            <sami-empty-state icon="shopping-cart" heading={t('cartEmpty')} description={t('cartEmptyHint')}></sami-empty-state>
          </section>
        </Host>
      );
    }
    const freeLeft = this.freeDeliveryFrom != null && Number(this.deliveryFee) !== 0 ? Math.max(0, this.freeDeliveryFrom - tt.subtotal) : null;
    return (
      <Host>
        <section class="sami-cart" aria-label={heading}>
          <header class="sami-cart__head">
            <h2 class="sami-cart__title">{heading}</h2>
            <p class="sami-cart__sub">
              {this.merchant ? `${this.merchant} · ` : ''}
              {t(tt.count === 1 ? 'cartCountOne' : 'cartCount', { n: nf.format(tt.count) })}
            </p>
          </header>

          {freeLeft != null ? (
            <div class={{ 'sami-cart__goal': true, 'is-done': freeLeft === 0 }}>
              <p>
                <sami-icon name={freeLeft === 0 ? 'check-circle' : 'truck'} size={16}></sami-icon>
                {freeLeft === 0 ? t('cartFreeReached') : t('cartFreeLeft', { amount: this.money(freeLeft) })}
              </p>
              <div class="sami-cart__bar" aria-hidden="true">
                <span style={{ width: `${Math.min(100, (tt.subtotal / (this.freeDeliveryFrom || 1)) * 100)}%` }}></span>
              </div>
            </div>
          ) : null}

          <ul class="sami-cart__items">
            {items.map(i => (
              <li class="sami-cart__item">
                {i.image ? <img class="sami-cart__img" src={i.image} alt="" loading="lazy" /> : null}
                <div class="sami-cart__info">
                  <p class="sami-cart__name">{i.name}</p>
                  {i.options ? <p class="sami-cart__opts">{i.options}</p> : null}
                  {i.note ? (
                    <p class="sami-cart__note">
                      <sami-icon name="message-square" size={12}></sami-icon>
                      {i.note}
                    </p>
                  ) : null}
                  <p class="sami-cart__price">
                    {this.money(i.price * i.quantity)}
                    {i.oldPrice ? <s class="sami-cart__old">{this.money(i.oldPrice * i.quantity)}</s> : null}
                  </p>
                </div>
                {this.editable ? (
                  <sami-quantity-stepper
                    size="sm"
                    variant="outline"
                    name={i.name}
                    value={i.quantity}
                    max={i.max ?? 20}
                    onSamiChange={(ev: CustomEvent<number>) => {
                      ev.stopPropagation();
                      this.setQty(i, ev.detail);
                    }}
                  ></sami-quantity-stepper>
                ) : (
                  <span class="sami-cart__qty">× {nf.format(i.quantity)}</span>
                )}
              </li>
            ))}
          </ul>

          {this.promo ? (
            <sami-promo-code class="sami-cart__promo" collapsed validate={this.promoValidate}></sami-promo-code>
          ) : null}

          {this.hideSummary ? null : (
          <dl class="sami-cart__sum">
            <div>
              <dt>{t('subtotal')}</dt>
              <dd>{this.money(tt.subtotal)}</dd>
            </div>
            {tt.discount ? (
              <div class="is-discount">
                <dt>{this.discountLabel || t('discount')}</dt>
                <dd>−{this.money(tt.discount)}</dd>
              </div>
            ) : null}
            {this.deliveryFee != null ? (
              <div>
                <dt>{t('cartDelivery')}</dt>
                <dd class={{ 'is-free': tt.delivery === 0 }}>{tt.delivery === 0 ? t('free') : this.money(tt.delivery)}</dd>
              </div>
            ) : null}
            {this.serviceFee ? (
              <div>
                <dt>{t('cartService')}</dt>
                <dd>{this.money(tt.service)}</dd>
              </div>
            ) : null}
            <div class="sami-cart__total">
              <dt>{t('total')}</dt>
              <dd>{this.money(tt.total)}</dd>
            </div>
          </dl>
          )}

          {tt.missingForMin > 0 && !this.hideCheckout ? (
            <p class="sami-cart__min" role="status">
              <sami-icon name="info" size={16}></sami-icon>
              {t('cartMinLeft', { amount: this.money(tt.missingForMin), min: this.money(this.minOrder || 0) })}
            </p>
          ) : null}

          {this.hideCheckout ? null : (
            <sami-button variant="primary" block size="lg" disabled={tt.missingForMin > 0} onClick={() => this.samiCheckout.emit({ items, totals: tt })}>
              <span class="sami-cart__cta">
                <span>{this.checkoutLabel || t('cartCheckout')}</span>
                <span>{this.money(tt.total)}</span>
              </span>
            </sami-button>
          )}
        </section>
      </Host>
    );
  }
}
