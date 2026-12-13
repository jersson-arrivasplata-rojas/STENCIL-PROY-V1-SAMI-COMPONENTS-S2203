import { Component, Element, h, Prop } from '@stencil/core';// Event, 
import { warnDeprecated } from '../../../../utils/deprecated';
import { backgroundColor, borderStyle, borderWidth, position, textColor, textDecoration } from '../../../../functions/class.function';


/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa el elemento HTML nativo con las clases de SAMI.
 */
@Component({
  tag: 'sami-hyperlink',
  styleUrl: 'hyperlink.scss'
})
export class Hyperlink {
  @Element() host: HTMLAnchorElement;

  /** Color del texto (nombre del enum de colores de SAMI). */
  @Prop() color?: string = '';

  /** Posición CSS del enlace. */
  @Prop() position?: string = 'relative';

  /** Estilo de borde (`solid`, `dashed`…). */
  @Prop() borderStyle?: string = '';

  /** Grosor de borde en px (número). */
  @Prop() borderWidth?: string = '';

  /** Decoración del texto (`none`, `underline`…). */
  @Prop() decoration?: string = '';

  /** Color de fondo (nombre del enum de colores de SAMI). */
  @Prop() background?: string = '';

  /** Variante: `back` u `outline-danger`. */
  @Prop() hyperlinkType?: string = '';

  /** Solo se muestra en escritorio. */
  @Prop() onlyDesktop?: boolean = false;
  //@Event() ctrlClick?: () => void = () => { };
  //ctrlClick?: () => void = () => { };

  class: string[] = [];

  ctrlClick?: ((this: GlobalEventHandlers, ev: MouseEvent) => any) | null = () => { };

  constructor() {
  }


  componentWillLoad(){
    warnDeprecated('sami-hyperlink');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    if(this.ctrlClick.length>0){

      this.ctrlClick = this.host.onclick;
    }
  }


  private getClass(): string {

    if(this.hyperlinkType =='back'){
      this.class.push('sami-hyperlink-back');
    }else if(this.hyperlinkType =='outline-danger'){
      this.class.push('sami-hyperlink-outline-danger');
    }else if(this.onlyDesktop == true){
      this.class.push('sami-hyperlink-only-desktop');
    }

    this.class.push(position(this.position));
    this.class.push(borderStyle(this.borderStyle));
    this.class.push(borderWidth(this.borderWidth));
    this.class.push(textColor(this.color));
    this.class.push(textDecoration(this.decoration));
    this.class.push(backgroundColor(this.background));
    return this.class.join(' ');
  }

  private getAttributes() {
    const data = Object.assign({});
    const attributes: Attr[] = Array.from(this.host.attributes);
    const href = (attributes.filter(element => (element.name) === 'href'));
    const target = (attributes.filter(element => (element.name) === 'target'));
    const id = (attributes.filter(element => (element.name) === 'id'));

    (id.length) ? data.id = id[0]['value'] : delete data.id;
    (href.length) ? data.href = href[0]['value'] : delete data.href;
    (target.length) ? data.target = target[0]['value'] : delete data.target;

    return data;
  }

  render() {
    return (
      <a class={`sami-hyperlink ${this.getClass()}`} onClick={this.ctrlClick.bind(this)} {...this.getAttributes()} >
        <div class='sami-hyperlink___block'></div>
        <slot />
      </a>
    );
  }

}
