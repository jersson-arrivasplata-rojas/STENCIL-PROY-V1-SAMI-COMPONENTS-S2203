import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Carrusel de contenido (banners, tarjetas, testimonios). Cada hijo es una
 * diapositiva. Usa scroll nativo con scroll-snap: deslizar con el dedo, la
 * rueda o el trackpad funciona sin código extra.
 *
 * - Flechas y puntos para ir a cada posición; `per-view` muestra varias a la vez.
 * - `autoplay` avanza solo, con botón de pausa (WCAG 2.2.2). Se detiene al pasar
 *   el ratón o enfocar, y no arranca si el sistema pide reducir el movimiento.
 *
 * @slot - Las diapositivas (cualquier elemento).
 */
@Component({
  tag: 'sami-carousel',
  styleUrl: 'carousel.scss',
})
export class Carousel {
  @Element() host: HTMLElement;

  /** Nombre accesible (p. ej. «Novedades»). */
  @Prop() label?: string;

  /** Diapositivas visibles a la vez (desde 640 px). */
  @Prop() perView: number = 1;

  /** Diapositivas visibles en móvil (menos de 640 px). */
  @Prop() perViewMobile: number = 1;

  /** Separación entre diapositivas en px. */
  @Prop() gap: number = 16;

  /** Milisegundos entre pases automáticos (0 = desactivado). */
  @Prop() autoplay: number = 0;

  /** Al llegar al final, «siguiente» vuelve al principio. */
  @Prop() loop: boolean = false;

  /** Muestra las flechas. */
  @Prop() showArrows: boolean = true;

  /** Muestra los puntos de posición. */
  @Prop() showDots: boolean = true;

  /** Se emite al cambiar de posición; detalle: índice (desde 0). */
  @Event() samiChange: EventEmitter<number>;

  @State() index = 0;
  @State() count = 0;
  @State() visibleCount = 1;
  @State() playing = false;

  private id = uniqueId('sami-carousel');
  private trackEl?: HTMLElement;
  private timer?: any;
  private raf = 0;
  private hovering = false;
  private focusWithin = false;
  private mo?: MutationObserver;
  private mq?: MediaQueryList;

  componentWillLoad() {
    // Recuento y pase automático antes del primer render (evita renders extra)
    this.count = Array.from(this.host.children).filter(el => !el.hasAttribute('hidden')).length;
    const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.playing = this.autoplay > 0 && !reduce;
    this.visibleCount = this.perViewNow();
  }

  componentDidLoad() {
    this.labelSlides();
    if (typeof MutationObserver !== 'undefined' && this.trackEl) {
      this.mo = new MutationObserver(() => this.labelSlides());
      this.mo.observe(this.trackEl, { childList: true });
    }
    // Se corrige en el siguiente cuadro (si el viewport cambió al cargar) sin re-render en componentDidLoad
    this.raf = requestAnimationFrame(() => this.measure());
    this.schedule();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    this.mo && this.mo.disconnect();
  }

  @Watch('autoplay')
  onAutoplay() {
    this.playing = this.autoplay > 0;
    this.schedule();
  }

  @Listen('resize', { target: 'window' })
  onResize() {
    this.measure();
  }

  /** Va a una posición (desde 0). */
  @Method()
  async goTo(index: number) {
    this.scrollTo(index);
  }

  private slides(): HTMLElement[] {
    if (!this.trackEl) return [];
    return Array.from(this.trackEl.children).filter(el => (el as HTMLElement).nodeType === 1 && !(el as HTMLElement).hasAttribute('hidden')) as HTMLElement[];
  }

  /** Etiqueta cada hijo como diapositiva («2 de 5»). */
  private labelSlides() {
    const list = this.slides();
    this.count = list.length;
    list.forEach((el, i) => {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-roledescription', t('slide'));
      if (!el.hasAttribute('aria-label') || el.getAttribute('data-sami-auto-label') === '1') {
        el.setAttribute('aria-label', t('slideOf', { n: i + 1, total: list.length }));
        el.setAttribute('data-sami-auto-label', '1');
      }
    });
    this.measure();
  }

  /** Diapositivas visibles según el ancho actual (≥ 640 px usa perView). */
  private perViewNow(): number {
    if (!this.mq && typeof window !== 'undefined' && window.matchMedia) this.mq = window.matchMedia('(min-width: 640px)');
    const desktop = this.mq ? this.mq.matches : true;
    return Math.max(1, Math.round(desktop ? this.perView : this.perViewMobile));
  }

  private measure() {
    this.visibleCount = this.perViewNow();
    this.syncIndex();
  }

  /** Número de posiciones (con 3 visibles y 5 diapositivas: 3 posiciones). */
  private positions(): number {
    return Math.max(1, this.count - this.visibleCount + 1);
  }

  private step(): number {
    const first = this.slides()[0];
    return first ? first.getBoundingClientRect().width + this.gap : 1;
  }

  private scrollTo(i: number, smooth = true) {
    if (!this.trackEl) return;
    const n = this.positions();
    const target = this.loop ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left = target * this.step();
    if (this.trackEl.scrollTo) this.trackEl.scrollTo({ left, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    else this.trackEl.scrollLeft = left;
  }

  private syncIndex = () => {
    if (!this.trackEl) return;
    const step = this.step();
    const raw = step > 1 ? Math.round((this.trackEl.scrollLeft || 0) / step) : 0;
    const i = Math.max(0, Math.min(this.positions() - 1, isFinite(raw) ? raw : 0));
    if (i !== this.index) {
      this.index = i;
      this.samiChange.emit(i);
    }
  };

  private onScroll = () => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.syncIndex);
  };

  private schedule() {
    clearInterval(this.timer);
    if (!this.playing || this.autoplay <= 0) return;
    this.timer = setInterval(() => {
      if (this.hovering || this.focusWithin || document.hidden) return;
      const n = this.positions();
      this.scrollTo(this.index >= n - 1 ? 0 : this.index + 1);
    }, Math.max(2000, this.autoplay));
  }

  private togglePlay = () => {
    this.playing = !this.playing;
    this.schedule();
  };

  render() {
    const n = this.positions();
    const atStart = this.index <= 0 && !this.loop;
    const atEnd = this.index >= n - 1 && !this.loop;
    const hasAuto = this.autoplay > 0;
    return (
      <Host
        style={{ '--sami-carousel-per-view': String(this.perView), '--sami-carousel-per-view-mobile': String(this.perViewMobile), '--sami-carousel-gap': `${this.gap}px` }}
        onPointerEnter={() => (this.hovering = true)}
        onPointerLeave={() => (this.hovering = false)}
        onFocusin={() => (this.focusWithin = true)}
        onFocusout={(ev: FocusEvent) => {
          if (!this.host.contains(ev.relatedTarget as Node)) this.focusWithin = false;
        }}
      >
        <section class="sami-carousel" aria-roledescription={t('carousel')} aria-label={this.label}>
          <div class="sami-carousel__viewport">
            <div
              ref={el => (this.trackEl = el)}
              id={`${this.id}-track`}
              class="sami-carousel__track"
              aria-live={this.playing ? 'off' : 'polite'}
              onScroll={this.onScroll}
            >
              <slot />
            </div>
            {this.showArrows && n > 1 ? [
              <button type="button" class="sami-carousel__arrow sami-carousel__arrow--prev" aria-controls={`${this.id}-track`} aria-label={t('previous')} disabled={atStart} onClick={() => this.scrollTo(this.index - 1)}>
                <sami-icon name="chevron-left" size={18}></sami-icon>
              </button>,
              <button type="button" class="sami-carousel__arrow sami-carousel__arrow--next" aria-controls={`${this.id}-track`} aria-label={t('next')} disabled={atEnd} onClick={() => this.scrollTo(this.index + 1)}>
                <sami-icon name="chevron-right" size={18}></sami-icon>
              </button>,
            ] : null}
          </div>
          {(this.showDots && n > 1) || hasAuto ? (
            <div class="sami-carousel__controls">
              {hasAuto ? (
                <button type="button" class="sami-carousel__play" aria-label={this.playing ? t('pauseSlides') : t('playSlides')} onClick={this.togglePlay}>
                  <sami-icon name={this.playing ? 'pause' : 'play'} size={14}></sami-icon>
                </button>
              ) : null}
              {this.showDots && n > 1 ? (
                <div class="sami-carousel__dots">
                  {Array.from({ length: n }, (_, i) => (
                    <button
                      type="button"
                      class={{ 'sami-carousel__dot': true, 'is-current': i === this.index }}
                      aria-label={t('goToSlide', { n: i + 1 })}
                      aria-current={i === this.index ? 'true' : undefined}
                      aria-controls={`${this.id}-track`}
                      onClick={() => this.scrollTo(i)}
                    ></button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      </Host>
    );
  }
}
