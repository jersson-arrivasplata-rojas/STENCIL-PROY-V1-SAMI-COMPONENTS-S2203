import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * Select nativo con el estilo del sistema (teclado, móvil y lectores de
 * pantalla funcionan como el usuario espera).
 */
@Component({
  tag: 'sami-select',
  styleUrl: 'select.scss',
})
export class Select {
  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente. */
  @Prop() hideLabel: boolean = false;

  /** Disposición de la etiqueta: arriba o a la izquierda (barras de filtros). */
  @Prop() labelPosition: 'top' | 'inline' = 'top';

  /** Opciones: array o JSON. Acepta strings o {value,label,disabled}. */
  @Prop() options: string | Array<SelectOption | string> = [];

  /** Valor seleccionado. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Opción vacía inicial (p. ej. "Todos los planes"). */
  @Prop() placeholder?: string;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** Error. */
  @Prop() error?: string;

  /** name del select. */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Se emite al cambiar la selección. */
  @Event() samiChange: EventEmitter<string>;

  private selectId = uniqueId('sami-select');

  private getOptions(): SelectOption[] {
    return parseJson<Array<SelectOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  }

  render() {
    const hintId = `${this.selectId}-hint`;
    const errId = `${this.selectId}-err`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div
          class={{
            'sami-field': true,
            'sami-select': true,
            'sami-select--inline': this.labelPosition === 'inline',
            'sami-select--sm': this.size === 'sm',
            'sami-field--invalid': !!this.error,
            'sami-field--disabled': this.disabled,
          }}
        >
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.selectId}>
              {this.label}
            </label>
          ) : null}
          <div class={`sami-field__control sami-field__control--${this.size}`}>
            <select
              id={this.selectId}
              class="sami-field__input sami-select__native"
              name={this.name}
              disabled={this.disabled}
              aria-invalid={this.error ? 'true' : undefined}
              aria-describedby={describedBy}
              onChange={(ev: Event) => {
                this.value = (ev.target as HTMLSelectElement).value;
                this.samiChange.emit(this.value);
              }}
            >
              {this.placeholder !== undefined ? (
                <option value="" selected={this.value === ''}>
                  {this.placeholder}
                </option>
              ) : null}
              {this.getOptions().map(o => (
                <option value={o.value} disabled={o.disabled} selected={o.value === this.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <sami-icon class="sami-select__chevron" name="chevron-down" size={16}></sami-icon>
          </div>
          {this.error ? (
            <p class="sami-field__error" id={errId}>
              {this.error}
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
