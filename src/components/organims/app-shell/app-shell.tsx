import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Estructura del dashboard: rail lateral + barra superior + contenido + pie.
 * - ≥ 1024px: rail fijo a la izquierda, con su propio scroll.
 * - < 1024px: el rail se abre como panel (off-canvas) con fondo, Esc y bloqueo de scroll;
 *   se cierra al elegir un enlace. Lo abre el botón de <sami-topbar>.
 * - Incluye "Saltar al contenido" como primer elemento enfocable.
 * - `collapsed` (solo ≥ 1024px) reduce el rail a iconos (64px). Si el rail lleva una
 *   barra `.sami-sidebar`, el shell le pone `.is-collapsed` y `collapsed` a sus
 *   <sami-nav>. Un botón con `data-shell-collapse` dentro del rail lo alterna
 *   (el shell actualiza su `aria-expanded`, su nombre y el icono panel-left-*).
 *   Con `storage-key` recuerda la elección.
 *
 * @slot sidebar - Contenido del rail (marca, <sami-nav>, tarjeta de uso…).
 * @slot topbar - <sami-topbar>.
 * @slot - Contenido principal de la página.
 * @slot footer - Pie de página.
 */
@Component({
  tag: 'sami-app-shell',
  styleUrl: 'app-shell.scss',
})
export class AppShell {
  @Element() host: HTMLElement;

  /** Hay contenido en el slot footer (sustituye a :has(), no disponible en navegadores antiguos). */
  private hasFooter = false;

  /** El rail lleva una barra .sami-sidebar (sustituye a :has()). */
  private hasSidebar = false;

  componentWillLoad() {
    this.hasFooter = Array.from(this.host.children).some(c => c.getAttribute('slot') === 'footer');
    this.hasSidebar = Array.from(this.host.children).some(c => c.getAttribute('slot') === 'sidebar' && c.classList.contains('sami-sidebar'));
    this.desktop = typeof window === 'undefined' || !window.innerWidth || window.innerWidth >= 1024;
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

  /** Pasa el estado a la barra del rail: en móvil el panel siempre va expandido. */
  private syncCollapsed() {
    const on = this.collapsed && this.desktop;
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
    const desktop = window.innerWidth >= 1024;
    if (this.open && desktop) this.setOpen(false);
    if (desktop !== this.desktop) {
      this.desktop = desktop;
      this.syncCollapsed();
    }
  }

  private setOpen(open: boolean) {
    this.open = open;
    document.documentElement.classList.toggle('sami-shell-locked', open);
    if (open) requestAnimationFrame(() => this.railEl?.focus());
  }

  private onRailClick = (ev: MouseEvent) => {
    const target = ev.target as HTMLElement;
    if (!target.closest) return;
    if (target.closest('[data-shell-collapse]')) {
      this.collapsed = !this.collapsed;
      return;
    }
    const a = target.closest('a[href]');
    if (a && this.open) this.setOpen(false);
  };

  render() {
    return (
      <Host>
        <div class={{ 'sami-shell': true, 'is-open': this.open, 'is-collapsed': this.collapsed && this.desktop }}>
          <a class="sami-shell__skip" href="#sami-main">
            {t('skipToContent')}
          </a>
          <aside
            class={{ 'sami-shell__rail': true, 'sami-texture-grain': this.railTexture, 'has-sidebar': this.hasSidebar }}
            ref={el => (this.railEl = el)}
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
