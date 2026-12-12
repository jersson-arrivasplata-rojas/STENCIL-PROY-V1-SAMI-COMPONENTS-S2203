import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { initials, moneyFormat } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de restaurante o tienda para apps de pedidos: portada, logo,
 * nombre, tipo de cocina, valoración, tiempo de entrega, costo de envío
 * (o «Envío gratis»), pedido mínimo, distancia y promoción. `status`
 * marca el local cerrado («Abre a las 18:00»), en pausa u ocupado.
 */
@Component({
  tag: 'sami-store-card',
  styleUrl: 'store-card.scss',
})
export class StoreCard {
  /** Nombre del local. */
  @Prop() heading!: string;

  /** Foto de portada. */
  @Prop() image?: string;

  /** Logo (si falta, iniciales). */
  @Prop() logo?: string;

  /** Tipo de cocina o rubro («Peruana · Ceviches»). */
  @Prop() cuisine?: string;

  /** Valoración (0–5). */
  @Prop() rating?: number;

  /** Número de valoraciones. */
  @Prop() ratingCount?: number;

  /** Tiempo de entrega («25–35 min»). */
  @Prop() deliveryTime?: string;

  /** Costo de envío; 0 muestra «Envío gratis». */
  @Prop() deliveryFee?: number;

  /** Pedido mínimo. */
  @Prop() minOrder?: number;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Distancia («1,2 km»). */
  @Prop() distance?: string;

  /** Promoción destacada («-20 % en ceviches»). */
  @Prop() promo?: string;

  /** Estado del local. */
  @Prop({ reflect: true }) status: 'open' | 'closed' | 'paused' | 'busy' = 'open';

  /** Hora de apertura, con `status="closed"`. */
  @Prop() opensAt?: string;

  /** Enlace a la tienda. */
  @Prop() href?: string;

  /** Guardado en favoritos. */
  @Prop({ mutable: true }) favorite: boolean = false;

  /** Oculta el botón de favorito. */
  @Prop() hideFavorite: boolean = false;

  /** `vertical` (portada arriba) u `horizontal` (fila compacta para listas). */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  /** Al marcar o desmarcar favorito. */
  @Event() samiFavorite: EventEmitter<{ favorite: boolean }>;

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  }

  private statusText(): string {
    if (this.status === 'closed') return this.opensAt ? t('storeOpensAt', { time: this.opensAt }) : t('storeClosed');
    if (this.status === 'paused') return t('storePaused');
    if (this.status === 'busy') return t('storeBusy');
    return '';
  }

  render() {
    const nf = new Intl.NumberFormat(getLocale());
    const st = this.statusText();
    const meta: any[] = [];
    if (this.deliveryTime)
      meta.push(
        <li>
          <sami-icon name="clock" size={14}></sami-icon>
          {this.deliveryTime}
        </li>,
      );
    if (this.deliveryFee != null)
      meta.push(
        <li class={{ 'is-free': this.deliveryFee === 0 }}>
          <sami-icon name="truck" size={14}></sami-icon>
          {this.deliveryFee === 0 ? t('freeDelivery') : t('deliveryFee', { amount: this.money(this.deliveryFee) })}
        </li>,
      );
    if (this.distance)
      meta.push(
        <li>
          <sami-icon name="map-pin" size={14}></sami-icon>
          {this.distance}
        </li>,
      );
    return (
      <Host>
        <article class={{ 'sami-scard': true, 'has-link': !!this.href, 'is-unavailable': this.status === 'closed' || this.status === 'paused' }}>
          <div class="sami-scard__media">
            {this.image ? <img src={this.image} alt="" loading="lazy" decoding="async" /> : null}
            {st ? <span class={`sami-scard__status sami-scard__status--${this.status}`}>{st}</span> : null}
            {this.promo ? (
              <span class="sami-scard__promo">
                <sami-icon name="percent" size={12}></sami-icon>
                {this.promo}
              </span>
            ) : null}
            {this.hideFavorite ? null : (
              <sami-favorite-button
                class="sami-scard__fav"
                label={t('favoriteSaveName', { name: this.heading })}
                overlay
                pressed={this.favorite}
                onSamiChange={(ev: CustomEvent<any>) => {
                  ev.stopPropagation();
                  this.favorite = !!ev.detail;
                  this.samiFavorite.emit({ favorite: this.favorite });
                }}
              ></sami-favorite-button>
            )}
          </div>
          <div class="sami-scard__body">
            <span class="sami-scard__logo" aria-hidden="true">
              {this.logo ? <img src={this.logo} alt="" /> : initials(this.heading)}
            </span>
            <div class="sami-scard__text">
              <div class="sami-scard__row">
                <h3 class="sami-scard__title">
                  {this.href ? (
                    <a class="sami-scard__link" href={safeUrl(this.href)}>
                      {this.heading}
                    </a>
                  ) : (
                    this.heading
                  )}
                </h3>
                {this.rating != null ? (
                  <span class="sami-scard__rating" aria-label={t('ratingOutOf', { n: this.rating.toLocaleString(getLocale(), { maximumFractionDigits: 1 }) })}>
                    <sami-icon name="star-filled" size={14}></sami-icon>
                    <span aria-hidden="true">{this.rating.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                    {this.ratingCount ? <span class="sami-scard__muted" aria-hidden="true">({nf.format(this.ratingCount)})</span> : null}
                  </span>
                ) : null}
              </div>
              {this.cuisine ? <p class="sami-scard__cuisine">{this.cuisine}</p> : null}
              {meta.length ? <ul class="sami-scard__meta">{meta}</ul> : null}
              {this.minOrder ? <p class="sami-scard__muted">{t('minOrder', { amount: this.money(this.minOrder) })}</p> : null}
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
