import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { hostChildren } from '../../../utils/slots';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

export interface LightboxImage {
  src: string;
  /** Miniatura (si no, se usa src). */
  thumb?: string;
  /** Texto alternativo: obligatorio para que la imagen sea accesible. */
  alt: string;
  /** Pie de foto visible en el visor. */
  caption?: string;
}

/**
 * Galería de miniaturas que abre un visor a pantalla completa: flechas ←/→
 * (o deslizar en táctil) para pasar, Esc para cerrar. El foco queda atrapado
 * dentro y vuelve a la miniatura al cerrar.
 *
 * `layout="mosaic"` alterna fotos anchas y normales en filas del mismo alto
 * (galerías de taller, obras, portafolio); `slot="cta"` añade una última
 * celda con una llamada a la acción («¿Necesita algo parecido? Cotizar»).
 *
 * @slot cta - Última celda de la galería: un enlace o botón de acción.
 */
@Component({
  tag: 'sami-lightbox',
  styleUrl: 'lightbox.scss',
})
export class Lightbox {
  @Element() host: HTMLElement;

  /** Imágenes: array o JSON `[{ "src": "…", "alt": "…", "caption": "…" }]`. */
  @Prop() images: string | LightboxImage[] = [];

  /** Columnas de la galería de miniaturas (0 = automático por ancho). */
  @Prop() columns: number = 0;

  /** `grid` (miniaturas iguales) o `mosaic` (anchas y normales en filas del mismo alto). */
  @Prop({ reflect: true }) layout: 'grid' | 'mosaic' = 'grid';

  /** Proporción de las miniaturas. */
  @Prop() ratio: 'square' | 'landscape' | 'portrait' = 'landscape';

  /** Nombre accesible de la galería. */
  @Prop() label?: string;

  /** Oculta la galería y usa solo el visor (ábrelo con `show(index)`). */
  @Prop() viewerOnly: boolean = false;

  /** Muestra el pie de foto (o el texto alternativo) sobre cada miniatura. */
  @Prop() captions: boolean = false;

  /** Máximo de miniaturas visibles; la última muestra «+N» y abre el visor en ella. */
  @Prop() max: number = 0;

  /** Índice abierto (-1 = cerrado). */
  @State() index = -1;

  /** Se emite al cambiar de imagen o abrir; detalle: índice. */
  @Event() samiChange: EventEmitter<number>;

  /** Se emite al cerrar. */
  @Event() samiClose: EventEmitter<void>;

  private dialogEl?: HTMLDialogElement;
  private hasCta = false;

  disconnectedCallback() {
    unlockScroll(this);
  }

  componentWillLoad() {
    this.hasCta = hostChildren(this.host).some(c => c.getAttribute('slot') === 'cta');
  }
  private id = uniqueId('sami-lb');
  private touchX = 0;

  private list(): LightboxImage[] {
    return parseJson<LightboxImage[]>(this.images, []);
  }

  /** Abre el visor en la imagen `index`. */
  @Method()
  async show(index = 0) {
    const n = this.list().length;
    if (!n) return;
    this.index = Math.max(0, Math.min(index, n - 1));
  }

  /** Cierra el visor. */
  @Method()
  async close() {
    this.index = -1;
  }

  @Watch('index')
  onIndex(i: number, prev: number) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (i >= 0 && !isDialogOpen(dlg)) {
      openDialog(dlg, () => (this.index = -1));
      lockScroll(this);
    } else if (i < 0 && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
    if (i >= 0 && i !== prev) this.samiChange.emit(i);
  }

  private step(d: number) {
    const n = this.list().length;
    if (n < 2) return;
    this.index = (this.index + d + n) % n;
  }

  private onNativeClose = () => {
    unlockScroll(this);
    if (this.index >= 0) this.index = -1;
    this.samiClose.emit();
  };

  private onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      this.step(1);
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      this.step(-1);
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      this.index = 0;
    } else if (ev.key === 'End') {
      ev.preventDefault();
      this.index = this.list().length - 1;
    }
  };

  render() {
    const list = this.list();
    const cur = this.index >= 0 ? list[this.index] : null;
    const many = list.length > 1;
    return (
      <Host>
        {!this.viewerOnly ? (
          <ul
            class={{ 'sami-lightbox__grid': true, [`sami-lightbox__grid--${this.ratio}`]: true, 'sami-lightbox__grid--mosaic': this.layout === 'mosaic' }}
            aria-label={this.label}
            style={this.columns > 0 ? { gridTemplateColumns: `repeat(${this.columns}, minmax(0, 1fr))` } : undefined}
          >
            {(this.max > 0 && list.length > this.max ? list.slice(0, this.max) : list).map((img, i, shown) => {
              const rest = list.length - shown.length;
              const isMore = rest > 0 && i === shown.length - 1;
              const text = img.caption || img.alt;
              return (
                <li key={`${i}-${img.src}`}>
                  <button
                    type="button"
                    class={{ 'sami-lightbox__thumb': true, 'has-caption': this.captions && !!text, 'is-more': isMore }}
                    aria-label={isMore ? `${t('openImage', { name: img.alt })}. ${t('moreImages', { n: rest })}` : t('openImage', { name: img.alt })}
                    onClick={() => this.show(i)}
                  >
                    <img src={img.thumb || img.src} alt="" loading="lazy" decoding="async" />
                    {this.captions && text && !isMore ? (
                      <span class="sami-lightbox__thumb-cap" aria-hidden="true">
                        {text}
                      </span>
                    ) : null}
                    {isMore ? (
                      <span class="sami-lightbox__more" aria-hidden="true">
                        +{rest}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
            {this.hasCta ? (
              <li class="sami-lightbox__cta">
                <slot name="cta"></slot>
              </li>
            ) : null}
          </ul>
        ) : null}
        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class="sami-lightbox"
          aria-label={this.label || (cur ? cur.alt : '')}
          onClose={this.onNativeClose}
          onKeyDown={this.onKey}
          onClick={(ev: MouseEvent) => {
            const el = ev.target as HTMLElement;
            if (el === this.dialogEl || el.classList.contains('sami-lightbox__stage')) this.index = -1;
          }}
          onTouchStart={(ev: TouchEvent) => (this.touchX = ev.touches[0].clientX)}
          onTouchEnd={(ev: TouchEvent) => {
            const dx = ev.changedTouches[0].clientX - this.touchX;
            if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
          }}
        >
          <div class="sami-lightbox__bar">
            <span class="sami-lightbox__count" aria-live="polite">
              {cur && many ? t('imageOf', { n: this.index + 1, total: list.length }) : ''}
            </span>
            <button type="button" class="sami-lightbox__btn" aria-label={t('close')} onClick={() => (this.index = -1)}>
              <sami-icon name="x" size={20}></sami-icon>
            </button>
          </div>
          <figure class="sami-lightbox__stage" aria-labelledby={cur && cur.caption ? `${this.id}-cap` : undefined}>
            {cur ? <img class="sami-lightbox__img" key={cur.src} src={cur.src} alt={cur.alt} /> : null}
            {cur && cur.caption ? (
              <figcaption class="sami-lightbox__caption" id={`${this.id}-cap`}>
                {cur.caption}
              </figcaption>
            ) : null}
          </figure>
          {many ? (
            <button type="button" class="sami-lightbox__btn sami-lightbox__prev" aria-label={t('previousImage')} onClick={() => this.step(-1)}>
              <sami-icon name="chevron-left" size={24}></sami-icon>
            </button>
          ) : null}
          {many ? (
            <button type="button" class="sami-lightbox__btn sami-lightbox__next" aria-label={t('nextImage')} onClick={() => this.step(1)}>
              <sami-icon name="chevron-right" size={24}></sami-icon>
            </button>
          ) : null}
        </dialog>
      </Host>
    );
  }
}
