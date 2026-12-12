import { Component, Element, h } from '@stencil/core';

@Component({
  tag: 'sami-form',
  styleUrl: 'form.scss'
})
export class Form {
  @Element() host: HTMLFormElement;
  children: Element[];
  class: string[] = [];
  method: string;
  action: string;
  constructor() {
  }
  componentWillLoad(){
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
    // Un custom element no tiene .method/.action: se leen los atributos del host.
    this.method = this.host.getAttribute('method') || undefined;
    this.action = this.host.getAttribute('action') || undefined;
  }

  private getClass(): string {
    return this.class.join(' ');
  }

  render() {
    return (
      <form
        class={`sami-form ${this.getClass()}`.trim()}
        method={this.method}
        action={this.action}>
        <slot />
      </form>
    );
  }
}
