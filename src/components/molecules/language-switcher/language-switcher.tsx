import { Component, Element, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { getLocale, LOCALE_NAMES, LOCALES, setLocale, t } from '../../../utils/i18n';

/**
 * Selector de idioma (español, inglés, portugués). Cambia `<html lang>` y vuelve
 * a pintar los componentes de SAMI al momento; con `storage-key` recuerda la
 * elección. Si la página tiene sus propios textos, escucha `samiChange` (o usa
 * `reload`) para traducirlos.
 *
 * ```html
 * <sami-language-switcher storage-key="sami-lang"></sami-language-switcher>
 * ```
 */
@Component({
  tag: 'sami-language-switcher',
  styleUrl: 'language-switcher.scss',
})
export class LanguageSwitcher {
  @Element() host: HTMLElement;

  /** Idiomas ofrecidos (códigos separados por comas o array). */
  @Prop() languages: string | string[] = LOCALES;

  /** Idioma actual. Por defecto, el de `<html lang>`. */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Guarda la elección en `localStorage` y la aplica al cargar. */
  @Prop() storageKey?: string;

  /** Aplica el idioma a la página (`<html lang>` + repintado). Desactívalo para solo emitir el evento. */
  @Prop() apply: boolean = true;

  /** Recarga la página tras cambiar (para páginas con textos propios). */
  @Prop() reload: boolean = false;

  /** Muestra el nombre del idioma además del código. */
  @Prop() showName: boolean = false;

  /** Al elegir un idioma. */
  @Event() samiChange: EventEmitter<{ value: string }>;

  private id = uniqueId('sami-lang');

  componentWillLoad() {
    let lang = this.value;
    if (this.storageKey) {
      try {
        const saved = window.localStorage.getItem(this.storageKey);
        if (saved && this.list().indexOf(saved) >= 0) lang = saved;
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.value = (lang || getLocale()).slice(0, 2).toLowerCase();
    if (this.apply && this.value !== getLocale().slice(0, 2).toLowerCase()) setLocale(this.value);
  }

  private list(): string[] {
    const v = this.languages;
    return (Array.isArray(v) ? v : String(v || '').split(',')).map(x => x.trim().toLowerCase()).filter(Boolean);
  }

  private choose(lang: string) {
    if (!lang || lang === this.value) return;
    this.value = lang;
    if (this.storageKey) {
      try {
        window.localStorage.setItem(this.storageKey, lang);
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    if (this.apply) setLocale(lang);
    this.samiChange.emit({ value: lang });
    if (this.reload) window.location.reload();
  }

  render() {
    const current = this.value || 'es';
    const label = t('localeLanguage');
    return (
      <Host>
        <sami-popover
          class="sami-language-switcher"
          placement="bottom-end"
          width="200px"
          label={label}
          {...({ onSamiSelect: (ev: CustomEvent<{ value?: string }>) => ev.detail && this.choose(ev.detail.value) } as any)}
        >
          <button slot="trigger" type="button" class="sami-language-switcher__btn" aria-label={`${label}: ${LOCALE_NAMES[current] || current}`} title={label}>
            <sami-icon name="globe" size={16}></sami-icon>
            <span class="sami-language-switcher__code" aria-hidden="true">
              {this.showName ? LOCALE_NAMES[current] || current : current.toUpperCase()}
            </span>
            <sami-icon class="sami-language-switcher__chevron" name="chevron-down" size={14}></sami-icon>
          </button>
          {this.list().map(code => (
            <sami-menu-item type="radio" group={this.id} value={code} checked={code === current} hint={code.toUpperCase()}>
              <span lang={code}>{LOCALE_NAMES[code] || code}</span>
            </sami-menu-item>
          ))}
        </sami-popover>
      </Host>
    );
  }
}
