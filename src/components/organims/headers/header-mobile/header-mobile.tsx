import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { position } from '../../../../functions/class.function';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-topbar`.
 */
@Component({
  tag: 'sami-header-mobile',
  styleUrl: 'header-mobile.scss'
})
export class HeaderMobile {

  @Element() host: HTMLAnchorElement;

  /** Posición CSS: `fixed`, `absolute`, `relative` o `sticky`. */
  @Prop() position?: string = 'fixed';

  class: string[] = [];

  constructor() {
  }
  componentWillLoad(){
    warnDeprecated('sami-header-mobile', 'sami-topbar');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
  }

  private getClass(): string {
    this.class.push(position(this.position));
    return this.class.join(' ');
  }

  render() {
    return (
      <div class={`sami-header-mobile ${this.getClass()}`}>
        <slot></slot>
      </div>
    );
  }
}