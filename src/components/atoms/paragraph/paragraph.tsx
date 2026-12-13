import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../utils/deprecated';
import { fontWeigth, textAlign, textColor, textDecoration, textTransform } from '../../../functions/class.function';

interface SamiHtmlDivElement extends HTMLDivElement {
  class:string;
}
/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa el elemento HTML nativo con las clases de SAMI.
 */
@Component({
  tag: 'sami-paragraph',
  styleUrl: 'paragraph.scss'
})
export class Paragraph {
  @Element() host: SamiHtmlDivElement;
  children: Element[];
  class: string[] = [];

  /** Variante: `title` o `subtitle`. */
  @Prop() type="";

  /** Decoración del texto (`none`, `underline`…). */
  @Prop() decoration?: string = '';

  /** Color del texto (nombre del enum de colores de SAMI). */
  @Prop() color?: string = '';

  /** Alineación del texto. */
  @Prop() align?: string = '';

  /** Transformación del texto (`uppercase`…). */
  @Prop() transform?: string = '';

  /** Peso de la fuente (`bold`, `600`…). */
  @Prop() weigth?: string = '';

  /** Aplica el estilo de encabezado `sami-{heading}` (p. ej. `h1`). */
  @Prop() heading?: string = '';

  constructor(){
  }

  componentWillLoad(){
    warnDeprecated('sami-paragraph');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
  }

  private getClass(): string {
    if (this.type==="subtitle") {
      this.class.push('sami-paragraph___subtitle')
    }
    if (this.type==="title") {
      this.class.push('sami-paragraph___title')
    }
    if (this.heading) {
      this.class.push('sami-'+this.heading)
    }
    this.class.push(textDecoration(this.decoration));

    this.class.push(textColor(this.color));

    this.class.push(textAlign(this.align));

    this.class.push(textTransform(this.transform));

    this.class.push(fontWeigth(this.weigth));


    return this.class.join(' ');
  }
  render() {
    return (
      <p class={`sami-paragraph ${this.getClass()}`}>
        <slot />
      </p>
    );
  }

}