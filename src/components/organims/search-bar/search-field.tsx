import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { Floating, focusables } from '../../../utils/floating';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface SearchSuggestion {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  /** Encabezado de grupo («Destinos populares», «Búsquedas recientes»). */
  group?: string;
}

/**
 * Segmento de `sami-search-bar`: una etiqueta arriba («Destino») y el valor
 * debajo («Cusco»).
 *
 * - `type="text"`: campo de texto con sugerencias (combobox).
 * - `type="panel"`: botón que abre un panel con lo que pongas dentro
 *   (`sami-range-calendar`, `sami-guest-picker`, una lista…). Si dentro hay
 *   uno de esos dos, el resumen del valor se actualiza solo.
 *
 * @slot - Contenido del panel (`type="panel"`).
 */
@Component({
  tag: 'sami-search-field',
})
export class SearchField {
  @Element() host!: HTMLElement;

  /** Etiqueta (arriba, pequeña). */
  @Prop() label!: string;

  /** Texto cuando no hay valor. */
  @Prop() placeholder?: string;

  /** Icono a la izquierda. */
  @Prop() icon?: string;

  /** Clave del valor en `samiSearch`. */
  @Prop() name?: string;

  /** Valor (texto del campo o resumen visible del panel). */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Valor «de datos» del panel (p. ej. el rango ISO); se envía en `samiSearch` si existe. */
  @Prop({ mutable: true }) data?: unknown;

  /** `text` (escribir con sugerencias) o `panel` (abre un panel). */
  @Prop() type: 'text' | 'panel' = 'panel';

  /** Sugerencias para `type="text"` (array o JSON). */
  @Prop() suggestions: string | SearchSuggestion[] = [];

  /** Ancho del panel (`auto`: el del contenido; para calendarios usa un ancho fijo, p. ej. `720px`). */
  @Prop() panelWidth: string = '360px';

  /** El panel se alinea con el campo (`field`) o con toda la barra (`bar`). */
  @Prop() anchor: 'field' | 'bar' = 'field';

  /** Botón «Borrar» cuando hay valor. */
  @Prop() clearable: boolean = true;

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  @State() active = -1;

  /** Se abrió el panel o las sugerencias. */
  @Event() samiOpen: EventEmitter<void>;

  /** Se cerró. */
  @Event() samiClose: EventEmitter<void>;

  /** Escribieron en el campo; detalle: texto. */
  @Event() samiInput: EventEmitter<string>;

  /** Eligieron una sugerencia o cambió el valor; detalle: valor y datos. */
  @Event() samiFieldChange: EventEmitter<{ value: string; data?: unknown; suggestion?: SearchSuggestion }>;

  /** Pide pasar al siguiente segmento (al completar un rango, por ejemplo). */
  @Event() samiAdvance: EventEmitter<void>;

  private id = uniqueId('sami-sfield');
  private panelEl?: HTMLElement;
  private triggerEl?: HTMLElement;
  private inputEl?: HTMLInputElement;
  private floating!: Floating;

  componentWillLoad() {
    this.floating = new Floating({
    host: this.host,
    anchor: () => (this.anchor === 'bar' ? (this.host.closest('.sami-sbar') as HTMLElement) || this.host : this.host),
    panel: () => this.panelEl,
    align: () => {
      if (this.anchor === 'bar') return 'start';
      const r = this.host.getBoundingClientRect();
      return r.left > window.innerWidth / 2 ? 'end' : 'start';
    },
    onRequestClose: reason => {
      this.open = false;
      if (reason === 'escape') this.focusTrigger();
    },
  });
  }

  @Watch('open')
  onOpen(v: boolean) {
    if (v) {
      requestAnimationFrame(() => this.floating.start());
      this.samiOpen.emit();
    } else {
      this.floating.stop();
      this.active = -1;
      this.samiClose.emit();
    }
  }

  disconnectedCallback() {
    this.floating?.stop();
  }

  /** Abre el panel (y enfoca su primer control si `focus`). */
  @Method()
  async show(focus = false) {
    this.open = true;
    if (focus) {
      if (this.type === 'text') this.inputEl?.focus();
      else requestAnimationFrame(() => requestAnimationFrame(() => focusables(this.panelEl)[0]?.focus()));
    }
  }

  /** Cierra. */
  @Method()
  async hide() {
    this.open = false;
  }

  /** Enfoca el campo o su botón. */
  @Method()
  async setFocus() {
    this.focusTrigger();
  }

  private focusTrigger() {
    (this.type === 'text' ? this.inputEl : this.triggerEl)?.focus();
  }

  private list(): SearchSuggestion[] {
    const all = parseJson<SearchSuggestion[]>(this.suggestions, []);
    const q = this.norm(this.value);
    if (!q) return all;
    return all.filter(s => this.norm(`${s.label} ${s.description || ''}`).includes(q));
  }

  private norm(s: string) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  /* Resumen automático con los componentes conocidos del panel */
  @Listen('samiChange')
  onInnerChange(ev: CustomEvent<any>) {
    if (ev.target === this.host) return;
    const d = ev.detail;
    if (!d || typeof d !== 'object') return;
    if (typeof d.summary === 'string') {
      this.value = d.summary;
      this.data = d.value;
    } else if ('start' in d && 'end' in d) {
      const fmt = new Intl.DateTimeFormat(getLocale(), { day: 'numeric', month: 'short' });
      const f = (s: string) => (s ? fmt.format(new Date(`${s}T12:00:00`)).replace('.', '') : '');
      this.value = d.start ? (d.end ? `${f(d.start)} – ${f(d.end)}` : f(d.start)) : '';
      if (this.value && d.flexible) this.value += ` (± ${d.flexible})`;
      this.data = { start: d.start, end: d.end, flexible: d.flexible };
    } else return;
    this.samiFieldChange.emit({ value: this.value, data: this.data });
  }

  @Listen('samiComplete')
  onInnerComplete(ev: CustomEvent) {
    if (ev.target === this.host) return;
    this.open = false;
    this.samiAdvance.emit();
  }

  private choose(s: SearchSuggestion) {
    this.value = s.label;
    this.data = s.value;
    this.open = false;
    this.samiFieldChange.emit({ value: this.value, data: s.value, suggestion: s });
    this.samiAdvance.emit();
  }

  private clear = (ev: MouseEvent) => {
    ev.stopPropagation();
    this.value = '';
    this.data = undefined;
    this.samiFieldChange.emit({ value: '', data: undefined });
    this.focusTrigger();
  };

  private onInputKey = (ev: KeyboardEvent) => {
    const items = this.list();
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      if (!this.open) this.open = true;
      if (!items.length) return;
      const d = ev.key === 'ArrowDown' ? 1 : -1;
      this.active = (this.active + d + items.length) % items.length;
      requestAnimationFrame(() => this.panelEl?.querySelector(`#${this.id}-o${this.active}`)?.scrollIntoView({ block: 'nearest' }));
    } else if (ev.key === 'Enter' && this.open && this.active >= 0 && items[this.active]) {
      ev.preventDefault();
      this.choose(items[this.active]);
    } else if (ev.key === 'Tab') {
      this.open = false;
    }
  };

  private renderSuggestions() {
    const items = this.list();
    if (!items.length) return <p class="sami-sfield__empty">{t('noResults')}</p>;
    let lastGroup = '';
    return (
      <ul class="sami-sfield__list" role="listbox" id={`${this.id}-lb`} aria-label={this.label}>
        {items.map((s, i) => {
          const head = s.group && s.group !== lastGroup ? s.group : '';
          lastGroup = s.group || lastGroup;
          return [
            head ? (
              <li class="sami-sfield__group" role="presentation">
                {head}
              </li>
            ) : null,
            <li
              id={`${this.id}-o${i}`}
              role="option"
              aria-selected={i === this.active ? 'true' : 'false'}
              class={{ 'sami-sfield__opt': true, 'is-active': i === this.active }}
              onMouseDown={(ev: MouseEvent) => ev.preventDefault()}
              onClick={() => this.choose(s)}
              onMouseEnter={() => (this.active = i)}
            >
              <span class="sami-sfield__opt-icon" aria-hidden="true">
                <sami-icon name={s.icon || 'map-pin'} size={18}></sami-icon>
              </span>
              <span class="sami-sfield__opt-text">
                <span class="sami-sfield__opt-label">{s.label}</span>
                {s.description ? <span class="sami-sfield__opt-desc">{s.description}</span> : null}
              </span>
            </li>,
          ];
        })}
      </ul>
    );
  }

  render() {
    const text = this.type === 'text';
    const hasValue = !!this.value;
    const panelId = `${this.id}-p`;
    return (
      <Host class={{ 'sami-sfield': true, 'is-open': this.open, 'has-value': hasValue }}>
        <div class="sami-sfield__box" onClick={() => !this.open && (text ? this.inputEl?.focus() : null)}>
          {this.icon ? <sami-icon class="sami-sfield__icon" name={this.icon} size={20}></sami-icon> : null}
          {text ? (
            <label class="sami-sfield__main">
              <span class="sami-sfield__label">{this.label}</span>
              <input
                ref={el => (this.inputEl = el as HTMLInputElement)}
                class="sami-sfield__input"
                type="text"
                role="combobox"
                autocomplete="off"
                maxLength={256}
                name={this.name}
                placeholder={this.placeholder}
                value={this.value}
                aria-expanded={this.open ? 'true' : 'false'}
                aria-controls={`${this.id}-lb`}
                aria-autocomplete="list"
                aria-activedescendant={this.open && this.active >= 0 ? `${this.id}-o${this.active}` : undefined}
                onFocus={() => (this.open = true)}
                onInput={(ev: Event) => {
                  this.value = (ev.target as HTMLInputElement).value;
                  this.data = undefined;
                  this.active = -1;
                  this.open = true;
                  this.samiInput.emit(this.value);
                }}
                onKeyDown={this.onInputKey}
              />
            </label>
          ) : (
            <button
              ref={el => (this.triggerEl = el as HTMLElement)}
              type="button"
              class="sami-sfield__main sami-sfield__trigger"
              aria-haspopup="dialog"
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls={panelId}
              onClick={() => (this.open = !this.open)}
            >
              <span class="sami-sfield__label">{this.label}</span>
              <span class={{ 'sami-sfield__value': true, 'is-placeholder': !hasValue }}>{hasValue ? this.value : this.placeholder || '—'}</span>
            </button>
          )}
          {this.clearable && hasValue && (this.open || text) ? (
            <button type="button" class="sami-sfield__clear" aria-label={t('clearField', { name: this.label })} onClick={this.clear}>
              <sami-icon name="x" size={14}></sami-icon>
            </button>
          ) : null}
        </div>
        <div
          ref={el => (this.panelEl = el as HTMLElement)}
          id={panelId}
          class="sami-sfield__panel"
          role={text ? undefined : 'dialog'}
          aria-label={text ? undefined : this.label}
          hidden={!this.open}
          style={{ width: this.panelWidth === 'auto' ? 'auto' : `min(${this.panelWidth}, calc(100vw - 16px))`, maxWidth: 'calc(100vw - 16px)' }}
        >
          {text ? this.renderSuggestions() : <slot></slot>}
        </div>
      </Host>
    );
  }
}
