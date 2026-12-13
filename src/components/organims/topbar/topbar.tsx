import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Barra superior del dashboard: botón de navegación (móvil), buscador que abre
 * la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha.
 * - `menu-label` muestra el texto junto al icono del botón («Menú»);
 *   `menu-placement="end"` lo lleva a la derecha.
 * - `mobile-only` la oculta en escritorio (sitios con barra lateral fija): dentro de
 *   `sami-app-shell` sigue su `breakpoint`; sola, se oculta desde 1024 px.
 * - Dentro de `sami-app-shell` el botón lleva `aria-expanded` y `aria-controls`.
 * - El buscador es un `sami-search-button`; `search-placement="end"` lo lleva a la
 *   derecha, junto a las acciones.
 *
 * @slot - Contenido a la izquierda (migas, título contextual).
 * @slot actions - Acciones a la derecha (mensajes, notificaciones, tema, usuario).
 */
@Component({
  tag: 'sami-topbar',
  styleUrl: 'topbar.scss',
})
export class Topbar {
  /** Texto del disparador de búsqueda. Si se omite, no se muestra el buscador. */
  @Prop() searchLabel?: string;

  /** Dónde va el buscador: tras el contenido (start) o a la derecha, junto a las acciones (end). */
  @Prop({ reflect: true }) searchPlacement: 'start' | 'end' = 'start';

  /** Texto visible del botón de navegación («Menú»). Sin él, solo el icono. */
  @Prop() menuLabel?: string;

  /** Lado del botón de navegación. */
  @Prop() menuPlacement: 'start' | 'end' = 'start';

  /** Solo en móvil: se oculta cuando la barra lateral está fija. */
  @Prop({ reflect: true }) mobileOnly: boolean = false;

  /** Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell). */
  @Event({ bubbles: true, composed: true }) samiToggleSidebar: EventEmitter<void>;

  /** Pide abrir la paleta de comandos (lo escucha sami-command-palette). */
  @Event({ bubbles: true, composed: true }) samiOpenCommand: EventEmitter<void>;

  render() {
    const end = this.menuPlacement === 'end';
    const menu = (
      <sami-button
        class={{ 'sami-topbar__menu': true, 'sami-topbar__menu--end': end, 'has-label': !!this.menuLabel }}
        variant={this.menuLabel ? 'secondary' : 'ghost'}
        iconOnly={!this.menuLabel}
        icon="menu"
        label={this.menuLabel || t('toggleMenu')}
        onClick={() => this.samiToggleSidebar.emit()}
      ></sami-button>
    );
    return (
      <Host>
        <header class={{ 'sami-topbar': true, 'sami-topbar--search-end': this.searchPlacement === 'end' }}>
          {end ? null : menu}
          <div class="sami-topbar__start">
            <slot></slot>
          </div>
          {this.searchLabel ? (
            <sami-search-button class="sami-topbar__search" label={this.searchLabel} onSamiSearchOpen={() => this.samiOpenCommand.emit()}></sami-search-button>
          ) : null}
          <div class="sami-topbar__actions">
            <slot name="actions"></slot>
          </div>
          {end ? menu : null}
        </header>
      </Host>
    );
  }
}
