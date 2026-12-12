import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Barra superior del dashboard: botón de navegación (móvil), buscador que abre
 * la paleta de comandos (⌘K / Ctrl K) y acciones a la derecha.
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

  /** Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell). */
  @Event({ bubbles: true, composed: true }) samiToggleSidebar: EventEmitter<void>;

  /** Pide abrir la paleta de comandos (lo escucha sami-command-palette). */
  @Event({ bubbles: true, composed: true }) samiOpenCommand: EventEmitter<void>;

  render() {
    return (
      <Host>
        <header class="sami-topbar">
          <sami-button class="sami-topbar__menu" variant="ghost" iconOnly icon="menu" label={t('toggleMenu')} onClick={() => this.samiToggleSidebar.emit()}></sami-button>
          <div class="sami-topbar__start">
            <slot></slot>
          </div>
          {this.searchLabel ? (
            <button type="button" class="sami-topbar__search" onClick={() => this.samiOpenCommand.emit()} aria-label={this.searchLabel} aria-keyshortcuts="Meta+K Control+K">
              <sami-icon name="search" size={16}></sami-icon>
              <span class="sami-topbar__search-label">{this.searchLabel}</span>
              <sami-kbd class="sami-topbar__kbd" shortcut="mod+k"></sami-kbd>
            </button>
          ) : null}
          <div class="sami-topbar__actions">
            <slot name="actions"></slot>
          </div>
        </header>
      </Host>
    );
  }
}
