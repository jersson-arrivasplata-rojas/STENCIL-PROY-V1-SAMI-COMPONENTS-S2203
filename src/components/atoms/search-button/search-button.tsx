import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { ariaShortcut } from '../../../utils/shortcut';

/**
 * Botón que abre una búsqueda (paleta de comandos, buscador del sitio): lupa, texto y atajo.
 * Parece un campo, pero es un botón: no se escribe en él, abre la búsqueda.
 * - `shortcut` muestra el atajo con `sami-kbd` y lo anuncia con `aria-keyshortcuts`
 *   (el atajo en sí lo escucha quien abre la búsqueda, p. ej. `sami-command-palette`).
 * - `compact` deja solo la lupa (el texto queda como nombre accesible).
 * - Ancho con `--sami-search-button-width` (por defecto hasta 380 px).
 * Lo usa `sami-topbar` con `search-label`.
 */
@Component({
  tag: 'sami-search-button',
  styleUrl: 'search-button.scss',
})
export class SearchButton {
  /** Texto visible y nombre accesible. Por defecto, «Buscar». */
  @Prop() label?: string;

  /** Atajo de teclado que se muestra ("mod+k"). Vacío para no mostrarlo. */
  @Prop() shortcut: string = 'mod+k';

  /** Solo la lupa, sin texto ni atajo. */
  @Prop({ reflect: true }) compact: boolean = false;

  /** Al pulsarlo: pide abrir la búsqueda. */
  @Event({ bubbles: true, composed: true }) samiSearchOpen: EventEmitter<void>;

  render() {
    const label = this.label || t('search');
    return (
      <Host>
        <button
          type="button"
          class="sami-search-button"
          aria-label={label}
          aria-keyshortcuts={ariaShortcut(this.shortcut)}
          title={this.compact ? label : undefined}
          onClick={() => this.samiSearchOpen.emit()}
        >
          <sami-icon name="search" size={16}></sami-icon>
          <span class="sami-search-button__label">{label}</span>
          {this.shortcut ? <sami-kbd class="sami-search-button__kbd" shortcut={this.shortcut}></sami-kbd> : null}
        </button>
      </Host>
    );
  }
}
