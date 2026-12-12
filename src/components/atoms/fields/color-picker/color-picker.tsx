import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { contrastRatio, hexToHsv, Hsv, hsvToHex, normalizeHex, readableInk } from '../../../../utils/color';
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
 * Selector de color: muestras predefinidas (grupo de radios), un panel de
 * color propio (área de saturación y brillo + tono, ambos con teclado),
 * cuentagotas donde el navegador lo permite, campo hexadecimal y, si se pide,
 * el contraste WCAG del color con texto blanco y oscuro.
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

  /** Muestra el contraste del color con texto blanco y oscuro (AA/AAA). Útil para colores de marca y etiquetas. */
  @Prop() showContrast: boolean = false;

  /** Se emite al cambiar; detalle `#rrggbb`. */
  @Event() samiChange: EventEmitter<string>;

  @State() text = '';
  @State() invalid = false;
  @State() panelOpen = false;
  @State() hsv: Hsv = { h: 220, s: 0.8, v: 0.9 };

  private areaEl?: HTMLElement;
  private dragging = false;
  private valueAtDrag = '';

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

  /** Cambia el valor sin emitir (durante el arrastre). */
  private preview(hex: string) {
    this.text = hex;
    this.value = hex;
  }

  private fromHsv(next: Hsv, emit: boolean) {
    this.hsv = next;
    const hex = hsvToHex(next);
    if (emit) this.set(hex);
    else this.preview(hex);
  }

  private togglePanel() {
    if (this.disabled) return;
    this.panelOpen = !this.panelOpen;
    if (this.panelOpen) {
      const cur = normalizeHex(this.value);
      if (cur) this.hsv = hexToHsv(cur);
      requestAnimationFrame(() => this.areaEl?.focus());
    }
  }

  private areaPoint(ev: PointerEvent, emit: boolean) {
    const r = this.areaEl!.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (ev.clientX - r.left) / (r.width || 1)));
    const v = Math.max(0, Math.min(1, 1 - (ev.clientY - r.top) / (r.height || 1)));
    this.fromHsv({ ...this.hsv, s, v }, emit);
  }

  private onAreaDown = (ev: PointerEvent) => {
    if (this.disabled) return;
    this.dragging = true;
    this.valueAtDrag = this.value;
    this.areaEl?.setPointerCapture?.(ev.pointerId);
    this.areaPoint(ev, false);
  };

  private onAreaMove = (ev: PointerEvent) => {
    if (this.dragging) this.areaPoint(ev, false);
  };

  private onAreaUp = () => {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.value !== this.valueAtDrag) this.samiChange.emit(this.value);
  };

  private onAreaKey = (ev: KeyboardEvent) => {
    const step = ev.shiftKey ? 0.1 : 0.02;
    const { s, v } = this.hsv;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    let next: [number, number] | null = map[ev.key] ? [s + map[ev.key][0], v + map[ev.key][1]] : null;
    if (ev.key === 'Home') next = [0, v];
    if (ev.key === 'End') next = [1, v];
    if (ev.key === 'PageUp') next = [s, 1];
    if (ev.key === 'PageDown') next = [s, 0];
    if (!next) return;
    ev.preventDefault();
    this.fromHsv({ ...this.hsv, s: Math.max(0, Math.min(1, next[0])), v: Math.max(0, Math.min(1, next[1])) }, true);
  };

  private eyedropper = async () => {
    try {
      const res = await new (window as any).EyeDropper().open();
      if (res && res.sRGBHex) {
        this.set(res.sRGBHex);
        this.hsv = hexToHsv(normalizeHex(res.sRGBHex) || '#000000');
      }
    } catch (e) {
      /* cancelado */
    }
  };

  private renderContrast(hex: string) {
    const rows = [
      { ink: '#ffffff', label: t('onWhiteText') },
      { ink: '#111827', label: t('onDarkText') },
    ];
    return (
      <ul class="sami-color__contrast" aria-label={t('contrast')}>
        {rows.map(r => {
          const ratio = contrastRatio(hex, r.ink);
          const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? t('largeOnly') : t('fails');
          const ok = ratio >= 4.5;
          return (
            <li>
              <span class="sami-color__sample" style={{ background: hex, color: r.ink }} aria-hidden="true">
                Aa
              </span>
              <span>{r.label}</span>
              <span class="sami-color__ratio">{`${ratio.toFixed(1).replace('.', ',')}:1`}</span>
              <span class={{ 'sami-color__grade': true, 'is-ok': ok }}>{grade}</span>
            </li>
          );
        })}
      </ul>
    );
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
              <button
                type="button"
                class={{ 'sami-color__swatch': true, 'sami-color__custom': true, 'is-on': isCustom }}
                style={isCustom ? { '--sami-swatch': current, color: readableInk(current) } : undefined}
                title={t('customColor')}
                aria-label={isCustom ? `${t('customColor')} (${current})` : t('customColor')}
                aria-expanded={this.panelOpen ? 'true' : 'false'}
                aria-controls={`${this.id}-panel`}
                onClick={() => this.togglePanel()}
              >
                <span class="sami-color__mark">
                  <sami-icon name={isCustom ? 'check' : this.panelOpen ? 'chevron-up' : 'plus'} size={16} strokeWidth={isCustom ? 3 : 2}></sami-icon>
                </span>
              </button>
            ) : null}
          </div>
          {this.allowCustom && this.panelOpen ? (
            <div class="sami-color__panel" id={`${this.id}-panel`}>
              <div
                class="sami-color__area"
                ref={el => (this.areaEl = el)}
                tabIndex={0}
                role="slider"
                aria-label={t('saturationBrightness')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(this.hsv.s * 100)}
                aria-valuetext={t('svValue', { s: Math.round(this.hsv.s * 100), v: Math.round(this.hsv.v * 100) })}
                style={{ '--sami-hue': `hsl(${Math.round(this.hsv.h)}, 100%, 50%)` }}
                onPointerDown={this.onAreaDown}
                onPointerMove={this.onAreaMove}
                onPointerUp={this.onAreaUp}
                onPointerCancel={this.onAreaUp}
                onKeyDown={this.onAreaKey}
              >
                <span class="sami-color__thumb" style={{ left: `${this.hsv.s * 100}%`, top: `${(1 - this.hsv.v) * 100}%`, background: hsvToHex(this.hsv) }} aria-hidden="true"></span>
              </div>
              <div class="sami-color__hue-row">
                <input
                  class="sami-color__hue"
                  type="range"
                  min="0"
                  max="359"
                  step="1"
                  value={String(Math.round(this.hsv.h))}
                  aria-label={t('hue')}
                  aria-valuetext={`${Math.round(this.hsv.h)}°`}
                  onInput={(ev: Event) => this.fromHsv({ ...this.hsv, h: Number((ev.target as HTMLInputElement).value) }, false)}
                  onChange={(ev: Event) => this.fromHsv({ ...this.hsv, h: Number((ev.target as HTMLInputElement).value) }, true)}
                />
                {typeof window !== 'undefined' && 'EyeDropper' in window ? (
                  <sami-button size="sm" variant="ghost" iconOnly icon="pipette" label={t('eyedropper')} onClick={this.eyedropper}></sami-button>
                ) : null}
              </div>
            </div>
          ) : null}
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
          {this.showContrast && current ? this.renderContrast(current) : null}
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
