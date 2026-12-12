import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface TourStep {
  /** Selector del elemento que se señala. Sin él (o si no está visible), el paso sale centrado. */
  target?: string;
  title: string;
  text?: string;
  /** Imagen o ilustración arriba del texto. */
  image?: string;
  imageAlt?: string;
  /** Lado preferido respecto del elemento. */
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
  /** Texto del botón principal en este paso (p. ej. «Probar ahora»). */
  actionLabel?: string;
  /** Enlace del botón principal. */
  href?: string;
}

type Side = 'top' | 'bottom' | 'left' | 'right' | 'center';

const STORE_PREFIX = 'sami-tour:';
const GAP = 12;
const MARGIN = 12;

/**
 * Recorrido guiado o anuncio de novedad: un globo que señala un elemento de la
 * página, con imagen opcional, título, texto y botones para avanzar.
 *
 * - Un solo paso = anuncio («Nuevo: …» con «Ahora no» y «Abrir»).
 * - Varios pasos = recorrido con «Anterior», «Siguiente», contador y puntos.
 * - `spotlight` oscurece la página y deja a la vista el elemento señalado.
 * - Con `storage-key` recuerda que ya se vio y `auto-start` no lo repite.
 *
 * Teclado: el foco pasa al globo; flechas izquierda/derecha cambian de paso y
 * Esc lo cierra. Al cerrar, el foco vuelve a donde estaba.
 */
@Component({
  tag: 'sami-tour',
  styleUrl: 'tour.scss',
})
export class Tour {
  @Element() host!: HTMLElement;

  /** Pasos (array o JSON). */
  @Prop() steps: string | TourStep[] = [];

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Paso actual (desde 0). */
  @Prop({ mutable: true, reflect: true }) index: number = 0;

  /** `accent`: globo de color de acento (anuncio). `surface`: globo claro. */
  @Prop({ reflect: true }) variant: 'accent' | 'surface' = 'accent';

  /** Oscurece la página y resalta el elemento señalado. */
  @Prop() spotlight: boolean = false;

  /** Ancho del globo. */
  @Prop() width: string = '320px';

  /** Recuerda en el navegador que el recorrido ya se completó o se descartó. */
  @Prop() storageKey?: string;

  /** Se abre solo al cargar (si `storage-key` no indica que ya se vio). */
  @Prop() autoStart: boolean = false;

  /** Texto de «Ahora no» (descartar). */
  @Prop() dismissLabel?: string;

  /** Texto del último botón (por defecto «Entendido» o «Finalizar»). */
  @Prop() doneLabel?: string;

  /** Oculta «Anterior». */
  @Prop() hideBack: boolean = false;

  @State() pos: { top: number; left: number; side: Side; arrow: number } = { top: -9999, left: -9999, side: 'center', arrow: 0 };
  @State() hole: { top: number; left: number; width: number; height: number } | null = null;

  /** Cambio de paso; detalle: índice y paso. */
  @Event() samiStepChange: EventEmitter<{ index: number; step: TourStep }>;

  /** Se completó (último paso). */
  @Event() samiFinish: EventEmitter<void>;

  /** Se descartó («Ahora no», X o Esc); detalle: paso en el que estaba. */
  @Event() samiDismiss: EventEmitter<{ index: number }>;

  /** Botón principal de un paso con `actionLabel`; detalle: índice y paso. */
  @Event() samiAction: EventEmitter<{ index: number; step: TourStep }>;

  /** Abierto o cerrado (como los demás diálogos de SAMI). */
  @Event() samiOpen: EventEmitter<void>;
  @Event() samiClose: EventEmitter<void>;

  private panel?: HTMLElement;
  private returnFocus: HTMLElement | null = null;
  private id = uniqueId('sami-tour');
  private raf = 0;

  private list(): TourStep[] {
    return parseJson<TourStep[]>(this.steps, []).filter(s => s && s.title);
  }

  private step(): TourStep | undefined {
    const l = this.list();
    return l[Math.max(0, Math.min(this.index, l.length - 1))];
  }

  componentDidLoad() {
    if (this.autoStart && !this.seen()) setTimeout(() => this.start(0), 400);
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    this.unbind();
  }

  @Watch('open')
  onOpen(v: boolean) {
    if (v) {
      if (typeof document !== 'undefined' && !this.returnFocus) this.returnFocus = document.activeElement as HTMLElement | null;
      this.bind();
      this.show(true);
      this.samiOpen.emit();
    } else {
      this.unbind();
      this.hole = null;
      const back = this.returnFocus;
      this.returnFocus = null;
      if (back && back.isConnected && typeof back.focus === 'function') back.focus({ preventScroll: true });
      this.samiClose.emit();
    }
  }

  @Watch('index')
  onIndex() {
    if (!this.open) return;
    this.show(true);
    const s = this.step();
    if (s) this.samiStepChange.emit({ index: this.index, step: s });
  }

  /** Abre en el paso `index`. */
  @Method()
  async start(index = 0) {
    const n = this.list().length;
    if (!n) return;
    this.index = Math.max(0, Math.min(index, n - 1));
    this.open = true;
  }

  /** Siguiente paso (o termina en el último). */
  @Method()
  async next() {
    const n = this.list().length;
    if (this.index < n - 1) this.index++;
    else this.finish();
  }

  /** Paso anterior. */
  @Method()
  async prev() {
    if (this.index > 0) this.index--;
  }

  /** Cierra sin marcar como completado. */
  @Method()
  async close() {
    this.dismiss();
  }

  /** Olvida que se vio (para volver a mostrarlo con `auto-start`). */
  @Method()
  async resetSeen() {
    if (!this.storageKey) return;
    try {
      localStorage.removeItem(STORE_PREFIX + this.storageKey);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  private seen() {
    if (!this.storageKey) return false;
    try {
      return !!localStorage.getItem(STORE_PREFIX + this.storageKey);
    } catch (e) {
      return false;
    }
  }

  private remember(state: 'done' | 'dismissed') {
    if (!this.storageKey) return;
    try {
      localStorage.setItem(STORE_PREFIX + this.storageKey, state);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  private finish() {
    this.remember('done');
    this.open = false;
    this.samiFinish.emit();
  }

  private dismiss() {
    if (!this.open) return;
    this.remember('dismissed');
    const index = this.index;
    this.open = false;
    this.samiDismiss.emit({ index });
  }

  private onAction = () => {
    const s = this.step();
    if (!s) return;
    this.samiAction.emit({ index: this.index, step: s });
    if (s.href) {
      this.remember('done');
      this.open = false;
      location.href = s.href;
      return;
    }
    this.next();
  };

  /* ----------------------------------------------------------- posición */

  private onWin = () => {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.position());
  };

  private bind() {
    window.addEventListener('resize', this.onWin);
    window.addEventListener('scroll', this.onWin, { capture: true, passive: true });
  }

  private unbind() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('resize', this.onWin);
    window.removeEventListener('scroll', this.onWin, true);
    cancelAnimationFrame(this.raf);
  }

  private targetEl(): HTMLElement | null {
    const s = this.step();
    if (!s || !s.target || typeof document === 'undefined') return null;
    const el = document.querySelector<HTMLElement>(s.target);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width || r.height ? el : null;
  }

  private show(focus: boolean) {
    const el = this.targetEl();
    if (el) {
      const r = el.getBoundingClientRect();
      const off = r.top < 72 || r.bottom > window.innerHeight - 72;
      if (off) {
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    // Se coloca ahora y otra vez cuando termina el scroll suave o se renderizan las imágenes
    if (focus) this.pendingFocus = true;
    requestAnimationFrame(() => this.position());
    setTimeout(() => this.position(), 350);
  }

  private pendingFocus = false;

  componentDidRender() {
    if (this.pendingFocus && this.open && this.panel) {
      this.pendingFocus = false;
      this.focusPanel(0);
    }
  }

  /** Enfoca el botón principal; espera unos fotogramas a que sami-button pinte su <button>. */
  private focusPanel(tries: number) {
    if (!this.open || !this.panel) return;
    const primary = this.panel.querySelector<HTMLElement>('.sami-tour__primary button, .sami-tour__primary a');
    if (primary) primary.focus({ preventScroll: true });
    else if (tries < 10) setTimeout(() => this.focusPanel(tries + 1), 30);
    else this.panel.focus({ preventScroll: true });
  }

  private position() {
    if (!this.open || !this.panel) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pw = this.panel.offsetWidth;
    const ph = this.panel.offsetHeight;
    const el = this.targetEl();
    if (!el) {
      this.hole = null;
      this.pos = { top: Math.max(MARGIN, (vh - ph) / 2), left: Math.max(MARGIN, (vw - pw) / 2), side: 'center', arrow: 0 };
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    this.hole = this.spotlight ? { top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 } : null;
    const want = (this.step()?.placement || 'auto') as Side | 'auto';
    const room = { top: r.top, bottom: vh - r.bottom, left: r.left, right: vw - r.right };
    const fits = (s: Side) => (s === 'top' || s === 'bottom' ? room[s] >= ph + GAP + MARGIN : room[s as 'left' | 'right'] >= pw + GAP + MARGIN);
    const order: Side[] = want === 'auto' ? ['bottom', 'top', 'right', 'left'] : [want, ({ top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as any)[want], 'bottom', 'top', 'right', 'left'];
    const side = order.find(fits) || 'bottom';
    let top: number;
    let left: number;
    let arrow: number;
    if (side === 'top' || side === 'bottom') {
      top = side === 'bottom' ? r.bottom + GAP : r.top - GAP - ph;
      left = Math.max(MARGIN, Math.min(r.left + r.width / 2 - pw / 2, vw - pw - MARGIN));
      arrow = Math.max(18, Math.min(r.left + r.width / 2 - left, pw - 18));
    } else {
      left = side === 'right' ? r.right + GAP : r.left - GAP - pw;
      top = Math.max(MARGIN, Math.min(r.top + r.height / 2 - ph / 2, vh - ph - MARGIN));
      arrow = Math.max(18, Math.min(r.top + r.height / 2 - top, ph - 18));
    }
    this.pos = { top: Math.round(top), left: Math.round(left), side, arrow: Math.round(arrow) };
  }

  /* ------------------------------------------------------------- teclado */

  @Listen('keydown', { target: 'document' })
  onDocKey(ev: KeyboardEvent) {
    if (!this.open) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      this.dismiss();
      return;
    }
    const inside = this.panel && this.panel.contains(document.activeElement);
    if (!inside || this.list().length < 2) return;
    const tag = (document.activeElement as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      this.next();
    } else if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      this.prev();
    }
  }

  render() {
    const list = this.list();
    const s = this.step();
    if (!this.open || !s) return <Host></Host>;
    const n = list.length;
    const i = Math.max(0, Math.min(this.index, n - 1));
    const last = i === n - 1;
    const multi = n > 1;
    const primary = s.actionLabel || (last ? this.doneLabel || (multi ? t('tourFinish') : t('tourGotIt')) : t('tourNext'));
    const btnVariant = this.variant === 'accent' ? 'secondary' : 'primary';
    const ghost = 'ghost';
    const arrowStyle =
      this.pos.side === 'top' || this.pos.side === 'bottom' ? { left: `${this.pos.arrow}px` } : this.pos.side === 'left' || this.pos.side === 'right' ? { top: `${this.pos.arrow}px` } : {};
    return (
      <Host>
        {this.spotlight ? (
          <div
            class={{ 'sami-tour__shade': true, 'has-hole': !!this.hole }}
            aria-hidden="true"
            style={this.hole ? { top: `${this.hole.top}px`, left: `${this.hole.left}px`, width: `${this.hole.width}px`, height: `${this.hole.height}px` } : {}}
          ></div>
        ) : null}
        <div
          ref={el => (this.panel = el as HTMLElement)}
          class={{ 'sami-tour': true, [`sami-tour--${this.variant}`]: true, [`is-${this.pos.side}`]: true }}
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${this.id}-t`}
          aria-describedby={s.text ? `${this.id}-d` : undefined}
          tabindex="-1"
          style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px`, width: `min(${this.width}, calc(100vw - ${MARGIN * 2}px))` }}
        >
          {this.pos.side !== 'center' ? <span class="sami-tour__arrow" style={arrowStyle} aria-hidden="true"></span> : null}
          <sami-close-button class="sami-tour__close" size="sm" inverse={this.variant === 'accent'} label={t('close')} onClick={() => this.dismiss()}></sami-close-button>
          {s.image ? (
            <div class="sami-tour__media">
              <img src={s.image} alt={s.imageAlt || ''} onLoad={() => this.position()} />
            </div>
          ) : null}
          <div class="sami-tour__body">
            {multi ? <p class="sami-tour__count">{t('tourStep', { n: i + 1, total: n })}</p> : null}
            <h2 class="sami-tour__title" id={`${this.id}-t`}>
              {s.title}
            </h2>
            {s.text ? (
              <p class="sami-tour__text" id={`${this.id}-d`}>
                {s.text}
              </p>
            ) : null}
          </div>
          <div class="sami-tour__foot">
            {multi ? (
              <span class="sami-tour__dots" aria-hidden="true">
                {list.map((_, k) => (
                  <span class={{ 'sami-tour__dot': true, 'is-on': k === i }}></span>
                ))}
              </span>
            ) : null}
            <span class="sami-tour__actions">
              {multi && i > 0 && !this.hideBack ? (
                <sami-button size="sm" variant={ghost} class="sami-tour__ghost" label={t('tourBack')} onClick={() => this.prev()}></sami-button>
              ) : !multi || i === 0 ? (
                <sami-button size="sm" variant={ghost} class="sami-tour__ghost" label={this.dismissLabel || t('tourNotNow')} onClick={() => this.dismiss()}></sami-button>
              ) : null}
              <sami-button size="sm" variant={btnVariant} class="sami-tour__primary" label={primary} onClick={this.onAction}></sami-button>
            </span>
          </div>
        </div>
      </Host>
    );
  }
}
