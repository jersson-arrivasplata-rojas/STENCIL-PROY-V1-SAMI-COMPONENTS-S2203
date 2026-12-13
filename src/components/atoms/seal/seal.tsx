import { Component, Element, h, Host, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { hostChildNodes } from '../../../utils/slots';

/** Largo útil del texto en el anillo: circunferencia de radio 46 menos un respiro. */
const RING_LENGTH = 286;

/**
 * Sello circular: una frase alrededor de un anillo y un texto corto al centro
 * (iniciales, un año, «+18»). Para lemas de marca, certificaciones o «desde
 * 2005» sobre una foto o una tarjeta. Es una imagen SVG con nombre accesible
 * (la frase y el centro), o decorativo si el texto ya aparece al lado.
 *
 * - La frase se reparte sola por todo el anillo; termina en « · » para que el
 *   final se una con el principio.
 * - `spin` lo hace girar despacio; no gira si el sistema pide reducir el movimiento.
 *
 * @slot - Contenido del centro en lugar de `label` (un sami-icon o un logo pequeño).
 */
@Component({
  tag: 'sami-seal',
  styleUrl: 'seal.scss',
})
export class Seal {
  @Element() host: HTMLElement;

  /** Frase alrededor del anillo (p. ej. «Conciliar es construir paz · Lima»). */
  @Prop() text: string = '';

  /** Texto corto al centro: iniciales, año o cifra. */
  @Prop() label?: string;

  /** Diámetro en px. */
  @Prop() size: number = 112;

  /** Colores: `solid` (tinta), `accent` (color de marca) u `outline` (sin fondo). */
  @Prop({ reflect: true }) variant: 'solid' | 'accent' | 'outline' = 'solid';

  /** Gira despacio (se detiene con «reducir movimiento»). */
  @Prop({ reflect: true }) spin: boolean = false;

  /** Nombre accesible; por defecto, la frase y el centro. */
  @Prop() alt?: string;

  /** Decorativo: oculto a los lectores de pantalla. */
  @Prop() decorative: boolean = false;

  private id = uniqueId('sami-seal');
  private hasSlot = false;

  componentWillLoad() {
    this.hasSlot = hostChildNodes(this.host).some(n => n.nodeType === 1 || (n.nodeType === 3 && (n.textContent || '').trim() !== ''));
  }

  /** Frase con separador final, para que el anillo se lea continuo. */
  private ringText(): string {
    const txt = (this.text || '').trim().replace(/\s*·\s*$/, '');
    // En mayúsculas desde aquí: text-transform no se aplica igual en todos los navegadores dentro de un SVG
    return txt ? `${txt} · `.toLocaleUpperCase() : '';
  }

  /** Cuerpo del centro según su largo (2 letras se ven grandes; un año, menos). */
  private labelSize(): number {
    const n = (this.label || '').length;
    return n <= 2 ? 22 : n <= 4 ? 17 : 12;
  }

  render() {
    const ring = this.ringText();
    const name = this.alt || [this.text.trim().replace(/\s*·\s*$/, ''), this.label].filter(Boolean).join(' · ');
    const size = Math.max(48, Number(this.size) || 112);
    return (
      <Host style={{ '--sami-seal-size': `${size}px` }}>
        <span
          class={`sami-seal sami-seal--${this.variant}`}
          role={this.decorative ? undefined : 'img'}
          aria-label={this.decorative ? undefined : name || undefined}
          aria-hidden={this.decorative ? 'true' : undefined}
        >
          <svg class="sami-seal__svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <defs>
              <path id={`${this.id}-path`} d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"></path>
            </defs>
            <circle class="sami-seal__disc" cx="60" cy="60" r="59"></circle>
            <circle class="sami-seal__rim" cx="60" cy="60" r="56"></circle>
            <circle class="sami-seal__inner" cx="60" cy="60" r="35"></circle>
            {ring ? (
              <g class="sami-seal__ring">
                <text class="sami-seal__text">
                  <textPath href={`#${this.id}-path`} textLength={String(RING_LENGTH)} lengthAdjust="spacing">
                    {ring}
                  </textPath>
                </text>
              </g>
            ) : null}
            {!this.hasSlot && this.label ? (
              <text class="sami-seal__label" x="60" y="60" text-anchor="middle" dominant-baseline="central" style={{ fontSize: `${this.labelSize()}px` }}>
                {this.label}
              </text>
            ) : null}
          </svg>
          {this.hasSlot ? (
            <span class="sami-seal__center">
              <slot></slot>
            </span>
          ) : null}
        </span>
      </Host>
    );
  }
}
