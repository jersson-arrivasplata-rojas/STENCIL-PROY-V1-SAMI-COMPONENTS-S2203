import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { moneyFormat, parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface ListingImage {
  src: string;
  alt?: string;
}

export interface ListingMeta {
  icon?: string;
  label: string;
}

/**
 * Tarjeta de resultado para catálogos de reservas: tours, alojamientos,
 * alquileres, inmuebles, autos… Foto o carrusel de fotos, favorito,
 * insignia, categoría, título enlazado, valoración, características, precio
 * («Desde S/ 420 por persona», precio anterior tachado) y acciones.
 *
 * - `layout="horizontal"` pone la foto a la izquierda (listas con mapa); en
 *   anchos pequeños vuelve a vertical sola.
 * - Toda la tarjeta lleva al `href` del título; los botones de dentro siguen
 *   funcionando por separado.
 *
 * @slot actions - Botones («Ver detalles», «Reservar», «+ Mi viaje»).
 * @slot - Contenido extra bajo la descripción.
 */
@Component({
  tag: 'sami-listing-card',
  styleUrl: 'listing-card.scss',
})
export class ListingCard {
  /** Título. */
  @Prop() heading!: string;

  /** Enlace del título (y de toda la tarjeta). */
  @Prop() href?: string;

  /** Fotos (array de `{ src, alt }` o de URLs, o JSON). */
  @Prop() images: string | Array<ListingImage | string> = [];

  /** Proporción de la foto en vertical. */
  @Prop() ratio: string = '4 / 3';

  /** Sin fotos: icono (nombre de sami-icon) que ocupa su lugar, en el color de acento (p. ej. el de la categoría). */
  @Prop() placeholderIcon?: string;

  /** `vertical` (foto arriba) u `horizontal` (foto a la izquierda). */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  /** Línea pequeña sobre el título (categoría o tipo). */
  @Prop() eyebrow?: string;

  /** Icono de la línea pequeña. */
  @Prop() eyebrowIcon?: string;

  /** Descripción corta (se corta a 2 líneas). */
  @Prop() description?: string;

  /** Ubicación (con icono de pin). */
  @Prop() location?: string;

  /** Insignia sobre la foto (arriba a la izquierda): «Reservable», «Favorito de los viajeros»… */
  @Prop() badge?: string;

  /** Icono de la insignia. */
  @Prop() badgeIcon?: string;

  /** Tono de la insignia. */
  @Prop() badgeTone: 'accent' | 'surface' | 'success' | 'warning' | 'danger' | 'dark' = 'accent';

  /** Etiqueta sobre la foto (abajo a la derecha), p. ej. la categoría. */
  @Prop() imageTag?: string;

  /** Valoración sobre 5. */
  @Prop() rating?: number;

  /** Número de reseñas. */
  @Prop() reviews?: number;

  /** Características (array de textos o de `{ icon, label }`, JSON o separadas por «·»). */
  @Prop() meta: string | Array<ListingMeta | string> = [];

  /** Etiquetas destacadas bajo la descripción («Cancelación gratis»). */
  @Prop() tags: string | string[] = [];

  /** Precio. */
  @Prop() price?: number;

  /** Precio anterior (tachado). */
  @Prop() oldPrice?: number;

  /** Antepone «Desde». */
  @Prop() priceFrom: boolean = false;

  /** Unidad: «por persona», «por noche», «/ mes». */
  @Prop() priceUnit?: string;

  /** Nota bajo el precio («S/ 1.625 en total», «importe ilustrativo»). */
  @Prop() priceNote?: string;

  /** Moneda (ISO 4217). */
  @Prop() currency: string = 'PEN';

  /** Texto libre en lugar del precio («Consultar», «Gratis»). */
  @Prop() priceText?: string;

  /** Guardado en favoritos. */
  @Prop({ mutable: true, reflect: true }) favorite: boolean = false;

  /** Oculta el corazón. */
  @Prop() hideFavorite: boolean = false;

  /** No disponible (atenúa la tarjeta). */
  @Prop({ reflect: true }) unavailable: boolean = false;

  @State() slide = 0;

  /** Favorito marcado o desmarcado; detalle: marcado. */
  @Event() samiFavorite: EventEmitter<boolean>;

  /** Cambió la foto visible; detalle: índice. */
  @Event() samiSlide: EventEmitter<number>;

  private id = uniqueId('sami-lcard');
  private track?: HTMLElement;

  private pics(): ListingImage[] {
    return parseJson<Array<ListingImage | string>>(this.images, [])
      .map(x => (typeof x === 'string' ? { src: x } : x))
      .filter(x => x && x.src);
  }

  private metaList(): ListingMeta[] {
    const raw = this.meta;
    if (typeof raw === 'string' && raw.trim() && raw.trim()[0] !== '[') return raw.split('·').map(s => ({ label: s.trim() })).filter(m => m.label);
    return parseJson<Array<ListingMeta | string>>(raw, []).map(x => (typeof x === 'string' ? { label: x } : x));
  }

  private tagList(): string[] {
    const raw = this.tags;
    if (typeof raw === 'string' && raw.trim() && raw.trim()[0] !== '[') return raw.split(',').map(s => s.trim()).filter(Boolean);
    return parseJson<string[]>(raw, []);
  }

  private go(dir: number) {
    const n = this.pics().length;
    const i = Math.max(0, Math.min(n - 1, this.slide + dir));
    this.scrollTo(i);
  }

  private scrollTo(i: number) {
    if (!this.track) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.track.scrollTo({ left: i * this.track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  }

  private onScroll = () => {
    if (!this.track) return;
    const i = Math.round(this.track.scrollLeft / Math.max(1, this.track.clientWidth));
    if (i !== this.slide) {
      this.slide = i;
      this.samiSlide.emit(i);
    }
  };

  private money(v: number) {
    return moneyFormat(this.currency, { maximumFractionDigits: v % 1 ? 2 : 0, minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);
  }

  private renderMedia(pics: ListingImage[]) {
    const n = pics.length;
    const dots = Math.min(n, 5);
    // Ventana de 5 puntos que acompaña a la foto actual
    const first = Math.max(0, Math.min(this.slide - 2, n - dots));
    return (
      <div class="sami-lcard__media">
        {n ? (
          <div class="sami-lcard__track" ref={el => (this.track = el as HTMLElement)} onScroll={this.onScroll} onClick={() => this.href && window.location.assign(this.href)} aria-roledescription={n > 1 ? t('carousel') : undefined} aria-label={n > 1 ? t('photosOf', { name: this.heading }) : undefined} role={n > 1 ? 'group' : undefined}>
            {pics.map((p, i) => (
              <div class="sami-lcard__slide" role={n > 1 ? 'group' : undefined} aria-roledescription={n > 1 ? t('slide') : undefined} aria-label={n > 1 ? t('photoNOfM', { n: i + 1, total: n }) : undefined} aria-hidden={n > 1 && i !== this.slide ? 'true' : undefined}>
                <img src={p.src} alt={p.alt || ''} loading={i ? 'lazy' : 'eager'} decoding="async" draggable={false} />
              </div>
            ))}
          </div>
        ) : (
          <div class={{ 'sami-lcard__placeholder': true, 'sami-lcard__placeholder--icon': !!this.placeholderIcon }} aria-hidden="true">
            <sami-icon name={this.placeholderIcon || 'image'} size={this.placeholderIcon ? 44 : 28}></sami-icon>
          </div>
        )}
        {this.badge ? (
          <span class={`sami-lcard__badge sami-lcard__badge--${this.badgeTone}`}>
            {this.badgeIcon ? <sami-icon name={this.badgeIcon} size={14}></sami-icon> : null}
            {this.badge}
          </span>
        ) : null}
        {this.imageTag ? <span class="sami-lcard__imgtag">{this.imageTag}</span> : null}
        {!this.hideFavorite ? (
          <sami-favorite-button
            class="sami-lcard__fav"
            overlay
            size="sm"
            pressed={this.favorite}
            label={t('favoriteSaveName', { name: this.heading })}
            onSamiChange={(ev: CustomEvent<boolean>) => {
              ev.stopPropagation();
              this.favorite = ev.detail;
              this.samiFavorite.emit(ev.detail);
            }}
          ></sami-favorite-button>
        ) : null}
        {n > 1 ? [
          <button type="button" class="sami-lcard__nav sami-lcard__nav--prev" aria-label={t('previousPhoto')} hidden={this.slide === 0} onClick={() => this.go(-1)}>
            <sami-icon name="chevron-left" size={16}></sami-icon>
          </button>,
          <button type="button" class="sami-lcard__nav sami-lcard__nav--next" aria-label={t('nextPhoto')} hidden={this.slide >= n - 1} onClick={() => this.go(1)}>
            <sami-icon name="chevron-right" size={16}></sami-icon>
          </button>,
          <span class="sami-lcard__dots" aria-hidden="true">
            {Array.from({ length: dots }, (_, k) => {
              const i = first + k;
              const edge = (k === 0 && first > 0) || (k === dots - 1 && first + dots < n);
              return <span class={{ 'sami-lcard__dot': true, 'is-on': i === this.slide, 'is-edge': edge }}></span>;
            })}
          </span>,
          <span class="sami-visually-hidden" aria-live="polite">
            {t('photoNOfM', { n: this.slide + 1, total: n })}
          </span>,
        ] : null}
      </div>
    );
  }

  render() {
    const pics = this.pics();
    const meta = this.metaList();
    const tags = this.tagList();
    const nf = new Intl.NumberFormat(getLocale());
    const rating = this.rating != null ? Math.max(0, Math.min(5, Number(this.rating))) : null;
    const hasPrice = this.priceText || this.price != null;
    const titleId = `${this.id}-t`;
    return (
      <Host style={{ '--sami-lcard-ratio': this.ratio }}>
        <article class={{ 'sami-lcard': true, [`sami-lcard--${this.layout}`]: true, 'has-link': !!this.href }} aria-labelledby={titleId}>
          {this.renderMedia(pics)}
          <div class="sami-lcard__body">
            {this.eyebrow ? (
              <p class="sami-lcard__eyebrow">
                {this.eyebrowIcon ? <sami-icon name={this.eyebrowIcon} size={14}></sami-icon> : null}
                {this.eyebrow}
              </p>
            ) : null}
            <h3 class="sami-lcard__title" id={titleId}>
              {this.href ? (
                <a class="sami-lcard__link" href={safeUrl(this.href)}>
                  {this.heading}
                </a>
              ) : (
                this.heading
              )}
            </h3>
            {this.location ? (
              <p class="sami-lcard__loc">
                <sami-icon name="map-pin" size={14}></sami-icon>
                {this.location}
              </p>
            ) : null}
            {rating != null ? (
              <p class="sami-lcard__rating">
                <sami-icon name="star" size={14}></sami-icon>
                <span class="sami-visually-hidden">{t('ratingOutOf', { n: rating.toLocaleString(getLocale(), { maximumFractionDigits: 2 }) })}</span>
                <span aria-hidden="true">{rating.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</span>
                {this.reviews != null ? <span class="sami-lcard__reviews">({t('reviewsCount', { n: nf.format(this.reviews) })})</span> : null}
              </p>
            ) : null}
            {this.description ? <p class="sami-lcard__desc">{this.description}</p> : null}
            {meta.length ? (
              <ul class="sami-lcard__meta">
                {meta.map(m => (
                  <li>
                    {m.icon ? <sami-icon name={m.icon} size={14}></sami-icon> : null}
                    {m.label}
                  </li>
                ))}
              </ul>
            ) : null}
            {tags.length ? (
              <ul class="sami-lcard__tags">
                {tags.map(x => (
                  <li>{x}</li>
                ))}
              </ul>
            ) : null}
            <slot></slot>
            <div class="sami-lcard__foot">
              {hasPrice ? (
                <p class="sami-lcard__price">
                  {this.priceFrom ? <span class="sami-lcard__from">{t('priceFrom')}</span> : null}
                  <span class="sami-lcard__amount-row">
                    {this.oldPrice != null && !this.priceText ? (
                      <s class="sami-lcard__old">
                        <span class="sami-visually-hidden">{t('priceBefore')} </span>
                        {this.money(this.oldPrice)}
                      </s>
                    ) : null}
                    <span class="sami-lcard__amount">
                      {this.oldPrice != null && !this.priceText ? <span class="sami-visually-hidden">{t('priceNow')} </span> : null}
                      {this.priceText || this.money(this.price!)}
                    </span>
                    {this.priceUnit ? <span class="sami-lcard__unit">{this.priceUnit}</span> : null}
                  </span>
                  {this.priceNote ? <span class="sami-lcard__note">{this.priceNote}</span> : null}
                </p>
              ) : null}
              <div class="sami-lcard__actions">
                <slot name="actions"></slot>
              </div>
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
