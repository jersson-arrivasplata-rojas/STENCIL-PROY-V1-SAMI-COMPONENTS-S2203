import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { hostChildren } from '../../../utils/slots';

/** Punto o título que lleva a una posición (las flechas mueven el foco entre ellos). */
const isIndicator = (el: HTMLElement | null) => !!el && (el.classList.contains('sami-carousel__dot') || el.classList.contains('sami-carousel__tab'));

/**
 * Carrusel de contenido (banners, tarjetas, testimonios). Cada hijo es una
 * diapositiva. Usa scroll nativo con scroll-snap: deslizar con el dedo, la
 * rueda o el trackpad funciona sin código extra.
 *
 * - Flechas y puntos para ir a cada posición; `per-view` muestra varias a la vez.
 * - `autoplay` avanza solo, con botón de pausa (WCAG 2.2.2). Se detiene al pasar
 *   el ratón o enfocar, y no arranca si el sistema pide reducir el movimiento.
 *   El punto actual muestra el progreso hasta el siguiente pase.
 * - `peek` deja asomar parte de la siguiente diapositiva (invita a deslizar).
 * - `indicators="labels"` cambia los puntos por el título de cada diapositiva
 *   (su `data-label`) sobre una barra que muestra el progreso del pase automático:
 *   útil en portadas con pocas diapositivas («Servicios · Sectores · Catálogo»).
 * - Con el foco dentro, ← / → cambian de posición e Inicio / Fin van a los extremos.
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

  /** Muestra los indicadores de posición (puntos o títulos). */
  @Prop() showDots: boolean = true;

  /** Indicadores: `dots` (puntos) o `labels` (el `data-label` de cada diapositiva, con barra de progreso). */
  @Prop() indicators: 'dots' | 'labels' = 'dots';

  /** Píxeles de la siguiente diapositiva que asoman por el borde (0 = ninguno). */
  @Prop() peek: number = 0;

  /** Se emite al cambiar de posición; detalle: índice (desde 0). */
  @Event() samiChange: EventEmitter<number>;

  @State() index = 0;
  @State() count = 0;
  @State() visibleCount = 1;
  @State() playing = false;
  @State() labels: string[] = [];

  private id = uniqueId('sami-carousel');
  private trackEl?: HTMLElement;
  private timer?: any;
  private remaining = 0;
  private startedAt = 0;
  private sectionEl?: HTMLElement;
  private raf = 0;
  private hovering = false;
  private focusWithin = false;
  private mo?: MutationObserver;
  private mq?: MediaQueryList;

  componentWillLoad() {
    // Recuento y pase automático antes del primer render (evita renders extra)
    const children = hostChildren(this.host).filter(el => !el.hasAttribute('hidden'));
    this.count = children.length;
    this.labels = children.map((el, i) => el.getAttribute('data-label') || String(i + 1));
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
    document.addEventListener('visibilitychange', this.onVisibility);
    this.schedule();
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    cancelAnimationFrame(this.raf);
    this.mo && this.mo.disconnect();
  }

  @Watch('autoplay')
  onAutoplay() {
    this.playing = this.autoplay > 0;
    if (!this.playing) clearTimeout(this.timer);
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
    const labels = list.map((el, i) => el.getAttribute('data-label') || String(i + 1));
    if (labels.join('\u0000') !== this.labels.join('\u0000')) this.labels = labels;
    list.forEach((el, i) => {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-roledescription', t('slide'));
      if (!el.hasAttribute('aria-label') || el.getAttribute('data-sami-auto-label') === '1') {
        const pos = t('slideOf', { n: i + 1, total: list.length });
        el.setAttribute('aria-label', el.hasAttribute('data-label') ? `${el.getAttribute('data-label')} (${pos})` : pos);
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
      // Cada posición nueva empieza un ciclo completo (el punto actual se rellena de cero)
      if (this.playing) this.schedule();
    }
  };

  private onScroll = () => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.syncIndex);
  };

  private interval(): number {
    return Math.max(2000, this.autoplay);
  }

  /** Empieza un ciclo completo de pase automático. */
  private schedule() {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (!this.playing || this.autoplay <= 0) return;
    this.remaining = this.interval();
    this.updatePause();
  }

  /** Pausa o reanuda conservando el tiempo restante (la barra del punto se congela). */
  private updatePause = () => {
    const shouldPause = this.hovering || this.focusWithin || (typeof document !== 'undefined' && document.hidden);
    if (this.sectionEl) this.sectionEl.classList.toggle('is-paused', !!shouldPause);
    if (!this.playing || this.autoplay <= 0) return;
    if (shouldPause) {
      if (this.timer !== undefined) {
        clearTimeout(this.timer);
        this.timer = undefined;
        this.remaining = Math.max(0, this.remaining - (Date.now() - this.startedAt));
      }
      return;
    }
    if (this.timer !== undefined) return;
    this.startedAt = Date.now();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      const n = this.positions();
      const next = this.index >= n - 1 ? 0 : this.index + 1;
      this.scrollTo(next);
      // Si el scroll no cambia el índice (p. ej. sin diseño), se programa otro ciclo igual
      this.remaining = this.interval();
      this.updatePause();
    }, Math.max(0, this.remaining));
  };

  private onVisibility = () => this.updatePause();

  private onKeyDown = (ev: KeyboardEvent) => {
    const el = ev.target as HTMLElement;
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    const n = this.positions();
    if (n <= 1) return;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    let target: number | null = null;
    if (ev.key === 'ArrowRight') target = this.index + (rtl ? -1 : 1);
    else if (ev.key === 'ArrowLeft') target = this.index + (rtl ? 1 : -1);
    else if (ev.key === 'Home' && isIndicator(el)) target = 0;
    else if (ev.key === 'End' && isIndicator(el)) target = n - 1;
    if (target === null) return;
    if (!this.loop) target = Math.max(0, Math.min(n - 1, target));
    ev.preventDefault();
    this.scrollTo(target);
    // En los puntos, el foco acompaña a la posición (patrón de pestañas)
    if (isIndicator(el)) {
      const k = this.loop ? (target + n) % n : target;
      const dot = this.host.querySelectorAll<HTMLElement>('.sami-carousel__dot, .sami-carousel__tab')[k];
      dot && dot.focus();
    }
  };

  private togglePlay = () => {
    this.playing = !this.playing;
    if (this.playing) this.schedule();
    else {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  };

  render() {
    const n = this.positions();
    const atStart = this.index <= 0 && !this.loop;
    const atEnd = this.index >= n - 1 && !this.loop;
    const hasAuto = this.autoplay > 0;
    return (
      <Host
        style={{
          '--sami-carousel-per-view': String(this.perView),
          '--sami-carousel-per-view-mobile': String(this.perViewMobile),
          '--sami-carousel-gap': `${this.gap}px`,
          '--sami-carousel-peek': `${Math.max(0, this.peek || 0)}px`,
          '--sami-carousel-interval': `${this.interval()}ms`,
        }}
        onPointerEnter={(ev: PointerEvent) => {
          if (ev.pointerType === 'touch') return;
          this.hovering = true;
          this.updatePause();
        }}
        onPointerLeave={() => {
          this.hovering = false;
          this.updatePause();
        }}
        onFocusin={() => {
          this.focusWithin = true;
          this.updatePause();
        }}
        onFocusout={(ev: FocusEvent) => {
          if (!this.host.contains(ev.relatedTarget as Node)) {
            this.focusWithin = false;
            this.updatePause();
          }
        }}
      >
        <section
          ref={el => (this.sectionEl = el)}
          class={{ 'sami-carousel': true, 'sami-carousel--peek': this.peek > 0, 'is-playing': this.playing && hasAuto }}
          aria-roledescription={t('carousel')}
          aria-label={this.label}
          onKeyDown={this.onKeyDown}
        >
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
            <div class={{ 'sami-carousel__controls': true, 'sami-carousel__controls--labels': this.indicators === 'labels' }}>
              {hasAuto ? (
                <button type="button" class="sami-carousel__play" aria-label={this.playing ? t('pauseSlides') : t('playSlides')} onClick={this.togglePlay}>
                  <sami-icon name={this.playing ? 'pause' : 'play'} size={14}></sami-icon>
                </button>
              ) : null}
              {this.showDots && n > 1 && this.indicators === 'labels' ? (
                <div class="sami-carousel__labels">
                  {Array.from({ length: n }, (_, i) => (
                    <button
                      type="button"
                      class={{ 'sami-carousel__tab': true, 'is-current': i === this.index }}
                      tabindex={i === this.index ? '0' : '-1'}
                      aria-current={i === this.index ? 'true' : undefined}
                      aria-controls={`${this.id}-track`}
                      onClick={() => this.scrollTo(i)}
                    >
                      <span class="sami-carousel__tab-text">{this.labels[i] || String(i + 1)}</span>
                    </button>
                  ))}
                </div>
              ) : this.showDots && n > 1 ? (
                <div class="sami-carousel__dots">
                  {Array.from({ length: n }, (_, i) => (
                    <button
                      type="button"
                      class={{ 'sami-carousel__dot': true, 'is-current': i === this.index }}
                      tabindex={i === this.index ? '0' : '-1'}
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
