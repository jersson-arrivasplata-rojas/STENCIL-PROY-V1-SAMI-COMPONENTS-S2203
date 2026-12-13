import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { ValidationMode, shouldValidate, validationMode } from '../../../utils/validation';

interface Pt {
  x: number;
  y: number;
  p: number;
}

/**
 * Firma con el dedo, el lápiz o el ratón. El trazo se suaviza y su grosor sigue la
 * presión del lápiz. «Deshacer» quita el último trazo y «Limpiar» todo.
 * Alternativa accesible: «Escribir mi nombre» dibuja la firma con el nombre escrito
 * (para quien usa teclado o lector de pantalla). Se exporta como PNG o SVG y, con `name`,
 * se envía en formularios como imagen PNG (data URL). Con `required`, `sami-form` no se envía
 * sin firma (`checkValidity()` muestra el error).
 */
@Component({
  tag: 'sami-signature-pad',
  styleUrl: 'signature-pad.scss',
})
export class SignaturePad {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Alto del área de firma, en px. */
  @Prop() height: number = 180;

  /** Grosor base del trazo, en px. */
  @Prop() penWidth: number = 2.5;

  /** Nombre para formularios (PNG en data URL). */
  @Prop() name?: string;

  /** Obligatoria. */
  @Prop() required: boolean = false;

  /** Mensaje si es obligatoria y está vacía. Por defecto: «Firma para continuar». */
  @Prop() requiredMessage?: string;

  /**
   * Cómo se valida: `proactive` (el error se va al firmar) o `reactive` (solo al pedirlo).
   * Si se omite, se hereda del `sami-form` más cercano.
   */
  @Prop() validation?: ValidationMode;

  @Prop() disabled: boolean = false;

  /** Ayuda bajo el área. */
  @Prop() hint?: string;

  /** Se emite al terminar cada trazo, al deshacer o al limpiar: `{ empty }`. */
  @Event() samiChange: EventEmitter<{ empty: boolean }>;

  @State() strokes: Pt[][] = [];
  @State() typed = '';
  @State() typing = false;
  /** Error de obligatoria (tras validar). */
  @State() autoError?: string;

  /** Ya se validó una vez: desde entonces el modo proactivo valida en cada cambio. */
  private touched = false;

  private uid = uniqueId('sami-sign');
  private canvas?: HTMLCanvasElement;
  private wrap?: HTMLElement;
  private drawing?: Pt[];
  private pointerId?: number;
  private ro?: ResizeObserver;
  private hidden?: HTMLInputElement;

  componentDidLoad() {
    this.resize();
    if (typeof ResizeObserver !== 'undefined' && this.wrap) {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.wrap);
    }
  }

  disconnectedCallback() {
    if (this.ro) this.ro.disconnect();
  }

  /** Borra la firma. */
  @Method()
  async clear() {
    this.strokes = [];
    this.typed = '';
    this.changed();
  }

  /** Quita el último trazo. */
  @Method()
  async undo() {
    if (this.typed) this.typed = '';
    else this.strokes = this.strokes.slice(0, -1);
    this.changed();
  }

  /** No hay firma. */
  @Method()
  async isEmpty(): Promise<boolean> {
    return this.empty();
  }

  /** Valida ahora (obligatoria y vacía) y muestra el error si lo hay. Devuelve si es válida. */
  @Method()
  async checkValidity(): Promise<boolean> {
    this.touched = true;
    return this.validate();
  }

  /** Quita el error y vuelve al estado inicial. */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }

  private validate(): boolean {
    this.autoError = this.required && !this.disabled && this.empty() ? this.requiredMessage || t('signRequired') : undefined;
    return !this.autoError;
  }

  /** Imagen de la firma (PNG por defecto) en data URL, con fondo transparente. */
  @Method()
  async toDataUrl(type: string = 'image/png'): Promise<string> {
    return this.canvas && !this.empty() ? this.canvas.toDataURL(type) : '';
  }

  /** La firma como SVG (trazos vectoriales). */
  @Method()
  async toSvg(): Promise<string> {
    const w = this.canvas ? this.canvas.clientWidth : 0;
    const hgt = this.height;
    const paths = this.strokes
      .map(s => `<path d="${s.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="${this.penWidth}" stroke-linecap="round" stroke-linejoin="round"/>`)
      .join('');
    const text = this.typed ? `<text x="16" y="${Math.round(hgt * 0.62)}" font-family="cursive" font-size="${Math.round(hgt * 0.32)}" fill="currentColor">${this.typed.replace(/[<&"]/g, c => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]))}</text>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}" viewBox="0 0 ${w} ${hgt}">${paths}${text}</svg>`;
  }

  private empty() {
    return !this.strokes.length && !this.typed.trim();
  }

  private changed() {
    requestAnimationFrame(() => {
      this.redraw();
      this.syncInput();
    });
    this.samiChange.emit({ empty: this.empty() });
    if (shouldValidate(validationMode(this.host, this.validation), 'input', this.touched)) this.validate();
  }

  private syncInput() {
    if (!this.hidden) return;
    this.hidden.value = this.canvas && !this.empty() ? this.canvas.toDataURL('image/png') : '';
  }

  private ink(): string {
    return (this.canvas && getComputedStyle(this.canvas).color) || 'currentColor';
  }

  private resize() {
    const c = this.canvas;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.clientWidth || 300;
    c.width = Math.round(w * dpr);
    c.height = Math.round(this.height * dpr);
    this.redraw();
  }

  private redraw() {
    const c = this.canvas;
    const ctx = c && c.getContext && c.getContext('2d');
    if (!c || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = ctx.fillStyle = this.ink();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    this.strokes.forEach(s => this.drawStroke(ctx, s));
    if (this.drawing) this.drawStroke(ctx, this.drawing);
    if (this.typed.trim()) {
      ctx.font = `${Math.round(this.height * 0.32)}px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive`;
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(this.typed, 16, Math.round(this.height * 0.62), c.clientWidth - 32);
    }
  }

  /** Curvas entre puntos medios: un trazo suave aunque lleguen pocos eventos. */
  private drawStroke(ctx: CanvasRenderingContext2D, s: Pt[]) {
    if (!s.length) return;
    if (s.length === 1) {
      ctx.beginPath();
      ctx.arc(s[0].x, s[0].y, (this.penWidth * (0.6 + s[0].p)) / 2, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1];
      const b = s[i];
      const m0 = i > 1 ? { x: (s[i - 2].x + a.x) / 2, y: (s[i - 2].y + a.y) / 2 } : a;
      const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      ctx.lineWidth = this.penWidth * (0.6 + (a.p + b.p) / 2);
      ctx.beginPath();
      ctx.moveTo(m0.x, m0.y);
      ctx.quadraticCurveTo(a.x, a.y, i === s.length - 1 ? b.x : m1.x, i === s.length - 1 ? b.y : m1.y);
      ctx.stroke();
    }
  }

  private point(ev: PointerEvent): Pt {
    const r = this.canvas.getBoundingClientRect();
    // Ratón y dedo sin presión: 0.5; lápiz: su presión
    const p = ev.pointerType === 'pen' && ev.pressure > 0 ? ev.pressure : 0.5;
    return { x: ev.clientX - r.left, y: ev.clientY - r.top, p };
  }

  private onDown = (ev: PointerEvent) => {
    if (this.disabled || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    ev.preventDefault();
    this.pointerId = ev.pointerId;
    this.canvas.setPointerCapture?.(ev.pointerId);
    if (this.typed) this.typed = '';
    this.drawing = [this.point(ev)];
    this.redraw();
  };

  private onMove = (ev: PointerEvent) => {
    if (!this.drawing || ev.pointerId !== this.pointerId) return;
    ev.preventDefault();
    const evs = typeof ev.getCoalescedEvents === 'function' ? ev.getCoalescedEvents() : [ev];
    (evs.length ? evs : [ev]).forEach(e => this.drawing.push(this.point(e)));
    this.redraw();
  };

  private onUp = (ev: PointerEvent) => {
    if (!this.drawing || ev.pointerId !== this.pointerId) return;
    const s = this.drawing;
    this.drawing = undefined;
    this.pointerId = undefined;
    this.strokes = this.strokes.concat([s]);
    this.changed();
  };

  render() {
    const errId = this.autoError ? `${this.uid}-err` : undefined;
    const hintId = [this.hint ? `${this.uid}-hint` : '', errId || ''].filter(Boolean).join(' ') || undefined;
    const empty = this.empty();
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-sign': true, 'sami-field--invalid': !!this.autoError, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <span class="sami-field__label" id={`${this.uid}-label`}>
              {this.label}
              {this.required ? <span class="sami-sign__req" aria-hidden="true"> *</span> : null}
            </span>
          ) : null}
          <div class={{ 'sami-sign__pad': true, 'is-empty': empty }} ref={el => (this.wrap = el)} style={{ height: `${this.height}px` }}>
            <canvas
              ref={el => (this.canvas = el)}
              class="sami-sign__canvas"
              role="img"
              aria-labelledby={this.label ? `${this.uid}-label` : undefined}
              aria-label={this.label ? undefined : t('signLabel')}
              aria-describedby={hintId}
              aria-invalid={this.autoError ? 'true' : undefined}
              onPointerDown={this.onDown}
              onPointerMove={this.onMove}
              onPointerUp={this.onUp}
              onPointerCancel={this.onUp}
            ></canvas>
            <span class="sami-sign__line" aria-hidden="true"></span>
            {empty ? (
              <span class="sami-sign__placeholder" aria-hidden="true">
                {t('signHere')}
              </span>
            ) : null}
            <span class="sami-visually-hidden" role="status" aria-live="polite">
              {empty ? t('signEmpty') : t('signDone')}
            </span>
          </div>
          <div class="sami-sign__tools">
            <sami-button size="sm" variant="ghost" icon="undo" label={t('undo')} disabled={empty || this.disabled} onClick={() => this.undo()}></sami-button>
            <sami-button size="sm" variant="ghost" icon="eraser" label={t('clear')} disabled={empty || this.disabled} onClick={() => this.clear()}></sami-button>
            <sami-button size="sm" variant="ghost" icon="type" label={t('signType')} pressed={this.typing} disabled={this.disabled} onClick={() => (this.typing = !this.typing)}></sami-button>
          </div>
          {this.typing ? (
            <div class="sami-sign__typed">
              <label class="sami-field__label" htmlFor={`${this.uid}-typed`}>
                {t('signTypeLabel')}
              </label>
              <input
                id={`${this.uid}-typed`}
                class="sami-field__input"
                type="text"
                autoComplete="name"
                value={this.typed}
                disabled={this.disabled}
                onInput={(ev: Event) => {
                  this.typed = (ev.target as HTMLInputElement).value;
                  if (this.typed) this.strokes = [];
                  this.changed();
                }}
              />
            </div>
          ) : null}
          {this.hint ? (
            <p class="sami-field__hint" id={`${this.uid}-hint`}>
              {this.hint}
            </p>
          ) : null}
          {this.autoError ? (
            <p class="sami-field__error" id={errId}>
              {this.autoError}
            </p>
          ) : null}
          {this.name ? <input type="hidden" name={this.name} ref={el => (this.hidden = el)} required={this.required} /> : null}
        </div>
      </Host>
    );
  }
}
