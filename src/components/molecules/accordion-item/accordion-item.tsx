import { Component, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';

/**
 * Sección plegable. Úsala sola o dentro de <sami-accordion> (que puede
 * limitar a una sección abierta a la vez).
 * El título es un botón con aria-expanded dentro de un encabezado (h2–h6),
 * así se puede navegar por encabezados con un lector de pantalla.
 *
 * @slot - Contenido de la sección.
 * @slot meta - Texto o badge a la derecha del título.
 */
@Component({
  tag: 'sami-accordion-item',
  styleUrl: 'accordion-item.scss',
})
export class AccordionItem {
  /** Título de la sección. */
  @Prop() heading: string = '';

  /** Texto secundario bajo el título. */
  @Prop() description?: string;

  /** Abierta. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Deshabilitada. */
  @Prop() disabled: boolean = false;

  /** Nivel del encabezado que envuelve al botón (2–6). */
  @Prop() level: number = 3;

  /** Icono a la izquierda del título. */
  @Prop() icon?: string;

  /** Se emite al abrir o cerrar; el detalle es el nuevo estado. */
  @Event() samiToggle: EventEmitter<boolean>;

  private id = uniqueId('sami-acc');

  /** Alterna la sección (o la fija si se pasa `force`). */
  @Method()
  async toggle(force?: boolean) {
    const next = typeof force === 'boolean' ? force : !this.open;
    if (next === this.open) return;
    this.open = next;
    this.samiToggle.emit(next);
  }

  render() {
    const level = Math.min(6, Math.max(2, Math.round(this.level || 3)));
    const Heading = `h${level}` as any;
    return (
      <Host>
        <div class={{ 'sami-acc': true, 'is-open': this.open, 'is-disabled': this.disabled }}>
          <Heading class="sami-acc__heading">
            <button
              type="button"
              class="sami-acc__trigger"
              id={`${this.id}-btn`}
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls={`${this.id}-panel`}
              disabled={this.disabled}
              onClick={() => this.toggle()}
            >
              {this.icon ? <sami-icon class="sami-acc__icon" name={this.icon} size={16}></sami-icon> : null}
              <span class="sami-acc__titles">
                <span class="sami-acc__title">{this.heading}</span>
                {this.description ? <span class="sami-acc__desc">{this.description}</span> : null}
              </span>
              <slot name="meta"></slot>
              <sami-icon class="sami-acc__caret" name="chevron-down" size={16}></sami-icon>
            </button>
          </Heading>
          <div class="sami-acc__panel" id={`${this.id}-panel`} role="region" aria-labelledby={`${this.id}-btn`}>
            <div class="sami-acc__inner">
              <div class="sami-acc__content">
                <slot></slot>
              </div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
