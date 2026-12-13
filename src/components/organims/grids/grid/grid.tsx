import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { justifyItems } from '../../../../functions/class.function';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa el elemento HTML nativo con las clases de SAMI.
 */
@Component({
  tag: 'sami-grid',
  styleUrl: 'grid.scss'
})
export class Grid {
  @Element() host: HTMLDivElement;
  /** Alineación de los elementos (`center`). */
  @Prop() align?: string = 'center';
  /** Disposición: `card` o `slider`. */
  @Prop() type?: string = 'card';
  /** Padding del contenedor (valor CSS). */
  @Prop() padding?: string;
  class: string[] = [];

  constructor() {
  }

  componentWillLoad(){
    warnDeprecated('sami-grid');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }
  private getStyles() {
    const styles = Object.assign({});
    (this.padding) ? styles.padding = this.padding : delete styles.padding;

    return styles;
  }

  private getClass(): string {
    if (this.type==="card") {
      this.class.push('sami-grid___card')
    }
    if (this.type==="slider") {
      this.class.push('sami-grid___slider')
    }
    this.class.push(justifyItems(this.align));
    return this.class.join(' ');
  }
  render() {

    return (
      <div class={`sami-grid ${this.getClass()}`} style={this.getStyles()}>
        <slot></slot>
      </div>
    );
  }

}
