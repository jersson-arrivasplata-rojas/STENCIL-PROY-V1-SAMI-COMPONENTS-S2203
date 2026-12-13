import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import type { Tone } from '../../atoms/badge/badge';
import { safeUrl } from '../../../utils/sanitize';
import { rememberNav, NavMemory } from '../../../utils/nav-memory';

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
  /** El título abre y cierra el grupo (botón con aria-expanded). */
  collapsible?: boolean;
  /** Empieza cerrado (solo con `collapsible`; se abre solo si contiene el ítem activo). */
  collapsed?: boolean;
}

/**
 * Navegación lateral agrupada: secciones, ítems con icono y contador,
 * subgrupos plegables (aria-expanded) y filtro "Ir a una página".
 * El grupo que contiene el ítem activo se abre solo; aria-current="page" en el activo.
 * Pensada para el rail oscuro de <sami-app-shell> (tokens --sami-rail-*);
 * `variant="light"` la adapta a una barra lateral clara sobre la superficie.
 * `collapsed` la reduce a iconos: cada ítem muestra su nombre en un tooltip y los
 * subgrupos se abren en un menú lateral (sami-popover placement="right-start").
 * - `indicator="bar"` marca el activo con una barra a la izquierda (sin relleno).
 * - Grupos con `collapsible: true` pliegan su lista desde el título.
 * - `scrollspy` marca solo el enlace a la sección visible (`href="#id"`) al
 *   desplazarse por la página, para sitios de una página o índices.
 * - `remember` conserva la barra al cambiar de página (sitios de varias páginas HTML):
 *   la página nueva abre con la barra en el mismo scroll y el foco en el enlace activo.
 */
@Component({
  tag: 'sami-nav',
  styleUrl: 'nav.scss',
})
export class Nav {
  @Element() host: HTMLElement;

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

  /** Cómo se marca el ítem activo: fill (fondo tintado) o bar (barra a la izquierda y texto en negrita). */
  @Prop({ reflect: true }) indicator: 'fill' | 'bar' = 'fill';

  /** Marca como activo el enlace `#id` de la sección visible al desplazarse. */
  @Prop() scrollspy: boolean = false;

  /** Distancia en px desde arriba a la que una sección pasa a ser la actual (alto de la cabecera fija + margen). */
  @Prop() spyOffset: number = 120;

  /**
   * Conserva la barra al pasar a otra página con un enlace del menú: la página nueva abre
   * con la barra en el mismo scroll, el enlace activo a la vista y el foco en él.
   * El valor es la clave en sessionStorage (vacío: `sami-nav`). Ver `rememberNav()`.
   */
  @Prop() remember?: string;

  @State() expanded: Set<string> = new Set();
  @State() closedGroups: Set<number> = new Set();
  @State() query = '';
  @State() spyHref?: string;

  private uid = uniqueId('sami-nav');
  private memory?: NavMemory;
  private restored = false;
  private spyFrame = 0;
  private spyOn = false;

  /** Con `scrollspy`, al cambiar la sección actual. */
  @Event() samiSpyChange: EventEmitter<{ href: string; item: NavItem }>;

  /** Se emite al activar un ítem (útil en SPA: haz preventDefault y navega). */
  @Event() samiNavigate: EventEmitter<{ item: NavItem; originalEvent: MouseEvent }>;

  @Watch('data')
  onData() {
    this.closedGroups = this.initialClosed();
    this.expandActive();
  }

  componentWillLoad() {
    this.closedGroups = this.initialClosed();
    this.expandActive();
  }

  connectedCallback() {
    if (this.scrollspy) this.bindSpy(true);
  }

  componentDidLoad() {
    if (this.scrollspy) this.bindSpy(true);
    this.onRemember();
  }

  componentDidRender() {
    this.tryRestore();
  }

  /** Se restaura una sola vez, cuando ya hay enlaces pintados (data puede llegar después). */
  private tryRestore() {
    if (!this.memory || this.restored || !this.groups().length) return;
    this.restored = true;
    const memory = this.memory;
    requestAnimationFrame(() => memory.restore());
  }

  disconnectedCallback() {
    this.bindSpy(false);
    if (this.memory) this.memory.destroy();
    this.memory = undefined;
  }

  @Watch('remember')
  onRemember() {
    if (this.memory) this.memory.destroy();
    this.memory = undefined;
    if (this.remember === undefined || this.remember === null || !this.host) return;
    this.memory = rememberNav(this.host, { key: this.remember || 'sami-nav' });
    this.tryRestore();
  }

  @Watch('scrollspy')
  onSpy() {
    this.bindSpy(this.scrollspy);
    if (!this.scrollspy) this.spyHref = undefined;
  }

  private bindSpy(on: boolean) {
    if (typeof window === 'undefined' || on === this.spyOn) return;
    this.spyOn = on;
    if (on) {
      window.addEventListener('scroll', this.onScroll, { passive: true } as any);
      window.addEventListener('resize', this.onScroll);
      window.addEventListener('hashchange', this.onScroll);
      this.updateSpy();
    } else {
      window.removeEventListener('scroll', this.onScroll);
      window.removeEventListener('resize', this.onScroll);
      window.removeEventListener('hashchange', this.onScroll);
      if (this.spyFrame) cancelAnimationFrame(this.spyFrame);
      this.spyFrame = 0;
    }
  }

  private onScroll = () => {
    if (this.spyFrame) return;
    this.spyFrame = requestAnimationFrame(() => {
      this.spyFrame = 0;
      this.updateSpy();
    });
  };

  /** Ítems que enlazan a una sección de esta página. */
  private anchorItems(): NavItem[] {
    const out: NavItem[] = [];
    const walk = (items: NavItem[]) =>
      (items || []).forEach(it => {
        if (it.href && it.href.length > 1 && it.href.charAt(0) === '#') out.push(it);
        if (it.children) walk(it.children);
      });
    this.groups().forEach(g => walk(g.items));
    return out;
  }

  /** La sección actual es la última cuyo inicio ya pasó la línea `spyOffset`; al final de la página, la última visible; arriba del todo, la primera visible. */
  private updateSpy() {
    if (typeof document === 'undefined') return;
    let best: NavItem | undefined;
    let bestTop = -Infinity;
    // Si aún no se pasó ninguna (arriba del todo), la primera sección visible
    let first: NavItem | undefined;
    let firstTop = Infinity;
    const view = window.innerHeight || document.documentElement.clientHeight;
    const doc = document.documentElement;
    const atEnd = Math.ceil(window.pageYOffset + view) >= doc.scrollHeight - 2 && doc.scrollHeight > view;
    this.anchorItems().forEach(it => {
      let id = it.href.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch (e) {
        /* id sin codificar */
      }
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const passed = top - this.spyOffset <= 1;
      if ((passed || (atEnd && top < view)) && top > bestTop) {
        best = it;
        bestTop = top;
      }
      if (top < view && top < firstTop) {
        first = it;
        firstTop = top;
      }
    });
    if (!best) best = first;
    const href = best ? best.href : undefined;
    if (href === this.spyHref) return;
    this.spyHref = href;
    if (best) {
      this.expandActive();
      this.samiSpyChange.emit({ href, item: best });
    }
  }

  private isActive(it: NavItem): boolean {
    if (this.scrollspy && this.spyHref) return it.href === this.spyHref;
    return !!it.active;
  }

  private hasActive(items: NavItem[]): boolean {
    return (items || []).some(i => this.isActive(i) || (i.children && this.hasActive(i.children)));
  }

  private initialClosed(): Set<number> {
    const closed = new Set<number>();
    this.groups().forEach((g, gi) => {
      if (g.collapsible && g.collapsed && !this.hasActive(g.items)) closed.add(gi);
    });
    return closed;
  }

  private toggleGroup(gi: number) {
    const next = new Set(this.closedGroups);
    if (next.has(gi)) next.delete(gi);
    else next.add(gi);
    this.closedGroups = next;
  }

  private groups(): NavGroup[] {
    return parseJson<NavGroup[]>(this.data, []);
  }

  private keyOf(gi: number, path: string) {
    return `${gi}:${path}`;
  }

  private expandActive() {
    const next = new Set(this.expanded);
    const groups = new Set(this.closedGroups);
    this.groups().forEach((g, gi) => {
      g.items.forEach((it, ii) => {
        if (it.children && this.hasActive(it.children)) next.add(this.keyOf(gi, String(ii)));
      });
      if (this.hasActive(g.items)) groups.delete(gi);
    });
    this.expanded = next;
    if (groups.size !== this.closedGroups.size) this.closedGroups = groups;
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
        class={{ 'sami-nav__link': true, 'sami-nav__link--nested': nested, 'is-active': this.isActive(it) }}
        href={safeUrl(it.href || '#')}
        aria-current={this.isActive(it) ? (this.scrollspy && it.href && it.href.charAt(0) === '#' ? 'location' : 'page') : undefined}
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
    const childActive = this.hasActive(it.children);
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
              current={this.isActive(c)}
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
    const id = `${this.uid}-${gi}-${ii}`;
    const childActive = this.hasActive(it.children);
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

  private renderGroup(g: NavGroup, gi: number) {
    const hid = `${this.uid}-h-${gi}`;
    const list = (
      <ul class="sami-nav__list" id={`${this.uid}-g-${gi}`} aria-labelledby={g.heading ? hid : undefined}>
        {g.items.map((it, ii) => this.renderItem(it, gi, ii))}
      </ul>
    );
    // Contraída (solo iconos) los grupos van siempre abiertos
    if (!g.heading || !g.collapsible || this.collapsed) {
      return (
        <div class="sami-nav__group">
          {g.heading ? (
            <p class="sami-nav__heading" id={hid}>
              {g.heading}
            </p>
          ) : null}
          {list}
        </div>
      );
    }
    const open = !this.closedGroups.has(gi);
    return (
      <div class={{ 'sami-nav__group': true, 'is-collapsible': true }}>
        <button
          type="button"
          class={{ 'sami-nav__heading': true, 'sami-nav__group-toggle': true, 'has-active': this.hasActive(g.items) }}
          id={hid}
          aria-expanded={open ? 'true' : 'false'}
          aria-controls={`${this.uid}-g-${gi}`}
          onClick={() => this.toggleGroup(gi)}
        >
          <span class="sami-nav__heading-text">{g.heading}</span>
          <sami-icon class="sami-nav__chevron" name="chevron-down" size={14}></sami-icon>
        </button>
        <div class={{ 'sami-nav__collapse': true, 'sami-nav__group-body': true, 'is-open': open }}>{list}</div>
      </div>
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
        {hits.map(hit => (
          <li>{this.renderLink(hit)}</li>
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
          class={{
            'sami-nav': true,
            'sami-nav--light': this.variant === 'light',
            'sami-nav--collapsed': this.collapsed,
            'sami-nav--bar': this.indicator === 'bar',
          }}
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
                  // Intro abre el primer resultado; ↓ pasa a la lista
                  const first = this.host.querySelector<HTMLAnchorElement>('.sami-nav__list a.sami-nav__link');
                  if (!this.query.trim() || !first) return;
                  if (ev.key === 'Enter') {
                    ev.preventDefault();
                    first.click();
                  } else if (ev.key === 'ArrowDown') {
                    ev.preventDefault();
                    first.focus();
                  }
                }}
              />
            </div>
          ) : null}
          {filtering
            ? this.renderFiltered()
            : this.groups().map((g, gi) => this.renderGroup(g, gi))}
        </nav>
      </Host>
    );
  }
}

function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
