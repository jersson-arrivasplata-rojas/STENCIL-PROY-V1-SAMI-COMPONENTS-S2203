import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { filterInvert, listStyle, opacity } from '../../../../functions/class.function';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-list-group`.
 */
@Component({
  tag: 'sami-list',
  styleUrl: 'list.scss'
})
export class List {
  @Element() host: HTMLDivElement;
  children: Element[];
  class: string[] = [];

  /** `unorder` (ul) u `order` (ol). */
  @Prop() type?: string = 'unorder';

  /** Estilo de viñeta (`none`, `disc`…). */
  @Prop() listStyle?: string = 'none';

  /** Opacidad (0–10, según el enum de SAMI). */
  @Prop() opacity?: string = '0';

  /** Inversión de color (0–10, según el enum de SAMI). */
  @Prop() filterInvert?: string = '0';

  constructor() {
  }

  componentWillLoad(){
    warnDeprecated('sami-list', 'sami-list-group');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }
  private getClass(): string {

    this.class.push(listStyle(this.listStyle));
    this.class.push(opacity(this.opacity));
    this.class.push(filterInvert(this.filterInvert));
    return this.class.join(' ');
  }

  render() {
    const List = (this.type === 'unorder' ? 'ul' : 'ol')
    return (
      <List class={`sami-list ${this.getClass()}`}>
        <slot />
      </List>
    );
  }

}