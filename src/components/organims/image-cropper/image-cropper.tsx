import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface CropArea {
  /** Píxeles de la imagen (ya girada o volteada). */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipped: boolean;
}

type Handle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const parseRatio = (a: string): number => {
  if (!a || a === 'free') return 0;
  const m = /^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/.exec(String(a).trim());
  if (m) return Number(m[1]) / Number(m[2]);
  const n = Number(a);
  return n > 0 ? n : 0;
};

/**
 * Recortador de imágenes: arrastra el marco o sus tiradores para elegir la zona,
 * con proporción fija (1:1, 4:5, 16:9…) o libre, giro de 90°, volteo y restablecer.
 * Con teclado: flechas mueven el marco y Mayús + flechas cambian su tamaño.
 *
 * El resultado se obtiene con `toBlob()`, `toDataURL()` o `getCanvas()` (con
 * `output-width` para escalarlo). Las imágenes de otro dominio necesitan CORS.
 */
@Component({
  tag: 'sami-image-cropper',
  styleUrl: 'image-cropper.scss',
})
export class ImageCropper {
  @Element() el!: HTMLElement;

  /** Imagen que se recorta (URL, data URL o blob URL). */
  @Prop() src?: string;

  /** Descripción de la imagen (nombre accesible del recortador). */
  @Prop() alt: string = '';

  /** Proporción: `free`, `1:1`, `4:5`, `16:9`… */
  @Prop({ mutable: true }) aspect: string = 'free';

  /** Proporciones que se ofrecen en la barra (vacío: sin selector). */
  @Prop() aspects: string = 'free,1:1,4:5,16:9';

  /** Muestra los botones de girar, voltear y restablecer. */
  @Prop() toolbar: boolean = true;

  /** Alto del área de trabajo. */
  @Prop() height: string = '360px';

  /** Ancho del resultado en píxeles (0: el del recorte). */
  @Prop() outputWidth: number = 0;

  /** Formato del resultado. */
  @Prop() outputType: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg';

  /** Calidad (0–1) para JPEG y WebP. */
  @Prop() quality: number = 0.9;

  /** Tamaño mínimo del recorte en píxeles de la imagen. */
  @Prop() minSize: number = 32;

  /** Al soltar el marco, girar o cambiar la proporción. */
  @Event() samiChange: EventEmitter<CropArea>;

  /** Imagen cargada. */
  @Event() samiLoad: EventEmitter<{ width: number; height: number }>;

  @State() rect: Rect = { x: 0, y: 0, w: 0, h: 0 };
  @State() disp = { w: 0, h: 0, scale: 1, left: 0, top: 0 };
  @State() ready = false;
  @State() failed = false;
  @State() rotation = 0;
  @State() flipped = false;
  @State() live = '';

  private img?: HTMLImageElement;
  private work?: HTMLCanvasElement;
  private view?: HTMLCanvasElement;
  private stage?: HTMLElement;
  private ro?: ResizeObserver;
  private drag?: { handle: Handle; px: number; py: number; start: Rect; id: number };
  private id = uniqueId('sami-crop');

  @Watch('src')
  onSrc() {
    this.load();
  }

  @Watch('aspect')
  onAspect() {
    if (!this.ready) return;
    this.rect = this.initial();
    this.emit();
  }

  componentDidLoad() {
    if (typeof ResizeObserver !== 'undefined' && this.stage) {
      this.ro = new ResizeObserver(() => this.layout());
      this.ro.observe(this.stage);
    }
    this.load();
  }

  disconnectedCallback() {
    if (this.ro) this.ro.disconnect();
  }

  private load() {
    this.ready = false;
    this.failed = false;
    if (!this.src || typeof Image === 'undefined') return;
    const img = new Image();
    if (/^https?:/i.test(this.src) && typeof location !== 'undefined' && this.src.indexOf(location.origin) !== 0) img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.img = img;
      this.rotation = 0;
      this.flipped = false;
      this.buildWork();
      this.rect = this.initial();
      this.ready = true;
      this.layout();
      this.samiLoad.emit({ width: img.naturalWidth, height: img.naturalHeight });
      this.emit();
    };
    img.onerror = () => (this.failed = true);
    img.src = this.src;
  }

  /** Lienzo de trabajo: la imagen con el giro y el volteo aplicados. */
  private buildWork() {
    const img = this.img;
    if (!img) return;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const turned = this.rotation % 180 !== 0;
    const c = this.work || document.createElement('canvas');
    c.width = turned ? ih : iw;
    c.height = turned ? iw : ih;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((this.rotation * Math.PI) / 180);
    if (this.flipped) ctx.scale(-1, 1);
    ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
    this.work = c;
  }

  private layout() {
    const c = this.work;
    if (!c || !this.stage || !this.view) return;
    const sw = this.stage.clientWidth;
    const sh = this.stage.clientHeight;
    if (!sw || !sh) return;
    const scale = Math.min(sw / c.width, sh / c.height);
    const w = Math.round(c.width * scale);
    const hgt = Math.round(c.height * scale);
    const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
    this.view.width = Math.round(w * dpr);
    this.view.height = Math.round(hgt * dpr);
    this.view.style.width = `${w}px`;
    this.view.style.height = `${hgt}px`;
    const ctx = this.view.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(c, 0, 0, this.view.width, this.view.height);
    }
    this.disp = { w, h: hgt, scale, left: Math.round((sw - w) / 2), top: Math.round((sh - hgt) / 2) };
  }

  private ratio(): number {
    return parseRatio(this.aspect);
  }

  private bounds() {
    return { W: this.work ? this.work.width : 0, H: this.work ? this.work.height : 0 };
  }

  private initial(): Rect {
    const { W, H } = this.bounds();
    const r = this.ratio();
    let w = W * 0.8;
    let hh = H * 0.8;
    if (r) {
      if (w / hh > r) w = hh * r;
      else hh = w / r;
    }
    return { x: (W - w) / 2, y: (H - hh) / 2, w, h: hh };
  }

  private clamp(rc: Rect): Rect {
    const { W, H } = this.bounds();
    const min = Math.min(this.minSize, W, H);
    let { x, y, w, h: hh } = rc;
    w = Math.max(min, Math.min(w, W));
    hh = Math.max(min, Math.min(hh, H));
    x = Math.max(0, Math.min(x, W - w));
    y = Math.max(0, Math.min(y, H - hh));
    return { x, y, w, h: hh };
  }

  /** Cambia el tamaño desde un tirador manteniendo la proporción si la hay. */
  private resize(handle: Handle, s: Rect, dx: number, dy: number): Rect {
    const { W, H } = this.bounds();
    const r = this.ratio();
    const min = Math.min(this.minSize, W, H);
    let left = s.x;
    let top = s.y;
    let right = s.x + s.w;
    let bottom = s.y + s.h;
    if (handle.indexOf('w') >= 0) left = Math.min(right - min, Math.max(0, left + dx));
    if (handle.indexOf('e') >= 0) right = Math.max(left + min, Math.min(W, right + dx));
    if (handle.indexOf('n') >= 0) top = Math.min(bottom - min, Math.max(0, top + dy));
    if (handle.indexOf('s') >= 0) bottom = Math.max(top + min, Math.min(H, bottom + dy));
    let w = right - left;
    let hh = bottom - top;
    if (r) {
      const horizontalOnly = handle === 'e' || handle === 'w';
      const verticalOnly = handle === 'n' || handle === 's';
      if (horizontalOnly) hh = w / r;
      else if (verticalOnly) w = hh * r;
      else if (w / hh > r) w = hh * r;
      else hh = w / r;
      // Límites: si no cabe, se reduce manteniendo la proporción
      const cx = horizontalOnly ? null : handle.indexOf('w') >= 0 ? right : left;
      const cy = verticalOnly ? null : handle.indexOf('n') >= 0 ? bottom : top;
      let x = cx === null ? s.x + (s.w - w) / 2 : handle.indexOf('w') >= 0 ? right - w : left;
      let y = cy === null ? s.y + (s.h - hh) / 2 : handle.indexOf('n') >= 0 ? bottom - hh : top;
      if (horizontalOnly) x = handle === 'w' ? right - w : left;
      if (verticalOnly) y = handle === 'n' ? bottom - hh : top;
      const fit = Math.min(1, W / w, H / hh);
      w *= fit;
      hh *= fit;
      x = Math.max(0, Math.min(x, W - w));
      y = Math.max(0, Math.min(y, H - hh));
      return { x, y, w, h: hh };
    }
    return { x: left, y: top, w, h: hh };
  }

  private onDown = (handle: Handle) => (ev: PointerEvent) => {
    if (!this.ready || ev.button > 0) return;
    ev.preventDefault();
    ev.stopPropagation();
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
    this.drag = { handle, px: ev.clientX, py: ev.clientY, start: { ...this.rect }, id: ev.pointerId };
  };

  private onMove = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d || d.id !== ev.pointerId) return;
    const dx = (ev.clientX - d.px) / this.disp.scale;
    const dy = (ev.clientY - d.py) / this.disp.scale;
    this.rect = d.handle === 'move' ? this.clamp({ ...d.start, x: d.start.x + dx, y: d.start.y + dy }) : this.resize(d.handle, d.start, dx, dy);
  };

  private onUp = (ev: PointerEvent) => {
    if (!this.drag || this.drag.id !== ev.pointerId) return;
    this.drag = undefined;
    this.emit();
  };

  private onKey = (ev: KeyboardEvent) => {
    if (!this.ready) return;
    const { W, H } = this.bounds();
    const step = (ev.altKey ? 1 : Math.max(1, Math.round(Math.min(W, H) / 50)));
    const dx = ev.key === 'ArrowLeft' ? -step : ev.key === 'ArrowRight' ? step : 0;
    const dy = ev.key === 'ArrowUp' ? -step : ev.key === 'ArrowDown' ? step : 0;
    if (!dx && !dy) return;
    ev.preventDefault();
    const s = this.rect;
    this.rect = ev.shiftKey ? this.resize(dx ? 'e' : 's', s, dx, dy) : this.clamp({ ...s, x: s.x + dx, y: s.y + dy });
    this.emit();
  };

  private area(): CropArea {
    const r = this.rect;
    return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.w), height: Math.round(r.h), rotation: this.rotation, flipped: this.flipped };
  }

  private emit() {
    const a = this.area();
    this.live = t('cropSize', { w: a.width, h: a.height });
    this.samiChange.emit(a);
  }

  /** Gira 90° (o −90°). */
  @Method()
  async rotate(deg: number = 90) {
    if (!this.img) return;
    this.rotation = (((this.rotation + (deg >= 0 ? 90 : -90)) % 360) + 360) % 360;
    this.buildWork();
    this.rect = this.initial();
    this.layout();
    this.emit();
  }

  /** Voltea en horizontal. */
  @Method()
  async flip() {
    if (!this.img) return;
    this.flipped = !this.flipped;
    this.buildWork();
    const { W } = this.bounds();
    this.rect = { ...this.rect, x: W - this.rect.x - this.rect.w };
    this.layout();
    this.emit();
  }

  /** Quita el giro, el volteo y vuelve al marco inicial. */
  @Method()
  async reset() {
    if (!this.img) return;
    this.rotation = 0;
    this.flipped = false;
    this.buildWork();
    this.rect = this.initial();
    this.layout();
    this.emit();
  }

  /** Zona recortada actual. */
  @Method()
  async getCropArea(): Promise<CropArea> {
    return this.area();
  }

  /** Lienzo con el recorte (escalado a `output-width` si se indica). */
  @Method()
  async getCanvas(): Promise<HTMLCanvasElement | null> {
    if (!this.work) return null;
    const a = this.area();
    const outW = this.outputWidth > 0 ? Math.round(this.outputWidth) : a.width;
    // Con proporción fija se usa la exacta (el área en píxeles enteros puede desviarse en 1 px)
    const r = this.ratio();
    const outH = Math.max(1, Math.round(r > 0 ? outW / r : (outW * a.height) / a.width));
    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    if (this.outputType === 'image/jpeg') {
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this.work, a.x, a.y, a.width, a.height, 0, 0, outW, outH);
    return c;
  }

  /** Recorte como Blob. */
  @Method()
  async toBlob(type?: string, quality?: number): Promise<Blob | null> {
    const c = await this.getCanvas();
    if (!c) return null;
    return new Promise(res => c.toBlob(b => res(b), type || this.outputType, quality ?? this.quality));
  }

  /** Recorte como data URL. */
  @Method()
  async toDataURL(type?: string, quality?: number): Promise<string> {
    const c = await this.getCanvas();
    return c ? c.toDataURL(type || this.outputType, quality ?? this.quality) : '';
  }

  private aspectOptions() {
    return String(this.aspects || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(v => ({ value: v, label: v === 'free' ? t('cropFree') : v }));
  }

  render() {
    const { scale, left, top } = this.disp;
    const r = this.rect;
    const box = { left: `${left + r.x * scale}px`, top: `${top + r.y * scale}px`, width: `${r.w * scale}px`, height: `${r.h * scale}px` };
    const handles: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
    const a = this.area();
    const opts = this.aspectOptions();
    return (
      <Host>
        <div class="sami-crop">
          {this.toolbar || opts.length ? (
            <div class="sami-crop__bar" role="toolbar" aria-label={t('cropTools')}>
              {opts.length ? <sami-segmented size="sm" label={t('cropAspect')} value={this.aspect} options={opts} onSamiChange={(ev: CustomEvent<string>) => (this.aspect = ev.detail)}></sami-segmented> : null}
              {this.toolbar ? (
                <span class="sami-crop__tools">
                  <sami-button size="sm" variant="ghost" icon="rotate-ccw" iconOnly label={t('rotateLeft')} disabled={!this.ready} onClick={() => this.rotate(-90)}></sami-button>
                  <sami-button size="sm" variant="ghost" icon="rotate-cw" iconOnly label={t('rotateRight')} disabled={!this.ready} onClick={() => this.rotate(90)}></sami-button>
                  <sami-button size="sm" variant="ghost" icon="flip-horizontal" iconOnly label={t('flipHorizontal')} disabled={!this.ready} onClick={() => this.flip()}></sami-button>
                  <sami-button size="sm" variant="ghost" icon="refresh" iconOnly label={t('reset')} disabled={!this.ready} onClick={() => this.reset()}></sami-button>
                </span>
              ) : null}
            </div>
          ) : null}
          <div class="sami-crop__stage" ref={el => (this.stage = el as HTMLElement)} style={{ height: this.height }} onPointerMove={this.onMove} onPointerUp={this.onUp} onPointerCancel={this.onUp}>
            <canvas class="sami-crop__view" ref={el => (this.view = el as HTMLCanvasElement)} style={{ left: `${left}px`, top: `${top}px` }} aria-hidden="true"></canvas>
            {this.ready ? (
              <div
                class="sami-crop__box"
                style={box}
                tabindex="0"
                role="group"
                aria-label={t('cropArea', { name: this.alt || t('image') })}
                aria-describedby={`${this.id}-hint`}
                onPointerDown={this.onDown('move')}
                onKeyDown={this.onKey}
              >
                <span class="sami-crop__grid" aria-hidden="true"></span>
                <span class="sami-crop__size" aria-hidden="true">
                  {a.width} × {a.height}
                </span>
                {handles.map(hd => (
                  <span class={`sami-crop__handle sami-crop__handle--${hd}`} aria-hidden="true" onPointerDown={this.onDown(hd)}></span>
                ))}
              </div>
            ) : (
              <div class="sami-crop__empty">{this.failed ? t('imageError') : this.src ? <sami-spinner label={t('loading')}></sami-spinner> : t('cropNoImage')}</div>
            )}
          </div>
          <p class="sami-crop__hint" id={`${this.id}-hint`}>
            {t('cropHint')}
          </p>
          <div class="sami-visually-hidden" aria-live="polite">
            {this.live}
          </div>
        </div>
      </Host>
    );
  }
}
