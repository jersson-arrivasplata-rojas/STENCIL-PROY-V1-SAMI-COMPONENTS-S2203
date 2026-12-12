import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { normalizeHex, readableInk } from '../../../../utils/color';
import { parseJson, uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';

export interface ColorSwatch {
  value: string;
  /** Nombre que leen los lectores de pantalla («Azul»). Sin él se lee el código. */
  label?: string;
}

const DEFAULT_SWATCHES: ColorSwatch[] = [
  { value: '#2563eb' },
  { value: '#0891b2' },
  { value: '#16a34a' },
  { value: '#ca8a04' },
  { value: '#ea580c' },
  { value: '#dc2626' },
  { value: '#db2777' },
  { value: '#7c3aed' },
  { value: '#475569' },
];

/**
 * Selector de color: muestras predefinidas (grupo de radios), un color
 * personalizado con el selector del sistema y un campo hexadecimal.
 * El valor siempre es `#rrggbb` en minúsculas.
 */
@Component({
  tag: 'sami-color-picker',
  styleUrl: 'color-picker.scss',
})
export class ColorPicker {
  /** Etiqueta. */
  @Prop() label?: string;

  /** Oculta la etiqueta visible. */
  @Prop() hideLabel: boolean = false;

  /** Color elegido (`#rrggbb`). */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Muestras: array o JSON de códigos o `{ value, label }`. */
  @Prop() swatches: string | Array<ColorSwatch | string> = DEFAULT_SWATCHES;

  /** Permite un color fuera de la paleta (selector del sistema). */
  @Prop() allowCustom: boolean = true;

  /** Muestra el campo con el código hexadecimal. */
  @Prop() showInput: boolean = true;

  /** Nombre para formularios. */
  @Prop() name?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Se emite al cambiar; detalle `#rrggbb`. */
  @Event() samiChange: EventEmitter<string>;

  @State() text = '';
  @State() invalid = false;

  private id = uniqueId('sami-color');

  componentWillLoad() {
    this.text = normalizeHex(this.value) || '';
  }

  @Watch('value')
  onValue(v: string) {
    this.text = normalizeHex(v) || '';
    this.invalid = false;
  }

  private list(): ColorSwatch[] {
    return parseJson<Array<ColorSwatch | string>>(this.swatches, [])
      .map(s => (typeof s === 'string' ? { value: s } : s))
      .map(s => ({ ...s, value: normalizeHex(s.value) || s.value }));
  }

  private set(v: string) {
    const hex = normalizeHex(v);
    if (!hex || this.disabled) return;
    this.invalid = false;
    this.text = hex;
    if (hex !== this.value) {
      this.value = hex;
      this.samiChange.emit(hex);
    }
  }

  private commitText() {
    const raw = this.text.trim();
    if (!raw) return;
    const hex = normalizeHex(raw);
    if (!hex) {
      this.invalid = true;
      return;
    }
    this.set(hex);
  }

  render() {
    const swatches = this.list();
    const current = normalizeHex(this.value);
    const isCustom = !!current && !swatches.some(s => s.value === current);
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const radioName = `${this.id}-swatch`;
    const describedBy = [this.invalid ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;

    return (
      <Host>
        <fieldset class={{ 'sami-color': true, 'sami-field--invalid': this.invalid }} disabled={this.disabled} aria-describedby={describedBy}>
          {this.label ? <legend class={{ 'sami-field__label': true, 'sami-color__legend': true, 'sami-visually-hidden': this.hideLabel }}>{this.label}</legend> : null}
          <div class="sami-color__swatches">
            {swatches.map(s => {
              const on = s.value === current;
              return (
                <label class={{ 'sami-color__swatch': true, 'is-on': on }} style={{ '--sami-swatch': s.value, color: readableInk(s.value) }} title={s.label || s.value}>
                  <input class="sami-color__radio" type="radio" name={radioName} value={s.value} checked={on} aria-label={s.label ? `${s.label} (${s.value})` : s.value} onChange={() => this.set(s.value)} />
                  <span class="sami-color__mark">{on ? <sami-icon name="check" size={16} strokeWidth={3}></sami-icon> : null}</span>
                </label>
              );
            })}
            {this.allowCustom ? (
              <label
                class={{ 'sami-color__swatch': true, 'sami-color__custom': true, 'is-on': isCustom }}
                style={isCustom ? { '--sami-swatch': current, color: readableInk(current) } : undefined}
                title={t('customColor')}
              >
                <input class="sami-color__native" type="color" value={current || '#000000'} aria-label={t('customColor')} onInput={(ev: Event) => this.set((ev.target as HTMLInputElement).value)} />
                <span class="sami-color__mark">
                  <sami-icon name={isCustom ? 'check' : 'plus'} size={16} strokeWidth={isCustom ? 3 : 2}></sami-icon>
                </span>
              </label>
            ) : null}
          </div>
          {this.showInput ? (
            <div class="sami-color__row">
              <span class="sami-color__preview" style={{ background: current || 'transparent' }} aria-hidden="true"></span>
              <div class="sami-field__control sami-field__control--sm sami-color__control">
                <input
                  class="sami-field__input sami-color__hex"
                  type="text"
                  spellcheck={false}
                  autocomplete="off"
                  maxlength={7}
                  aria-label={`${this.label ? this.label + ': ' : ''}${t('hexValue')}`}
                  aria-invalid={this.invalid ? 'true' : undefined}
                  placeholder="#2563eb"
                  value={this.text}
                  onInput={(ev: Event) => {
                    this.text = (ev.target as HTMLInputElement).value;
                    this.invalid = false;
                  }}
                  onBlur={() => this.commitText()}
                  onKeyDown={(ev: KeyboardEvent) => {
                    if (ev.key === 'Enter') {
                      ev.preventDefault();
                      this.commitText();
                    }
                  }}
                />
              </div>
            </div>
          ) : null}
          {this.name ? <input type="hidden" name={this.name} value={current || ''} /> : null}
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
          {this.invalid ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{t('invalidColor')}</span>
            </p>
          ) : null}
        </fieldset>
      </Host>
    );
  }
}
