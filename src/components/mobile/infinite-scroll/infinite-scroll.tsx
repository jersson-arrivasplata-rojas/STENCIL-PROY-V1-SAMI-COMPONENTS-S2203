import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';

export interface InfiniteDetail {
  /** Llámala cuando la página nueva ya esté en la lista. */
  complete: () => void;
}

/** El contenedor con scroll más cercano, o `null` (la ventana). */
function scrollRoot(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === 'auto' || oy === 'scroll') return p;
  }
  return null;
}

/**
 * Scroll infinito: ponlo al final de una lista. Cuando queda a `threshold` del borde
 * visible emite `samiInfinite`; añade la página nueva y llama a `detail.complete()`.
 * Con `disabled` deja de pedir (no hay más datos) y muestra `end-text` si lo tiene.
 *
 * Accesible: siempre ofrece un botón «Cargar más», visible al recibir el foco o si el
 * navegador no tiene IntersectionObserver, para teclado y lectores de pantalla.
 */
@Component({
  tag: 'sami-infinite-scroll',
  styleUrl: 'infinite-scroll.scss',
})
export class InfiniteScroll {
  @Element() host: HTMLElement;

  /** Distancia al borde visible a la que se pide la página siguiente (CSS: `200px`, `15%`…). */
  @Prop() threshold: string = '200px';

  /** No pide más (se acabaron los datos o hubo un error). */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Texto mientras carga. */
  @Prop() loadingText?: string;

  /** Texto al final, con `disabled` (por ejemplo «No hay más mensajes»). */
  @Prop() endText?: string;

  /** Se emite al acercarse al final. Llama a `detail.complete()` cuando la página nueva esté añadida. */
  @Event() samiInfinite: EventEmitter<InfiniteDetail>;

  @State() loading = false;
  @State() supported = typeof window !== 'undefined' && typeof (window as any).IntersectionObserver === 'function';

  private io?: IntersectionObserver;
  private sentinel?: HTMLElement;
  private visible = false;

  componentDidLoad() {
    this.observe();
  }

  disconnectedCallback() {
    if (this.io) this.io.disconnect();
    this.io = undefined;
  }

  @Watch('threshold')
  onThreshold() {
    this.observe();
  }

  @Watch('disabled')
  onDisabled(disabled: boolean) {
    if (!disabled && this.visible) this.load();
  }

  /** Termina la carga en curso; si el final sigue a la vista, pide la siguiente. */
  @Method()
  async complete() {
    this.loading = false;
    // La lista creció: se vuelve a observar para saber si el final sigue cerca
    this.observe();
  }

  /** Pide la página siguiente sin esperar al scroll. */
  @Method()
  async loadMore() {
    this.load();
  }

  private observe() {
    if (this.io) this.io.disconnect();
    const IO: typeof IntersectionObserver | undefined = typeof window !== 'undefined' ? (window as any).IntersectionObserver : undefined;
    if (!this.supported || !this.sentinel || typeof IO !== 'function') return;
    this.io = new IO(
      entries => {
        this.visible = entries.some(e => e.isIntersecting);
        if (this.visible) this.load();
      },
      { root: scrollRoot(this.host), rootMargin: `0px 0px ${this.threshold} 0px` },
    );
    this.io.observe(this.sentinel);
  }

  private load() {
    if (this.loading || this.disabled) return;
    this.loading = true;
    this.samiInfinite.emit({ complete: () => this.complete() });
  }

  render() {
    const loadingText = this.loadingText || t('infLoading');
    return (
      <Host>
        <div class="sami-infinite__sentinel" ref={el => (this.sentinel = el)} aria-hidden="true"></div>
        {this.loading ? (
          <div class="sami-infinite__loading">
            <sami-spinner size="sm" label={loadingText}></sami-spinner>
            <span>{loadingText}</span>
          </div>
        ) : this.disabled ? (
          this.endText ? <p class="sami-infinite__end">{this.endText}</p> : null
        ) : (
          <button type="button" class={{ 'sami-infinite__more': true, 'is-visible': !this.supported }} onClick={() => this.load()}>
            {t('infMore')}
          </button>
        )}
        <span class="sami-visually-hidden" role="status" aria-live="polite">
          {this.loading ? loadingText : ''}
        </span>
      </Host>
    );
  }
}
