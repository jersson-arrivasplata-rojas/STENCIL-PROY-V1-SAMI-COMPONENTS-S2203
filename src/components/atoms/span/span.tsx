import { Component, Element, h } from '@stencil/core';
import { warnDeprecated } from '../../../utils/deprecated';
//import { Utils } from '@jersson-arrivasplata-rojas/sami-utils/src/index';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa el elemento HTML nativo con las clases de SAMI.
 */
@Component({
  tag: 'sami-span',
  styleUrl: 'span.scss'
})
export class Span {
  @Element() host: HTMLFormElement;
  children: Element[];
  class: string[] = [];
  constructor() {
  }
  componentWillLoad(){
    warnDeprecated('sami-span');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }

  private getClass(): string {
    return this.class.join(' ');
  }

  render() {
    return (
      <span class={`sami-span ${this.getClass()}`}>
        <slot></slot>
      </span>
    );
  }

}