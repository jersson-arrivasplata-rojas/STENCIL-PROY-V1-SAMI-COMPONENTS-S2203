import { Component, Element, Event, EventEmitter, h, Host, Prop, Watch } from '@stencil/core';
import { Floating } from '../../../utils/floating';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface LocaleOption {
  value: string;
  label: string;
  /** Texto corto a la derecha (símbolo de la moneda, código…). */
  hint?: string;
  /** Emoji de bandera u otro prefijo. */
  flag?: string;
}

export interface LocaleValue {
  country?: string;
  language?: string;
  currency?: string;
}

/**
 * Selector de país, idioma y moneda en un solo botón («🇵🇪 ES · PEN»), como en
 * la cabecera de los sitios de viajes. Abre un panel con las tres listas; cada
 * cambio se aplica al momento y emite `samiChange`.
 * Las secciones sin opciones no se muestran.
 */
@Component({
  tag: 'sami-locale-picker',
  styleUrl: 'locale-picker.scss',
})
export class LocalePicker {
  @Element() host!: HTMLElement;

  /** Países (array o JSON). */
  @Prop() countries: string | LocaleOption[] = [];

  /** Idiomas (array o JSON). */
  @Prop() languages: string | LocaleOption[] = [];

  /** Monedas (array o JSON). */
  @Prop() currencies: string | LocaleOption[] = [];

  /** Valor: `{ "country": "PE", "language": "es", "currency": "PEN" }` (objeto o JSON). */
  @Prop({ mutable: true }) value: string | LocaleValue = {};

  /** Botón compacto (solo icono y códigos). */
  @Prop() compact: boolean = false;

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Alineación del panel. */
  @Prop() align: 'start' | 'end' = 'end';

  /** Al cambiar cualquiera de los tres. */
  @Event() samiChange: EventEmitter<LocaleValue>;

  private id = uniqueId('sami-locale');
  private btn?: HTMLButtonElement;
  private panel?: HTMLElement;
  private floating!: Floating;

  componentWillLoad() {
    this.floating = new Floating({
      host: this.host,
      anchor: () => this.btn,
      panel: () => this.panel,
      align: () => this.align,
      onRequestClose: reason => {
        this.open = false;
        if (reason === 'escape') this.btn?.focus();
      },
    });
  }

  disconnectedCallback() {
    this.floating?.stop();
  }

  @Watch('open')
  onOpen(v: boolean) {
    if (v)
      requestAnimationFrame(() => {
        this.floating.start();
        this.panel?.querySelector<HTMLElement>('input:checked, input')?.focus();
      });
    else this.floating.stop();
  }

  private val(): LocaleValue {
    return parseJson<LocaleValue>(this.value, {});
  }

  private set(key: keyof LocaleValue, v: string) {
    const next = { ...this.val(), [key]: v };
    this.value = next;
    this.samiChange.emit(next);
  }

  private section(key: keyof LocaleValue, title: string, icon: string, opts: LocaleOption[]) {
    if (!opts.length) return null;
    const cur = this.val()[key];
    const name = `${this.id}-${key}`;
    return (
      <fieldset class="sami-locale__sec">
        <legend class="sami-locale__legend">
          <sami-icon name={icon} size={16}></sami-icon>
          {title}
        </legend>
        <div class="sami-locale__opts">
          {opts.map(o => (
            <label class={{ 'sami-locale__opt': true, 'is-on': cur === o.value }}>
              <input type="radio" name={name} value={o.value} checked={cur === o.value} onChange={() => this.set(key, o.value)} />
              {o.flag ? (
                <span class="sami-locale__flag" aria-hidden="true">
                  {o.flag}
                </span>
              ) : null}
              <span class="sami-locale__label">{o.label}</span>
              {o.hint ? <span class="sami-locale__hint">{o.hint}</span> : null}
              <sami-icon class="sami-locale__check" name="check" size={16}></sami-icon>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  render() {
    const c = parseJson<LocaleOption[]>(this.countries, []);
    const l = parseJson<LocaleOption[]>(this.languages, []);
    const m = parseJson<LocaleOption[]>(this.currencies, []);
    const v = this.val();
    const country = c.find(o => o.value === v.country);
    const lang = l.find(o => o.value === v.language);
    const cur = m.find(o => o.value === v.currency);
    const short = [lang ? String(lang.value).toUpperCase() : '', cur ? cur.value : ''].filter(Boolean).join(' · ');
    const full = [country?.label, lang?.label, cur ? `${cur.value}${cur.hint ? ` ${cur.hint}` : ''}` : ''].filter(Boolean).join(' · ');
    return (
      <Host>
        <button
          ref={el => (this.btn = el as HTMLButtonElement)}
          type="button"
          class={{ 'sami-locale__btn': true, 'is-open': this.open }}
          aria-haspopup="dialog"
          aria-expanded={this.open ? 'true' : 'false'}
          aria-controls={`${this.id}-p`}
          aria-label={`${t('localeRegion')}: ${full}`}
          onClick={() => (this.open = !this.open)}
        >
          {country?.flag ? (
            <span class="sami-locale__flag" aria-hidden="true">
              {country.flag}
            </span>
          ) : (
            <sami-icon name="globe" size={18}></sami-icon>
          )}
          <span class="sami-locale__btn-text" aria-hidden="true">
            {this.compact ? short : full || short}
          </span>
          <sami-icon class="sami-locale__chev" name="chevron-down" size={14}></sami-icon>
        </button>
        <div ref={el => (this.panel = el as HTMLElement)} id={`${this.id}-p`} class="sami-locale__panel" role="dialog" aria-label={t('localeRegion')} hidden={!this.open}>
          {this.section('country', t('localeCountry'), 'map-pin', c)}
          {this.section('language', t('localeLanguage'), 'globe', l)}
          {this.section('currency', t('localeCurrency'), 'wallet', m)}
        </div>
      </Host>
    );
  }
}
