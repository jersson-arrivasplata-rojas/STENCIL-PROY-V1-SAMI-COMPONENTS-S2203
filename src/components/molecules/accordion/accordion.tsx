import { Component, Element, h, Host, Listen, Prop } from '@stencil/core';

/**
 * Agrupa varias <sami-accordion-item>. Sin `multiple`, abrir una sección
 * cierra las demás (útil en preguntas frecuentes y ajustes largos).
 *
 * @slot - Elementos <sami-accordion-item>.
 */
@Component({
  tag: 'sami-accordion',
  styleUrl: 'accordion.scss',
})
export class Accordion {
  @Element() host: HTMLElement;

  /** Permite varias secciones abiertas a la vez. */
  @Prop() multiple: boolean = false;

  /** Con borde y fondo de tarjeta. */
  @Prop() bordered: boolean = false;

  @Listen('samiToggle')
  onToggle(ev: CustomEvent<boolean>) {
    if (this.multiple || !ev.detail) return;
    const opened = ev.target as HTMLElement;
    const items = Array.prototype.slice.call(this.host.querySelectorAll('sami-accordion-item')) as any[];
    items.forEach(item => {
      if (item !== opened && item.closest('sami-accordion') === this.host && item.open) item.open = false;
    });
  }

  render() {
    return (
      <Host>
        <div class={{ 'sami-accordion': true, 'sami-accordion--bordered': this.bordered }}>
          <slot></slot>
        </div>
      </Host>
    );
  }
}
