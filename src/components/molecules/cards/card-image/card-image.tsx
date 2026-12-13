import { Component, Element, h, Prop } from '@stencil/core';
import { warnDeprecated } from '../../../../utils/deprecated';
import { safeUrl } from '../../../../utils/sanitize';
import { hostChildren } from '../../../../utils/slots';

/**
 * Componente de la primera versión (v0).
 *
 * @deprecated Se retirará en la próxima versión mayor. Usa `sami-post-card`.
 */
@Component({
  tag: 'sami-card-image',
  styleUrl: 'card-image.scss'
})
export class CardImage {
  @Element() host: HTMLDivElement;
  children: Element[];

  /** Destino del enlace de la tarjeta. */
  @Prop() url: string = '#';

  samiImage: Element;

  class: string[] = [];
  constructor() {
    //console.log(this.host)
  }
  componentWillLoad(){
    warnDeprecated('sami-card-image', 'sami-post-card');
    const className: string = this.host.className;
    this.class = (className).split(' ');
    this.host.className = '';
    
    this.children = hostChildren(this.host);
    const samTag = (this.children.find(element => (element.tagName).toLowerCase() === 'sami-span'));
    (samTag) ? samTag.setAttribute('slot', "tag") : null;
    const samImg = (this.children.find(element => (element.tagName).toLowerCase() === 'sami-img'));
    (samImg) ? samImg.setAttribute('slot', "background") : null;
    (samImg) ? samImg.classList.add('sami-card-image___background') : null;

    const samParagraphs = (this.children.filter(element => (element.tagName).toLowerCase() === 'sami-paragraph'));
    if (samParagraphs) {
      (samParagraphs.length > 0) ? samParagraphs[0].setAttribute('slot', "subtitle") : null;
      (samParagraphs.length > 0) ? samParagraphs[0].classList.add('sami-card-image___content-subtitle') : null;

      (samParagraphs.length > 1) ? samParagraphs[1].setAttribute('slot', "title") : null;
      (samParagraphs.length > 1) ? samParagraphs[1].classList.add('sami-card-image___content-title') : null;

    }
  }
  componentDidLoad() {

  }
  componentWillRender() {

 
  }

  private getClass(): string {

    return this.class.join(' ');
  }

  render() {
    return (
      <a class={`sami-card-image ${this.getClass()}`} href={safeUrl(this.url)}>
        <slot name="tag"></slot>
        <slot name="background"></slot>
        <div class="sami-card-image___content">
          <slot name="subtitle"></slot>
          <slot name="title"></slot>
        </div>
      </a>
    );
  }
}