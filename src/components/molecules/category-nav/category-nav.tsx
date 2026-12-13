import { Component, Element, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface CategoryItem {
  value: string;
  label: string;
  icon?: string;
  /** Imagen o ilustración en lugar del icono. */
  image?: string;
  /** Con `href`, el ítem es un enlace. */
  href?: string;
  /** Número de resultados (se muestra pequeño). */
  count?: number;
  description?: string;
  /** Color del mosaico (fondo suave e icono del tono), para distinguir categorías. */
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

/**
 * Navegación por categorías con icono o ilustración: los mosaicos de
 * «Explora también» o la fila de categorías con icono de los buscadores
 * (Tours · Guías · Experiencias · Movilidad…).
 *
 * - `variant="tiles"`: rejilla de mosaicos.
 * - `variant="tabs"`: fila desplazable con flechas; el elegido se subraya.
 * - Con `href` en los ítems son enlaces; sin él, botones de una sola opción
 *   (`aria-pressed`) que emiten `samiChange`.
 */
@Component({
  tag: 'sami-category-nav',
  styleUrl: 'category-nav.scss',
})
export class CategoryNav {
  @Element() host!: HTMLElement;

  /** Categorías (array o JSON). */
  @Prop() items: string | CategoryItem[] = [];

  /** Elegida. */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Aspecto. */
  @Prop({ reflect: true }) variant: 'tiles' | 'tabs' = 'tiles';

  /** Ancho mínimo de cada mosaico. */
  @Prop() minTile: string = '120px';

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Pulsar la elegida la deselecciona. */
  @Prop() deselectable: boolean = false;

  @State() canPrev = false;
  @State() canNext = false;

  /** Al elegir; detalle: valor (vacío si se deselecciona). */
  @Event() samiChange: EventEmitter<string>;

  private scroller?: HTMLElement;
  private ro?: ResizeObserver;

  componentDidLoad() {
    this.measure();
    if (typeof ResizeObserver !== 'undefined' && this.scroller) {
      this.ro = new ResizeObserver(() => this.measure());
      this.ro.observe(this.scroller);
    }
  }

  disconnectedCallback() {
    this.ro?.disconnect();
  }

  private measure = () => {
    const s = this.scroller;
    if (!s || this.variant !== 'tabs') return;
    this.canPrev = s.scrollLeft > 2;
    this.canNext = s.scrollLeft + s.clientWidth < s.scrollWidth - 2;
  };

  private page(dir: number) {
    const s = this.scroller;
    if (!s) return;
    s.scrollBy({ left: dir * s.clientWidth * 0.8, behavior: 'smooth' });
  }

  private pick(it: CategoryItem) {
    const v = this.deselectable && this.value === it.value ? '' : it.value;
    this.value = v;
    this.samiChange.emit(v);
  }

  render() {
    const list = parseJson<CategoryItem[]>(this.items, []);
    const nf = new Intl.NumberFormat(getLocale());
    const tabs = this.variant === 'tabs';
    return (
      <Host>
        <nav class={{ 'sami-catnav': true, [`sami-catnav--${this.variant}`]: true }} aria-label={this.label || t('categories')}>
          {tabs ? (
            <button type="button" class="sami-catnav__arrow sami-catnav__arrow--prev" aria-label={t('scrollLeft')} hidden={!this.canPrev} onClick={() => this.page(-1)}>
              <sami-icon name="chevron-left" size={16}></sami-icon>
            </button>
          ) : null}
          <ul class="sami-catnav__list" ref={el => (this.scroller = el as HTMLElement)} onScroll={this.measure} style={{ '--sami-catnav-min': this.minTile }}>
            {list.map(it => {
              const on = this.value === it.value;
              const inner = [
                <span class="sami-catnav__art" aria-hidden="true">
                  {it.image ? <img src={it.image} alt="" loading="lazy" /> : <sami-icon name={it.icon || 'layout-grid'} size={tabs ? 22 : 26}></sami-icon>}
                </span>,
                <span class="sami-catnav__label">{it.label}</span>,
                it.count != null && !tabs ? <span class="sami-catnav__count">{nf.format(it.count)}</span> : null,
              ];
              return (
                <li>
                  {it.href ? (
                    <a class={{ 'sami-catnav__item': true, 'is-on': on, [`sami-catnav__item--${it.tone}`]: !!it.tone }} href={safeUrl(it.href)} aria-current={on ? 'page' : undefined} title={it.description}>
                      {inner}
                    </a>
                  ) : (
                    <button type="button" class={{ 'sami-catnav__item': true, 'is-on': on, [`sami-catnav__item--${it.tone}`]: !!it.tone }} aria-pressed={on ? 'true' : 'false'} title={it.description} onClick={() => this.pick(it)}>
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {tabs ? (
            <button type="button" class="sami-catnav__arrow sami-catnav__arrow--next" aria-label={t('scrollRight')} hidden={!this.canNext} onClick={() => this.page(1)}>
              <sami-icon name="chevron-right" size={16}></sami-icon>
            </button>
          ) : null}
        </nav>
      </Host>
    );
  }
}
