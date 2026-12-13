import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

export interface ZoomImage {
  src: string;
  alt: string;
  /** Versión grande para la lupa y el visor (si no, `src`). */
  zoomSrc?: string;
  /** Miniatura (si no, `src`). */
  thumb?: string;
}

const MIN = 1;
const MAX = 6;

/**
 * Imagen de producto con lupa: al pasar el ratón amplía la zona bajo el cursor
 * y el botón «Ampliar» (o un clic) abre un visor a pantalla completa con zoom
 * (rueda, botones, doble clic, + / −), arrastre para moverse y flechas para
 * cambiar de foto. Con varias imágenes muestra miniaturas debajo o al lado.
 */
@Component({
  tag: 'sami-image-zoom',
  styleUrl: 'image-zoom.scss',
})
export class ImageZoom {
  @Element() el!: HTMLElement;

  /** Imagen única (si no se usa `images`). */
  @Prop() src?: string;

  /** Texto alternativo de la imagen única. */
  @Prop() alt: string = '';

  /** Versión grande de la imagen única. */
  @Prop() zoomSrc?: string;

  /** Varias imágenes: array o JSON `[{src, alt, zoomSrc?, thumb?}]`. */
  @Prop() images: string | ZoomImage[] = [];

  /** Aumento de la lupa al pasar el ratón (0 la desactiva). */
  @Prop() zoom: number = 2.5;

  /** Proporción del marco principal. */
  @Prop() ratio: string = '1 / 1';

  /** Posición de las miniaturas. */
  @Prop() thumbs: 'bottom' | 'start' | 'none' = 'bottom';

  /** Etiqueta del conjunto (por ejemplo, el nombre del producto). */
  @Prop() label?: string;

  /** Imagen visible. */
  @Prop({ mutable: true }) index: number = 0;

  /** Cambio de imagen; detalle: índice. */
  @Event() samiChange: EventEmitter<number>;

  /** Visor abierto. */
  @Event() samiOpen: EventEmitter<number>;

  /** Visor cerrado. */
  @Event() samiClose: EventEmitter<void>;

  @State() lens = false;
  @State() lensPos = { x: 50, y: 50 };
  @State() open = false;
  @State() scale = 1;
  @State() pan = { x: 0, y: 0 };
  @State() dragging = false;

  private dialogEl?: HTMLDialogElement;
  private stageEl?: HTMLElement;
  private id = uniqueId('sami-zoom');
  private pointers = new Map<number, { x: number; y: number }>();
  private drag?: { x: number; y: number; px: number; py: number; moved: boolean };
  private pinch?: { d: number; scale: number };

  private list(): ZoomImage[] {
    const many = parseJson<ZoomImage[]>(this.images, []);
    if (many.length) return many;
    return this.src ? [{ src: this.src, alt: this.alt, zoomSrc: this.zoomSrc }] : [];
  }

  disconnectedCallback() {
    unlockScroll(this);
  }

  @Watch('index')
  onIndex(i: number, prev: number) {
    const n = this.list().length;
    if (n && (i < 0 || i >= n)) {
      this.index = Math.max(0, Math.min(i, n - 1));
      return;
    }
    if (i !== prev) {
      this.resetView();
      this.samiChange.emit(i);
    }
  }

  @Watch('open')
  onOpen(v: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (v && !isDialogOpen(dlg)) {
      openDialog(dlg, () => (this.open = false));
      lockScroll(this);
      this.samiOpen.emit(this.index);
    } else if (!v && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Abre el visor a pantalla completa (opcionalmente en otra imagen). */
  @Method()
  async show(index?: number) {
    if (!this.list().length) return;
    if (typeof index === 'number') this.index = index;
    this.resetView();
    this.open = true;
  }

  /** Cierra el visor. */
  @Method()
  async close() {
    this.open = false;
  }

  /** Fija el zoom del visor (1–6). */
  @Method()
  async setZoom(scale: number) {
    this.zoomTo(scale);
  }

  private resetView() {
    this.scale = 1;
    this.pan = { x: 0, y: 0 };
  }

  private step(d: number) {
    const n = this.list().length;
    if (n < 2) return;
    this.index = (this.index + d + n) % n;
  }

  /** Zoom manteniendo fijo el punto (cx, cy) relativo al centro del escenario. */
  private zoomTo(next: number, cx = 0, cy = 0) {
    const s = Math.max(MIN, Math.min(MAX, Math.round(next * 100) / 100));
    if (s === 1) {
      this.resetView();
      return;
    }
    const k = s / this.scale;
    this.scale = s;
    this.pan = this.bound({ x: cx - (cx - this.pan.x) * k, y: cy - (cy - this.pan.y) * k });
  }

  private bound(p: { x: number; y: number }) {
    const st = this.stageEl;
    if (!st) return p;
    const img = st.querySelector('img') as HTMLImageElement | null;
    const w = img ? img.offsetWidth : st.clientWidth;
    const hh = img ? img.offsetHeight : st.clientHeight;
    const mx = Math.max(0, (w * this.scale - st.clientWidth) / 2);
    const my = Math.max(0, (hh * this.scale - st.clientHeight) / 2);
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  }

  private center(ev: { clientX: number; clientY: number }) {
    const r = this.stageEl!.getBoundingClientRect();
    return { x: ev.clientX - r.left - r.width / 2, y: ev.clientY - r.top - r.height / 2 };
  }

  /* —— Lupa en la imagen principal —— */
  private onLensMove = (ev: PointerEvent) => {
    if (ev.pointerType !== 'mouse' || !(this.zoom > 1)) return;
    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * 100;
    const y = ((ev.clientY - r.top) / r.height) * 100;
    this.lensPos = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
    this.lens = true;
  };

  /* —— Visor: rueda, arrastre, pellizco, doble clic —— */
  private onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    const c = this.center(ev);
    this.zoomTo(this.scale * (ev.deltaY < 0 ? 1.2 : 1 / 1.2), c.x, c.y);
  };

  private onDown = (ev: PointerEvent) => {
    if (ev.button > 0) return;
    this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    if (this.pointers.size === 2) {
      const [a, b] = Array.from(this.pointers.values());
      this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), scale: this.scale };
      this.drag = undefined;
    } else {
      this.drag = { x: ev.clientX, y: ev.clientY, px: this.pan.x, py: this.pan.y, moved: false };
    }
  };

  private onMove = (ev: PointerEvent) => {
    if (!this.pointers.has(ev.pointerId)) return;
    this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (this.pinch && this.pointers.size === 2) {
      const [a, b] = Array.from(this.pointers.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      this.zoomTo((this.pinch.scale * d) / (this.pinch.d || 1));
      return;
    }
    const dr = this.drag;
    if (!dr) return;
    const dx = ev.clientX - dr.x;
    const dy = ev.clientY - dr.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) dr.moved = true;
    if (this.scale > 1) {
      this.dragging = true;
      this.pan = this.bound({ x: dr.px + dx, y: dr.py + dy });
    }
  };

  private onUp = (ev: PointerEvent) => {
    const dr = this.drag;
    this.pointers.delete(ev.pointerId);
    if (this.pointers.size < 2) this.pinch = undefined;
    this.dragging = false;
    if (!dr) return;
    this.drag = undefined;
    // Deslizar con la imagen sin ampliar cambia de foto
    const dx = ev.clientX - dr.x;
    if (this.scale === 1 && dr.moved && Math.abs(dx) > 60 && ev.pointerType !== 'mouse') this.step(dx < 0 ? 1 : -1);
  };

  private onDbl = (ev: MouseEvent) => {
    const c = this.center(ev);
    this.zoomTo(this.scale > 1 ? 1 : 2.5, c.x, c.y);
  };

  private onKey = (ev: KeyboardEvent) => {
    const k = ev.key;
    const panStep = 60;
    if (k === '+' || k === '=') this.zoomTo(this.scale * 1.25);
    else if (k === '-' || k === '_') this.zoomTo(this.scale / 1.25);
    else if (k === '0') this.resetView();
    else if (this.scale > 1 && k.indexOf('Arrow') === 0) {
      const dx = k === 'ArrowLeft' ? panStep : k === 'ArrowRight' ? -panStep : 0;
      const dy = k === 'ArrowUp' ? panStep : k === 'ArrowDown' ? -panStep : 0;
      this.pan = this.bound({ x: this.pan.x + dx, y: this.pan.y + dy });
    } else if (k === 'ArrowRight') this.step(1);
    else if (k === 'ArrowLeft') this.step(-1);
    else return;
    ev.preventDefault();
  };

  private onNativeClose = () => {
    unlockScroll(this);
    this.resetView();
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  private onThumbKey = (ev: KeyboardEvent) => {
    const n = this.list().length;
    let i = this.index;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') i = (i + 1) % n;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') i = (i - 1 + n) % n;
    else if (ev.key === 'Home') i = 0;
    else if (ev.key === 'End') i = n - 1;
    else return;
    ev.preventDefault();
    this.index = i;
    const btn = this.el.querySelectorAll<HTMLElement>('.sami-zoom__thumb')[i];
    if (btn) btn.focus();
  };

  render() {
    const list = this.list();
    const cur = list[this.index] || list[0];
    const many = list.length > 1;
    const big = cur ? cur.zoomSrc || cur.src : '';
    const pct = Math.round(this.scale * 100);
    return (
      <Host>
        <div class={{ 'sami-zoom': true, [`sami-zoom--thumbs-${this.thumbs}`]: many && this.thumbs !== 'none' }} role="group" aria-label={this.label}>
          <div class="sami-zoom__main" style={{ aspectRatio: this.ratio }}>
            {cur ? (
              <button
                type="button"
                class={{ 'sami-zoom__frame': true, 'is-lens': this.lens }}
                aria-label={t('enlargeImage', { name: cur.alt })}
                onClick={() => this.show()}
                onPointerMove={this.onLensMove}
                onPointerLeave={() => (this.lens = false)}
              >
                <img src={cur.src} alt={cur.alt} decoding="async" />
                {this.zoom > 1 ? (
                  <span
                    class="sami-zoom__lens"
                    aria-hidden="true"
                    style={{ backgroundImage: `url("${big}")`, backgroundSize: `${this.zoom * 100}%`, backgroundPosition: `${this.lensPos.x}% ${this.lensPos.y}%` }}
                  ></span>
                ) : null}
              </button>
            ) : (
              <div class="sami-zoom__empty">
                <sami-icon name="image" size={32}></sami-icon>
              </div>
            )}
            {cur ? (
              <span class="sami-zoom__corner">
                <sami-button size="sm" variant="secondary" icon="maximize" iconOnly label={t('fullscreen')} onClick={() => this.show()}></sami-button>
              </span>
            ) : null}
            {many ? (
              <span class="sami-zoom__count" aria-hidden="true">
                {this.index + 1}/{list.length}
              </span>
            ) : null}
          </div>
          {many && this.thumbs !== 'none' ? (
            <div class="sami-zoom__thumbs" role="toolbar" aria-label={t('imageThumbnails')} aria-orientation={this.thumbs === 'start' ? 'vertical' : 'horizontal'}>
              {list.map((img, i) => (
                <button
                  type="button"
                  class={{ 'sami-zoom__thumb': true, 'is-active': i === this.index }}
                  aria-pressed={i === this.index ? 'true' : 'false'}
                  aria-label={t('showImage', { n: i + 1, name: img.alt })}
                  tabindex={i === this.index ? '0' : '-1'}
                  onClick={() => (this.index = i)}
                  onKeyDown={this.onThumbKey}
                >
                  <img src={img.thumb || img.src} alt="" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class="sami-zoom-viewer"
          aria-labelledby={`${this.id}-title`}
          onClose={this.onNativeClose}
          onKeyDown={this.onKey}
        >
          <div class="sami-zoom-viewer__bar">
            <span class="sami-zoom-viewer__title" id={`${this.id}-title`}>
              {cur ? cur.alt : ''}
              {many ? <span class="sami-zoom-viewer__count"> · {t('imageOf', { n: this.index + 1, total: list.length })}</span> : null}
            </span>
            <span class="sami-zoom-viewer__tools">
              <button type="button" class="sami-zoom-viewer__btn" aria-label={t('zoomOut')} disabled={this.scale <= MIN} onClick={() => this.zoomTo(this.scale / 1.25)}>
                <sami-icon name="zoom-out" size={20}></sami-icon>
              </button>
              <button type="button" class="sami-zoom-viewer__pct" aria-label={t('zoomReset')} onClick={() => this.resetView()}>
                <span aria-live="polite">{pct}%</span>
              </button>
              <button type="button" class="sami-zoom-viewer__btn" aria-label={t('zoomIn')} disabled={this.scale >= MAX} onClick={() => this.zoomTo(this.scale * 1.25)}>
                <sami-icon name="zoom-in" size={20}></sami-icon>
              </button>
              <button type="button" class="sami-zoom-viewer__btn" aria-label={t('close')} onClick={() => (this.open = false)}>
                <sami-icon name="x" size={20}></sami-icon>
              </button>
            </span>
          </div>
          <div
            class={{ 'sami-zoom-viewer__stage': true, 'is-zoomed': this.scale > 1, 'is-dragging': this.dragging }}
            ref={el => (this.stageEl = el as HTMLElement)}
            onWheel={this.onWheel}
            onPointerDown={this.onDown}
            onPointerMove={this.onMove}
            onPointerUp={this.onUp}
            onPointerCancel={this.onUp}
            onDblClick={this.onDbl}
          >
            {cur && this.open ? (
              <img
                key={big}
                src={big}
                alt={cur.alt}
                draggable={false}
                style={{ transform: `translate(${this.pan.x}px, ${this.pan.y}px) scale(${this.scale})` }}
              />
            ) : null}
          </div>
          {many ? (
            <button type="button" class="sami-zoom-viewer__btn sami-zoom-viewer__prev" aria-label={t('previousImage')} onClick={() => this.step(-1)}>
              <sami-icon name="chevron-left" size={24}></sami-icon>
            </button>
          ) : null}
          {many ? (
            <button type="button" class="sami-zoom-viewer__btn sami-zoom-viewer__next" aria-label={t('nextImage')} onClick={() => this.step(1)}>
              <sami-icon name="chevron-right" size={24}></sami-icon>
            </button>
          ) : null}
          <p class="sami-zoom-viewer__hint">{t('zoomHint')}</p>
        </dialog>
      </Host>
    );
  }
}
