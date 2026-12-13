import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';
import { passwordStrength } from '../../../../utils/password';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

interface RuleDef {
  id: string;
  label: string;
  /** Expresión regular (texto) que debe cumplirse. */
  pattern?: string;
  /** Longitud mínima (alternativa a pattern). */
  min?: number;
}

/**
 * Contraseña con botón mostrar/ocultar, medidor de fuerza y lista de
 * requisitos que se van marcando al escribir. El medidor es orientativo:
 * valida siempre en el servidor.
 */
@Component({
  tag: 'sami-password-field',
  styleUrl: 'password-field.scss',
})
export class PasswordField {
  @Element() host: HTMLElement;

  /** Etiqueta visible (y nombre accesible). */
  @Prop() label: string = '';

  /** Oculta la etiqueta visualmente (sigue disponible para lectores de pantalla). */
  @Prop() hideLabel: boolean = false;

  /** Contraseña actual. */
  @Prop({ mutable: true }) value: string = '';

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error (marca el campo como inválido). */
  @Prop() error?: string;

  /** Nombre del campo en el formulario. */
  @Prop() name?: string;

  /** Texto de ejemplo dentro del campo. */
  @Prop() placeholder?: string;

  /** Campo obligatorio. */
  @Prop() required: boolean = false;

  /** Desactiva el campo y el botón mostrar. */
  @Prop() disabled: boolean = false;

  /** `new-password` (alta o cambio, por defecto) o `current-password` (inicio de sesión: sin medidor). */
  @Prop() autocomplete: 'new-password' | 'current-password' = 'new-password';

  /** Muestra el medidor de fuerza (solo con `new-password`). */
  @Prop() showStrength: boolean = true;

  /** Longitud mínima (regla por defecto). */
  @Prop() minLength: number = 8;

  /** Longitud máxima admitida (evita cargas enormes hacia el servidor). */
  @Prop() maxLength: number = 128;

  /**
   * Requisitos propios: `[{ id, label, pattern?, min? }]` (array o JSON). Por defecto:
   * longitud mínima, mayúsculas y minúsculas, un número. `[]` los oculta.
   */
  @Prop() rules?: string | RuleDef[];

  /** En cada pulsación; detalle: valor actual. */
  @Event() samiInput: EventEmitter<string>;

  /** Al confirmar el valor (salir del campo); detalle: valor. */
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
    const el = this.inputEl as any;
    return ok && (!el || !el.checkValidity || el.checkValidity());
  }

  /** Quita el error calculado y vuelve al estado inicial (p. ej. al vaciar el formulario). */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }

  @State() visible = false;

  private inputId = uniqueId('sami-pw');
  private inputEl?: HTMLInputElement;

  /** Enfoca el campo. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  /** ¿Cumple todos los requisitos? */
  @Method()
  async isValid(): Promise<boolean> {
    return this.ruleList().every(r => this.check(r));
  }

  private ruleList(): RuleDef[] {
    if (this.rules !== undefined && this.rules !== null && this.rules !== '') return parseJson<RuleDef[]>(this.rules, []);
    return [
      { id: 'len', label: t('pwMin', { n: this.minLength }), min: this.minLength },
      { id: 'case', label: t('pwCase'), pattern: '(?=.*[a-z])(?=.*[A-Z])' },
      { id: 'num', label: t('pwNumber'), pattern: '\\d' },
    ];
  }

  private check(r: RuleDef): boolean {
    const v = this.value || '';
    if (typeof r.min === 'number' && v.length < r.min) return false;
    if (r.pattern) {
      try {
        return new RegExp(r.pattern).test(v);
      } catch (e) {
        return true;
      }
    }
    return true;
  }

  render() {
    const err = this.error || this.autoError;
    const isNew = this.autocomplete === 'new-password';
    const score = passwordStrength(this.value);
    const levels = [t('pwVeryWeak'), t('pwWeak'), t('pwFair'), t('pwGood'), t('pwStrong')];
    const rules = isNew ? this.ruleList() : [];
    const meterId = `${this.inputId}-meter`;
    const rulesId = `${this.inputId}-rules`;
    const hintId = `${this.inputId}-hint`;
    const errId = `${this.inputId}-err`;
    const describedBy = [err ? errId : null, this.hint ? hintId : null, rules.length ? rulesId : null, isNew && this.showStrength ? meterId : null].filter(Boolean).join(' ') || undefined;
    const tone = score <= 1 ? 'danger' : score === 2 ? 'warning' : 'success';
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-field--invalid': !!err, 'sami-field--disabled': this.disabled }}>
          <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.inputId}>
            {this.label}
            {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
          </label>
          <div class="sami-field__control">
            <input
              ref={el => (this.inputEl = el)}
              id={this.inputId}
              class="sami-field__input"
              type={this.visible ? 'text' : 'password'}
              name={this.name}
              value={this.value}
              placeholder={this.placeholder}
              required={this.required}
              disabled={this.disabled}
              autoComplete={this.autocomplete}
              autoCapitalize="off"
              {...({ autocorrect: 'off' } as any)}
              maxLength={this.maxLength}
              pattern={this.pattern}
              spellcheck={false}
              aria-invalid={err ? 'true' : undefined}
              aria-describedby={describedBy}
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
            <button
              type="button"
              class="sami-pw__reveal"
              aria-pressed={this.visible ? 'true' : 'false'}
              aria-label={t('pwShow')}
              aria-controls={this.inputId}
              disabled={this.disabled}
              onClick={() => {
                this.visible = !this.visible;
                this.inputEl?.focus();
              }}
            >
              <sami-icon name={this.visible ? 'eye-off' : 'eye'} size={16}></sami-icon>
            </button>
          </div>
          {isNew && this.showStrength ? (
            <div class={`sami-pw__meter sami-pw__meter--${this.value ? tone : 'empty'}`} id={meterId}>
              <span class="sami-pw__bars" aria-hidden="true">
                {[1, 2, 3, 4].map(i => (
                  <i class={{ 'is-on': !!this.value && i <= Math.max(1, score) }}></i>
                ))}
              </span>
              <span class="sami-pw__level" aria-live="polite">
                {this.value ? t('pwStrength', { level: levels[score] }) : ''}
              </span>
            </div>
          ) : null}
          {rules.length ? (
            <ul class="sami-pw__rules" id={rulesId} aria-label={t('pwRequirements')}>
              {rules.map(r => {
                const ok = this.check(r);
                return (
                  <li class={{ 'is-ok': ok }}>
                    <sami-icon name={ok ? 'check-circle' : 'minus'} size={14}></sami-icon>
                    <span>{r.label}</span>
                    <span class="sami-visually-hidden">{ok ? ` — ${t('pwMet')}` : ` — ${t('pwPending')}`}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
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
