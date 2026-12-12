import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface ScrollspyItem {
  /** Id de la sección destino. */
  id: string;
  label: string;
  /** Nivel de sangría (2 = h2, 3 = h3). */
  level?: number;
}

/**
 * Índice «En esta página» que marca la sección visible mientras se lee.
 * Construye la lista a partir de los títulos con `id` del contenido
 * (`target` + `headings`) o de `items`. Clic: desplazamiento suave (salvo
 * movimiento reducido), foco en el título y hash en la URL.
 */
@Component({
  tag: 'sami-scrollspy',
  styleUrl: 'scrollspy.scss',
})
export class Scrollspy {
  @Element() host: HTMLElement;

  /** Selector del contenedor del contenido (si tiene scroll propio, se vigila ese scroll). Por defecto, el documento. */
  @Prop() target?: string;

  /** Títulos que forman el índice (dentro de `target`). */
  @Prop() headings: string = 'h2[id], h3[id]';

  /** Lista propia en lugar de leer títulos: array o JSON. */
  @Prop() items?: string | ScrollspyItem[];

  /** Título del índice (por defecto «En esta página»). */
  @Prop() label?: string;

  /** Distancia desde arriba (px) a la que una sección pasa a ser la actual: alto de la barra fija + margen. */
  @Prop() offset: number = 96;

  /** Id de la sección actual. */
  @Prop({ mutable: true, reflect: true }) active?: string;

  /** Cambio de sección actual; detalle: id. */
  @Event() samiActivate: EventEmitter<string>;

  @State() list: ScrollspyItem[] = [];

  private raf = 0;
  private scroller?: HTMLElement | null;

  componentWillLoad() {
    this.list = this.collect();
  }

  componentDidLoad() {
    // Los títulos pueden llegar después (contenido hidratado): se reintenta una vez
    if (!this.list.length) requestAnimationFrame(() => (this.list = this.collect()));
    this.scroller = this.scrollContainer();
    window.addEventListener('scroll', this.onScroll, { passive: true });
    if (this.scroller) this.scroller.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll);
    this.onScroll();
  }

  disconnectedCallback() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onScroll);
    if (this.scroller) this.scroller.removeEventListener('scroll', this.onScroll);
    cancelAnimationFrame(this.raf);
  }

  @Watch('items')
  @Watch('target')
  @Watch('headings')
  onSource() {
    this.list = this.collect();
    this.onScroll();
  }

  private root(): ParentNode {
    if (this.target) {
      try {
        const el = document.querySelector(this.target);
        if (el) return el;
      } catch (e) {
        /* selector inválido: documento */
      }
    }
    return document;
  }

  private scrollContainer(): HTMLElement | null {
    const r = this.root();
    if (r === document) return null;
    const el = r as HTMLElement;
    const oy = window.getComputedStyle ? getComputedStyle(el).overflowY : '';
    return oy === 'auto' || oy === 'scroll' ? el : null;
  }

  private collect(): ScrollspyItem[] {
    if (this.items) return parseJson<ScrollspyItem[]>(this.items, []);
    let nodes: HTMLElement[] = [];
    try {
      nodes = Array.from(this.root().querySelectorAll(this.headings)) as HTMLElement[];
    } catch (e) {
      nodes = [];
    }
    return nodes.filter(n => !!n.id).map(n => ({ id: n.id, label: (n.getAttribute('data-toc-label') || n.textContent || '').trim(), level: Number((n.tagName || 'H2').replace(/\D/g, '')) || 2 }));
  }

  private onScroll = () => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.compute());
  };

  private compute() {
    const list = this.list;
    if (!list.length) return;
    const top = this.scroller ? this.scroller.getBoundingClientRect().top : 0;
    let current = list[0].id;
    for (const it of list) {
      const el = document.getElementById(it.id);
      if (!el) continue;
      if (el.getBoundingClientRect().top - top <= this.offset + 1) current = it.id;
    }
    // Al final del todo, la última sección (aunque sea corta)
    const sc = this.scroller;
    const atEnd = sc ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 : window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 2;
    const scrolled = sc ? sc.scrollTop > 0 : window.pageYOffset > 0;
    if (atEnd && scrolled) current = list[list.length - 1].id;
    if (current !== this.active) {
      this.active = current;
      this.samiActivate.emit(current);
    }
  }

  private go(ev: MouseEvent, id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    ev.preventDefault();
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sc = this.scroller;
    if (sc) {
      const y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - this.offset + 8;
      sc.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    } else {
      const y = el.getBoundingClientRect().top + window.pageYOffset - this.offset + 8;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true } as any);
    if (history.replaceState) history.replaceState(null, '', `#${id}`);
    this.active = id;
    this.samiActivate.emit(id);
  }

  render() {
    const minLevel = Math.min(...this.list.map(i => i.level || 2), 6);
    return (
      <Host>
        <nav class="sami-spy" aria-label={this.label || t('onThisPage')}>
          <p class="sami-spy__title" aria-hidden="true">
            {this.label || t('onThisPage')}
          </p>
          <ol class="sami-spy__list">
            {this.list.map(it => (
              <li class={{ 'sami-spy__item': true, 'is-active': it.id === this.active }} style={{ '--sami-spy-indent': String(Math.max(0, (it.level || 2) - minLevel)) }}>
                <a class="sami-spy__link" href={`#${it.id}`} aria-current={it.id === this.active ? 'location' : undefined} onClick={ev => this.go(ev, it.id)}>
                  {it.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </Host>
    );
  }
}
