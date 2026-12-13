import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { wordBreak } from '../../../../functions/class.function';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-app-shell`.
 */
@Component({
  tag: 'sami-main',
  styleUrl: 'main.scss',
  shadow: false
})
export class Main {
  @Element() host: HTMLDivElement;
  /** Ancho del contenedor (valor CSS). */
  @Prop() width?: string;
  /** Corte de palabras (`break-all`, `break-word`…). */
  @Prop() wordBreak?: string;
  class: string[] = [];

  constructor() {
  }
  componentWillLoad(){
    warnDeprecated('sami-main', 'sami-app-shell');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }
  private getStyles() {
    const styles = Object.assign({});
    (this.width) ? styles.width = this.width : delete styles.width;

    return styles;
  }

  private getClass(): string {

    this.class.push(wordBreak(this.wordBreak));
    return this.class.join(' ');
  }
  render() {
    //    <slot></slot>
    return (
      <div class={`sami-main ${this.getClass()}`} style={this.getStyles()}>
        <slot name="main"></slot>
      </div>
    );
  }

}
