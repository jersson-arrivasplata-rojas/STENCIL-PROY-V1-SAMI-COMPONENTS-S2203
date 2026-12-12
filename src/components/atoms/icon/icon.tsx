import { Component, Element, h, Host, Prop } from '@stencil/core';
import { getIcon } from '../../../utils/icons';

/**
 * Icono de interfaz.
 * - Con `name`: dibuja un SVG del registro (un solo set de línea, ver utils/icons.ts).
 * - Sin `name`: modo legacy, renderiza <i class="..."> para fuentes de iconos.
 */
@Component({
  tag: 'sami-icon',
  styleUrl: 'icon.scss',
})
export class Icon {
  @Element() host: HTMLElement;

  /** Nombre del icono del registro (p. ej. "search", "bell", "chevron-down"). */
  @Prop() name?: string;

  /** Tamaño en px. */
  @Prop() size: number = 16;

  /** Grosor de trazo. */
  @Prop() strokeWidth: number = 2;

  /** Texto alternativo. Si se omite, el icono es decorativo (aria-hidden). */
  @Prop() label?: string;

  /** Relleno con color actual (p. ej. estrella activa). */
  @Prop() filled: boolean = false;

  private legacyClass: string = '';
  private svgEl?: SVGSVGElement;

  componentDidRender() {
    // En modo SVG, Stencil escribiría innerHTML como atributo: se asigna como propiedad.
    const markup = this.name ? getIcon(this.name) || '' : '';
    if (this.svgEl && this.svgEl.innerHTML !== markup) this.svgEl.innerHTML = markup;
  }

  componentWillLoad() {
    if (!this.name) {
      // Compatibilidad v0.0.x: las clases del host pasan al <i>.
      this.legacyClass = this.host.className;
      this.host.className = '';
    }
  }

  render() {
    if (!this.name) {
      return <i class={`sami-icon ${this.legacyClass}`.trim()}></i>;
    }
    const markup = getIcon(this.name);
    if (!markup) {
      console.warn(`[sami-icon] icono desconocido: "${this.name}"`);
    }
    const decorative = !this.label;
    return (
      <Host class="sami-icon--svg" style={{ '--sami-icon-size': `${this.size}px` }}>
        <svg
          class="sami-icon__svg"
          xmlns="http://www.w3.org/2000/svg"
          width={this.size}
          height={this.size}
          viewBox="0 0 24 24"
          fill={this.filled ? 'currentColor' : 'none'}
          stroke="currentColor"
          stroke-width={this.strokeWidth}
          stroke-linecap="round"
          stroke-linejoin="round"
          role={decorative ? undefined : 'img'}
          aria-hidden={decorative ? 'true' : undefined}
          aria-label={decorative ? undefined : this.label}
          focusable="false"
          ref={el => (this.svgEl = el as SVGSVGElement)}
        ></svg>
      </Host>
    );
  }
}
