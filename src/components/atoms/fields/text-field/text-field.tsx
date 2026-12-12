import { Component, Element, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';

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

  /** Se emite en cada pulsación. */
  @Event() samiInput: EventEmitter<string>;

  /** Se emite al confirmar el cambio (blur / Enter). */
  @Event() samiChange: EventEmitter<string>;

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

  render() {
    const hintId = `${this.inputId}-hint`;
    const errId = `${this.inputId}-err`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-field--invalid': !!this.error, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.inputId}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div class={`sami-field__control sami-field__control--${this.size}`}>
            {this.icon ? <sami-icon class="sami-field__icon" name={this.icon} size={16}></sami-icon> : null}
            <input
              ref={el => (this.inputEl = el)}
              id={this.inputId}
              class={{ 'sami-field__input': true, 'sami-field__input--icon': !!this.icon }}
              type={this.type}
              min={this.min}
              max={this.max}
              name={this.name}
              value={this.value}
              placeholder={this.placeholder}
              required={this.required}
              disabled={this.disabled}
              readOnly={this.readonly}
              autoComplete={this.autocomplete}
              aria-invalid={this.error ? 'true' : undefined}
              aria-describedby={describedBy}
              onInput={(ev: Event) => {
                this.value = (ev.target as HTMLInputElement).value;
                this.samiInput.emit(this.value);
              }}
              onChange={(ev: Event) => {
                this.value = (ev.target as HTMLInputElement).value;
                this.samiChange.emit(this.value);
              }}
            />
            <slot name="end"></slot>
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
        </div>
      </Host>
    );
  }
}
