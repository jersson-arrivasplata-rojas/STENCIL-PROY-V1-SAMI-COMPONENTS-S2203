import { Component, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';

/**
 * Interruptor para ajustes que se aplican al instante (activar/desactivar).
 * Para opciones que se confirman con un botón "Guardar", usa sami-checkbox.
 * Es un <input type="checkbox" role="switch">: se envía con el formulario y
 * los lectores de pantalla lo anuncian como "activado/desactivado".
 */
@Component({
  tag: 'sami-switch',
  styleUrl: 'switch.scss',
})
export class Switch {
  /** Texto del interruptor. */
  @Prop() label?: string;

  /** Texto secundario bajo la etiqueta. */
  @Prop() hint?: string;

  /** Activado. */
  @Prop({ mutable: true, reflect: true }) checked: boolean = false;

  /** name del input (formularios). */
  @Prop() name?: string;

  /** value enviado con el formulario cuando está activado. */
  @Prop() value: string = 'on';

  /** Deshabilitado. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Coloca el interruptor después del texto (filas de ajustes). */
  @Prop() labelFirst: boolean = false;

  /** Se emite al cambiar; el detalle es el nuevo estado. */
  @Event() samiChange: EventEmitter<boolean>;

  private inputId = uniqueId('sami-sw');
  private inputEl?: HTMLInputElement;

  /** Enfoca el interruptor. */
  @Method()
  async setFocus() {
    this.inputEl?.focus();
  }

  render() {
    const hintId = `${this.inputId}-hint`;
    return (
      <Host>
        <div class={{ 'sami-check': true, 'sami-switch': true, 'sami-switch--end': this.labelFirst, 'sami-check--disabled': this.disabled }}>
          <span class="sami-switch__track">
            <input
              ref={el => (this.inputEl = el)}
              id={this.inputId}
              class="sami-switch__input"
              type="checkbox"
              role="switch"
              name={this.name}
              value={this.value}
              checked={this.checked}
              disabled={this.disabled}
              aria-checked={this.checked ? 'true' : 'false'}
              aria-describedby={this.hint ? hintId : undefined}
              onChange={(ev: Event) => {
                this.checked = (ev.target as HTMLInputElement).checked;
                this.samiChange.emit(this.checked);
              }}
            />
            <span class="sami-switch__thumb" aria-hidden="true"></span>
          </span>
          {this.label || this.hint ? (
            <span class="sami-check__text">
              {this.label ? (
                <label class="sami-check__label" htmlFor={this.inputId}>
                  {this.label}
                </label>
              ) : null}
              {this.hint ? (
                <span class="sami-check__hint" id={hintId}>
                  {this.hint}
                </span>
              ) : null}
            </span>
          ) : null}
        </div>
      </Host>
    );
  }
}
