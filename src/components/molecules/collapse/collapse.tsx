import { Component, Element, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';

/**
 * Región que se muestra u oculta con animación de altura.
 *
 * - Con `label` dibuja su propio botón de mostrar/ocultar (patrón disclosure).
 * - Sin `label`, la abre cualquier botón con `data-sami-toggle="collapse"` y
 *   `aria-controls="<id del sami-collapse>"`; el componente mantiene su
 *   `aria-expanded` al día.
 *
 * Para varias secciones relacionadas usa sami-accordion.
 *
 * @slot - Contenido.
 */
@Component({
  tag: 'sami-collapse',
  styleUrl: 'collapse.scss',
})
export class Collapse {
  @Element() host: HTMLElement;

  /** Texto del botón propio. Sin él, se usan disparadores externos. */
  @Prop() label?: string;

  /** Texto del botón cuando está abierto (p. ej. «Ver menos»). */
  @Prop() labelOpen?: string;

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Dirección: vertical (altura) u horizontal (ancho, para paneles laterales). */
  @Prop() direction: 'vertical' | 'horizontal' = 'vertical';

  /** Cambio de estado; detalle: abierto. */
  @Event() samiToggle: EventEmitter<boolean>;

  private regionId = uniqueId('sami-collapse');

  connectedCallback() {
    if (!this.host.id) this.host.id = uniqueId('sami-collapse-host');
    document.addEventListener('click', this.onDocClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.onDocClick);
  }

  componentDidRender() {
    this.syncTriggers();
  }

  private triggers(): HTMLElement[] {
    const id = this.host.id;
    if (!id) return [];
    return (Array.from(document.querySelectorAll('[data-sami-toggle="collapse"]')) as HTMLElement[]).filter(el => (el.getAttribute('aria-controls') || '').split(/\s+/).indexOf(id) >= 0);
  }

  private syncTriggers() {
    this.triggers().forEach(el => el.setAttribute('aria-expanded', this.open ? 'true' : 'false'));
  }

  private onDocClick = (ev: MouseEvent) => {
    const btn = (ev.target as HTMLElement)?.closest ? ((ev.target as HTMLElement).closest('[data-sami-toggle="collapse"]') as HTMLElement | null) : null;
    if (!btn || !this.host.id) return;
    if ((btn.getAttribute('aria-controls') || '').split(/\s+/).indexOf(this.host.id) < 0) return;
    ev.preventDefault();
    this.set(!this.open);
  };

  private set(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.samiToggle.emit(open);
  }

  /** Alterna. */
  @Method()
  async toggle() {
    this.set(!this.open);
  }

  /** Abre. */
  @Method()
  async show() {
    this.set(true);
  }

  /** Cierra. */
  @Method()
  async hide() {
    this.set(false);
  }

  render() {
    return (
      <Host>
        {this.label ? (
          <button type="button" class="sami-collapse__toggle" aria-expanded={this.open ? 'true' : 'false'} aria-controls={this.regionId} onClick={() => this.set(!this.open)}>
            <span>{this.open && this.labelOpen ? this.labelOpen : this.label}</span>
            <sami-icon class="sami-collapse__chevron" name="chevron-down" size={16}></sami-icon>
          </button>
        ) : null}
        <div class={{ 'sami-collapse': true, 'sami-collapse--horizontal': this.direction === 'horizontal', 'is-open': this.open }} id={this.regionId}>
          <div class="sami-collapse__inner">
            <slot></slot>
          </div>
        </div>
      </Host>
    );
  }
}
