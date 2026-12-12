import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import type { Tone } from '../../atoms/badge/badge';
import { safeUrl } from '../../../utils/sanitize';

export interface NavItem {
  label: string;
  href?: string;
  icon?: string;
  badge?: string | number;
  badgeTone?: Tone;
  active?: boolean;
  external?: boolean;
  children?: NavItem[];
}

export interface NavGroup {
  heading?: string;
  items: NavItem[];
}

/**
 * Navegación lateral agrupada: secciones, ítems con icono y contador,
 * subgrupos plegables (aria-expanded) y filtro "Ir a una página".
 * El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
 * Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*);
 * `variant="light"` la adapta a una barra lateral clara sobre la superficie.
 * `collapsed` la reduce a iconos: cada ítem muestra su nombre en un tooltip y los
 * subgrupos se abren en un menú lateral (sami-popover placement="right-start").
 */
@Component({
  tag: 'sami-nav',
  styleUrl: 'nav.scss',
})
export class Nav {
  /** Grupos de navegación (array o JSON). */
  @Prop() data: string | NavGroup[] = [];

  /** Muestra el filtro de páginas. */
  @Prop() filterable: boolean = false;

  /** Nombre accesible del <nav>. */
  @Prop() label?: string;

  /** rail: fondo oscuro de la app (por defecto). light: barra lateral clara. */
  @Prop({ reflect: true }) variant: 'rail' | 'light' = 'rail';

  /** Solo iconos (barra lateral contraída). El contenedor decide el ancho (~64 px). */
  @Prop({ reflect: true }) collapsed: boolean = false;

  @State() expanded: Set<string> = new Set();
  @State() query = '';

  /** Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). */
  @Event() samiNavigate: EventEmitter<{ item: NavItem; originalEvent: MouseEvent }>;

  @Watch('data')
  onData() {
    this.expandActive();
  }

  componentWillLoad() {
    this.expandActive();
  }

  private groups(): NavGroup[] {
    return parseJson<NavGroup[]>(this.data, []);
  }

  private keyOf(gi: number, path: string) {
    return `${gi}:${path}`;
  }

  private expandActive() {
    const next = new Set(this.expanded);
    this.groups().forEach((g, gi) =>
      g.items.forEach((it, ii) => {
        if (it.children && hasActive(it.children)) next.add(this.keyOf(gi, String(ii)));
      }),
    );
    this.expanded = next;
  }

  private toggle(key: string) {
    const next = new Set(this.expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    this.expanded = next;
  }

  private hasBadge(it: NavItem) {
    return it.badge !== undefined && it.badge !== null && it.badge !== '';
  }

  /** En modo contraído el nombre se ve en un tooltip (sin repetirlo al lector: ya es el nombre del enlace). */
  private withTip(it: NavItem, node: any, slot?: string) {
    if (!this.collapsed) return node;
    const text = this.hasBadge(it) ? `${it.label} · ${it.badge}` : it.label;
    return (
      <sami-tooltip class="sami-nav__tip" slot={slot} text={text} placement="right" delay={150} describe={false}>
        {node}
      </sami-tooltip>
    );
  }

  private renderLink(it: NavItem, nested = false) {
    return this.withTip(
      it,
      <a
        class={{ 'sami-nav__link': true, 'sami-nav__link--nested': nested, 'is-active': !!it.active }}
        href={safeUrl(it.href || '#')}
        aria-current={it.active ? 'page' : undefined}
        target={it.external ? '_blank' : undefined}
        rel={it.external ? 'noopener noreferrer' : undefined}
        onClick={(ev: MouseEvent) => this.samiNavigate.emit({ item: it, originalEvent: ev })}
      >
        {!nested && it.icon ? <sami-icon class="sami-nav__icon" name={it.icon} size={18}></sami-icon> : null}
        <span class="sami-nav__label">{it.label}</span>
        {it.external ? <sami-icon class="sami-nav__ext" name="external-link" size={13} label={t('opensNewTab')}></sami-icon> : null}
        {this.hasBadge(it) ? <span class={`sami-nav__badge sami-nav__badge--${it.badgeTone || 'neutral'}`}>{it.badge}</span> : null}
      </a>,
    );
  }

  /** Subgrupo en modo contraído: el botón abre un menú al lado con los hijos. */
  private renderFlyout(it: NavItem) {
    const childActive = hasActive(it.children);
    return (
      <li>
        <sami-popover class="sami-nav__flyout" placement="right-start" label={it.label} width="224px">
          {this.withTip(
            it,
            <button type="button" class={{ 'sami-nav__link': true, 'sami-nav__toggle': true, 'has-active': childActive }}>
              {it.icon ? <sami-icon class="sami-nav__icon" name={it.icon} size={18}></sami-icon> : null}
              <span class="sami-nav__label">{it.label}</span>
              {this.hasBadge(it) ? <span class={`sami-nav__badge sami-nav__badge--${it.badgeTone || 'neutral'}`}>{it.badge}</span> : null}
            </button>,
            'trigger',
          )}
          <div class="sami-menu-label" aria-hidden="true">
            {it.label}
          </div>
          {it.children.map(c => (
            <sami-menu-item
              href={safeUrl(c.href || '#')}
              target={c.external ? '_blank' : undefined}
              current={!!c.active}
              hint={this.hasBadge(c) ? String(c.badge) : undefined}
              onClick={(ev: MouseEvent) => this.samiNavigate.emit({ item: c, originalEvent: ev })}
            >
              {c.label}
            </sami-menu-item>
          ))}
        </sami-popover>
      </li>
    );
  }

  private renderItem(it: NavItem, gi: number, ii: number) {
    if (!it.children || !it.children.length) return <li>{this.renderLink(it)}</li>;
    if (this.collapsed) return this.renderFlyout(it);
    const key = this.keyOf(gi, String(ii));
    const open = this.expanded.has(key);
    const id = `sami-nav-${gi}-${ii}`;
    const childActive = hasActive(it.children);
    return (
      <li>
        <button
          type="button"
          class={{ 'sami-nav__link': true, 'sami-nav__toggle': true, 'has-active': childActive }}
          aria-expanded={open ? 'true' : 'false'}
          aria-controls={id}
          onClick={() => this.toggle(key)}
        >
          {it.icon ? <sami-icon class="sami-nav__icon" name={it.icon} size={18}></sami-icon> : null}
          <span class="sami-nav__label">{it.label}</span>
          {this.hasBadge(it) ? <span class={`sami-nav__badge sami-nav__badge--${it.badgeTone || 'neutral'}`}>{it.badge}</span> : null}
          <sami-icon class="sami-nav__chevron" name="chevron-down" size={14}></sami-icon>
        </button>
        <div class={{ 'sami-nav__collapse': true, 'is-open': open }} id={id}>
          <ul class="sami-nav__sub">
            {it.children.map(c => (
              <li>{this.renderLink(c, true)}</li>
            ))}
          </ul>
        </div>
      </li>
    );
  }

  private renderFiltered() {
    const q = norm(this.query.trim());
    const hits: NavItem[] = [];
    this.groups().forEach(g =>
      g.items.forEach(it => {
        if (it.children) it.children.forEach(c => norm(`${it.label} ${c.label}`).includes(q) && hits.push({ ...c, icon: it.icon }));
        else if (norm(it.label).includes(q)) hits.push(it);
      }),
    );
    if (!hits.length) {
      return <p class="sami-nav__empty">{t('noResultsFor', { q: this.query.trim() })}</p>;
    }
    return (
      <ul class="sami-nav__list" aria-label={t('jumpToPage')}>
        {hits.map(h => (
          <li>{this.renderLink(h)}</li>
        ))}
      </ul>
    );
  }

  render() {
    const filterable = this.filterable && !this.collapsed;
    const filtering = filterable && this.query.trim().length > 0;
    return (
      <Host>
        <nav
          class={{ 'sami-nav': true, 'sami-nav--light': this.variant === 'light', 'sami-nav--collapsed': this.collapsed }}
          aria-label={this.label || t('mainNav')}
        >
          {filterable ? (
            <div class="sami-nav__filter">
              <sami-icon class="sami-nav__filter-icon" name="search" size={15}></sami-icon>
              <input
                class="sami-nav__filter-input"
                type="search"
                placeholder={t('jumpToPage')}
                aria-label={t('jumpToPage')}
                value={this.query}
                onInput={(ev: Event) => (this.query = (ev.target as HTMLInputElement).value)}
                onKeyDown={(ev: KeyboardEvent) => {
                  if (ev.key === 'Escape') this.query = '';
                }}
              />
            </div>
          ) : null}
          {filtering
            ? this.renderFiltered()
            : this.groups().map((g, gi) => (
                <div class="sami-nav__group">
                  {g.heading ? <p class="sami-nav__heading" id={`sami-nav-h-${gi}`}>{g.heading}</p> : null}
                  <ul class="sami-nav__list" aria-labelledby={g.heading ? `sami-nav-h-${gi}` : undefined}>
                    {g.items.map((it, ii) => this.renderItem(it, gi, ii))}
                  </ul>
                </div>
              ))}
        </nav>
      </Host>
    );
  }
}

function hasActive(items: NavItem[]): boolean {
  return items.some(i => i.active || (i.children && hasActive(i.children)));
}

function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
