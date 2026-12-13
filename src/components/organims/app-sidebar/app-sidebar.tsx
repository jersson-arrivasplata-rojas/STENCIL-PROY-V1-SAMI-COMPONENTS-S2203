import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { initials, parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';
import { hostChildren } from '../../../utils/slots';

export type SidebarWidth = 'sm' | 'md' | 'lg' | 'xl';

/** Colores de la barra: dark (rail de marca), light (superficie), muted (gris),
 *  tinted (tinte del acento), accent (color de marca) e inverse (negro neutro). */
export type SidebarVariant = 'dark' | 'light' | 'muted' | 'tinted' | 'accent' | 'inverse';

/** Variantes de fondo claro (la navegación usa tinta oscura). */
const LIGHT_SIDEBAR_VARIANTS: SidebarVariant[] = ['light', 'muted', 'tinted'];

/** Opción de un menú de la barra (selector de espacio o menú del pie). */
export interface SidebarMenuItem {
  label?: string;
  value?: string;
  href?: string;
  icon?: string;
  hint?: string;
  description?: string;
  meta?: string;
  tone?: 'default' | 'danger';
  /** Opción marcable (tema, densidad…). */
  type?: 'item' | 'checkbox' | 'radio';
  checked?: boolean;
  /** Grupo de opciones radio. */
  group?: string;
  disabled?: boolean;
  /** Destino del enlace (`_blank` añade `rel="noopener noreferrer"`). */
  target?: string;
  /** Línea separadora (ignora el resto de campos). */
  separator?: boolean;
  /** Título de sección (ignora el resto de campos). */
  heading?: string;
}

/** Espacio de trabajo para el selector de la cabecera. */
export interface SidebarWorkspace {
  value: string;
  label: string;
  description?: string;
}

export interface SidebarState {
  collapsed: boolean;
  width: number;
  variant: SidebarVariant;
  /** Se está arrastrando el borde (sin transiciones). */
  resizing: boolean;
}

const VARIANTS: SidebarVariant[] = ['dark', 'light', 'muted', 'tinted', 'accent', 'inverse'];
const SIZES: Record<SidebarWidth, number> = { sm: 232, md: 272, lg: 312, xl: 352 };
const COLLAPSED = 64;
const MIN = 200;
const MAX = 440;

/**
 * Barra lateral de aplicación: cabecera con la marca o un selector de espacio de
 * trabajo, cuerpo con desplazamiento propio (normalmente un `sami-nav`), zona extra
 * (uso del plan) y pie con un menú (cuenta, ayuda).
 *
 * - Anchos: `width="sm|md|lg|xl"` (232, 272, 312 o 352 px) o un número en px.
 *   Con `resizable` se ajusta arrastrando el borde o con las flechas del teclado;
 *   doble clic vuelve al ancho elegido.
 * - `collapsible` añade el botón para contraerla a 64 px (solo iconos): el `sami-nav`
 *   pasa a `collapsed` y la `sami-usage-card` a `compact` sin tocar nada más.
 * - Colores: `variant="dark|light|muted|tinted|accent|inverse"`; un color propio con
 *   los tokens `--sami-sidebar-bg`, `-ink`, `-muted`, `-line`, `-hover`, `-active`,
 *   `-accent`, `-input`, `-badge` y `-link` (en :root, en el shell o en la barra).
 * - `storage-key` recuerda ancho y estado.
 * - Dentro de `sami-app-shell` (con `slot="sidebar"`) el shell sigue su ancho y su
 *   estado; en móvil se abre como panel, siempre expandida.
 *
 * @slot - Cuerpo: navegación (`sami-nav`) u otro contenido.
 * @slot extra - Entre el cuerpo y el pie (p. ej. `sami-usage-card`).
 * @slot footer - Pie propio (si no se usan `footer-heading` / `footer-menu`).
 */
@Component({
  tag: 'sami-app-sidebar',
  styleUrl: 'app-sidebar.scss',
})
export class AppSidebar {
  @Element() host: HTMLElement;

  /** Nombre de la marca o del espacio actual. */
  @Prop() heading?: string;

  /** Segunda línea (plan, organización). */
  @Prop() subheading?: string;

  /** Enlace de la marca (cuando no hay selector de espacios). */
  @Prop() href?: string;

  /** Logotipo (URL de imagen). */
  @Prop() logo?: string;

  /** Iniciales en el logotipo si no hay imagen («SA»). */
  @Prop() logoText?: string;

  /** Espacios de trabajo: con más de uno, la cabecera abre un selector. */
  @Prop() workspaces: string | SidebarWorkspace[] = [];

  /** Espacio actual (valor). */
  @Prop({ mutable: true, reflect: true }) workspace?: string;

  /** Opciones bajo los espacios («Ajustes del espacio», «Crear espacio»). */
  @Prop() workspaceActions: string | SidebarMenuItem[] = [];

  /** Título del pie («Ana Torres», «Ayuda y recursos»). */
  @Prop() footerHeading?: string;

  /** Segunda línea del pie. */
  @Prop() footerDescription?: string;

  /** Icono del pie. */
  @Prop() footerIcon?: string;

  /** Nombre para el avatar del pie (en lugar del icono). */
  @Prop() footerAvatar?: string;

  /** Foto del avatar del pie (si no carga, se ven las iniciales de `footer-avatar`). */
  @Prop() footerAvatarSrc?: string;

  /** Opciones del menú del pie. */
  @Prop() footerMenu: string | SidebarMenuItem[] = [];

  /** Ancho: tamaño o número de píxeles. */
  @Prop({ reflect: true }) width: SidebarWidth | string | number = 'md';

  /** Permite cambiar el ancho arrastrando el borde o con el teclado. */
  @Prop() resizable: boolean = false;

  /** Muestra el botón para contraer. */
  @Prop() collapsible: boolean = true;

  /** Contraída a 64 px (solo iconos). */
  @Prop({ mutable: true, reflect: true }) collapsed: boolean = false;

  /** Colores: dark (rail de marca), light (superficie), muted (gris), tinted (tinte del acento), accent (color de marca) o inverse (negro). */
  @Prop({ reflect: true }) variant: SidebarVariant = 'dark';

  /** Guarda en `localStorage` el ancho y si está contraída. */
  @Prop() storageKey?: string;

  /** Nombre accesible. Por defecto «Barra lateral». */
  @Prop() label?: string;

  /** La pone `sami-app-shell` en móvil: panel deslizante, siempre expandida. */
  @Prop({ reflect: true }) drawer: boolean = false;

  /** Al contraer o expandir. */
  @Event() samiCollapse: EventEmitter<{ collapsed: boolean }>;

  /** Al cambiar el ancho. */
  @Event() samiResize: EventEmitter<{ width: number }>;

  /** Al elegir otro espacio de trabajo. */
  @Event() samiWorkspaceChange: EventEmitter<{ value: string }>;

  /** Al elegir una opción de un menú de la barra (también las que llevan `href`). */
  @Event() samiMenuSelect: EventEmitter<{ menu: 'workspace' | 'footer'; value?: string; href?: string }>;

  /** Estado completo (lo escucha `sami-app-shell`). */
  @Event() samiSidebarState: EventEmitter<SidebarState>;

  @State() customWidth?: number;
  @State() dragging = false;

  private id = uniqueId('sami-asb');
  private hasExtra = false;
  private hasFooter = false;

  componentWillLoad() {
    const slots = hostChildren(this.host).map(c => c.getAttribute('slot'));
    this.hasExtra = slots.indexOf('extra') >= 0;
    this.hasFooter = slots.indexOf('footer') >= 0;
    if (this.storageKey) {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        const saved = raw ? JSON.parse(raw) : null;
        if (saved && typeof saved === 'object') {
          if (typeof saved.collapsed === 'boolean') this.collapsed = saved.collapsed;
          if (typeof saved.width === 'number' && this.resizable) this.customWidth = this.clamp(saved.width);
        }
      } catch (e) {
        /* sin almacenamiento */
      }
    }
  }

  componentDidLoad() {
    this.syncChildren();
    this.emitState();
  }

  @Watch('collapsed')
  onCollapsed() {
    this.syncChildren();
    this.save();
    this.samiCollapse.emit({ collapsed: this.collapsed });
    this.emitState();
  }

  @Watch('drawer')
  @Watch('variant')
  onDrawer() {
    this.syncChildren();
    this.emitState();
  }

  @Watch('width')
  onWidth() {
    this.customWidth = undefined;
    this.save();
    this.emitState();
  }

  /** Contrae o expande (sin argumento, alterna). */
  @Method()
  async toggle(force?: boolean) {
    this.collapsed = force === undefined ? !this.collapsed : force;
  }

  /** Fija el ancho en píxeles (entre 200 y 440). */
  @Method()
  async setWidth(px: number) {
    this.applyWidth(px, true);
  }

  /** Ancho actual en píxeles (expandida). */
  @Method()
  async getWidth(): Promise<number> {
    return this.expandedWidth();
  }

  private clamp(n: number) {
    return Math.round(Math.max(MIN, Math.min(MAX, n)));
  }

  private baseWidth(): number {
    const w = this.width;
    if (typeof w === 'number') return this.clamp(w);
    if (SIZES[w as SidebarWidth]) return SIZES[w as SidebarWidth];
    const n = parseFloat(String(w));
    return isNaN(n) ? SIZES.md : this.clamp(n);
  }

  private expandedWidth() {
    return this.customWidth || this.baseWidth();
  }

  private isCollapsed() {
    return this.collapsed && !this.drawer;
  }

  private applyWidth(px: number, commit: boolean) {
    this.customWidth = this.clamp(px);
    this.emitState();
    if (commit) {
      this.save();
      this.samiResize.emit({ width: this.customWidth });
    }
  }

  private save() {
    if (!this.storageKey) return;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify({ collapsed: this.collapsed, width: this.customWidth }));
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  private emitState() {
    this.samiSidebarState.emit({ collapsed: this.collapsed, width: this.expandedWidth(), variant: this.variant, resizing: this.dragging });
  }

  /** Lleva el estado a la navegación y a la tarjeta de uso que van dentro. */
  private syncChildren() {
    const on = this.isCollapsed();
    Array.from(this.host.querySelectorAll('sami-nav')).forEach((n: any) => {
      n.collapsed = on;
      n.variant = LIGHT_SIDEBAR_VARIANTS.indexOf(this.variant) >= 0 ? 'light' : 'rail';
    });
    Array.from(this.host.querySelectorAll('sami-usage-card')).forEach((u: any) => (u.compact = on));
  }

  private onResizeDown = (ev: PointerEvent) => {
    if (ev.button !== 0) return;
    ev.preventDefault();
    const handle = ev.currentTarget as HTMLElement;
    handle.setPointerCapture(ev.pointerId);
    const left = this.host.getBoundingClientRect().left;
    this.dragging = true;
    const move = (e: PointerEvent) => this.applyWidth(e.clientX - left, false);
    const up = (e: PointerEvent) => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      this.dragging = false;
      this.applyWidth(e.clientX - left, true);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  private onResizeKey = (ev: KeyboardEvent) => {
    const w = this.expandedWidth();
    const step = ev.shiftKey ? 48 : 16;
    const next = ev.key === 'ArrowLeft' ? w - step : ev.key === 'ArrowRight' ? w + step : ev.key === 'Home' ? MIN : ev.key === 'End' ? MAX : null;
    if (next === null) return;
    ev.preventDefault();
    this.applyWidth(next, true);
  };

  private onMenuSelect(menu: 'workspace' | 'footer', ev: CustomEvent<{ value?: string; type?: string }>, items: SidebarMenuItem[]) {
    const value = ev.detail && ev.detail.value;
    if (menu === 'workspace' && ev.detail && ev.detail.type === 'radio' && value && value !== this.workspace) {
      this.workspace = value;
      this.samiWorkspaceChange.emit({ value });
    }
    const item = items.filter(i => i.value === value)[0];
    this.samiMenuSelect.emit({ menu, value, href: item && item.href });
  }

  /** Escucha samiSelect de los ítems (burbujea por el popover). */
  private onSelect(menu: 'workspace' | 'footer', items: SidebarMenuItem[]): any {
    return { onSamiSelect: (ev: CustomEvent) => this.onMenuSelect(menu, ev, items) };
  }

  private menuItems(items: SidebarMenuItem[]) {
    return items.map(i =>
      i.separator ? (
        <div class="sami-menu-separator" role="separator"></div>
      ) : i.heading ? (
        <div class="sami-menu-label">{i.heading}</div>
      ) : (
        <sami-menu-item
          icon={i.icon}
          href={safeUrl(i.href)}
          target={i.target}
          value={i.value}
          hint={i.hint}
          description={i.description}
          meta={i.meta}
          tone={i.tone === 'danger' ? 'danger' : undefined}
          type={i.type || 'item'}
          checked={!!i.checked}
          group={i.group ? `${this.id}-${i.group}` : undefined}
          disabled={!!i.disabled}
        >
          {i.label}
        </sami-menu-item>
      ),
    );
  }

  /** Logo de la marca o del espacio activo: imagen, logo-text o las iniciales del nombre. */
  private renderLogo(name = this.heading) {
    const src = safeUrl(this.logo, { images: true });
    return (
      <span class="sami-app-sidebar__logo" aria-hidden="true">
        {src ? <img src={src} alt="" width="32" height="32" /> : (this.logoText || initials(name || 'SAMI')).toUpperCase()}
      </span>
    );
  }

  private renderText(title?: string, sub?: string) {
    return (
      <span class="sami-app-sidebar__text">
        <strong>{title}</strong>
        {sub ? <span class="sami-app-sidebar__sub">{sub}</span> : null}
      </span>
    );
  }

  private renderHeader() {
    const spaces = parseJson<SidebarWorkspace[]>(this.workspaces, []);
    const actions = parseJson<SidebarMenuItem[]>(this.workspaceActions, []);
    const current = spaces.filter(s => s.value === this.workspace)[0];
    const title = this.heading || (current && current.label);
    const sub = this.subheading || (current && current.description);
    const brand =
      spaces.length > 1 || actions.length ? (
        <sami-popover class="sami-app-sidebar__menu" placement="bottom-start" width="264px" label={t('sidebarWorkspaces')} {...this.onSelect('workspace', actions)}>
          <button slot="trigger" type="button" class="sami-app-sidebar__button" title={t('sidebarSwitchWorkspace')}>
            {this.renderLogo(title)}
            {this.renderText(title, sub)}
            <sami-icon class="sami-app-sidebar__chevron" name="chevrons-up-down" size={16}></sami-icon>
          </button>
          {spaces.length ? <div class="sami-menu-label">{t('sidebarWorkspaces')}</div> : null}
          {spaces.map(s => (
            <sami-menu-item type="radio" group={`${this.id}-ws`} value={s.value} description={s.description} checked={s.value === this.workspace}>
              {s.label}
            </sami-menu-item>
          ))}
          {spaces.length && actions.length ? <div class="sami-menu-separator" role="separator"></div> : null}
          {this.menuItems(actions)}
        </sami-popover>
      ) : this.href ? (
        <a class="sami-app-sidebar__button" href={safeUrl(this.href)} title={title}>
          {this.renderLogo(title)}
          {this.renderText(title, sub)}
        </a>
      ) : (
        <div class="sami-app-sidebar__button is-static">
          {this.renderLogo(title)}
          {this.renderText(title, sub)}
        </div>
      );
    const collapsed = this.isCollapsed();
    return (
      <div class="sami-app-sidebar__header">
        {brand}
        {this.collapsible && !this.drawer ? (
          <button
            type="button"
            class="sami-app-sidebar__icon-btn"
            aria-expanded={collapsed ? 'false' : 'true'}
            aria-controls={`${this.id}-body`}
            aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
            title={collapsed ? t('expandSidebar') : t('collapseSidebar')}
            onClick={() => this.toggle()}
          >
            <sami-icon name={collapsed ? 'panel-left-open' : 'panel-left-close'} size={18}></sami-icon>
          </button>
        ) : null}
      </div>
    );
  }

  private renderFooter() {
    const items = parseJson<SidebarMenuItem[]>(this.footerMenu, []);
    if (!this.footerHeading && !items.length) return null;
    const icon = this.footerAvatar || this.footerAvatarSrc ? (
      <sami-avatar name={this.footerAvatar || this.footerHeading || ''} src={safeUrl(this.footerAvatarSrc, { images: true })} size={32} decorative></sami-avatar>
    ) : (
      <span class="sami-app-sidebar__logo is-soft" aria-hidden="true">
        <sami-icon name={this.footerIcon || 'help-circle'} size={18}></sami-icon>
      </span>
    );
    const inner = [icon, this.renderText(this.footerHeading, this.footerDescription)];
    return (
      <div class="sami-app-sidebar__footer">
        {items.length ? (
          <sami-popover class="sami-app-sidebar__menu" placement="top-start" width="264px" label={this.footerHeading} {...this.onSelect('footer', items)}>
            <button slot="trigger" type="button" class="sami-app-sidebar__button" title={this.footerHeading}>
              {inner}
              <sami-icon class="sami-app-sidebar__chevron" name="chevrons-up-down" size={16}></sami-icon>
            </button>
            {this.menuItems(items)}
          </sami-popover>
        ) : (
          <div class="sami-app-sidebar__button is-static">{inner}</div>
        )}
      </div>
    );
  }

  render() {
    const collapsed = this.isCollapsed();
    const w = collapsed ? COLLAPSED : this.expandedWidth();
    return (
      <Host style={{ '--sami-app-sidebar-width': `${w}px` }} class={{ 'is-collapsed': collapsed, 'is-dragging': this.dragging, 'is-drawer': this.drawer }}>
        <aside class={{ 'sami-app-sidebar': true, [`sami-app-sidebar--${VARIANTS.indexOf(this.variant) >= 0 ? this.variant : 'dark'}`]: true, 'is-collapsed': collapsed }} aria-label={this.label || t('sidebarLabel')}>
          {this.renderHeader()}
          <div class="sami-app-sidebar__body" id={`${this.id}-body`}>
            <slot></slot>
          </div>
          <div class={{ 'sami-app-sidebar__extra': true, 'is-empty': !this.hasExtra }}>
            <slot name="extra"></slot>
          </div>
          {this.renderFooter()}
          <div class={{ 'sami-app-sidebar__footer': true, 'is-empty': !this.hasFooter }}>
            <slot name="footer"></slot>
          </div>
          {this.resizable && !collapsed && !this.drawer ? (
            <div
              class="sami-app-sidebar__resizer"
              role="separator"
              aria-orientation="vertical"
              aria-label={t('sidebarResize')}
              aria-valuemin={MIN}
              aria-valuemax={MAX}
              aria-valuenow={w}
              aria-valuetext={`${w} px`}
              tabindex={0}
              title={t('sidebarResizeHint')}
              onPointerDown={this.onResizeDown}
              onKeyDown={this.onResizeKey}
              onDblClick={() => {
                this.customWidth = undefined;
                this.save();
                this.emitState();
                this.samiResize.emit({ width: this.baseWidth() });
              }}
            ></div>
          ) : null}
        </aside>
      </Host>
    );
  }
}
