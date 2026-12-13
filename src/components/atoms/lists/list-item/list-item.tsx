import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-list-group`.
 */
@Component({
  tag: 'sami-list-item',
  styleUrl: 'list-item.scss'
})
export class ListItem {
  @Element() host: HTMLDivElement;
  children: Element[];
  class: string[] = [];

  /** Tipo de lista a la que pertenece (`unorder` u `order`). */
  @Prop() type?: string = 'unorder';

  //@Element() el: HTMLElement;
  /**
   * es: Transición del Tag
   * en: Transition of Tag
   * Example: filter 200ms linear, transform 200ms linear
   */
  //@Prop({"reflect": true}) class?: string = '';

  //@Prop({"reflect": true}) datatitle?: boolean = false;

  //@Prop({"reflect": true}) subtitle?: boolean = false;

  constructor() {

  }

  componentWillLoad(){
    warnDeprecated('sami-list-item', 'sami-list-group');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }
  private getClass(): string {

    return this.class.join(' ');
  }

  render() {
    return (
      <li class={`sami-list-item ${this.getClass()}`}>
        <slot />
      </li>
    );
  }

}