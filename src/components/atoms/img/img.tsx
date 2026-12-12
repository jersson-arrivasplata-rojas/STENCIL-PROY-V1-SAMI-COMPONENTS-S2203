import { Component, Element, h, Prop } from '@stencil/core';
import { display, filterInvert, margin, objectFit, opacity } from '../../../functions/class.function';

@Component({
  tag: 'sami-img',
  styleUrl: 'img.scss'
})
export class Img {
  @Element() host: HTMLElement;

  /**
   * es: Transición del Tag
   * en: Transition of Tag
   * Example: filter 200ms linear, transform 200ms linear
   */
  class: string[] = [];
  /** URL de la imagen. */
  @Prop() src?: string;
  /** Texto alternativo. Déjalo vacío solo si la imagen es decorativa. */
  @Prop() alt?: string;
  /** Alto (atributo height). */
  @Prop() height?: string;
  /** Ancho (atributo width). */
  @Prop() width?: string;

  /** Opacidad (0–10, según el enum de SAMI). */
  @Prop() opacity?: string = '0';
  /** Inversión de color (0–10, según el enum de SAMI). */
  @Prop() filterInvert?: string = '0';
  /** Ajuste de la imagen: `cover` o `contain`. */
  @Prop() objectFit?: string = 'cover';
  /** Valor de display. */
  @Prop() display?: string = 'block';
  /** Margen (`auto`…). */
  @Prop() margin?: string = 'auto';

  constructor() {
  }
  
  componentWillLoad(){
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
  }

  private getClass(): string {

    this.class.push(opacity(this.opacity));
    this.class.push(filterInvert(this.filterInvert));
    this.class.push(objectFit(this.objectFit));
    this.class.push(display(this.display));
    this.class.push(margin(this.margin));


    return this.class.join(' ');
  }

  render() {
    return (
      <img
        class={`sami-img ${this.getClass()}`}
        src={this.src}
        alt={this.alt}
        height={this.height}
        width={this.width} />
    );
  }

}