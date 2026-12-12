import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';

export interface RadioOption {
  value: string;
  label: string;
  /** Texto secundario bajo la opción. */
  hint?: string;
  disabled?: boolean;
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

  render() {
    const options = parseJson<RadioOption[]>(this.options, []);
    const name = this.name || this.id;
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <fieldset
          class={{ 'sami-radio-group': true, [`sami-radio-group--${this.orientation}`]: true, 'sami-radio-group--invalid': !!this.error }}
          disabled={this.disabled}
          aria-describedby={describedBy}
          aria-invalid={this.error ? 'true' : undefined}
          aria-required={this.required ? 'true' : undefined}
        >
          {this.label ? (
            <legend class={{ 'sami-field__label': true, 'sami-radio-group__legend': true, 'sami-visually-hidden': this.hideLabel }}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </legend>
          ) : null}
          <div class="sami-radio-group__options">
            {options.map((opt, i) => {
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
          {this.error ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{this.error}</span>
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
