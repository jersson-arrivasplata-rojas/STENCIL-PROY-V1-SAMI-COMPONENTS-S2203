import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import type { Tone } from '../../atoms/badge/badge';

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
 * Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*).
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

  private renderLink(it: NavItem, nested = false) {
    return (
      <a
        class={{ 'sami-nav__link': true, 'sami-nav__link--nested': nested, 'is-active': !!it.active }}
        href={it.href || '#'}
        aria-current={it.active ? 'page' : undefined}
        target={it.external ? '_blank' : undefined}
        rel={it.external ? 'noopener noreferrer' : undefined}
        onClick={(ev: MouseEvent) => this.samiNavigate.emit({ item: it, originalEvent: ev })}
      >
        {!nested && it.icon ? <sami-icon class="sami-nav__icon" name={it.icon} size={18}></sami-icon> : null}
        <span class="sami-nav__label">{it.label}</span>
        {it.external ? <sami-icon class="sami-nav__ext" name="external-link" size={13} label={t('opensNewTab')}></sami-icon> : null}
        {it.badge !== undefined && it.badge !== null && it.badge !== '' ? (
          <span class={`sami-nav__badge sami-nav__badge--${it.badgeTone || 'neutral'}`}>{it.badge}</span>
        ) : null}
      </a>
    );
  }

  private renderItem(it: NavItem, gi: number, ii: number) {
    if (!it.children || !it.children.length) return <li>{this.renderLink(it)}</li>;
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
          {it.badge !== undefined && it.badge !== null && it.badge !== '' ? <span class="sami-nav__badge">{it.badge}</span> : null}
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
    const filtering = this.filterable && this.query.trim().length > 0;
    return (
      <Host>
        <nav class="sami-nav" aria-label={this.label || t('mainNav')}>
          {this.filterable ? (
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
