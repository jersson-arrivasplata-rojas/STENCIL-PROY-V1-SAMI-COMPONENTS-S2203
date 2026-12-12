import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface NavOverflowItem {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  /** Contador (p. ej. pendientes). */
  count?: number;
  /** Nunca pasa al menú «Más». */
  keep?: boolean;
}

/**
 * Navegación horizontal «Prioridad+»: muestra los enlaces que caben y mueve
 * el resto a un menú «Más». Recalcula al cambiar el ancho. El elemento actual
 * (`value`) y los marcados con `keep` siempre quedan a la vista.
 */
@Component({
  tag: 'sami-nav-overflow',
  styleUrl: 'nav-overflow.scss',
})
export class NavOverflow {
  @Element() host: HTMLElement;

  /** Elementos: array o JSON. */
  @Prop() items: string | NavOverflowItem[] = [];

  /** Id del elemento actual (`aria-current`). */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Nombre accesible del `nav`. */
  @Prop() label?: string;

  /** Texto del botón de desborde (por defecto «Más»). */
  @Prop() moreLabel?: string;

  /** Estilo: subrayado (pestañas de sección) o píldora. */
  @Prop() variant: 'underline' | 'pill' = 'underline';

  /** Clic en un elemento; detalle: el elemento. Cancelable para routers (evita la navegación). */
  @Event({ cancelable: true }) samiSelect: EventEmitter<NavOverflowItem>;

  /** Ids visibles (null = aún sin medir: se muestran todos). */
  @State() visibleIds: string[] | null = null;

  private ro?: ResizeObserver;
  private measureEl?: HTMLElement;
  private raf = 0;

  componentDidLoad() {
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.schedule());
      this.ro.observe(this.host);
    } else {
      window.addEventListener('resize', this.schedule);
    }
    this.schedule();
  }

  disconnectedCallback() {
    this.ro && this.ro.disconnect();
    window.removeEventListener('resize', this.schedule);
    cancelAnimationFrame(this.raf);
  }

  @Watch('items')
  @Watch('value')
  onItems() {
    this.schedule();
  }

  private list(): NavOverflowItem[] {
    return parseJson<NavOverflowItem[]>(this.items, []);
  }

  private schedule = () => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.measure());
  };

  /** Calcula qué cabe usando la fila de medida (oculta) con todos los elementos. */
  private measure() {
    const items = this.list();
    const m = this.measureEl;
    if (!m || !items.length) return;
    const avail = this.host.clientWidth;
    if (!avail) return;
    const lis = Array.from(m.querySelectorAll('[data-measure-id]')) as HTMLElement[];
    const widths: Record<string, number> = {};
    lis.forEach(li => (widths[li.getAttribute('data-measure-id') as string] = li.offsetWidth));
    const moreW = (m.querySelector('[data-measure-more]') as HTMLElement)?.offsetWidth || 72;
    const gap = 4;
    const total = items.reduce((s, it) => s + (widths[it.id] || 0) + gap, 0);
    let next: string[];
    if (total <= avail) next = items.map(i => i.id);
    else {
      // Prioridad: actual y `keep`, luego el orden natural
      const pinned = items.filter(i => i.keep || i.id === this.value).map(i => i.id);
      let used = moreW + gap + pinned.reduce((s, id) => s + (widths[id] || 0) + gap, 0);
      const chosen = new Set(pinned);
      items.forEach(it => {
        if (chosen.has(it.id)) return;
        const w = (widths[it.id] || 0) + gap;
        if (used + w <= avail) {
          chosen.add(it.id);
          used += w;
        }
      });
      // Se mantiene un prefijo continuo para que el orden sea predecible
      const ordered = items.filter(i => chosen.has(i.id)).map(i => i.id);
      next = ordered;
    }
    const same = this.visibleIds && this.visibleIds.length === next.length && this.visibleIds.every((x, i) => x === next[i]);
    if (!same) this.visibleIds = next;
  }

  private select(ev: { preventDefault(): void } | null, it: NavOverflowItem) {
    const e = this.samiSelect.emit(it);
    if (e.defaultPrevented && ev) ev.preventDefault();
    this.value = it.id;
  }

  private renderLink(it: NavOverflowItem) {
    const current = it.id === this.value;
    const inner = [
      it.icon ? <sami-icon name={it.icon} size={16}></sami-icon> : null,
      <span class="sami-navo__label">{it.label}</span>,
      typeof it.count === 'number' && it.count > 0 ? <span class="sami-navo__count">{it.count}</span> : null,
    ];
    return it.href ? (
      <a class={{ 'sami-navo__link': true, 'is-current': current }} href={safeUrl(it.href)} aria-current={current ? 'page' : undefined} onClick={ev => this.select(ev, it)}>
        {inner}
      </a>
    ) : (
      <button type="button" class={{ 'sami-navo__link': true, 'is-current': current }} aria-current={current ? 'page' : undefined} onClick={ev => this.select(ev, it)}>
        {inner}
      </button>
    );
  }

  render() {
    const items = this.list();
    const vis = this.visibleIds;
    const shown = vis ? items.filter(i => vis.indexOf(i.id) >= 0) : items;
    const hidden = vis ? items.filter(i => vis.indexOf(i.id) < 0) : [];
    const more = this.moreLabel || t('more');
    return (
      <Host>
        <nav class={`sami-navo sami-navo--${this.variant}`} aria-label={this.label}>
          <ul class="sami-navo__list">
            {shown.map(it => (
              <li key={it.id} class="sami-navo__item">
                {this.renderLink(it)}
              </li>
            ))}
            {hidden.length ? (
              <li key="__more" class="sami-navo__item sami-navo__more">
                <sami-popover placement="bottom-end" width="220px" label={more}>
                  <button slot="trigger" type="button" class="sami-navo__link sami-navo__more-btn" aria-haspopup="menu">
                    <span>{more}</span>
                    <span class="sami-navo__count sami-navo__count--muted">{hidden.length}</span>
                    <sami-icon name="chevron-down" size={14}></sami-icon>
                  </button>
                  {hidden.map(it => (
                    <sami-menu-item key={`m-${it.id}`} icon={it.icon} href={safeUrl(it.href)} value={it.id} meta={typeof it.count === 'number' && it.count > 0 ? String(it.count) : undefined} onSamiSelect={() => this.select(null, it)}>
                      {it.label}
                    </sami-menu-item>
                  ))}
                </sami-popover>
              </li>
            ) : null}
          </ul>
          {/* Fila de medida: mismos estilos, fuera de la vista y del árbol accesible */}
          <ul class="sami-navo__list sami-navo__measure" aria-hidden="true" ref={el => (this.measureEl = el)}>
            {items.map(it => (
              <li key={`ms-${it.id}`} class="sami-navo__item" data-measure-id={it.id}>
                <span class="sami-navo__link">
                  {it.icon ? <sami-icon name={it.icon} size={16}></sami-icon> : null}
                  <span class="sami-navo__label">{it.label}</span>
                  {typeof it.count === 'number' && it.count > 0 ? <span class="sami-navo__count">{it.count}</span> : null}
                </span>
              </li>
            ))}
            <li class="sami-navo__item" data-measure-more>
              <span class="sami-navo__link">
                <span>{more}</span>
                <span class="sami-navo__count">99</span>
                <sami-icon name="chevron-down" size={14}></sami-icon>
              </span>
            </li>
          </ul>
        </nav>
      </Host>
    );
  }
}
