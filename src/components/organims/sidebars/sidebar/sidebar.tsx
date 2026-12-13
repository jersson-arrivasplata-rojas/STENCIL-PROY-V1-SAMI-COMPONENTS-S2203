import { Component, h, State, Listen, Element, Method } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { Devices } from '@jersson-arrivasplata-rojas/sami-utils';
import { hostChildren } from '../../../../utils/slots';
/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-app-sidebar`.
 */
@Component({
  tag: 'sami-sidebar',
  styleUrl: 'sidebar.scss'
})
export class Sidebar {
  @Element() host: HTMLDivElement;

  class: string[] = [];
  children: Element[];

  @State() innerWidth: number = 0;

  @State() isMenuOpen: boolean = false;
  @State() isMobile: boolean = false;


  @Listen('resize', { target: 'window' })
  handleScroll(e: Event) {
    //const array = Array.from(e.srcElement['path']);
    const target = e.target as Window;
    if(!(target.innerWidth === this.innerWidth)){
      this.validateMenu(target);//target
    }
  }


  constructor() {
  }

  componentWillLoad() {
    warnDeprecated('sami-sidebar', 'sami-app-sidebar');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';

    this.children = hostChildren(this.host);

    (this.children).forEach(x => {
      const part = (x.getAttribute('part') || '').split(/\s+/);
      if (part && part[0] == 'menu') x.setAttribute('slot', 'menu');
      if (part && part[0] == 'header') x.setAttribute('slot', 'header');
      if (part && part[0] == 'body') x.setAttribute('slot', 'body');
      if (part && part[0] == 'footer') x.setAttribute('slot', 'footer');

      if (x.getAttribute('slot') == 'menu') {
        x.classList.add('sami-sidebar___menu')
      } else if (x.getAttribute('slot') == 'header') {
        x.classList.add('sami-sidebar___header')
      } else if (x.getAttribute('slot') == 'body') {
        x.classList.add('sami-sidebar___body')
      } else if (x.getAttribute('slot') == 'footer') {
        x.classList.add('sami-sidebar___footer')
      }
    });
  }

  componentDidLoad() {
    
    this.innerWidth = window.innerWidth;
    this.validateMenu(window);//window

  }
  componentWillRender() {
  }

  private validateMenu(target: Window) {//target: Window
    //this.isMenuOpen = !this.isMenuOpen;
    this.isMobile = Boolean((target['innerWidth'] < 770) ? new Devices().isMobile() : false);
    //this.isMenuOpen = Boolean(target['innerWidth'] < 770);
    this.isMenuOpen = true;
  }

  /** Abre o cierra el menú lateral. */
  @Method()
  async show() {
    this.isMenuOpen = !this.isMenuOpen;
    this.isMobile = Boolean(new Devices().isMobile());
  }

  getClass(): string {
    this.class = [];
    if (this.isMenuOpen) {
      this.class.push('sami-sidebar___active')
    }
    if (this.isMobile) {
      this.class.push('sami-sidebar___mobile')
    }
    if (!this.isMobile) {
      this.class.push('sami-sidebar___desktop')
    }
    return this.class.join(' ');
  }
  render() {
    return (
      <div class={`sami-sidebar ${this.getClass()}`}>

        <nav class='sami-sidebar___nav'>
          <slot name="menu" ></slot>
          <slot name="header" ></slot>
          <slot name="body" ></slot>
          <slot name="footer" ></slot>
        </nav>
      </div>
    );
  }

}
