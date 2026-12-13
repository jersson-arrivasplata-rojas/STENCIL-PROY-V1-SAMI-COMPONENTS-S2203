import { Component, Event, EventEmitter, h, Host, Method, Prop, State, Watch, Element } from '@stencil/core';
import { formatValue, uniqueId, ValueFormat } from '../../../../utils/format';
import { getLocale, t } from '../../../../utils/i18n';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

/**
 * Campo numérico con botones − / + (cantidad, plazas, minutos, importes).
 * - Es un `role="spinbutton"`: flechas ±paso, RePág/AvPág ±10 pasos, Inicio/Fin
 *   van al mínimo y al máximo. Los botones no reciben foco (el teclado ya lo cubre).
 * - Acepta la coma decimal del idioma («2,5») y redondea al paso al salir.
 * - Mantener pulsado − o + repite el cambio.
 * - `value-format` da formato al texto que leen los lectores de pantalla
 *   (`currency`, `percent`, `duration`…), sin cambiar lo que se escribe.
 */
@Component({
  tag: 'sami-number-field',
  styleUrl: 'number-field.scss',
})
export class NumberField {
  @Element() host: HTMLElement;

  /** Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». */
  @Prop() requiredMessage?: string;

  /**
   * Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece
   * en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío
   * de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form`
   * (o del contenedor con `validation`) más cercano.
   */
  @Prop() validation?: ValidationMode;

  /** Error calculado (obligatorio o rango); se muestra si no hay `error`. */
  @State() autoError?: string;

  /** Ya se validó una vez: desde entonces el modo proactivo valida en cada cambio. */
  private touched = false;

  private get shownError(): string | undefined {
    return this.error || this.autoError;
  }

  private validate(): boolean {
    this.autoError = fieldError({ value: this.value === undefined || this.value === null ? '' : this.value, required: this.required, requiredMessage: this.requiredMessage, type: 'number', min: this.min, max: this.max });
    return !this.autoError;
  }

  @Watch('value')
  onValidityChange() {
    if (shouldValidate(validationMode(this.host, this.validation), 'input', this.touched)) this.validate();
  }

  /** Valida ahora y muestra el error si lo hay. Devuelve si es válido. */
  @Method()
  async checkValidity(): Promise<boolean> {
    this.touched = true;
    return this.validate();
  }

  /** Quita el error calculado y vuelve al estado inicial. */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }

  /** Etiqueta visible (y nombre accesible). */
  @Prop() label!: string;

  /** Oculta la etiqueta (sigue siendo el nombre accesible). */
  @Prop() hideLabel: boolean = false;

  /** Valor. Vacío = sin valor. */
  @Prop({ mutable: true, reflect: true }) value?: number;

  /** Mínimo. */
  @Prop() min?: number;

  /** Máximo. */
  @Prop() max?: number;

  /** Paso de los botones y las flechas. Define también los decimales. */
  @Prop() step: number = 1;

  /** Texto antes del número (p. ej. «US$»). */
  @Prop() prefixText?: string;

  /** Texto tras el número (p. ej. «min», «personas»). */
  @Prop() suffixText?: string;

  /** Formato del texto que se anuncia (aria-valuetext). */
  @Prop() valueFormat: ValueFormat = 'number';

  /** Moneda para `value-format="currency"`. */
  @Prop() currency?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error. */
  @Prop() error?: string;

  /** Nombre para formularios. */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Solo lectura. */
  @Prop() readonly: boolean = false;

  /** Al escribir; detalle: el número (o null si no es válido aún). */
  @Event() samiInput: EventEmitter<number | null>;

  /** Al confirmar un valor (botones, flechas o al salir); detalle: el número o null. */
  @Event() samiChange: EventEmitter<number | null>;

  @State() draft: string | null = null;

  private id = uniqueId('sami-number');
  private inputEl?: HTMLInputElement;
  private timer?: ReturnType<typeof setTimeout>;

  /** Da el foco al campo. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  @Watch('value')
  onValue() {
    this.draft = null;
  }

  disconnectedCallback() {
    this.stopRepeat();
  }

  private decimals(): number {
    const s = String(this.step);
    const i = s.indexOf('.');
    return i < 0 ? 0 : s.length - i - 1;
  }

  private clamp(n: number): number {
    if (this.min !== undefined && this.min !== null && n < Number(this.min)) n = Number(this.min);
    if (this.max !== undefined && this.max !== null && n > Number(this.max)) n = Number(this.max);
    return n;
  }

  /** Redondea al múltiplo del paso más cercano (contando desde el mínimo). */
  private snap(n: number): number {
    const step = Number(this.step) || 1;
    const base = this.min !== undefined && this.min !== null ? Number(this.min) : 0;
    const v = base + Math.round((n - base) / step) * step;
    return Number(v.toFixed(this.decimals()));
  }

  /** Lee «1.234,5» o «1234.5» según el idioma. */
  private parse(raw: string): number | null {
    let s = (raw || '').trim().replace(/\s/g, '');
    if (!s) return null;
    const dec = (1.5).toLocaleString(getLocale()).charAt(1);
    if (dec === ',') s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    s = s.replace(/[^\d.\-]/g, '');
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : null;
  }

  private show(n?: number | null): string {
    if (n === undefined || n === null || Number.isNaN(Number(n))) return '';
    return new Intl.NumberFormat(getLocale(), { useGrouping: false, minimumFractionDigits: this.decimals(), maximumFractionDigits: this.decimals() }).format(Number(n));
  }

  private commit(n: number | null) {
    const next = n === null ? undefined : this.clamp(this.snap(n));
    this.draft = null;
    if (next === this.value) return;
    this.value = next;
    this.samiChange.emit(next === undefined ? null : next);
  }

  private nudge(steps: number) {
    if (this.disabled || this.readonly) return;
    const step = Number(this.step) || 1;
    const cur = this.draft !== null ? this.parse(this.draft) : this.value;
    // Sin valor: el primer toque pone el mínimo (o 0), no salta un paso
    if (cur === undefined || cur === null) this.commit(this.min !== undefined && this.min !== null ? Number(this.min) : 0);
    else this.commit(Number(cur) + steps * step);
  }

  private startRepeat(steps: number) {
    this.nudge(steps);
    this.stopRepeat();
    let delay = 400;
    const tick = () => {
      this.nudge(steps);
      delay = Math.max(50, delay * 0.8);
      this.timer = setTimeout(tick, delay);
    };
    this.timer = setTimeout(tick, delay);
  }

  private stopRepeat = () => {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
  };

  private onKey = (ev: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    if (map[ev.key] !== undefined) {
      ev.preventDefault();
      this.nudge(map[ev.key]);
    } else if (ev.key === 'Home' && this.min !== undefined && this.min !== null) {
      ev.preventDefault();
      this.commit(Number(this.min));
    } else if (ev.key === 'End' && this.max !== undefined && this.max !== null) {
      ev.preventDefault();
      this.commit(Number(this.max));
    } else if (ev.key === 'Enter') {
      if (this.draft !== null) this.commit(this.parse(this.draft));
    }
  };

  render() {
    const v = this.value === undefined || this.value === null || (this.value as any) === '' ? undefined : Number(this.value);
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [this.shownError ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const atMin = v !== undefined && this.min !== undefined && this.min !== null && v <= Number(this.min);
    const atMax = v !== undefined && this.max !== undefined && this.max !== null && v >= Number(this.max);
    const text = v === undefined ? undefined : formatValue(v, this.valueFormat, { currency: this.currency, maximumFractionDigits: this.decimals() || undefined }) + (this.suffixText && this.valueFormat === 'number' ? ` ${this.suffixText}` : '');
    const off = this.disabled || this.readonly;
    const btn = (dir: 1 | -1, icon: string, at: boolean) => (
      <button
        type="button"
        tabindex="-1"
        class={`sami-number__btn sami-number__btn--${dir > 0 ? 'up' : 'down'}`}
        aria-label={t(dir > 0 ? 'increase' : 'decrease', { label: this.label })}
        aria-controls={this.id}
        disabled={off || at}
        onPointerDown={(ev: PointerEvent) => {
          if (ev.button !== 0) return;
          ev.preventDefault(); // conserva el foco en el campo
          this.inputEl?.focus();
          this.startRepeat(dir);
        }}
        onPointerUp={this.stopRepeat}
        onPointerLeave={this.stopRepeat}
        onPointerCancel={this.stopRepeat}
        onClick={(ev: MouseEvent) => {
          // Teclado/lectores que activan con clic sin puntero
          if (ev.detail === 0) this.nudge(dir);
        }}
      >
        <sami-icon name={icon} size={16}></sami-icon>
      </button>
    );
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-number': true, 'sami-field--invalid': !!this.shownError, 'sami-field--disabled': this.disabled }}>
          <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.id}>
            {this.label}
            {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
          </label>
          <div class={{ 'sami-field__control': true, [`sami-field__control--${this.size}`]: true, 'sami-number__control': true }}>
            {btn(-1, 'minus', atMin)}
            {this.prefixText ? (
              <span class="sami-field__affix sami-field__affix--start" aria-hidden="true">
                {this.prefixText}
              </span>
            ) : null}
            <input
              ref={el => (this.inputEl = el)}
              id={this.id}
              class="sami-field__input sami-number__input"
              type="text"
              inputMode={this.decimals() ? 'decimal' : 'numeric'}
              role="spinbutton"
              autoComplete="off"
              name={this.name}
              value={this.draft !== null ? this.draft : this.show(v)}
              required={this.required}
              disabled={this.disabled}
              readOnly={this.readonly}
              aria-valuenow={v}
              aria-valuemin={this.min}
              aria-valuemax={this.max}
              aria-valuetext={text}
              aria-invalid={this.shownError ? 'true' : undefined}
              aria-describedby={describedBy}
              onKeyDown={this.onKey}
              onInput={(ev: Event) => {
                this.draft = (ev.target as HTMLInputElement).value;
                this.samiInput.emit(this.parse(this.draft));
              }}
              onBlur={() => {
                if (this.draft !== null) this.commit(this.parse(this.draft));
              }}
            />
            {this.suffixText ? (
              <span class="sami-field__affix sami-field__affix--end" aria-hidden="true">
                {this.suffixText}
              </span>
            ) : null}
            {btn(1, 'plus', atMax)}
          </div>
          {this.shownError ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{this.shownError}</span>
            </p>
          ) : null}
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}
