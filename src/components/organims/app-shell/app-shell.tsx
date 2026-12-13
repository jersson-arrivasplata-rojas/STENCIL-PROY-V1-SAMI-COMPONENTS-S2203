import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';
import type { SidebarVariant } from '../app-sidebar/app-sidebar';
import { hostChildren } from '../../../utils/slots';

/**
 * Estructura del dashboard: rail lateral + barra superior + contenido + pie.
 * - Desde `breakpoint` (1024 px por defecto): rail fijo a la izquierda, con su propio scroll.
 * - Por debajo: el rail se abre como panel (off-canvas) con fondo, Esc y bloqueo de scroll;
 *   se cierra al elegir un enlace y devuelve el foco al botón. Lo abre el botón de
 *   <sami-topbar> (con `aria-expanded`) o `toggleSidebar()`.
 * - Incluye "Saltar al contenido" como primer elemento enfocable.
 * - `collapsed` (solo ≥ 1024px) reduce el rail a iconos (64px). Si el rail lleva una
 *   barra `.sami-sidebar`, el shell le pone `.is-collapsed` y `collapsed` a sus
 *   <sami-nav>. Un botón con `data-shell-collapse` dentro del rail lo alterna
 *   (el shell actualiza su `aria-expanded`, su nombre y el icono panel-left-*).
 *   Con `storage-key` recuerda la elección.
 * - Con <sami-app-sidebar slot="sidebar"> el shell sigue su ancho (sm/md/lg/xl,
 *   redimensionable), su variante clara u oscura y su estado contraído; en móvil
 *   le activa `drawer` (panel siempre expandido).
 *
 * @slot sidebar - Contenido del rail (marca, <sami-nav>, tarjeta de uso…).
 * @slot topbar - <sami-topbar>.
 * @slot - Contenido principal de la página.
 * @slot footer - Pie de página.
 */
let shellSeq = 0;

@Component({
  tag: 'sami-app-shell',
  styleUrl: 'app-shell.scss',
})
export class AppShell {
  @Element() host: HTMLElement;

  /** Hay contenido en el slot footer (sustituye a :has(), no disponible en navegadores antiguos). */
  private hasFooter = false;

  /** El rail lleva una barra .sami-sidebar o <sami-app-sidebar> (sustituye a :has()). */
  private hasSidebar = false;

  /** <sami-app-sidebar> en el rail. */
  private appSidebar?: HTMLElement;

  @State() railWidth?: number;
  @State() railLight = false;
  @State() resizing = false;

  componentWillLoad() {
    this.hasFooter = hostChildren(this.host).some(c => c.getAttribute('slot') === 'footer');
    const rail = hostChildren(this.host).filter(c => c.getAttribute('slot') === 'sidebar');
    this.appSidebar = rail.filter(c => c.tagName === 'SAMI-APP-SIDEBAR')[0] as HTMLElement;
    this.hasSidebar = !!this.appSidebar || rail.some(c => c.classList.contains('sami-sidebar'));
    this.desktop = this.isDesktop();
    if (this.storageKey) {
      try {
        const v = window.localStorage.getItem(this.storageKey);
        if (v === '1' || v === '0') this.collapsed = v === '1';
      } catch (e) {
        /* sin almacenamiento */
      }
    }
  }

  componentDidLoad() {
    this.syncCollapsed();
  }

  @Watch('collapsed')
  onCollapsed() {
    this.syncCollapsed();
    if (this.storageKey) {
      try {
        window.localStorage.setItem(this.storageKey, this.collapsed ? '1' : '0');
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.samiCollapse.emit({ collapsed: this.collapsed });
  }

  /** Contrae o expande el rail (escritorio). */
  @Method()
  async toggleCollapsed(force?: boolean) {
    this.collapsed = force === undefined ? !this.collapsed : force;
  }

  /** <sami-app-sidebar> informa de su ancho, variante y estado: el shell los sigue. */
  @Listen('samiSidebarState')
  onSidebarState(ev: CustomEvent<{ collapsed: boolean; width: number; variant: SidebarVariant; resizing?: boolean }>) {
    if (!this.appSidebar || ev.target !== this.appSidebar) return;
    const d = ev.detail;
    this.railWidth = d.width;
    // Con otro color que el rail de marca, la barra pone su fondo (sin textura)
    this.railLight = !!d.variant && d.variant !== 'dark';
    this.resizing = !!d.resizing;
    if (this.desktop && d.collapsed !== this.collapsed) this.collapsed = d.collapsed;
  }

  /** Pasa el estado a la barra del rail: en móvil el panel siempre va expandido. */
  private syncCollapsed() {
    const on = this.collapsed && this.desktop;
    const side = this.appSidebar as any;
    if (side) {
      side.drawer = !this.desktop;
      if (this.desktop && side.collapsed !== this.collapsed) side.collapsed = this.collapsed;
      return;
    }
    // Tras el primer render, el contenido del slot ya está dentro del rail
    const find = (sel: string): Element[] => (this.railEl ? Array.from(this.railEl.querySelectorAll(sel)) : []);
    find('.sami-sidebar').forEach(el => (on ? el.classList.add('is-collapsed') : el.classList.remove('is-collapsed')));
    find('sami-nav').forEach((el: any) => (el.collapsed = on));
    find('[data-shell-collapse]').forEach(btn => {
      btn.setAttribute('aria-expanded', on ? 'false' : 'true');
      btn.setAttribute('aria-label', on ? t('expandSidebar') : t('collapseSidebar'));
      btn.setAttribute('title', on ? t('expandSidebar') : t('collapseSidebar'));
      const icon = btn.querySelector('sami-icon') as any;
      if (icon) icon.name = on ? 'panel-left-open' : 'panel-left-close';
    });
  }

  /** Ancho en px desde el que el rail queda fijo; por debajo es un panel deslizante. */
  @Prop() breakpoint: number = 1024;

  @Watch('breakpoint')
  onBreakpoint() {
    this.onResize();
  }

  /** Al abrir o cerrar el panel en móvil. */
  @Event() samiDrawerToggle: EventEmitter<{ open: boolean }>;

  private isDesktop() {
    if (typeof window === 'undefined' || !window.innerWidth) return true;
    const bp = Number(this.breakpoint);
    return window.innerWidth >= (bp > 0 ? bp : 1024);
  }

  private railId = `sami-shell-rail-${++shellSeq}`;
  private lastFocus?: HTMLElement;

  /** Botones de <sami-topbar> que abren el panel: su estado para lectores de pantalla. */
  private syncMenuButtons() {
    Array.from(this.host.querySelectorAll('.sami-topbar__menu button')).forEach(btn => {
      btn.setAttribute('aria-controls', this.railId);
      btn.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    });
  }

  componentDidRender() {
    this.syncMenuButtons();
  }

  /** Aplica la textura de grano al rail (el único efecto de la página). */
  @Prop() railTexture: boolean = true;

  /** Rail contraído a iconos en escritorio. */
  @Prop({ mutable: true, reflect: true }) collapsed: boolean = false;

  /** Guarda en `localStorage` si el rail está contraído. */
  @Prop() storageKey?: string;

  /** Al contraer o expandir el rail. */
  @Event() samiCollapse: EventEmitter<{ collapsed: boolean }>;

  @State() open = false;

  @State() desktop = true;

  private railEl?: HTMLElement;

  /** Abre o cierra el rail en pantallas pequeñas. */
  @Method()
  async toggleSidebar(force?: boolean) {
    this.setOpen(force === undefined ? !this.open : force);
  }

  @Listen('samiToggleSidebar')
  onToggle() {
    this.setOpen(!this.open);
  }

  @Listen('keydown', { target: 'document' })
  onKey(ev: KeyboardEvent) {
    if (ev.key === 'Escape' && this.open) this.setOpen(false);
  }

  @Listen('resize', { target: 'window' })
  onResize() {
    const desktop = this.isDesktop();
    if (this.open && desktop) this.setOpen(false, false);
    if (desktop !== this.desktop) {
      this.desktop = desktop;
      this.syncCollapsed();
    }
  }

  private setOpen(open: boolean, restoreFocus = true) {
    if (open === this.open) return;
    this.open = open;
    document.documentElement.classList.toggle('sami-shell-locked', open);
    this.samiDrawerToggle.emit({ open });
    if (open) {
      const active = document.activeElement as HTMLElement;
      this.lastFocus = active && active !== document.body ? active : undefined;
      requestAnimationFrame(() => this.railEl?.focus());
    } else {
      // Vuelve al botón que lo abrió (si sigue en la página y visible)
      const back = this.lastFocus;
      this.lastFocus = undefined;
      if (restoreFocus && back && back.isConnected !== false && back.offsetParent !== null) back.focus();
    }
  }

  private onRailClick = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement;
    if (!target.closest) return;
    if (target.closest('[data-shell-collapse]')) {
      this.collapsed = !this.collapsed;
      return;
    }
    const a = target.closest('a[href]');
    if (a && this.open) this.setOpen(false, false);
  };

  render() {
    return (
      <Host style={this.railWidth ? { '--sami-rail-width': `${this.railWidth}px` } : undefined}>
        <div class={{ 'sami-shell': true, 'is-open': this.open, 'is-mobile': !this.desktop, 'is-collapsed': this.collapsed && this.desktop, 'is-resizing': this.resizing }}>
          <a class="sami-shell__skip" href="#sami-main">
            {t('skipToContent')}
          </a>
          <aside
            class={{ 'sami-shell__rail': true, 'sami-texture-grain': this.railTexture && !this.railLight, 'has-sidebar': this.hasSidebar, 'is-light': this.railLight }}
            ref={el => (this.railEl = el)}
            id={this.railId}
            tabIndex={-1}
            onClick={this.onRailClick}
          >
            <div class="sami-shell__rail-inner">
              <slot name="sidebar"></slot>
            </div>
          </aside>
          <div class="sami-shell__scrim" aria-hidden="true" onClick={() => this.setOpen(false)}></div>
          <div class="sami-shell__body">
            <slot name="topbar"></slot>
            <main class="sami-shell__main" id="sami-main" tabIndex={-1}>
              <slot></slot>
            </main>
            <footer class={{ 'sami-shell__footer': true, 'is-empty': !this.hasFooter }}>
              <slot name="footer"></slot>
            </footer>
          </div>
        </div>
      </Host>
    );
  }
}
