import { Component, Element, h, Host, Listen, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Estructura del dashboard: rail lateral + barra superior + contenido + pie.
 * - ≥ 1024px: rail fijo a la izquierda, con su propio scroll.
 * - < 1024px: el rail se abre como panel (off-canvas) con fondo, Esc y bloqueo de scroll;
 *   se cierra al elegir un enlace. Lo abre el botón de <sami-topbar>.
 * - Incluye "Saltar al contenido" como primer elemento enfocable.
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

  componentWillLoad() {
    this.hasFooter = Array.from(this.host.children).some(c => c.getAttribute('slot') === 'footer');
  }

  /** Aplica la textura de grano al rail (el único efecto de la página). */
  @Prop() railTexture: boolean = true;

  @State() open = false;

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
    if (this.open && window.innerWidth >= 1024) this.setOpen(false);
  }

  private setOpen(open: boolean) {
    this.open = open;
    document.documentElement.classList.toggle('sami-shell-locked', open);
    if (open) requestAnimationFrame(() => this.railEl?.focus());
  }

  private onRailClick = (ev: MouseEvent) => {
    const a = (ev.target as HTMLElement).closest && (ev.target as HTMLElement).closest('a[href]');
    if (a && this.open) this.setOpen(false);
  };

  render() {
    return (
      <Host>
        <div class={{ 'sami-shell': true, 'is-open': this.open }}>
          <a class="sami-shell__skip" href="#sami-main">
            {t('skipToContent')}
          </a>
          <aside
            class={{ 'sami-shell__rail': true, 'sami-texture-grain': this.railTexture }}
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
