import { Component, Element, h, Method, Prop, State } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { hostChildren } from '../../../../utils/slots';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-form`.
 */
@Component({
  tag: 'sami-subscriber',
  styleUrl: 'subscriber.scss'
})
export class Subscriber {
  @Element() host: HTMLDivElement;

  class: string[] = [];
  children: Element[];

  /** Manejador de clic opcional (reservado). */
  @Prop() toggle: (e: MouseEvent) => void;

  @State() isOpen: boolean = false;

  constructor() {
  }
	componentWillLoad() {
	  warnDeprecated('sami-subscriber', 'sami-form');
		
		const className: string = this.host.className;
		this.class = (className).split(' ');
		this.host.className = '';

    this.children = hostChildren(this.host);
    (this.children).forEach(x => {
      const part = (x.getAttribute('part') || '').split(/\s+/);
      if (part && part[0] == 'close') x.setAttribute('slot', 'close');
      if (part && part[0] == 'body') x.setAttribute('slot', 'body');

      if (x.getAttribute('slot') == 'close') {
        x.classList.add('sami-subscriber___close')
        x.addEventListener('click', this.show.bind(this))
      }/* else if (x.getAttribute('slot') == 'body') {
        x.classList.add('sami-subscriber___body')
      }*/
    })
	}
  /** Abre o cierra el panel de suscripción. */
  @Method()
  async show() {
    this.isOpen = !this.isOpen;
  }

  private getClass(): string {

    return this.class.join(' ');
  }

  render() {

    //${((this.isOpen)?'sami-subscriber___active':'')} onClick={this.toggle.bind(this)}
    //{ 'sami-subscriber': true, 'sami-subscriber___active': this.isOpen }
    return (
      <div class={`sami-subscriber ${this.getClass()} ${this.isOpen ? 'sami-subscriber___active' : ''}`} >
        <div class='sami-subscriber___body' >
          <slot name='close' />
          <slot name='body' />
        </div>
        <div class='sami-subscriber___backdrop'></div>
      </div>
    );
  }

}
