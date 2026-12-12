import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { moneyFormat, parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export type Fulfilment = 'delivery' | 'pickup' | 'local';

const FULFILMENT_ICON: Record<Fulfilment, string> = { delivery: 'truck', pickup: 'store', local: 'utensils' };

/**
 * Tarjeta de producto para menús, tiendas y ofertas: foto, nombre,
 * descripción, precio con precio anterior y % de descuento, etiquetas
 * (vegetariano, picante…), vendidos, fin de la oferta y modos de entrega.
 * La acción puede ser un selector de cantidad (`action="stepper"`), un botón
 * o ninguna. Con `openable` (o `href`) toda la tarjeta abre el detalle.
 */
@Component({
  tag: 'sami-product-card',
  styleUrl: 'product-card.scss',
})
export class ProductCard {
  /** Nombre del producto. */
  @Prop() heading!: string;

  /** Descripción corta (se corta a 2 líneas). */
  @Prop() description?: string;

  /** Foto. */
  @Prop() image?: string;

  /** Texto alternativo de la foto (por defecto, vacío: la foto es decorativa). */
  @Prop() imageAlt: string = '';

  /** Precio actual. */
  @Prop() price?: number;

  /** Precio anterior (tachado). Calcula el % de descuento. */
  @Prop() oldPrice?: number;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Antepone «Desde» al precio. */
  @Prop() priceFrom: boolean = false;

  /** Insignia sobre la foto («Más vendido», «Nuevo»). */
  @Prop() badge?: string;

  /** Etiquetas (array o lista separada por comas). */
  @Prop() tags: string | string[] = [];

  /** Negocio o marca, encima del nombre. */
  @Prop() merchant?: string;

  /** Unidades vendidas. */
  @Prop() soldCount?: number;

  /** Fin de la oferta (fecha ISO): muestra la cuenta atrás. */
  @Prop() endsAt?: string;

  /** Modos de entrega: `delivery`, `pickup`, `local` (array o lista). */
  @Prop() fulfilment: string | Fulfilment[] = [];

  /** Valoración (0–5). */
  @Prop() rating?: number;

  /** Número de valoraciones. */
  @Prop() ratingCount?: number;

  /** `vertical` (foto arriba) u `horizontal` (texto a la izquierda y foto a la derecha, para menús). */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  /** Acción: selector de cantidad, botón o ninguna. */
  @Prop() action: 'stepper' | 'button' | 'none' = 'stepper';

  /** Texto del botón (con `action="button"`) o del «Agregar» del selector. */
  @Prop() actionLabel?: string;

  /** Cantidad en el carrito. */
  @Prop({ mutable: true }) quantity: number = 0;

  /** Máximo por pedido. */
  @Prop() maxQuantity: number = 20;

  /** Agotado: atenúa la tarjeta y desactiva la acción. */
  @Prop({ reflect: true }) soldOut: boolean = false;

  /** Agotado: muestra este botón («Avísame») en lugar de la acción y emite `samiNotify`. */
  @Prop() notifyLabel?: string;

  /** Enlace al detalle. */
  @Prop() href?: string;

  /** Toda la tarjeta emite `samiOpen` (p. ej. para abrir las opciones en un modal). */
  @Prop() openable: boolean = false;

  /** Al cambiar la cantidad con el selector. */
  @Event() samiQuantityChange: EventEmitter<{ quantity: number }>;

  /** Al pulsar el botón (`action="button"`). */
  @Event() samiAdd: EventEmitter<void>;

  /** Al pulsar la tarjeta (con `openable`). */
  @Event() samiOpen: EventEmitter<void>;

  /** Al pedir aviso de un producto agotado (`notify-label`). */
  @Event() samiNotify: EventEmitter<void>;

  @State() now = Date.now();
  private timer?: number;

  connectedCallback() {
    this.startTimer();
  }

  @Watch('endsAt')
  startTimer() {
    window.clearInterval(this.timer);
    if (this.endsAt) this.timer = window.setInterval(() => (this.now = Date.now()), 1000);
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
  }

  private left(): string {
    const end = Date.parse(this.endsAt || '');
    if (!Number.isFinite(end)) return '';
    let s = Math.max(0, Math.floor((end - this.now) / 1000));
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const p = (n: number) => String(n).padStart(2, '0');
    const hms = `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
    return d ? `${d} d ${hms}` : hms;
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  }

  private list(v: string | string[]): string[] {
    if (Array.isArray(v)) return v;
    const s = String(v || '').trim();
    if (s.startsWith('[')) return parseJson<string[]>(s, []);
    return s ? s.split(',').map(x => x.trim()).filter(Boolean) : [];
  }

  render() {
    const tags = this.list(this.tags);
    const ful = this.list(this.fulfilment) as Fulfilment[];
    const off = this.oldPrice && this.price != null && this.oldPrice > this.price ? Math.round((1 - this.price / this.oldPrice) * 100) : 0;
    const nf = new Intl.NumberFormat(getLocale());
    const titleInner = this.href ? (
      <a class="sami-pcard__link" href={safeUrl(this.href)}>
        {this.heading}
      </a>
    ) : this.openable ? (
      <button type="button" class="sami-pcard__link" onClick={() => this.samiOpen.emit()} aria-haspopup="dialog">
        {this.heading}
      </button>
    ) : (
      this.heading
    );
    return (
      <Host>
        <article class={{ 'sami-pcard': true, 'has-link': !!(this.href || this.openable) }}>
          {this.image ? (
            <div class="sami-pcard__media">
              <img src={this.image} alt={this.imageAlt} loading="lazy" decoding="async" />
              {off && this.layout === 'vertical' ? <span class="sami-pcard__off">{t('discountOff', { n: off })}</span> : null}
              {this.badge ? <span class="sami-pcard__badge">{this.badge}</span> : null}
              {this.soldOut ? <span class="sami-pcard__soldout">{t('soldOut')}</span> : null}
            </div>
          ) : null}
          <div class="sami-pcard__body">
            {this.merchant ? <p class="sami-pcard__merchant">{this.merchant}</p> : null}
            <h3 class="sami-pcard__title">{titleInner}</h3>
            {this.soldOut && !this.image ? <span class="sami-pcard__soldout sami-pcard__soldout--inline">{t('soldOut')}</span> : null}
            {this.rating != null ? (
              <p class="sami-pcard__rating" aria-label={t('ratingOutOf', { n: this.rating.toLocaleString(getLocale(), { maximumFractionDigits: 1 }) })}>
                <sami-icon name="star-filled" size={14}></sami-icon>
                <span aria-hidden="true">{this.rating.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                {this.ratingCount ? <span class="sami-pcard__muted" aria-hidden="true">({nf.format(this.ratingCount)})</span> : null}
              </p>
            ) : null}
            {this.description ? <p class="sami-pcard__desc">{this.description}</p> : null}
            {tags.length ? (
              <ul class="sami-pcard__tags" aria-label={t('tags')}>
                {tags.map(x => (
                  <li>{x}</li>
                ))}
              </ul>
            ) : null}
            {ful.length ? (
              <ul class="sami-pcard__ful" aria-label={t('fulfilment')}>
                {ful.map(f => (
                  <li>
                    <sami-icon name={FULFILMENT_ICON[f] || 'check'} size={14}></sami-icon>
                    {t('ful_' + f)}
                  </li>
                ))}
              </ul>
            ) : null}
            <div class="sami-pcard__foot">
              <div class="sami-pcard__prices">
                {this.price != null ? (
                  <p class="sami-pcard__price">
                    {this.priceFrom ? <span class="sami-pcard__from">{t('priceFrom')} </span> : null}
                    {this.oldPrice ? <span class="sami-visually-hidden">{t('priceNow')} </span> : null}
                    {this.money(this.price)}
                    {off && (this.layout === 'horizontal' || !this.image) ? <span class="sami-pcard__off sami-pcard__off--inline">{t('discountOff', { n: off })}</span> : null}
                  </p>
                ) : null}
                {this.oldPrice ? (
                  <p class="sami-pcard__old">
                    <span class="sami-visually-hidden">{t('priceBefore')} </span>
                    <s>{this.money(this.oldPrice)}</s>
                  </p>
                ) : null}
                {this.soldCount ? <p class="sami-pcard__muted">{t('soldCount', { n: nf.format(this.soldCount) })}</p> : null}
                {this.endsAt ? (
                  <p class="sami-pcard__ends">
                    <sami-icon name="clock" size={14}></sami-icon>
                    <span>{t('endsIn')}</span>
                    <time dateTime={this.endsAt}>{this.left()}</time>
                  </p>
                ) : null}
              </div>
              {this.soldOut && this.notifyLabel && this.action !== 'none' ? (
                <sami-button class="sami-pcard__action" size="sm" variant="secondary" icon="bell" onClick={() => this.samiNotify.emit()}>
                  {this.notifyLabel}
                </sami-button>
              ) : this.action === 'stepper' ? (
                <sami-quantity-stepper
                  class="sami-pcard__action"
                  size="sm"
                  name={this.heading}
                  value={this.quantity}
                  max={this.maxQuantity}
                  disabled={this.soldOut}
                  addLabel={this.actionLabel}
                  onSamiChange={(ev: CustomEvent<number>) => {
                    ev.stopPropagation();
                    this.quantity = ev.detail;
                    this.samiQuantityChange.emit({ quantity: ev.detail });
                  }}
                ></sami-quantity-stepper>
              ) : this.action === 'button' ? (
                <sami-button class="sami-pcard__action" size="sm" variant="primary" disabled={this.soldOut} onClick={() => this.samiAdd.emit()}>
                  {this.actionLabel || t('qtyAdd')}
                </sami-button>
              ) : null}
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
