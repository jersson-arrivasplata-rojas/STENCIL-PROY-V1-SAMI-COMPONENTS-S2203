import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

/**
 * Área de texto con etiqueta, ayuda, error y contador opcional de caracteres.
 * Con `autoResize` crece con el contenido hasta `maxRows`.
 */
@Component({
  tag: 'sami-textarea',
  styleUrl: 'textarea.scss',
})
export class Textarea {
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

  /** Placeholder. */
  @Prop() placeholder?: string;

  /** name del campo (formularios). */
  @Prop() name?: string;

  /** Filas visibles iniciales. */
  @Prop() rows: number = 4;

  /** Crece con el contenido. */
  @Prop() autoResize: boolean = false;

  /** Filas máximas con autoResize; después aparece scroll. */
  @Prop() maxRows: number = 12;

  /** Longitud máxima; muestra un contador "n de máx". */
  @Prop() maxlength?: number;

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Solo lectura. */
  @Prop() readonly: boolean = false;

  /** Se emite en cada pulsación. */
  @Event() samiInput: EventEmitter<string>;

  /** Se emite al confirmar el cambio (blur). */
  @Event() samiChange: EventEmitter<string>;

  /** Patrón de validación (expresión regular sin `/`; debe cubrir todo el valor). */
  @Prop() pattern?: string;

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
    this.autoError = fieldError({ value: this.value, required: this.required, requiredMessage: this.requiredMessage, pattern: this.pattern, patternMessage: this.patternMessage });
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
    const el = this.el as any;
    return ok && (!el || !el.checkValidity || el.checkValidity());
  }

  /** Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario). */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }

  private inputId = uniqueId('sami-ta');
  private el?: HTMLTextAreaElement;

  /** Enfoca el campo. */
  @Method()
  async setFocus() {
    this.el?.focus();
  }

  componentDidLoad() {
    this.resize();
  }

  componentDidUpdate() {
    this.resize();
  }

  private resize() {
    if (!this.autoResize || !this.el) return;
    const el = this.el;
    const cs = window.getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 21;
    const extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    const max = line * this.maxRows + extra;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }

  render() {
    const err = this.error || this.autoError;
    const hintId = `${this.inputId}-hint`;
    const errId = `${this.inputId}-err`;
    const countId = `${this.inputId}-count`;
    const describedBy = [err ? errId : null, this.hint ? hintId : null, this.maxlength ? countId : null].filter(Boolean).join(' ') || undefined;
    const len = (this.value || '').length;
    const near = this.maxlength && len >= this.maxlength * 0.9;
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-field--invalid': !!err, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.inputId}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div class="sami-field__control sami-textarea__control">
            <textarea
              ref={el => (this.el = el)}
              id={this.inputId}
              class="sami-field__input sami-textarea__input"
              name={this.name}
              rows={this.rows}
              placeholder={this.placeholder}
              maxLength={this.maxlength}
              required={this.required}
              disabled={this.disabled}
              readOnly={this.readonly}
              aria-invalid={err ? 'true' : undefined}
              aria-describedby={describedBy}
              value={this.value}
              onInput={(ev: Event) => {
                this.value = (ev.target as HTMLTextAreaElement).value;
                this.samiInput.emit(this.value);
                if (shouldValidate(this.mode(), 'input', this.touched)) this.validate();
              }}
              onChange={(ev: Event) => {
                this.value = (ev.target as HTMLTextAreaElement).value;
                this.samiChange.emit(this.value);
                if (shouldValidate(this.mode(), 'change', this.touched)) {
                  this.touched = true;
                  this.validate();
                }
              }}
            ></textarea>
          </div>
          {err ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{err}</span>
            </p>
          ) : null}
          {this.hint || this.maxlength ? (
            <div class="sami-textarea__foot">
              {this.hint ? (
                <p class="sami-field__hint" id={hintId}>
                  {this.hint}
                </p>
              ) : (
                <span></span>
              )}
              {this.maxlength ? (
                <span class={{ 'sami-textarea__count': true, 'sami-textarea__count--near': !!near }} id={countId}>
                  {t('characters', { n: len, max: this.maxlength })}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </Host>
    );
  }
}
