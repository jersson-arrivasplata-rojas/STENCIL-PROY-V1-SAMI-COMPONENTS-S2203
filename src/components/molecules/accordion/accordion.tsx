import { Component, Element, h, Host, Listen, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { hostChildren } from '../../../utils/slots';

/**
 * Agrupa varias <sami-accordion-item>. Sin `multiple`, abrir una sección
 * cierra las demás (útil en preguntas frecuentes y ajustes largos).
 * Con `toggle-all`, una barra encima ofrece «Expandir todo / Contraer todo»
 * (listas largas de experiencia, cambios o requisitos que se leen completas).
 *
 * @slot - Elementos <sami-accordion-item>.
 * @slot summary - Texto a la izquierda del botón «Expandir todo» (p. ej. «9 posiciones · más reciente primero»).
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

  /** Muestra el botón «Expandir todo / Contraer todo». Implica `multiple`. */
  @Prop() toggleAll: boolean = false;

  /** Todas las secciones habilitadas están abiertas. */
  @State() allOpen = false;

  private hasSummary = false;

  componentWillLoad() {
    this.hasSummary = hostChildren(this.host).some(c => c.getAttribute('slot') === 'summary');
    this.syncAllOpen();
  }

  /** Secciones propias (no las de un acordeón anidado) que se pueden abrir. */
  private items(): any[] {
    return (Array.prototype.slice.call(this.host.querySelectorAll('sami-accordion-item')) as any[]).filter(
      item => item.closest('sami-accordion') === this.host && !item.disabled,
    );
  }

  private syncAllOpen() {
    const items = this.items();
    // Antes de cargar, una sección aún no tiene la propiedad: se mira el atributo
    this.allOpen = items.length > 0 && items.every(item => (item.open === undefined ? item.hasAttribute('open') : !!item.open));
  }

  @Listen('samiToggle')
  onToggle(ev: CustomEvent<boolean>) {
    if (!this.multiple && !this.toggleAll && ev.detail) {
      const opened = ev.target as HTMLElement;
      this.items().forEach(item => {
        if (item !== opened && item.open) item.open = false;
      });
    }
    this.syncAllOpen();
  }

  /** Abre todas las secciones. */
  @Method()
  async expandAll() {
    this.setAll(true);
  }

  /** Cierra todas las secciones. */
  @Method()
  async collapseAll() {
    this.setAll(false);
  }

  private setAll(open: boolean) {
    this.items().forEach(item => {
      if (item.open !== open) item.open = open;
    });
    this.allOpen = open && this.items().length > 0;
  }

  render() {
    return (
      <Host>
        {this.toggleAll ? (
          <div class="sami-accordion__bar">
            {this.hasSummary ? (
              <div class="sami-accordion__summary">
                <slot name="summary"></slot>
              </div>
            ) : null}
            <button type="button" class="sami-accordion__toggle-all" onClick={() => this.setAll(!this.allOpen)}>
              {this.allOpen ? t('collapseAll') : t('expandAll')}
            </button>
          </div>
        ) : null}
        <div class={{ 'sami-accordion': true, 'sami-accordion--bordered': this.bordered }}>
          <slot></slot>
        </div>
      </Host>
    );
  }
}
