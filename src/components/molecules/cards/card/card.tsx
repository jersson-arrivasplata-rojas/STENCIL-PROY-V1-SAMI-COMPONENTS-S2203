import { Component, Element, h } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { hostChildren } from '../../../../utils/slots';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-feature-card`.
 */
@Component({
  tag: 'sami-card',
  styleUrl: 'card.scss'
})
export class Card {
  @Element() host: HTMLDivElement;
  children: Element[];
  class: string[] = [];

  constructor() {
  }
  componentWillLoad(){
    warnDeprecated('sami-card', 'sami-feature-card');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';

    this.children = hostChildren(this.host);

    (this.children).forEach(x => {
      const part = (x.getAttribute('part') || '').split(/\s+/);
      if (part && part[0] == 'header') x.setAttribute('slot', 'header');
      if (part && part[0] == 'body') x.setAttribute('slot', 'body');
      if (part && part[0] == 'footer') x.setAttribute('slot', 'footer');

      if (x.getAttribute('slot') == 'header') {
        x.classList.add('sami-card___header')
      } else if (x.getAttribute('slot') == 'body') {
        x.classList.add('sami-card___body')
      } else if (x.getAttribute('slot') == 'footer') {
        x.classList.add('sami-card___footer')
      }
    });
    
  }
  private getClass(): string {

    return this.class.join(' ');
  }
  render() {
    return (
      <div class={`sami-card ${this.getClass()}`}>
        <slot name="header"></slot>
        <slot name="body"></slot>
        <slot name="footer"></slot>
      </div>
    );
  }
}
/**
 *       
      <div class="sami-card">
        <div class="sami-card___header">
          <img src={this.imageSrc} />
        </div>
        <div class="sami-card___body">
          <p class="sami-card___subtitle">{this.cardSubtitle}</p>
          <p class="sami-card___title">{this.cardTitle}</p>
          <p class="sami-card___resume">{this.cardResume}</p>
          <p class="sami-card___links">
            <slot name="list-social-media" ></slot>

          </p>
        </div>
        <div class="sami-card___footer">
          <slot name="list-group" ></slot>
        </div>
        
 */