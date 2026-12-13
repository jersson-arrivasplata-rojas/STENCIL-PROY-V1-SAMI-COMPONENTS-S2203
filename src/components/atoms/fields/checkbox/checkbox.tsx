import { Component, Event, EventEmitter, h, Host, Method, Prop, Watch, Element, State } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

/**
 * Casilla de verificación sobre un <input type="checkbox"> nativo: funciona en
 * formularios, con teclado (Espacio) y con lectores de pantalla.
 * Admite estado indeterminado para "seleccionar todo".
 */
@Component({
  tag: 'sami-checkbox',
  styleUrl: 'checkbox.scss',
})
export class Checkbox {
  @Element() host: HTMLElement;

  /** Mensaje si el campo es obligatorio y está vacío. Por defecto: «Marca esta casilla para continuar». */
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
    this.autoError = fieldError({ checked: this.checked, required: this.required, requiredMessage: this.requiredMessage, kind: 'check' });
    return !this.autoError;
  }

  @Watch('checked')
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

  /** Texto de la casilla. */
  @Prop() label?: string;

  /** Oculta el texto visualmente (sigue siendo el nombre accesible), p. ej. en tablas. */
  @Prop() hideLabel: boolean = false;

  /** Texto secundario bajo la etiqueta. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** Marcada. */
  @Prop({ mutable: true, reflect: true }) checked: boolean = false;

  /** Estado mixto (algunos hijos marcados). Se limpia al hacer clic. */
  @Prop({ mutable: true }) indeterminate: boolean = false;

  /** name del input (formularios). */
  @Prop() name?: string;

  /** value enviado con el formulario cuando está marcada. */
  @Prop() value: string = 'on';

  /** Obligatoria. */
  @Prop() required: boolean = false;

  /** Deshabilitada. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Se emite al cambiar; el detalle es el nuevo estado. */
  @Event() samiChange: EventEmitter<boolean>;

  private inputId = uniqueId('sami-cb');
  private inputEl?: HTMLInputElement;

  @Watch('indeterminate')
  syncIndeterminate() {
    if (this.inputEl) this.inputEl.indeterminate = this.indeterminate;
  }

  componentDidLoad() {
    this.syncIndeterminate();
  }

  /** Enfoca la casilla. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  private onChange = (ev: Event) => {
    this.checked = (ev.target as HTMLInputElement).checked;
    this.indeterminate = false;
    this.samiChange.emit(this.checked);
  };

  render() {
    const hintId = `${this.inputId}-hint`;
    const errId = `${this.inputId}-err`;
    const describedBy = [this.shownError ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const mark = this.indeterminate ? 'minus' : 'check';
    return (
      <Host>
        <div class={{ 'sami-check': true, 'sami-check--invalid': !!this.shownError, 'sami-check--disabled': this.disabled, 'sami-check--bare': this.hideLabel }}>
          <span class="sami-check__box">
            <input
              ref={el => (this.inputEl = el)}
              id={this.inputId}
              class="sami-check__input"
              type="checkbox"
              name={this.name}
              value={this.value}
              checked={this.checked}
              required={this.required}
              disabled={this.disabled}
              aria-invalid={this.shownError ? 'true' : undefined}
              aria-describedby={describedBy}
              onChange={this.onChange}
            />
            <sami-icon class="sami-check__mark" name={mark} size={14} strokeWidth={3}></sami-icon>
          </span>
          <span class="sami-check__text">
            {this.label ? (
              <label class={{ 'sami-check__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.inputId}>
                {this.label}
                {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
              </label>
            ) : null}
            {this.hint ? (
              <span class="sami-check__hint" id={hintId}>
                {this.hint}
              </span>
            ) : null}
            {this.shownError ? (
              <span class="sami-check__error" id={errId}>
                {this.shownError}
              </span>
            ) : null}
          </span>
        </div>
      </Host>
    );
  }
}
