import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

/**
 * Campo de texto con etiqueta, ayuda y error asociados (aria-describedby).
 * El error nombra el problema y cómo resolverlo; aparece junto al campo.
 *
 * @slot end - Contenido al final del campo (p. ej. un botón "Copiar").
 */
@Component({
  tag: 'sami-text-field',
  styleUrl: 'text-field.scss',
})
export class TextField {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente (sigue siendo el nombre accesible). */
  @Prop() hideLabel: boolean = false;

  /** Texto de ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** Valor. */
  @Prop({ mutable: true }) value: string = '';

  /** Tipo nativo (text, email, search, month, number, password, url…). */
  @Prop() type: string = 'text';

  /** Placeholder (con contraste ≥ 4.5:1). */
  @Prop() placeholder?: string;

  /** name del input (formularios). */
  @Prop() name?: string;

  /** Icono a la izquierda. */
  @Prop() icon?: string;

  /** Texto fijo antes del valor, dentro del campo (`https://`, `$`). No forma parte del valor. */
  @Prop() prefixText?: string;

  /** Texto fijo después del valor, dentro del campo (`kg`, `.com`, `USD`). No forma parte del valor. */
  @Prop() suffixText?: string;

  /** Etiqueta flotante: dentro del campo y sube al escribir o enfocar. */
  @Prop() floating: boolean = false;

  /** Tamaño del control. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Solo lectura (p. ej. un enlace para copiar). */
  @Prop() readonly: boolean = false;

  /** Autocompletado nativo. */
  @Prop() autocomplete?: string;

  /** Valor mínimo (number, month, date). */
  @Prop() min?: string;

  /** Valor máximo (number, month, date). */
  @Prop() max?: string;

  /** Enfoca el campo al montarse. */
  @Prop() autoFocus: boolean = false;

  /** Longitud máxima (el navegador no deja escribir más). Por defecto 524 288, el límite nativo. */
  @Prop() maxlength?: number;

  /** Longitud mínima (validación nativa del formulario). */
  @Prop() minlength?: number;

  /** Patrón de validación nativo (expresión regular, sin `/`). */
  @Prop() pattern?: string;

  /**
   * Teclado virtual. Si se omite, se deduce del `type`: email → email, tel → tel,
   * url → url, number → decimal, search → search.
   */
  @Prop() inputmode?: string;

  /** Corrector ortográfico. Si se omite, se apaga en email, url, tel y password. */
  @Prop() checkSpelling?: boolean;

  /** Se emite en cada pulsación. */
  @Event() samiInput: EventEmitter<string>;

  /** Se emite al confirmar el cambio (blur / Enter). */
  @Event() samiChange: EventEmitter<string>;

  /** Mensaje si el valor no cumple `pattern`. Por defecto: «El formato no es válido». */
  @Prop() patternMessage?: string;

  /** Mensaje si el campo es obligatorio y está vacío. Por defecto: «Completa este campo». */
  @Prop() requiredMessage?: string;

  /**
   * Cómo se valida. `proactive` (por defecto): tras el primer intento se valida mientras
   * se escribe y el error desaparece en cuanto el valor es correcto. `reactive`: solo al
   * pedirlo (`checkValidity()` o el envío de `sami-form`); el error se queda hasta entonces.
   * Si se omite, se hereda del `sami-form` (o del contenedor con `validation`) más cercano.
   */
  @Prop() validation?: ValidationMode;

  /** Error calculado (obligatorio, tipo, longitud, rango o `pattern`); se muestra si no hay `error`. */
  @State() autoError?: string;

  /** Ya se validó una vez (salida del campo o envío): desde entonces el modo proactivo valida al escribir. */
  private touched = false;

  private mode(): ValidationMode {
    return validationMode(this.host, this.validation);
  }

  private validate(): boolean {
    this.autoError = fieldError({ value: this.value, required: this.required, requiredMessage: this.requiredMessage, type: this.type, minlength: this.minlength, min: this.min, max: this.max, pattern: this.pattern, patternMessage: this.patternMessage });
    return !this.autoError;
  }

  /** Un cambio de `value` desde código revalida en modo proactivo si ya se había validado. */
  @Watch('value')
  onValueChange() {
    if (this.touched && shouldValidate(this.mode(), 'input', true)) this.validate();
  }

  /** Valida ahora y muestra el error si lo hay. Devuelve si es válido. */
  @Method()
  async checkValidity(): Promise<boolean> {
    this.touched = true;
    const ok = this.validate();
    const el = this.inputEl as any;
    return ok && (!el || !el.checkValidity || el.checkValidity());
  }

  /** Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario). */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }

  private inputId = uniqueId('sami-tf');
  private inputEl?: HTMLInputElement;

  /** Enfoca el campo. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  /** Selecciona todo el texto (útil para enlaces). */
  @Method()
  async selectAll() {
    this.inputEl?.select();
  }

  componentDidLoad() {
    if (this.autoFocus) requestAnimationFrame(() => this.inputEl?.focus());
  }

  /** Pistas de teclado: correos y direcciones sin mayúscula inicial ni autocorrección. */
  private keyboardAttrs() {
    const type = (this.type || 'text').toLowerCase();
    const modes: Record<string, string> = { email: 'email', tel: 'tel', url: 'url', number: 'decimal', search: 'search' };
    const literal = ['email', 'url', 'tel', 'password'].indexOf(type) >= 0;
    return {
      inputmode: this.inputmode || modes[type],
      autocapitalize: literal ? 'off' : undefined,
      autocorrect: literal ? 'off' : undefined,
      spellcheck: this.checkSpelling !== undefined ? String(this.checkSpelling) : literal ? 'false' : undefined,
    };
  }

  render() {
    const err = this.error || this.autoError;
    const hintId = `${this.inputId}-hint`;
    const errId = `${this.inputId}-err`;
    const describedBy = [err ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-field--invalid': !!err, 'sami-field--disabled': this.disabled }}>
          {this.label && !this.floating ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.inputId}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div class={{ 'sami-field__control': true, [`sami-field__control--${this.size}`]: true, 'sami-field__control--floating': this.floating && !!this.label }}>
            {this.icon ? <sami-icon class="sami-field__icon" name={this.icon} size={16}></sami-icon> : null}
            {this.prefixText ? (
              <span class="sami-field__affix sami-field__affix--start" id={`${this.inputId}-pre`} aria-hidden="true">
                {this.prefixText}
              </span>
            ) : null}
            <input
              ref={el => (this.inputEl = el)}
              id={this.inputId}
              class={{ 'sami-field__input': true, 'sami-field__input--icon': !!this.icon && !this.prefixText, 'has-prefix': !!this.prefixText, 'has-suffix': !!this.suffixText }}
              type={this.type}
              min={this.min}
              max={this.max}
              name={this.name}
              value={this.value}
              placeholder={this.floating && this.label ? this.placeholder || ' ' : this.placeholder}
              required={this.required}
              disabled={this.disabled}
              readOnly={this.readonly}
              autoComplete={this.autocomplete}
              maxLength={this.maxlength}
              minLength={this.minlength}
              pattern={this.pattern}
              {...(this.keyboardAttrs() as any)}
              aria-invalid={err ? 'true' : undefined}
              aria-describedby={describedBy}
              aria-label={this.prefixText || this.suffixText ? [this.label, this.prefixText && `(${this.prefixText}…)`, this.suffixText && `(…${this.suffixText})`].filter(Boolean).join(' ') : undefined}
              onInput={(ev: Event) => {
                this.value = (ev.target as HTMLInputElement).value;
                this.samiInput.emit(this.value);
                if (shouldValidate(this.mode(), 'input', this.touched)) this.validate();
              }}
              onChange={(ev: Event) => {
                this.value = (ev.target as HTMLInputElement).value;
                this.samiChange.emit(this.value);
                if (shouldValidate(this.mode(), 'change', this.touched)) {
                  this.touched = true;
                  this.validate();
                }
              }}
            />
            {this.floating && this.label ? (
              <label class={{ 'sami-field__float': true, 'has-icon': !!this.icon }} htmlFor={this.inputId}>
                {this.label}
                {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
              </label>
            ) : null}
            {this.suffixText ? (
              <span class="sami-field__affix sami-field__affix--end" aria-hidden="true">
                {this.suffixText}
              </span>
            ) : null}
            <slot name="end"></slot>
          </div>
          {err ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{err}</span>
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
