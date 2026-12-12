import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { confirmDialog } from '../../../utils/dialogs';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export type WbTool = 'select' | 'hand' | 'pen' | 'rect' | 'ellipse' | 'diamond' | 'arrow' | 'line' | 'text' | 'note' | 'eraser';
export type WbType = 'rect' | 'ellipse' | 'diamond' | 'line' | 'arrow' | 'path' | 'text' | 'note';

export interface WbElement {
  id: string;
  type: WbType;
  /** Posición (en líneas y flechas, el punto inicial). */
  x: number;
  y: number;
  /** Tamaño (en líneas y flechas, el desplazamiento hasta el punto final; puede ser negativo). */
  w: number;
  h: number;
  /** Trazo a mano: puntos absolutos [x0, y0, x1, y1…]. */
  points?: number[];
  /** Color del trazo (clave de la paleta o color CSS). */
  stroke: string;
  /** Relleno (clave de la paleta, color CSS o `none`). */
  fill: string;
  /** Grosor del trazo. */
  width: number;
  text?: string;
  fontSize?: number;
}

/** Paleta: claves → tokens de SAMI (así siguen el tema claro u oscuro). */
const STROKES: Record<string, string> = {
  ink: '--sami-ink',
  accent: '--sami-accent',
  danger: '--sami-danger-solid',
  success: '--sami-success-solid',
  warning: '--sami-warning-solid',
  info: '--sami-info-solid',
};
const FILLS: Record<string, string> = {
  surface: '--sami-surface',
  'accent-soft': '--sami-accent-soft',
  'success-soft': '--sami-success-soft',
  'warning-soft': '--sami-warning-soft',
  'danger-soft': '--sami-danger-soft',
  'info-soft': '--sami-info-soft',
};
const WIDTHS = [2, 4, 8];
const SIZES = [16, 22, 32];
const TOOLS: Array<{ tool: WbTool; icon: string; key: string }> = [
  { tool: 'select', icon: 'mouse-pointer', key: 'V' },
  { tool: 'hand', icon: 'hand', key: 'H' },
  { tool: 'pen', icon: 'pencil', key: 'P' },
  { tool: 'rect', icon: 'square', key: 'R' },
  { tool: 'ellipse', icon: 'circle', key: 'O' },
  { tool: 'diamond', icon: 'diamond', key: 'D' },
  { tool: 'arrow', icon: 'arrow-right', key: 'A' },
  { tool: 'line', icon: 'minus', key: 'L' },
  { tool: 'text', icon: 'type', key: 'T' },
  { tool: 'note', icon: 'sticky-note', key: 'N' },
  { tool: 'eraser', icon: 'eraser', key: 'E' },
];
const KEYMAP: Record<string, WbTool> = TOOLS.reduce((m, x) => ({ ...m, [x.key.toLowerCase()]: x.tool }), {});

function color(key: string, map: Record<string, string>): string {
  if (!key || key === 'none') return 'none';
  return map[key] ? `var(${map[key]})` : key;
}

/** Caja que ocupa un elemento (normalizada). */
function bounds(e: WbElement): { x: number; y: number; w: number; h: number } {
  if (e.type === 'path' && e.points && e.points.length) {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (let i = 0; i < e.points.length; i += 2) {
      x0 = Math.min(x0, e.points[i]);
      x1 = Math.max(x1, e.points[i]);
      y0 = Math.min(y0, e.points[i + 1]);
      y1 = Math.max(y1, e.points[i + 1]);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  return { x: Math.min(e.x, e.x + e.w), y: Math.min(e.y, e.y + e.h), w: Math.abs(e.w), h: Math.abs(e.h) };
}

/** Parte el texto en líneas que caben en `max` px (aproximado: 0,56 em por carácter). */
function wrapText(text: string, max: number, size: number): string[] {
  const per = Math.max(1, Math.floor(max / (size * 0.56)));
  const out: string[] = [];
  String(text || '')
    .split('\n')
    .forEach(par => {
      let line = '';
      par.split(' ').forEach(word => {
        while (word.length > per) {
          if (line) {
            out.push(line);
            line = '';
          }
          out.push(word.slice(0, per));
          word = word.slice(per);
        }
        const next = line ? `${line} ${word}` : word;
        if (next.length > per) {
          out.push(line);
          line = word;
        } else line = next;
      });
      out.push(line);
    });
  return out;
}

function smooth(p: number[]): string {
  if (p.length < 4) return p.length === 2 ? `M${p[0]} ${p[1]} l0.1 0` : '';
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) {
    const mx = (p[i] + p[i + 2]) / 2;
    const my = (p[i + 1] + p[i + 3]) / 2;
    d += ` Q${p[i]} ${p[i + 1]} ${mx} ${my}`;
  }
  return d + ` L${p[p.length - 2]} ${p[p.length - 1]}`;
}

/**
 * Pizarra para dibujar y organizar ideas: selección, mano, lápiz,
 * rectángulo, elipse, rombo, flecha, línea, texto, notas adhesivas y borrador;
 * colores y grosores de SAMI (siguen el tema), mover y redimensionar, zoom
 * con la rueda (Ctrl) o los botones, deshacer y rehacer, duplicar, atajos de
 * teclado, guardado automático (`storage-key`) y exportación a PNG, SVG y
 * JSON. Con teclado: la letra de cada herramienta e Intro crea la forma en el
 * centro; flechas mueven lo elegido.
 */
@Component({
  tag: 'sami-whiteboard',
  styleUrl: 'whiteboard.scss',
})
export class Whiteboard {
  @Element() el: HTMLElement;

  /** Elementos iniciales (array o JSON). */
  @Prop() value: string | WbElement[] = [];

  /** Guarda y recupera el dibujo en `localStorage`. */
  @Prop() storageKey?: string;

  /** Alto del área de dibujo. */
  @Prop() height: string = '560px';

  /** Solo ver (desplazar y acercar). */
  @Prop({ reflect: true }) readonly: boolean = false;

  /** Muestra la cuadrícula de puntos. */
  @Prop({ mutable: true }) grid: boolean = true;

  /** Nombre del archivo al exportar. */
  @Prop() filename: string = 'pizarra';

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Al cambiar el dibujo. */
  @Event() samiChange: EventEmitter<{ elements: WbElement[] }>;

  @State() elements: WbElement[] = [];
  @State() selected: string[] = [];
  @State() tool: WbTool = 'select';
  @State() view = { x: 0, y: 0, z: 1 };
  @State() strokeKey = 'ink';
  @State() fillKey = 'none';
  @State() strokeWidth = 2;
  @State() fontSize = 22;
  @State() editing?: string;
  @State() editText = '';
  @State() marquee?: { x: number; y: number; w: number; h: number };
  @State() spaceHand = false;
  @State() notice = '';
  @State() past: WbElement[][] = [];
  @State() future: WbElement[][] = [];

  private id = uniqueId('sami-wb');
  private svg?: SVGSVGElement;
  private drag: any = null;
  private saveTimer?: number;

  @Watch('value')
  onValue() {
    this.elements = parseJson<WbElement[]>(this.value, []);
  }

  componentWillLoad() {
    let els = parseJson<WbElement[]>(this.value, []);
    if (this.storageKey) {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (raw) els = JSON.parse(raw);
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.elements = els;
  }

  componentDidLoad() {
    this.svg?.addEventListener('wheel', this.onWheel, { passive: false });
    if (this.elements.length) requestAnimationFrame(() => this.zoomToFit(false));
  }

  disconnectedCallback() {
    this.svg?.removeEventListener('wheel', this.onWheel);
  }

  // ------------------------------------------------------------ API pública

  /** Elementos actuales. */
  @Method()
  async getElements(): Promise<WbElement[]> {
    return this.elements.map(e => ({ ...e }));
  }

  /** Sustituye el dibujo (se puede deshacer). */
  @Method()
  async setElements(elements: WbElement[]) {
    this.commit(elements.map(e => ({ ...e })));
  }

  /** Borra todo (se puede deshacer). */
  @Method()
  async clear() {
    this.commit([]);
    this.selected = [];
    this.announce(t('wbCleared'));
  }

  /** Encaja todo el dibujo en la vista. */
  @Method()
  async zoomToFit(animate = true) {
    void animate;
    const r = this.el.querySelector('.sami-wb__stage')?.getBoundingClientRect();
    if (!r || !this.elements.length) {
      this.view = { x: 0, y: 0, z: 1 };
      return;
    }
    const b = this.contentBounds();
    const z = Math.min(2, Math.max(0.2, Math.min((r.width - 64) / Math.max(1, b.w), (r.height - 64) / Math.max(1, b.h))));
    this.view = { z, x: r.width / 2 - (b.x + b.w / 2) * z, y: r.height / 2 - (b.y + b.h / 2) * z };
  }

  /** Dibujo en SVG (colores ya resueltos). */
  @Method()
  async exportSvg(): Promise<string> {
    const world = this.el.querySelector('.sami-wb__world') as SVGGElement;
    const b = this.contentBounds();
    const pad = 24;
    const css = getComputedStyle(this.el);
    const resolve = (s: string) => s.replace(/var\((--[a-z0-9-]+)\)/gi, (_, v) => css.getPropertyValue(v).trim() || '#000');
    const clone = world.cloneNode(true) as SVGGElement;
    clone.querySelectorAll('[data-ui]').forEach(n => n.remove());
    clone.removeAttribute('transform');
    clone.querySelectorAll('[style]').forEach(n => n.setAttribute('style', resolve(n.getAttribute('style') || '')));
    const bg = css.getPropertyValue('--sami-surface').trim() || '#ffffff';
    const font = css.getPropertyValue('--sami-font').trim() || 'system-ui, sans-serif';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}" width="${Math.ceil(b.w + pad * 2)}" height="${Math.ceil(b.h + pad * 2)}" font-family="${font.replace(/"/g, "'")}"><rect x="${b.x - pad}" y="${b.y - pad}" width="${b.w + pad * 2}" height="${b.h + pad * 2}" fill="${bg}"/>${clone.innerHTML}</svg>`;
  }

  /** Dibujo en PNG. */
  @Method()
  async exportPng(scale = 2): Promise<Blob> {
    const svg = await this.exportSvg();
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('svg'));
      img.src = url;
    });
    const c = document.createElement('canvas');
    c.width = Math.ceil(img.width * scale);
    c.height = Math.ceil(img.height * scale);
    const ctx = c.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    return new Promise(res => c.toBlob(b => res(b!), 'image/png'));
  }

  // ---------------------------------------------------------------- estado

  private contentBounds() {
    const els = this.elements;
    if (!els.length) return { x: 0, y: 0, w: 1, h: 1 };
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    els.forEach(e => {
      const b = bounds(e);
      x0 = Math.min(x0, b.x);
      y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.w);
      y1 = Math.max(y1, b.y + b.h);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  private snapshot() {
    this.past = [...this.past.slice(-99), this.elements];
    this.future = [];
  }

  private commit(next: WbElement[], snap = true) {
    if (snap) this.snapshot();
    this.elements = next;
    this.changed();
  }

  private changed() {
    this.samiChange.emit({ elements: this.elements });
    if (!this.storageKey) return;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(this.storageKey!, JSON.stringify(this.elements));
      } catch (e) {
        /* sin almacenamiento */
      }
    }, 250);
  }

  private undo() {
    if (!this.past.length) return;
    this.future = [this.elements, ...this.future];
    this.elements = this.past[this.past.length - 1];
    this.past = this.past.slice(0, -1);
    this.selected = this.selected.filter(id => this.elements.some(e => e.id === id));
    this.changed();
    this.announce(t('wbUndone'));
  }

  private redo() {
    if (!this.future.length) return;
    this.past = [...this.past, this.elements];
    this.elements = this.future[0];
    this.future = this.future.slice(1);
    this.changed();
    this.announce(t('wbRedone'));
  }

  private announce(msg: string) {
    this.notice = '';
    requestAnimationFrame(() => (this.notice = msg));
  }

  private newId() {
    return `el-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  }

  private setTool(tool: WbTool) {
    this.tool = tool;
    if (tool !== 'select') this.selected = [];
    this.announce(t('wbTool_' + tool));
  }

  private world(ev: { clientX: number; clientY: number }) {
    const r = this.svg!.getBoundingClientRect();
    return { x: (ev.clientX - r.left - this.view.x) / this.view.z, y: (ev.clientY - r.top - this.view.y) / this.view.z };
  }

  private zoomAt(factor: number, cx?: number, cy?: number) {
    const r = this.svg!.getBoundingClientRect();
    const px = cx ?? r.width / 2;
    const py = cy ?? r.height / 2;
    const z = Math.min(4, Math.max(0.2, this.view.z * factor));
    const k = z / this.view.z;
    this.view = { z, x: px - (px - this.view.x) * k, y: py - (py - this.view.y) * k };
  }

  private onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    if (ev.ctrlKey || ev.metaKey) {
      const r = this.svg!.getBoundingClientRect();
      this.zoomAt(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
    } else this.view = { ...this.view, x: this.view.x - ev.deltaX, y: this.view.y - ev.deltaY };
  };

  // --------------------------------------------------------------- puntero

  private hitId(ev: Event): string | undefined {
    const n = (ev.target as Element)?.closest?.('[data-id]');
    return n ? n.getAttribute('data-id') || undefined : undefined;
  }

  private defaultsFor(type: WbType, x: number, y: number): WbElement {
    const base = { id: this.newId(), type, x, y, w: 0, h: 0, stroke: this.strokeKey, fill: this.fillKey, width: this.strokeWidth };
    if (type === 'note') return { ...base, w: 0, h: 0, fill: this.fillKey === 'none' ? 'warning-soft' : this.fillKey, stroke: 'ink', width: 1, text: '', fontSize: 16 };
    if (type === 'text') return { ...base, w: 10, h: this.fontSize * 1.3, fill: 'none', text: '', fontSize: this.fontSize };
    if (type === 'line' || type === 'arrow' || type === 'path') return { ...base, fill: 'none', points: type === 'path' ? [x, y] : undefined };
    return base;
  }

  private onDown = (ev: PointerEvent) => {
    if (this.editing) this.finishEdit();
    if (ev.button === 2) return;
    const p = this.world(ev);
    const handle = (ev.target as Element)?.closest?.('[data-handle]')?.getAttribute('data-handle');
    const hit = this.hitId(ev);
    this.svg!.setPointerCapture(ev.pointerId);
    (this.el.querySelector('.sami-wb__stage') as HTMLElement)?.focus({ preventScroll: true });

    if (this.tool === 'hand' || this.spaceHand || ev.button === 1 || (this.readonly && !hit)) {
      this.drag = { kind: 'pan', sx: ev.clientX, sy: ev.clientY, vx: this.view.x, vy: this.view.y };
      return;
    }
    if (this.readonly) return;

    if (this.tool === 'select') {
      if (handle && this.selected.length === 1) {
        this.snapshot();
        this.drag = { kind: 'resize', handle, id: this.selected[0], start: p, orig: { ...this.elements.find(e => e.id === this.selected[0])! } };
        return;
      }
      if (hit) {
        if (ev.shiftKey) this.selected = this.selected.includes(hit) ? this.selected.filter(i => i !== hit) : [...this.selected, hit];
        else if (!this.selected.includes(hit)) this.selected = [hit];
        this.snapshot();
        this.drag = { kind: 'move', start: p, orig: this.elements.filter(e => this.selected.includes(e.id)).map(e => ({ ...e, points: e.points ? [...e.points] : undefined })), moved: false };
        return;
      }
      if (!ev.shiftKey) this.selected = [];
      this.drag = { kind: 'marquee', start: p, base: [...this.selected] };
      return;
    }

    if (this.tool === 'eraser') {
      this.snapshot();
      this.drag = { kind: 'erase', removed: 0 };
      if (hit) this.erase(hit);
      return;
    }

    if (this.tool === 'text') {
      const e = this.defaultsFor('text', p.x, p.y - this.fontSize * 0.65);
      this.commit([...this.elements, e]);
      this.startEdit(e.id);
      return;
    }

    const type: WbType = this.tool === 'pen' ? 'path' : (this.tool as WbType);
    const e = this.defaultsFor(type, p.x, p.y);
    this.snapshot();
    this.elements = [...this.elements, e];
    this.drag = { kind: 'create', id: e.id, start: p, shift: false };
  };

  private onMove = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d) return;
    if (d.kind === 'pan') {
      this.view = { ...this.view, x: d.vx + ev.clientX - d.sx, y: d.vy + ev.clientY - d.sy };
      return;
    }
    const p = this.world(ev);
    if (d.kind === 'erase') {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const id = el?.closest?.('[data-id]')?.getAttribute('data-id');
      if (id && this.el.contains(el!)) this.erase(id);
      return;
    }
    if (d.kind === 'move') {
      const dx = p.x - d.start.x;
      const dy = p.y - d.start.y;
      d.moved = d.moved || Math.abs(dx) + Math.abs(dy) > 1;
      const byId: Record<string, WbElement> = {};
      d.orig.forEach((o: WbElement) => (byId[o.id] = o));
      this.elements = this.elements.map(e => {
        const o = byId[e.id];
        if (!o) return e;
        return { ...e, x: o.x + dx, y: o.y + dy, points: o.points ? o.points.map((v, i) => v + (i % 2 ? dy : dx)) : undefined };
      });
      return;
    }
    if (d.kind === 'resize') {
      const o: WbElement = d.orig;
      this.elements = this.elements.map(e => {
        if (e.id !== d.id) return e;
        if (o.type === 'line' || o.type === 'arrow') {
          if (d.handle === 'start') return { ...e, x: p.x, y: p.y, w: o.x + o.w - p.x, h: o.y + o.h - p.y };
          return { ...e, w: p.x - o.x, h: p.y - o.y };
        }
        const b = bounds(o);
        let w = Math.max(16, p.x - b.x);
        let hh = Math.max(16, p.y - b.y);
        if (ev.shiftKey && b.w && b.h) {
          const k = Math.max(w / b.w, hh / b.h);
          w = b.w * k;
          hh = b.h * k;
        }
        return { ...e, x: b.x, y: b.y, w, h: hh };
      });
      return;
    }
    if (d.kind === 'marquee') {
      const x = Math.min(d.start.x, p.x);
      const y = Math.min(d.start.y, p.y);
      const m = { x, y, w: Math.abs(p.x - d.start.x), h: Math.abs(p.y - d.start.y) };
      this.marquee = m;
      const inside = this.elements
        .filter(e => {
          const b = bounds(e);
          return b.x >= m.x && b.y >= m.y && b.x + b.w <= m.x + m.w && b.y + b.h <= m.y + m.h;
        })
        .map(e => e.id);
      this.selected = Array.from(new Set([...d.base, ...inside]));
      return;
    }
    if (d.kind === 'create') {
      this.elements = this.elements.map(e => {
        if (e.id !== d.id) return e;
        if (e.type === 'path') return { ...e, points: [...(e.points || []), Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10] };
        let w = p.x - d.start.x;
        let hh = p.y - d.start.y;
        if (ev.shiftKey) {
          if (e.type === 'line' || e.type === 'arrow') {
            const a = Math.round(Math.atan2(hh, w) / (Math.PI / 4)) * (Math.PI / 4);
            const len = Math.hypot(w, hh);
            w = Math.cos(a) * len;
            hh = Math.sin(a) * len;
          } else {
            const s = Math.max(Math.abs(w), Math.abs(hh));
            w = Math.sign(w || 1) * s;
            hh = Math.sign(hh || 1) * s;
          }
        }
        if (e.type === 'line' || e.type === 'arrow') return { ...e, w, h: hh };
        return { ...e, x: Math.min(d.start.x, d.start.x + w), y: Math.min(d.start.y, d.start.y + hh), w: Math.abs(w), h: Math.abs(hh) };
      });
    }
  };

  private onUp = (ev: PointerEvent) => {
    const d = this.drag;
    this.drag = null;
    try {
      this.svg?.releasePointerCapture(ev.pointerId);
    } catch (e) {
      /* ya liberado */
    }
    if (!d) return;
    if (d.kind === 'marquee') {
      this.marquee = undefined;
      if (this.selected.length) this.announce(t('wbSelected', { n: this.selected.length }));
      return;
    }
    if (d.kind === 'move') {
      if (!d.moved) this.past = this.past.slice(0, -1);
      else this.changed();
      return;
    }
    if (d.kind === 'resize' || d.kind === 'erase') {
      this.changed();
      return;
    }
    if (d.kind === 'create') {
      let created: WbElement | undefined;
      this.elements = this.elements.map(e => {
        if (e.id !== d.id) return e;
        let n = e;
        const tiny = e.type === 'path' ? (e.points || []).length < 4 : Math.abs(e.w) < 4 && Math.abs(e.h) < 4;
        if (tiny && e.type !== 'path') {
          if (e.type === 'line' || e.type === 'arrow') n = { ...e, w: 120, h: 0 };
          else if (e.type === 'note') n = { ...e, x: e.x - 80, y: e.y - 80, w: 160, h: 160 };
          else n = { ...e, x: e.x - 60, y: e.y - 40, w: 120, h: 80 };
        }
        if (e.type === 'path' && e.points) {
          const b = bounds(e);
          n = { ...e, x: b.x, y: b.y, w: b.w, h: b.h };
        }
        created = n;
        return n;
      });
      this.changed();
      if (created) {
        this.announce(t('wbCreated', { type: t('wbType_' + created.type) }));
        if (created.type !== 'path') {
          this.tool = 'select';
          this.selected = [created.id];
        }
        if (created.type === 'note') this.startEdit(created.id);
      }
    }
  };

  private erase(id: string) {
    if (!this.elements.some(e => e.id === id)) return;
    this.elements = this.elements.filter(e => e.id !== id);
    this.drag && (this.drag.removed += 1);
    this.announce(t('wbDeleted', { n: 1 }));
  }

  // ----------------------------------------------------------------- texto

  private startEdit(id: string) {
    const e = this.elements.find(x => x.id === id);
    if (!e || e.type === 'line' || e.type === 'arrow' || e.type === 'path') return;
    this.editing = id;
    this.editText = e.text || '';
    requestAnimationFrame(() => {
      const ta = this.el.querySelector('.sami-wb__editor') as HTMLTextAreaElement;
      ta?.focus();
      ta?.select();
    });
  }

  private finishEdit() {
    const id = this.editing;
    if (!id) return;
    this.editing = undefined;
    const text = this.editText.replace(/\s+$/, '');
    const e = this.elements.find(x => x.id === id);
    if (!e) return;
    if (e.type === 'text' && !text) {
      this.commit(this.elements.filter(x => x.id !== id));
      this.selected = [];
      return;
    }
    if ((e.text || '') === text) return;
    this.commit(
      this.elements.map(x => {
        if (x.id !== id) return x;
        if (x.type !== 'text') return { ...x, text };
        const fs = x.fontSize || 22;
        const lines = text.split('\n');
        return { ...x, text, w: Math.max(20, Math.max(...lines.map(l => l.length)) * fs * 0.56), h: lines.length * fs * 1.3 };
      }),
    );
    (this.el.querySelector('.sami-wb__stage') as HTMLElement)?.focus({ preventScroll: true });
  }

  // --------------------------------------------------------------- teclado

  private insertAtCenter() {
    const r = this.svg!.getBoundingClientRect();
    const c = this.world({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    const type: WbType = this.tool === 'pen' ? 'rect' : (this.tool as WbType);
    let e = this.defaultsFor(type, c.x, c.y);
    if (type === 'line' || type === 'arrow') e = { ...e, x: c.x - 60, w: 120, h: 0 };
    else if (type === 'note') e = { ...e, x: c.x - 80, y: c.y - 80, w: 160, h: 160 };
    else if (type !== 'text') e = { ...e, x: c.x - 60, y: c.y - 40, w: 120, h: 80 };
    this.commit([...this.elements, e]);
    this.tool = 'select';
    this.selected = [e.id];
    this.announce(t('wbCreated', { type: t('wbType_' + type) }));
    if (type === 'text' || type === 'note') this.startEdit(e.id);
  }

  private onKey = (ev: KeyboardEvent) => {
    if (this.editing) return;
    const mod = ev.ctrlKey || ev.metaKey;
    const k = ev.key.toLowerCase();
    if (mod && k === 'z') {
      ev.preventDefault();
      ev.shiftKey ? this.redo() : this.undo();
      return;
    }
    if (mod && k === 'y') {
      ev.preventDefault();
      this.redo();
      return;
    }
    if (mod && (k === '=' || k === '+')) {
      ev.preventDefault();
      this.zoomAt(1.2);
      return;
    }
    if (mod && k === '-') {
      ev.preventDefault();
      this.zoomAt(1 / 1.2);
      return;
    }
    if (mod && k === '0') {
      ev.preventDefault();
      this.view = { x: 0, y: 0, z: 1 };
      return;
    }
    if (this.readonly) return;
    if (mod && k === 'a') {
      ev.preventDefault();
      this.tool = 'select';
      this.selected = this.elements.map(e => e.id);
      this.announce(t('wbSelected', { n: this.selected.length }));
      return;
    }
    if (mod && k === 'd') {
      ev.preventDefault();
      this.duplicate();
      return;
    }
    if (k === ' ' && !this.spaceHand) {
      ev.preventDefault();
      this.spaceHand = true;
      return;
    }
    if ((k === 'delete' || k === 'backspace') && this.selected.length) {
      ev.preventDefault();
      this.removeSelected();
      return;
    }
    if (k === 'escape') {
      this.selected = [];
      this.tool = 'select';
      return;
    }
    if (k === 'enter') {
      ev.preventDefault();
      if (this.tool !== 'select' && this.tool !== 'hand' && this.tool !== 'eraser') this.insertAtCenter();
      else if (this.selected.length === 1) this.startEdit(this.selected[0]);
      return;
    }
    if (k.startsWith('arrow') && this.selected.length) {
      ev.preventDefault();
      const s = ev.shiftKey ? 10 : 1;
      const dx = k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0;
      const dy = k === 'arrowup' ? -s : k === 'arrowdown' ? s : 0;
      this.commit(this.elements.map(e => (this.selected.includes(e.id) ? { ...e, x: e.x + dx, y: e.y + dy, points: e.points ? e.points.map((v, i) => v + (i % 2 ? dy : dx)) : undefined } : e)));
      return;
    }
    if (!mod && !ev.altKey && KEYMAP[k]) {
      ev.preventDefault();
      this.setTool(KEYMAP[k]);
    }
  };

  private onKeyUp = (ev: KeyboardEvent) => {
    if (ev.key === ' ') this.spaceHand = false;
  };

  private removeSelected() {
    const n = this.selected.length;
    this.commit(this.elements.filter(e => !this.selected.includes(e.id)));
    this.selected = [];
    this.announce(t('wbDeleted', { n }));
  }

  private duplicate() {
    if (!this.selected.length) return;
    const copies = this.elements
      .filter(e => this.selected.includes(e.id))
      .map(e => ({ ...e, id: this.newId(), x: e.x + 16, y: e.y + 16, points: e.points ? e.points.map(v => v + 16) : undefined }));
    this.commit([...this.elements, ...copies]);
    this.selected = copies.map(c => c.id);
    this.announce(t('wbDuplicated', { n: copies.length }));
  }

  private applyStyle(patch: Partial<WbElement>) {
    if (!this.selected.length) return;
    this.commit(
      this.elements.map(e => {
        if (!this.selected.includes(e.id)) return e;
        const p: Partial<WbElement> = { ...patch };
        if ((e.type === 'line' || e.type === 'arrow' || e.type === 'path' || e.type === 'text') && 'fill' in p) delete p.fill;
        if (e.type === 'text' && p.fontSize) {
          const lines = (e.text || '').split('\n');
          return { ...e, ...p, w: Math.max(20, Math.max(...lines.map(l => l.length)) * p.fontSize * 0.56), h: lines.length * p.fontSize * 1.3 };
        }
        return { ...e, ...p };
      }),
    );
  }

  private async download(kind: 'png' | 'svg' | 'json') {
    let blob: Blob;
    if (kind === 'png') blob = await this.exportPng(2);
    else if (kind === 'svg') blob = new Blob([await this.exportSvg()], { type: 'image/svg+xml' });
    else blob = new Blob([JSON.stringify({ type: 'sami-whiteboard', version: 1, elements: this.elements }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${this.filename}.${kind}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  private importJson(file: File) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result));
        const els = Array.isArray(data) ? data : data.elements;
        if (!Array.isArray(els)) throw new Error('formato');
        this.commit(els);
        this.selected = [];
        requestAnimationFrame(() => this.zoomToFit());
        this.announce(t('wbImported', { n: els.length }));
      } catch (e) {
        this.announce(t('wbImportError'));
      }
    };
    r.readAsText(file);
  }

  // ---------------------------------------------------------------- dibujo

  private renderEl(e: WbElement) {
    const sw = e.width || 2;
    const st: any = { stroke: color(e.stroke, STROKES), fill: color(e.fill, { ...FILLS, ...STROKES }) };
    const fs = e.fontSize || 18;
    const textFill = { fill: color(e.type === 'text' ? e.stroke : 'ink', STROKES) };
    const label = (cx: number, cy: number, maxW: number) => {
      if (!e.text || this.editing === e.id) return null;
      const lines = wrapText(e.text, maxW, fs);
      const top = cy - ((lines.length - 1) * fs * 1.3) / 2;
      return (
        <text class="sami-wb__label" style={textFill} font-size={fs} text-anchor="middle" dominant-baseline="central">
          {lines.map((l, i) => (
            <tspan x={cx} y={top + i * fs * 1.3}>
              {l || ' '}
            </tspan>
          ))}
        </text>
      );
    };
    switch (e.type) {
      case 'rect':
        return [<rect x={e.x} y={e.y} width={Math.max(1, e.w)} height={Math.max(1, e.h)} rx={8} style={st} stroke-width={sw} pointer-events="all" />, label(e.x + e.w / 2, e.y + e.h / 2, e.w - 16)];
      case 'ellipse':
        return [<ellipse cx={e.x + e.w / 2} cy={e.y + e.h / 2} rx={Math.max(0.5, e.w / 2)} ry={Math.max(0.5, e.h / 2)} style={st} stroke-width={sw} pointer-events="all" />, label(e.x + e.w / 2, e.y + e.h / 2, e.w * 0.7)];
      case 'diamond': {
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2;
        return [<polygon points={`${cx},${e.y} ${e.x + e.w},${cy} ${cx},${e.y + e.h} ${e.x},${cy}`} style={st} stroke-width={sw} stroke-linejoin="round" pointer-events="all" />, label(cx, cy, e.w * 0.55)];
      }
      case 'line':
      case 'arrow': {
        const x2 = e.x + e.w;
        const y2 = e.y + e.h;
        const a = Math.atan2(e.h, e.w);
        const L = 10 + sw * 2;
        const head =
          e.type === 'arrow' && (e.w || e.h)
            ? `M${x2 - L * Math.cos(a - 0.45)} ${y2 - L * Math.sin(a - 0.45)} L${x2} ${y2} L${x2 - L * Math.cos(a + 0.45)} ${y2 - L * Math.sin(a + 0.45)}`
            : '';
        return [
          <line x1={e.x} y1={e.y} x2={x2} y2={y2} style={{ stroke: st.stroke }} stroke-width={sw} stroke-linecap="round" />,
          head ? <path d={head} style={{ stroke: st.stroke, fill: 'none' }} stroke-width={sw} stroke-linecap="round" stroke-linejoin="round" /> : null,
          <line data-ui="hit" x1={e.x} y1={e.y} x2={x2} y2={y2} stroke="transparent" stroke-width={Math.max(14, sw + 10)} pointer-events="stroke" />,
        ];
      }
      case 'path': {
        const d = smooth(e.points || []);
        return [
          <path d={d} style={{ stroke: st.stroke, fill: 'none' }} stroke-width={sw} stroke-linecap="round" stroke-linejoin="round" />,
          <path data-ui="hit" d={d} stroke="transparent" fill="none" stroke-width={Math.max(14, sw + 10)} pointer-events="stroke" />,
        ];
      }
      case 'text': {
        if (this.editing === e.id) return <rect x={e.x} y={e.y} width={Math.max(20, e.w)} height={e.h} fill="transparent" />;
        const lines = (e.text || '').split('\n');
        return [
          <rect data-ui="hit" x={e.x} y={e.y} width={Math.max(20, e.w)} height={Math.max(fs, e.h)} fill="transparent" pointer-events="all" />,
          <text class="sami-wb__label" style={textFill} font-size={fs}>
            {lines.map((l, i) => (
              <tspan x={e.x} y={e.y + fs * 0.95 + i * fs * 1.3}>
                {l || ' '}
              </tspan>
            ))}
          </text>,
        ];
      }
      case 'note': {
        const lines = this.editing === e.id ? [] : wrapText(e.text || '', e.w - 24, fs);
        return [
          <rect x={e.x + 2} y={e.y + 3} width={e.w} height={e.h} rx={4} style={{ fill: 'rgba(0,0,0,0.08)' }} />,
          <rect x={e.x} y={e.y} width={e.w} height={e.h} rx={4} style={{ fill: st.fill, stroke: 'rgba(0,0,0,0.08)' }} stroke-width={1} pointer-events="all" />,
          lines.length ? (
            <text class="sami-wb__label" style={{ fill: color('ink', STROKES) }} font-size={fs}>
              {lines.map((l, i) => (
                <tspan x={e.x + 12} y={e.y + 12 + fs + i * fs * 1.3}>
                  {l || ' '}
                </tspan>
              ))}
            </text>
          ) : null,
        ];
      }
      default:
        return null;
    }
  }

  private renderSelection() {
    const sel = this.elements.filter(e => this.selected.includes(e.id));
    if (!sel.length) return null;
    const z = this.view.z;
    const out: any[] = sel.map(e => {
      const b = bounds(e);
      return <rect data-ui="sel" class="sami-wb__sel" x={b.x - 4 / z} y={b.y - 4 / z} width={b.w + 8 / z} height={b.h + 8 / z} stroke-width={1.5 / z} stroke-dasharray={`${4 / z} ${3 / z}`} />;
    });
    if (sel.length === 1 && !this.readonly) {
      const e = sel[0];
      const r = 6 / z;
      if (e.type === 'line' || e.type === 'arrow') {
        out.push(<circle data-ui="h" data-handle="start" class="sami-wb__handle" cx={e.x} cy={e.y} r={r} stroke-width={1.5 / z} />);
        out.push(<circle data-ui="h" data-handle="end" class="sami-wb__handle" cx={e.x + e.w} cy={e.y + e.h} r={r} stroke-width={1.5 / z} />);
      } else if (e.type !== 'path' && e.type !== 'text') {
        const b = bounds(e);
        out.push(<rect data-ui="h" data-handle="se" class="sami-wb__handle is-se" x={b.x + b.w + 4 / z - r} y={b.y + b.h + 4 / z - r} width={r * 2} height={r * 2} rx={2 / z} stroke-width={1.5 / z} />);
      }
    }
    return out;
  }

  private renderEditor() {
    const e = this.elements.find(x => x.id === this.editing);
    if (!e) return null;
    const z = this.view.z;
    const fs = (e.fontSize || 18) * z;
    const style: any = {
      left: `${this.view.x + e.x * z}px`,
      top: `${this.view.y + e.y * z}px`,
      fontSize: `${fs}px`,
      lineHeight: '1.3',
    };
    if (e.type === 'text') {
      style.minWidth = `${Math.max(40, e.w * z)}px`;
      style.height = `${Math.max(fs * 1.3, e.h * z) + 4}px`;
      style.color = color(e.stroke, STROKES);
    } else {
      style.width = `${e.w * z}px`;
      style.height = `${e.h * z}px`;
      style.padding = e.type === 'note' ? `${12 * z}px` : `${8 * z}px`;
      style.textAlign = e.type === 'note' ? 'left' : 'center';
      if (e.type !== 'note') style.paddingTop = `${Math.max(0, e.h * z / 2 - fs * 0.7)}px`;
    }
    return (
      <textarea
        class={{ 'sami-wb__editor': true, [`is-${e.type}`]: true }}
        style={style}
        aria-label={t('wbEditText')}
        value={this.editText}
        onInput={(ev: any) => {
          this.editText = ev.target.value;
          if (e.type === 'text') {
            const lines = this.editText.split('\n');
            ev.target.style.width = `${Math.max(40, Math.max(...lines.map(l => l.length)) * fs * 0.6 + 8)}px`;
            ev.target.style.height = `${lines.length * fs * 1.3 + 4}px`;
          }
        }}
        onKeyDown={(ev: KeyboardEvent) => {
          ev.stopPropagation();
          if (ev.key === 'Escape' || (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey))) {
            ev.preventDefault();
            this.finishEdit();
          }
        }}
        onBlur={() => this.finishEdit()}
      ></textarea>
    );
  }

  private swatches(kind: 'stroke' | 'fill') {
    const keys = kind === 'stroke' ? Object.keys(STROKES) : ['none', ...Object.keys(FILLS)];
    const current = kind === 'stroke' ? this.strokeKey : this.fillKey;
    return (
      <div class="sami-wb__swatches" role="radiogroup" aria-label={kind === 'stroke' ? t('wbStroke') : t('wbFill')}>
        {keys.map(k => (
          <button
            type="button"
            role="radio"
            aria-checked={k === current ? 'true' : 'false'}
            class={{ 'sami-wb__swatch': true, 'is-none': k === 'none' }}
            style={k === 'none' ? {} : { background: color(k, kind === 'stroke' ? STROKES : FILLS) }}
            title={t('wbColor_' + k)}
            aria-label={t('wbColor_' + k)}
            onClick={() => {
              if (kind === 'stroke') this.strokeKey = k;
              else this.fillKey = k;
              this.applyStyle(kind === 'stroke' ? { stroke: k } : { fill: k });
            }}
          ></button>
        ))}
      </div>
    );
  }

  private renderPanel() {
    const sel = this.elements.filter(e => this.selected.includes(e.id));
    const types = new Set<string>(sel.map(e => e.type));
    if (this.tool !== 'select' && this.tool !== 'hand' && this.tool !== 'eraser') types.add(this.tool === 'pen' ? 'path' : this.tool);
    if (!types.size || this.readonly) return null;
    const hasFill = ['rect', 'ellipse', 'diamond', 'note'].some(x => types.has(x));
    const hasStroke = ['rect', 'ellipse', 'diamond', 'line', 'arrow', 'path', 'text'].some(x => types.has(x));
    const hasWidth = ['rect', 'ellipse', 'diamond', 'line', 'arrow', 'path'].some(x => types.has(x));
    const hasSize = types.has('text') || types.has('note');
    return (
      <div class="sami-wb__panel" role="group" aria-label={t('wbStyle')}>
        {hasStroke ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbStroke')}</span>
            {this.swatches('stroke')}
          </div>
        ) : null}
        {hasFill ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbFill')}</span>
            {this.swatches('fill')}
          </div>
        ) : null}
        {hasWidth ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbWidth')}</span>
            <div class="sami-wb__opts" role="radiogroup" aria-label={t('wbWidth')}>
              {WIDTHS.map((w, i) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={this.strokeWidth === w ? 'true' : 'false'}
                  class="sami-wb__opt"
                  aria-label={t(['wbThin', 'wbMedium', 'wbThick'][i])}
                  title={t(['wbThin', 'wbMedium', 'wbThick'][i])}
                  onClick={() => {
                    this.strokeWidth = w;
                    this.applyStyle({ width: w });
                  }}
                >
                  <span style={{ height: `${w}px` }}></span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {hasSize ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbFontSize')}</span>
            <div class="sami-wb__opts" role="radiogroup" aria-label={t('wbFontSize')}>
              {SIZES.map((s, i) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={this.fontSize === s ? 'true' : 'false'}
                  class="sami-wb__opt is-text"
                  onClick={() => {
                    this.fontSize = s;
                    this.applyStyle({ fontSize: types.has('note') && !types.has('text') ? Math.round(s * 0.75) : s });
                  }}
                >
                  {['S', 'M', 'L'][i]}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {sel.length ? (
          <div class="sami-wb__group is-actions">
            <button type="button" class="sami-wb__btn" title={`${t('wbDuplicate')} (Ctrl+D)`} aria-label={t('wbDuplicate')} onClick={() => this.duplicate()}>
              <sami-icon name="copy" size={16}></sami-icon>
            </button>
            <button type="button" class="sami-wb__btn" title={`${t('delete')} (Supr)`} aria-label={t('delete')} onClick={() => this.removeSelected()}>
              <sami-icon name="trash" size={16}></sami-icon>
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  render() {
    const z = this.view.z;
    const gs = 24 * z;
    const cursor = this.spaceHand || this.tool === 'hand' ? (this.drag?.kind === 'pan' ? 'grabbing' : 'grab') : this.tool === 'select' ? 'default' : this.tool === 'text' ? 'text' : 'crosshair';
    return (
      <Host style={{ '--sami-wb-height': this.height }}>
        <div class="sami-wb">
          {this.readonly ? null : (
            <div class="sami-wb__toolbar" role="toolbar" aria-label={t('wbTools')}>
              <div class="sami-wb__tools">
                {TOOLS.map(x => (
                  <button type="button" class="sami-wb__btn" aria-pressed={this.tool === x.tool ? 'true' : 'false'} title={`${t('wbTool_' + x.tool)} (${x.key})`} aria-label={t('wbTool_' + x.tool)} aria-keyshortcuts={x.key} onClick={() => this.setTool(x.tool)}>
                    <sami-icon name={x.icon} size={18}></sami-icon>
                  </button>
                ))}
              </div>
              <span class="sami-wb__sep" aria-hidden="true"></span>
              <button type="button" class="sami-wb__btn" disabled={!this.past.length} title={`${t('wbUndo')} (Ctrl+Z)`} aria-label={t('wbUndo')} aria-keyshortcuts="Control+Z" onClick={() => this.undo()}>
                <sami-icon name="undo" size={18}></sami-icon>
              </button>
              <button type="button" class="sami-wb__btn" disabled={!this.future.length} title={`${t('wbRedo')} (Ctrl+Y)`} aria-label={t('wbRedo')} aria-keyshortcuts="Control+Y" onClick={() => this.redo()}>
                <sami-icon name="redo" size={18}></sami-icon>
              </button>
              <span class="sami-wb__sep" aria-hidden="true"></span>
              <sami-popover kind="menu" label={t('wbMore')} placement="bottom-end">
                <sami-button slot="trigger" variant="ghost" size="sm" icon="download" label={t('wbExport')}></sami-button>
                <sami-menu-item icon="image" onSamiSelect={() => this.download('png')}>
                  {t('wbExportPng')}
                </sami-menu-item>
                <sami-menu-item icon="code" onSamiSelect={() => this.download('svg')}>
                  {t('wbExportSvg')}
                </sami-menu-item>
                <sami-menu-item icon="file-json" onSamiSelect={() => this.download('json')}>
                  {t('wbExportJson')}
                </sami-menu-item>
                <sami-menu-item icon="upload" onSamiSelect={() => (this.el.querySelector('.sami-wb__file') as HTMLInputElement)?.click()}>
                  {t('wbImport')}
                </sami-menu-item>
                <sami-menu-item
                  icon={this.grid ? 'eye-off' : 'eye'}
                  onSamiSelect={() => {
                    this.grid = !this.grid;
                  }}
                >
                  {this.grid ? t('wbHideGrid') : t('wbShowGrid')}
                </sami-menu-item>
                <sami-menu-item
                  icon="trash"
                  onSamiSelect={async () => {
                    if (await confirmDialog({ title: t('wbClearTitle'), message: t('wbClearMsg'), confirmLabel: t('wbClear'), tone: 'danger' })) this.clear();
                  }}
                >
                  {t('wbClear')}
                </sami-menu-item>
              </sami-popover>
              <input
                type="file"
                class="sami-wb__file"
                accept="application/json,.json"
                hidden
                onChange={(ev: any) => {
                  const f = ev.target.files && ev.target.files[0];
                  if (f) this.importJson(f);
                  ev.target.value = '';
                }}
              />
            </div>
          )}

          <div
            class="sami-wb__stage"
            tabindex={0}
            role="application"
            aria-roledescription={t('wbRole')}
            aria-label={this.label || t('wbLabel')}
            aria-describedby={`${this.id}-help`}
            onKeyDown={this.onKey}
            onKeyUp={this.onKeyUp}
          >
            <svg
              class="sami-wb__svg"
              ref={el => (this.svg = el as SVGSVGElement)}
              style={{ cursor }}
              onPointerDown={this.onDown}
              onPointerMove={this.onMove}
              onPointerUp={this.onUp}
              onPointerCancel={this.onUp}
              onDblClick={(ev: MouseEvent) => {
                if (this.readonly) return;
                const id = this.hitId(ev);
                if (id) this.startEdit(id);
                else if (this.tool === 'select') {
                  const p = this.world(ev);
                  const e = this.defaultsFor('text', p.x, p.y - this.fontSize * 0.65);
                  this.commit([...this.elements, e]);
                  this.startEdit(e.id);
                }
              }}
            >
              <defs>
                <pattern id={`${this.id}-grid`} width={gs} height={gs} patternUnits="userSpaceOnUse" x={this.view.x % gs} y={this.view.y % gs}>
                  <circle cx={1} cy={1} r={1} class="sami-wb__dot" />
                </pattern>
              </defs>
              {this.grid ? <rect class="sami-wb__bg" width="100%" height="100%" fill={`url(#${this.id}-grid)`} /> : null}
              <g class="sami-wb__world" transform={`translate(${this.view.x} ${this.view.y}) scale(${z})`}>
                {this.elements.map(e => (
                  <g class={{ 'sami-wb__el': true, 'is-selected': this.selected.includes(e.id) }} data-id={e.id}>
                    {this.renderEl(e)}
                  </g>
                ))}
                {this.renderSelection()}
                {this.marquee ? <rect data-ui="marquee" class="sami-wb__marquee" x={this.marquee.x} y={this.marquee.y} width={this.marquee.w} height={this.marquee.h} stroke-width={1 / z} /> : null}
              </g>
            </svg>
            {this.renderEditor()}
            {this.renderPanel()}
            {this.elements.length || this.readonly ? null : (
              <p class="sami-wb__empty" aria-hidden="true">
                {t('wbEmpty')}
              </p>
            )}
            <div class="sami-wb__zoom" role="group" aria-label={t('wbZoom')}>
              <button type="button" class="sami-wb__btn" aria-label={t('wbZoomOut')} title={`${t('wbZoomOut')} (Ctrl −)`} onClick={() => this.zoomAt(1 / 1.2)}>
                <sami-icon name="zoom-out" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-wb__zval" title={t('wbZoomReset')} aria-label={`${t('wbZoomReset')}: ${Math.round(z * 100)} %`} onClick={() => (this.view = { x: 0, y: 0, z: 1 })}>
                {Math.round(z * 100)} %
              </button>
              <button type="button" class="sami-wb__btn" aria-label={t('wbZoomIn')} title={`${t('wbZoomIn')} (Ctrl +)`} onClick={() => this.zoomAt(1.2)}>
                <sami-icon name="zoom-in" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-wb__btn" aria-label={t('wbFit')} title={t('wbFit')} onClick={() => this.zoomToFit()}>
                <sami-icon name="maximize" size={16}></sami-icon>
              </button>
            </div>
          </div>
          <p id={`${this.id}-help`} class="sami-visually-hidden">
            {this.readonly ? t('wbHelpReadonly') : t('wbHelp')}
          </p>
          <p class="sami-visually-hidden" aria-live="polite">
            {this.notice}
          </p>
        </div>
      </Host>
    );
  }
}
