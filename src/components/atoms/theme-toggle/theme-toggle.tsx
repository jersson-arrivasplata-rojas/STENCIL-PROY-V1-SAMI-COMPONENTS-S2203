import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';

const STORAGE_KEY = 'sami-theme';

/**
 * Alterna entre tema claro y oscuro escribiendo <html data-theme>.
 * La elección se guarda en localStorage; sin elección se sigue al sistema.
 * Si otra parte cambia `data-theme` (syncDocument, otra microapp), el botón lo sigue.
 */
@Component({
  tag: 'sami-theme-toggle',
  styleUrl: 'theme-toggle.scss',
})
export class ThemeToggle {
  /** Tamaño del botón. */
  @Prop() size: 'sm' | 'md' = 'md';

  @State() theme: 'light' | 'dark' = 'light';

  /** Se emite al cambiar el tema. */
  @Event() samiThemeChange: EventEmitter<'light' | 'dark'>;

  private observer: MutationObserver | null = null;

  connectedCallback() {
    if (typeof MutationObserver === 'undefined' || this.observer) return;
    const html = document.documentElement;
    this.observer = new MutationObserver(() => {
      const attr = html.getAttribute('data-theme');
      if ((attr === 'dark' || attr === 'light') && attr !== this.theme) this.theme = attr;
    });
    this.observer.observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  }

  disconnectedCallback() {
    if (this.observer) this.observer.disconnect();
    this.observer = null;
  }

  componentWillLoad() {
    const stored = this.read();
    const html = document.documentElement;
    if (stored) {
      html.setAttribute('data-theme', stored);
      this.theme = stored;
    } else {
      const attr = html.getAttribute('data-theme') as 'light' | 'dark' | null;
      this.theme = attr || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
  }

  private read(): 'light' | 'dark' | null {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch (e) {
      return null;
    }
  }

  private toggle = () => {
    const next = this.theme === 'dark' ? 'light' : 'dark';
    const html = document.documentElement;
    // Evita que todas las transiciones de color corran a la vez al cambiar de tema
    html.classList.add('sami-theme-switching');
    html.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* almacenamiento no disponible: el tema dura la sesión */
    }
    this.theme = next;
    this.samiThemeChange.emit(next);
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('sami-theme-switching')));
  };

  render() {
    const label = this.theme === 'dark' ? t('themeToLight') : t('themeToDark');
    return (
      <Host>
        <sami-button
          variant="ghost"
          size={this.size}
          iconOnly
          icon={this.theme === 'dark' ? 'sun' : 'moon'}
          label={label}
          onClick={this.toggle}
        ></sami-button>
      </Host>
    );
  }
}
