import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { haptic, onBackButton } from '../../../utils/platform';
import { safeUrl } from '../../../utils/sanitize';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

export interface OnboardingSlide {
  title: string;
  text?: string;
  /** Icono grande (si no hay imagen). */
  icon?: string;
  /** Imagen (URL). */
  image?: string;
  /** Texto alternativo de la imagen (vacío si es decorativa). */
  alt?: string;
}

/**
 * Pantallas de bienvenida: diapositivas a pantalla completa que se pasan deslizando,
 * con los puntos de avance y los botones Omitir, Siguiente y Empezar. Con `storage-key`
 * se recuerda que ya se vieron y no vuelven a salir (`reset()` las muestra otra vez).
 * Con teclado: ← → cambian de diapositiva y Esc omite.
 */
@Component({
  tag: 'sami-onboarding',
  styleUrl: 'onboarding.scss',
})
export class Onboarding {
  @Element() host: HTMLElement;

  /** Diapositivas: JSON o array de `{ title, text?, icon?, image?, alt? }`. */
  @Prop() slides: string | OnboardingSlide[] = [];

  /** Abierta. Con `storage-key`, se abre sola la primera vez. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Clave en localStorage para no repetir las pantallas. */
  @Prop() storageKey?: string;

  /** Texto del último botón. */
  @Prop() doneLabel?: string;

  /** Se emite al terminar: `{ skipped }`. */
  @Event() samiDone: EventEmitter<{ skipped: boolean }>;

  /** Se emite al cambiar de diapositiva: `{ index }`. */
  @Event() samiSlide: EventEmitter<{ index: number }>;

  @State() index = 0;

  private uid = uniqueId('sami-onb');
  private dialogEl?: HTMLDialogElement;
  private track?: HTMLElement;
  private offBack?: () => void;
  private scrollTimer?: number;
  private skipped = true;

  componentWillLoad() {
    if (this.storageKey && !this.open && !this.seen()) this.open = true;
  }

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    unlockScroll(this);
    if (this.offBack) this.offBack();
  }

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      this.index = 0;
      this.skipped = true;
      openDialog(dlg);
      lockScroll(this);
      this.offBack = onBackButton(() => {
        if (this.index > 0) this.go(this.index - 1);
        else this.finish(true);
      }, 100);
      requestAnimationFrame(() => this.scrollToIndex(0, false));
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Muestra las pantallas. */
  @Method()
  async present() {
    this.open = true;
  }

  /** Olvida que se vieron (vuelven a salir con `storage-key`). */
  @Method()
  async reset() {
    if (!this.storageKey) return;
    try {
      localStorage.removeItem(this.storageKey);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  private list(): OnboardingSlide[] {
    const l = parseJson<OnboardingSlide[]>(this.slides, []);
    return Array.isArray(l) ? l.filter(s => s && s.title) : [];
  }

  private seen(): boolean {
    try {
      return !!this.storageKey && localStorage.getItem(this.storageKey) === '1';
    } catch (e) {
      return false;
    }
  }

  private finish(skipped: boolean) {
    this.skipped = skipped;
    if (this.storageKey) {
      try {
        localStorage.setItem(this.storageKey, '1');
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.open = false;
  }

  private onNativeClose = () => {
    unlockScroll(this);
    if (this.offBack) this.offBack();
    this.offBack = undefined;
    if (this.open) {
      // Esc
      this.open = false;
      if (this.storageKey) this.finish(true);
    }
    this.samiDone.emit({ skipped: this.skipped });
  };

  private scrollToIndex(i: number, smooth = true) {
    const tr = this.track;
    if (!tr) return;
    const left = i * tr.clientWidth * (document.documentElement.dir === 'rtl' ? -1 : 1);
    if (typeof tr.scrollTo === 'function') tr.scrollTo({ left, behavior: smooth && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
    else tr.scrollLeft = left;
  }

  private go(i: number) {
    const n = this.list().length;
    const next = Math.max(0, Math.min(n - 1, i));
    if (next === this.index) return;
    this.index = next;
    haptic('selection');
    this.scrollToIndex(next);
    this.samiSlide.emit({ index: next });
  }

  private onScroll = () => {
    window.clearTimeout(this.scrollTimer);
    this.scrollTimer = window.setTimeout(() => {
      const tr = this.track;
      if (!tr || !tr.clientWidth) return;
      const i = Math.round(Math.abs(tr.scrollLeft) / tr.clientWidth);
      if (i !== this.index) {
        this.index = i;
        this.samiSlide.emit({ index: i });
      }
    }, 90);
  };

  private onKey = (ev: KeyboardEvent) => {
    const rtl = document.documentElement.dir === 'rtl';
    if (ev.key === 'ArrowRight') this.go(this.index + (rtl ? -1 : 1));
    else if (ev.key === 'ArrowLeft') this.go(this.index + (rtl ? 1 : -1));
  };

  render() {
    const slides = this.list();
    const last = this.index >= slides.length - 1;
    return (
      <Host>
        <dialog ref={el => (this.dialogEl = el as HTMLDialogElement)} class="sami-onb" aria-roledescription={t('onbRole')} aria-label={slides[this.index] ? slides[this.index].title : t('onbRole')} onClose={this.onNativeClose} onKeyDown={this.onKey}>
          <div class="sami-onb__top">
            {!last ? (
              <button type="button" class="sami-onb__skip" onClick={() => this.finish(true)}>
                {t('onbSkip')}
              </button>
            ) : null}
          </div>
          <div class="sami-onb__track" ref={el => (this.track = el)} onScroll={this.onScroll}>
            {slides.map((s, i) => {
              const img = s.image && safeUrl(s.image);
              return (
                <section class="sami-onb__slide" id={`${this.uid}-${i}`} aria-hidden={i === this.index ? undefined : 'true'} aria-label={t('onbSlide', { n: i + 1, total: slides.length })}>
                  <div class="sami-onb__art">{img ? <img src={img} alt={s.alt || ''} /> : <sami-icon name={s.icon || 'sparkles'} size={72} aria-hidden="true"></sami-icon>}</div>
                  <h2 class="sami-onb__title">{s.title}</h2>
                  {s.text ? <p class="sami-onb__text">{s.text}</p> : null}
                </section>
              );
            })}
          </div>
          <div class="sami-onb__foot">
            <div class="sami-onb__dots">
              {slides.map((_s, i) => (
                <button type="button" class={{ 'sami-onb__dot': true, 'is-on': i === this.index }} aria-label={t('onbGoTo', { n: i + 1 })} aria-current={i === this.index ? 'step' : undefined} onClick={() => this.go(i)}></button>
              ))}
            </div>
            <sami-button variant="primary" block icon-end={last ? undefined : 'arrow-right'} label={last ? this.doneLabel || t('onbStart') : t('next')} onClick={() => (last ? this.finish(false) : this.go(this.index + 1))}></sami-button>
          </div>
        </dialog>
      </Host>
    );
  }
}
