import { Component, Event, EventEmitter, h, Host, Prop, Element, Method, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

export interface RadioOption {
  value: string;
  label: string;
  /** Texto secundario bajo la opción. */
  hint?: string;
  disabled?: boolean;
  /** Variante cards: descripción más larga bajo el título. */
  description?: string;
  /** Variante cards: icono (nombre de sami-icon). */
  icon?: string;
  /** Variante cards: insignia (p. ej. «-15 %», «Popular»). */
  badge?: string;
  /** Variante cards: dato destacado a la derecha (precio, duración). */
  meta?: string;
}

/**
 * Grupo de opciones excluyentes sobre radios nativos dentro de un <fieldset>:
 * flechas para moverse, envío con el formulario y anuncio correcto del grupo.
 * Para 2–4 opciones cortas en una barra de filtros, usa sami-segmented.
 */
@Component({
  tag: 'sami-radio-group',
  styleUrl: 'radio-group.scss',
})
export class RadioGroup {
  @Element() host: HTMLElement;

  /** Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción». */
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
    this.autoError = fieldError({ value: this.value, required: this.required, requiredMessage: this.requiredMessage, kind: 'choice' });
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

  /** Enfoca la opción elegida o, si no hay, la primera disponible. */
  @Method()
  async setFocus() {
    const el = (this.host.querySelector('input[type="radio"]:checked') || this.host.querySelector('input[type="radio"]:not(:disabled)')) as HTMLInputElement | null;
    el?.focus();
  }

  /** Título del grupo (legend). */
  @Prop() label?: string;

  /** Oculta el título visualmente (sigue siendo el nombre accesible). */
  @Prop() hideLabel: boolean = false;

  /** Opciones: array o JSON `[{ "value": "a", "label": "A", "hint": "…" }]`. */
  @Prop() options: string | RadioOption[] = [];

  /** Valor seleccionado. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** name compartido por los radios (formularios). Se genera si no se indica. */
  @Prop() name?: string;

  /** Aspecto: radios clásicos o tarjetas seleccionables (planes, paquetes, tipos de servicio). */
  @Prop() variant: 'default' | 'cards' = 'default';

  /** Disposición. */
  @Prop() orientation: 'vertical' | 'horizontal' = 'vertical';

  /** Texto de ayuda bajo el grupo. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilita todo el grupo. */
  @Prop() disabled: boolean = false;

  /** Se emite al elegir una opción; el detalle es su value. */
  @Event() samiChange: EventEmitter<string>;

  private id = uniqueId('sami-rg');

  private renderCard(opt: RadioOption, i: number, name: string) {
    const id = `${this.id}-${i}`;
    const descId = opt.description || opt.hint ? `${id}-desc` : undefined;
    return (
      <label
        class={{
          'sami-choice': true,
          'is-checked': opt.value === this.value,
          'sami-choice--disabled': this.disabled || !!opt.disabled,
        }}
        htmlFor={id}
      >
        <input
          id={id}
          class="sami-radio sami-choice__input"
          type="radio"
          name={name}
          value={opt.value}
          checked={opt.value === this.value}
          disabled={opt.disabled}
          required={this.required}
          aria-describedby={descId}
          onChange={() => {
            this.value = opt.value;
            this.samiChange.emit(this.value);
          }}
        />
        {opt.icon ? (
          <span class="sami-choice__icon" aria-hidden="true">
            <sami-icon name={opt.icon} size={20}></sami-icon>
          </span>
        ) : null}
        <span class="sami-choice__body">
          <span class="sami-choice__title">
            <span class="sami-choice__label">{opt.label}</span>
            {opt.badge ? <span class="sami-choice__badge">{opt.badge}</span> : null}
          </span>
          {descId ? (
            <span class="sami-choice__desc" id={descId}>
              {opt.description || opt.hint}
            </span>
          ) : null}
        </span>
        {opt.meta ? <span class="sami-choice__meta">{opt.meta}</span> : null}
      </label>
    );
  }

  render() {
    const options = parseJson<RadioOption[]>(this.options, []);
    const name = this.name || this.id;
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [this.shownError ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <fieldset
          class={{ 'sami-radio-group': true, [`sami-radio-group--${this.orientation}`]: true, 'sami-radio-group--cards': this.variant === 'cards', 'sami-radio-group--invalid': !!this.shownError }}
          disabled={this.disabled}
          aria-describedby={describedBy}
          aria-invalid={this.shownError ? 'true' : undefined}
          aria-required={this.required ? 'true' : undefined}
        >
          {this.label ? (
            <legend class={{ 'sami-field__label': true, 'sami-radio-group__legend': true, 'sami-visually-hidden': this.hideLabel }}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </legend>
          ) : null}
          <div class="sami-radio-group__options">
            {this.variant === 'cards' ? options.map((opt, i) => this.renderCard(opt, i, name)) : null}
            {this.variant === 'cards' ? null : options.map((opt, i) => {
              const id = `${this.id}-${i}`;
              return (
                <div class={{ 'sami-check': true, 'sami-check--disabled': this.disabled || !!opt.disabled }}>
                  <span class="sami-check__box">
                    <input
                      id={id}
                      class="sami-radio"
                      type="radio"
                      name={name}
                      value={opt.value}
                      checked={opt.value === this.value}
                      disabled={opt.disabled}
                      required={this.required}
                      aria-describedby={opt.hint ? `${id}-hint` : undefined}
                      onChange={() => {
                        this.value = opt.value;
                        this.samiChange.emit(this.value);
                      }}
                    />
                  </span>
                  <span class="sami-check__text">
                    <label class="sami-check__label" htmlFor={id}>
                      {opt.label}
                    </label>
                    {opt.hint ? (
                      <span class="sami-check__hint" id={`${id}-hint`}>
                        {opt.hint}
                      </span>
                    ) : null}
                  </span>
                </div>
              );
            })}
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
        </fieldset>
      </Host>
    );
  }
}
