import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { confirmDialog } from '../../../utils/dialogs';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { imagesToPdf } from '../../../utils/convert';
import { embedInPng, embedInSvg, fromDrawio, fromExcalidraw, looksLikeDrawio, looksLikeExcalidraw, readPngState, readSvgState, toDrawio, toMermaid } from '../../../utils/diagram-io';
import { looksLikeMermaid, MermaidError, mermaidToElements } from '../../../utils/mermaid';
import { getIcon, iconNames } from '../../../utils/icons';
import { safeUrl } from '../../../utils/sanitize';
import {
  alignElements,
  anchorAt,
  bendThrough,
  elbowBendThrough,
  exportSet,
  relAnchor,
  SIDE_ANCHORS,
  bounds,
  center,
  connectorGeometry,
  cylinderRim,
  distribute,
  frameChildren,
  headPath,
  headsOf,
  isBindable,
  isConnector,
  isShape,
  labelArea,
  moveEl,
  relink,
  sanitizeElements,
  reorder,
  resizeBox,
  scaleInto,
  shapeAt,
  shapePath,
  smooth,
  snapToGuides,
  snapValue,
  templateElements,
  unionBounds,
  wrapText,
  WbAlign,
  WbBox,
  WbOrder,
  WbTemplate,
  WB_SHAPES,
  charWidth,
} from '../../../utils/whiteboard';

export type WbTool = 'select' | 'hand' | 'pen' | 'marker' | 'laser' | 'eraser' | 'shape' | 'arrow' | 'line' | 'text' | 'note' | 'frame';
export type WbType =
  | 'rect'
  | 'pill'
  | 'ellipse'
  | 'diamond'
  | 'triangle'
  | 'hexagon'
  | 'parallelogram'
  | 'cylinder'
  | 'star'
  | 'callout'
  | 'line'
  | 'arrow'
  | 'path'
  | 'text'
  | 'note'
  | 'frame'
  | 'image'
  | 'icon';
export type WbHead = 'none' | 'arrow' | 'triangle' | 'dot' | 'bar';
export type WbRoute = 'straight' | 'elbow' | 'curve';
/** Lado de una figura: norte, este, sur u oeste. */
export type WbSide = 'n' | 'e' | 's' | 'w';
export type WbDash = 'solid' | 'dashed' | 'dotted';
export type WbFont = 'sans' | 'hand' | 'mono';
export type WbTextAlign = 'left' | 'center' | 'right';
export type WbExportFormat = 'png' | 'jpg' | 'svg' | 'pdf' | 'html' | 'json' | 'drawio' | 'mmd';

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
  /** Texto (en marcos, el título; en conectores, la etiqueta). */
  text?: string;
  fontSize?: number;
  font?: WbFont;
  align?: WbTextAlign;
  /** Tipo de línea. */
  dash?: WbDash;
  /** 0 a 1. */
  opacity?: number;
  /** Rectángulos: esquinas rectas o redondeadas (por defecto). */
  corners?: 'round' | 'sharp';
  /** Conectores: id del elemento enganchado en cada extremo. */
  start?: string;
  end?: string;
  /**
   * Conectores: punto fijo donde se engancha cada extremo (posición relativa 0–1 en
   * la caja de la figura). Sin él, el extremo es «flotante» y busca el lado más cercano.
   */
  startAt?: [number, number];
  endAt?: [number, number];
  /**
   * Conectores: lado de la figura por el que sale y por el que entra cada extremo
   * enganchado (se calcula solo). En ángulo, la línea sale y entra en perpendicular a él.
   */
  startSide?: WbSide;
  endSide?: WbSide;
  /** Conectores: curvatura (desplazamiento del centro en px; se arrastra desde el centro). En ángulo, desplaza el tramo central. */
  bend?: number;
  route?: WbRoute;
  headStart?: WbHead;
  headEnd?: WbHead;
  /** Elementos con el mismo grupo se eligen y mueven juntos. */
  groupId?: string;
  /** No se mueve, no cambia de tamaño y no se borra. */
  locked?: boolean;
  /** Imágenes: dirección (data URL o URL). */
  src?: string;
  /** Iconos: nombre de un icono de SAMI (relleno = fondo del icono, trazo = color del dibujo). */
  icon?: string;
}

/** Paleta: claves → tokens de SAMI (siguen el tema claro u oscuro). */
const STROKES: Record<string, string> = {
  ink: '--sami-ink',
  muted: '--sami-muted',
  accent: '--sami-accent',
  info: '--sami-info-solid',
  success: '--sami-success-solid',
  teal: '--sami-series-3',
  warning: '--sami-warning-solid',
  orange: '--sami-series-2',
  danger: '--sami-danger-solid',
  pink: '--sami-series-5',
  violet: '--sami-series-7',
};
const mix = (v: string) => `color-mix(in oklab, var(${v}) 20%, var(--sami-surface))`;
const FILLS: Record<string, string> = {
  surface: '--sami-surface',
  'muted-soft': '--sami-surface-2',
  'accent-soft': '--sami-accent-soft',
  'info-soft': '--sami-info-soft',
  'success-soft': '--sami-success-soft',
  'teal-soft': mix('--sami-series-3'),
  'warning-soft': '--sami-warning-soft',
  'orange-soft': mix('--sami-series-2'),
  'danger-soft': '--sami-danger-soft',
  'pink-soft': mix('--sami-series-5'),
  'violet-soft': mix('--sami-series-7'),
};
const FONTS: Record<WbFont, string> = {
  sans: 'var(--sami-font, system-ui, sans-serif)',
  hand: "'Segoe Print', 'Bradley Hand', 'Chalkboard SE', 'Comic Neue', 'Comic Sans MS', cursive",
  mono: 'var(--sami-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace)',
};
const WIDTHS = [2, 4, 8];
const SIZES = [14, 18, 24, 36];
/** Límites del tamaño de texto libre (px). */
const FONT_MIN = 6;
const FONT_MAX = 200;
const HEADS: WbHead[] = ['none', 'arrow', 'triangle', 'dot', 'bar'];
const RESIZE_HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

interface ToolDef {
  tool: WbTool;
  icon: string;
  key: string;
}
const TOOL_GROUPS: ToolDef[][] = [
  [
    { tool: 'select', icon: 'mouse-pointer', key: 'V' },
    { tool: 'hand', icon: 'hand', key: 'H' },
  ],
  [
    { tool: 'pen', icon: 'pencil', key: 'P' },
    { tool: 'marker', icon: 'highlighter', key: 'M' },
    { tool: 'laser', icon: 'laser-pointer', key: 'K' },
    { tool: 'eraser', icon: 'eraser', key: 'E' },
  ],
  [
    { tool: 'arrow', icon: 'arrow-right', key: 'A' },
    { tool: 'line', icon: 'minus', key: 'L' },
  ],
  [
    { tool: 'text', icon: 'type', key: 'T' },
    { tool: 'note', icon: 'sticky-note', key: 'N' },
    { tool: 'frame', icon: 'frame', key: 'F' },
  ],
];
const DRAW_TOOLS: WbTool[] = ['pen', 'marker', 'laser', 'eraser'];
const EXPORT_FORMATS: Array<[WbExportFormat, string]> = [
  ['png', 'image'],
  ['jpg', 'image'],
  ['svg', 'code'],
  ['pdf', 'file-text'],
  ['html', 'globe'],
  ['json', 'file-json'],
  ['drawio', 'workflow'],
  ['mmd', 'spline'],
];
/** Nombre de cada formato en el menú de exportar. */
const FORMAT_LABELS: Partial<Record<WbExportFormat, string>> = { drawio: 'draw.io', mmd: 'Mermaid' };
/** Archivos que acepta «Abrir o importar». */
const IMPORT_ACCEPT = '.json,.sami,.drawio,.dio,.xml,.excalidraw,.mmd,.mermaid,.md,.txt,.svg,.png,image/*,application/json,text/plain';
/** Ejemplo para el diálogo «Pegar código». */
const MERMAID_SAMPLE = 'flowchart LR\n  A([Pedido recibido]) --> B{¿Pagado?}\n  B -->|Sí| C[Preparar envío]\n  B -->|No| D[Recordar el pago]\n  D -.-> B\n  C --> E((Entregado))';
const OPPOSITE: Record<string, string> = { n: 's', s: 'n', e: 'w', w: 'e' };
/** Vista inicial: el origen queda a la derecha de la barra de herramientas. */
const HOME = { x: 72, y: 0, z: 1 };
/** Espacio que ocupa la barra de herramientas a la izquierda al encuadrar. */
const DOCK_INSET = 64;
const KEYMAP: Record<string, WbTool> = {};
TOOL_GROUPS.forEach(g => g.forEach(x => (KEYMAP[x.key.toLowerCase()] = x.tool)));
const SHAPE_KEYS: Record<string, WbType> = { r: 'rect', o: 'ellipse', d: 'diamond' };
const TEMPLATES: WbTemplate[] = ['flow', 'mindmap', 'kanban', 'retro', 'swot'];
const TEMPLATE_ICONS: Record<WbTemplate, string> = { flow: 'workflow', mindmap: 'share', kanban: 'kanban', retro: 'message-square', swot: 'layout-grid' };

function color(key: string | undefined, map: Record<string, string>): string {
  if (!key || key === 'none') return 'none';
  const v = map[key] || STROKES[key] || FILLS[key];
  if (!v) return key;
  return v.indexOf('--') === 0 ? `var(${v})` : v;
}

/** Valida elementos externos; las imágenes solo con data:image, blob:, http(s) o rutas relativas. */
const clean = (els: unknown): WbElement[] => sanitizeElements(els, src => safeUrl(src, { images: true }));

function dashArray(dash: WbDash | undefined, sw: number): string | undefined {
  if (dash === 'dashed') return `${sw * 3} ${sw * 2.5}`;
  if (dash === 'dotted') return `0 ${sw * 2.2}`;
  return undefined;
}

/**
 * Pizarra para pensar y diagramar en equipo.
 *
 * - Herramientas: seleccionar, mano, lápiz, resaltador, puntero láser, borrador,
 *   10 figuras (rectángulo, píldora, elipse, rombo, triángulo, hexágono,
 *   paralelogramo, cilindro, estrella y globo), flecha, línea, texto, notas
 *   adhesivas, marcos e imágenes (botón, pegar o soltar).
 * - Conectores enganchados a las figuras: siguen a la figura al moverla; recorrido
 *   recto, en ángulo o curvo; puntas en cada extremo; etiqueta con doble clic.
 *   Los «+» alrededor de una figura crean otra conectada con un clic.
 * - Estilo: 11 colores de trazo y de relleno (o uno propio), grosor, tipo de línea,
 *   opacidad, esquinas, fuente, tamaño y alineación del texto.
 * - Organizar: traer al frente o al fondo, alinear, repartir, agrupar y bloquear;
 *   guías inteligentes y ajuste a la cuadrícula al mover; menú contextual.
 * - Plantillas: diagrama de flujo, mapa mental, kanban, retrospectiva y FODA.
 * - Navegación: zoom, ajustar a la vista o a la selección, minimapa y pantalla completa.
 * - Deshacer y rehacer, copiar y pegar (también entre pizarras), guardado automático
 *   (`storage-key`) y exportación a PNG, SVG o JSON (o copiar como imagen).
 * - Teclado: la letra de cada herramienta; Intro inserta en el centro; Tab recorre
 *   los elementos; flechas mueven; «?» muestra todos los atajos.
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

  /** Solo ver (desplazar, acercar y puntero láser). */
  @Prop({ reflect: true }) readonly: boolean = false;

  /** Muestra la cuadrícula de puntos. */
  @Prop({ mutable: true }) grid: boolean = true;

  /** Ajusta a la cuadrícula y a las guías al mover. */
  @Prop({ mutable: true }) snap: boolean = true;

  /** Muestra el minimapa. */
  @Prop({ mutable: true }) minimap: boolean = true;

  /** Nombre del archivo al exportar. */
  @Prop() filename: string = 'pizarra';

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Al cambiar el dibujo. */
  @Event() samiChange: EventEmitter<{ elements: WbElement[] }>;

  @State() elements: WbElement[] = [];
  @State() selected: string[] = [];
  @State() tool: WbTool = 'select';
  @State() shapeKind: WbType = 'rect';
  @State() view = { ...HOME };
  @State() strokeKey = 'ink';
  @State() fillKey = 'none';
  @State() strokeWidth = 2;
  @State() fontSize = 18;
  @State() dash: WbDash = 'solid';
  @State() font: WbFont = 'sans';
  @State() route: WbRoute = 'straight';
  @State() editing?: string;
  @State() editText = '';
  @State() marquee?: WbBox;
  @State() spaceHand = false;
  @State() notice = '';
  @State() past: WbElement[][] = [];
  @State() future: WbElement[][] = [];
  @State() bindHint?: string;
  @State() guides: { gx?: number; gy?: number } = {};
  @State() laser: Array<{ x: number; y: number; t: number }> = [];
  @State() ctx?: { x: number; y: number };
  @State() fullscreen = false;
  @State() dropping = false;
  @State() stageSize = { w: 0, h: 0 };
  /** Panel de estilo abierto para la selección (al dibujar se muestra siempre). */
  @State() panelOpen = false;
  /** Figura bajo el puntero: muestra sus puntos de conexión. */
  @State() hoverId?: string;
  /** Punto del contorno donde se enganchará el extremo que se arrastra. */
  @State() anchorHint?: { x: number; y: number };
  @State() drawTool: WbTool = 'pen';
  @State() iconQuery = '';
  @State() exportScope = 'all';
  @State() exportFormat: WbExportFormat = 'png';
  /** Diálogo «Pegar código» (Mermaid, draw.io, Excalidraw o SAMI). */
  @State() codeOpen = false;
  @State() codeText = '';
  @State() codeError = '';

  private id = uniqueId('sami-wb');
  private svg?: SVGSVGElement;
  private stage?: HTMLElement;
  private drag: any = null;
  /** Elemento bajo el último pointerdown (el doble clic llega al <svg> por la captura del puntero). */
  private downHit?: string;
  /** El panel de estilo se dibujó a la derecha (el minimapa se oculta para no taparlo). */
  private panelRight = false;
  private saveTimer?: number;
  private laserTimer?: number;
  private clip: WbElement[] = [];
  private pasteTimer?: number;
  private pasteCount = 0;
  private resizeObs?: ResizeObserver;
  private warnedStorage = false;
  private probe?: HTMLElement;
  /** Ya se conectaron la rueda y el observador de tamaño (tras la primera carga). */
  private wired = false;

  @Watch('value')
  onValue() {
    this.elements = relink(clean(parseJson<WbElement[]>(this.value, [])));
  }

  componentWillLoad() {
    let els = clean(parseJson<WbElement[]>(this.value, []));
    if (this.storageKey) {
      try {
        const raw = window.localStorage.getItem(this.storageKey);
        if (raw) els = clean(JSON.parse(raw));
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.elements = relink(els);
  }

  componentDidLoad() {
    this.observe();
    if (this.elements.length) requestAnimationFrame(() => this.zoomToFit(false));
  }

  /** Si la página mueve la pizarra a otro sitio, vuelve a escuchar la rueda y los cambios de tamaño. */
  connectedCallback() {
    if (this.stage) this.observe();
  }

  private observe() {
    this.wired = true;
    this.svg?.removeEventListener('wheel', this.onWheel);
    this.svg?.addEventListener('wheel', this.onWheel, { passive: false });
    this.resizeObs?.disconnect();
    if (this.stage && typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.measure());
      this.resizeObs.observe(this.stage);
    }
    this.measure();
  }

  // Si el lienzo se vuelve a crear (p. ej. al pasar a pantalla estrecha), los oyentes siguen al elemento nuevo
  private setStage(el: HTMLElement | null) {
    if (!el || el === this.stage) return;
    this.stage = el;
    if (this.resizeObs) {
      this.resizeObs.disconnect();
      this.resizeObs.observe(el);
    }
  }

  private setSvg(el: SVGSVGElement | null) {
    if (!el || el === this.svg) return;
    this.svg?.removeEventListener('wheel', this.onWheel);
    this.svg = el;
    if (this.wired) el.addEventListener('wheel', this.onWheel, { passive: false });
  }

  disconnectedCallback() {
    this.svg?.removeEventListener('wheel', this.onWheel);
    this.resizeObs?.disconnect();
    window.clearInterval(this.laserTimer);
  }

  @Listen('fullscreenchange', { target: 'document' })
  onFullscreenChange() {
    const on = document.fullscreenElement === this.el;
    if (!on && this.fullscreen) this.fullscreen = false;
    requestAnimationFrame(() => this.measure());
  }

  @Listen('pointerdown', { target: 'document' })
  onDocDown(ev: PointerEvent) {
    if (this.ctx && !(ev.target as Element)?.closest?.('.sami-wb__ctx')) this.ctx = undefined;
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
    this.commit(relink(clean(elements)));
  }

  /** Borra todo (se puede deshacer). */
  @Method()
  async clear() {
    this.commit([]);
    this.selected = [];
    this.announce(t('wbCleared'));
  }

  /** Encaja todo el dibujo (o la selección) en la vista. */
  @Method()
  async zoomToFit(animate = true, onlySelection = false) {
    void animate;
    const r = this.stage?.getBoundingClientRect();
    const els = onlySelection ? this.elements.filter(e => this.selected.indexOf(e.id) >= 0) : this.elements;
    if (!r || !els.length) {
      this.view = { ...HOME };
      return;
    }
    const b = unionBounds(els);
    // Sin tapar nada con la barra de herramientas de la izquierda
    const inset = r.width >= 360 ? DOCK_INSET : 0;
    const z = Math.min(2, Math.max(0.1, Math.min((r.width - 80 - inset) / Math.max(1, b.w), (r.height - 80) / Math.max(1, b.h))));
    this.view = { z, x: inset + (r.width - inset) / 2 - (b.x + b.w / 2) * z, y: r.height / 2 - (b.y + b.h / 2) * z };
  }

  /** Inserta una plantilla en el centro de la vista. */
  @Method()
  async insertTemplate(kind: WbTemplate) {
    const c = this.viewCenter();
    const els = templateElements(kind, c.x, c.y, () => this.newId(), k => t(k));
    this.commit([...this.elements, ...els]);
    this.tool = 'select';
    this.selected = els.map(e => e.id);
    requestAnimationFrame(() => this.zoomToFit(true, true));
    this.announce(t('wbTplInserted', { name: t('wbTpl_' + kind) }));
  }

  /**
   * Dibujo en SVG (con los colores del tema ya resueltos). Con `ids`, solo esos
   * elementos, lo que hay dentro de los marcos elegidos y los conectores entre ellos.
   * Con `state` (por defecto) lleva dentro la pizarra: al abrirlo aquí se sigue editando.
   */
  @Method()
  async exportSvg(ids?: string[], state = true): Promise<string> {
    const world = this.el.querySelector('.sami-wb__world') as SVGGElement;
    const list = ids && ids.length ? exportSet(this.elements, ids) : this.elements;
    const keep = new Set(list.map(e => e.id));
    const b = unionBounds(list.length ? list : this.elements);
    const pad = 24;
    const css = getComputedStyle(this.el);
    const clone = world.cloneNode(true) as SVGGElement;
    clone.querySelectorAll('[data-ui]').forEach(n => n.remove());
    clone.querySelectorAll('[data-id]').forEach(n => !keep.has(n.getAttribute('data-id') || '') && n.remove());
    clone.removeAttribute('transform');
    clone.querySelectorAll('[style]').forEach(n => {
      const s = (n as SVGElement).style;
      ['fill', 'stroke', 'color'].forEach(p => {
        const v = s.getPropertyValue(p);
        if (v && v !== 'none' && /var\(|color-mix/.test(v)) s.setProperty(p, this.resolveColor(v));
      });
      const ff = s.getPropertyValue('font-family');
      if (ff && ff.indexOf('var(') >= 0) s.setProperty('font-family', ff.replace(/var\((--[a-z0-9-]+)(?:,([^)]*))?\)/gi, (_, v, fb) => css.getPropertyValue(v).trim() || fb || 'sans-serif'));
    });
    const bg = this.resolveColor('var(--sami-surface)') || '#ffffff';
    const font = (css.getPropertyValue('--sami-font').trim() || 'system-ui, sans-serif').replace(/"/g, "'");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${b.x - pad} ${b.y - pad} ${b.w + pad * 2} ${b.h + pad * 2}" width="${Math.ceil(b.w + pad * 2)}" height="${Math.ceil(b.h + pad * 2)}" font-family="${font}"><rect x="${b.x - pad}" y="${b.y - pad}" width="${b.w + pad * 2}" height="${b.h + pad * 2}" fill="${bg}"/>${clone.innerHTML}</svg>`;
    return state ? embedInSvg(svg, list) : svg;
  }

  /**
   * Dibujo en PNG (o solo `ids`, como en `exportSvg`). Con `state` (por defecto) lleva
   * la pizarra dentro del archivo: al abrirlo aquí se recupera tal cual.
   */
  @Method()
  async exportPng(scale = 2, ids?: string[], state = true): Promise<Blob> {
    const blob = (await this.raster(scale, ids, 'image/png')).blob;
    if (!state) return blob;
    const els = ids && ids.length ? exportSet(this.elements, ids) : this.elements;
    return new Blob([embedInPng(new Uint8Array(await blob.arrayBuffer()), els) as BlobPart], { type: 'image/png' });
  }

  /** Dibujo en PDF (A4, en vertical u horizontal según su forma), listo para imprimir. */
  @Method()
  async exportPdf(ids?: string[]): Promise<Blob> {
    const r = await this.raster(2, ids, 'image/jpeg');
    const jpeg = new Uint8Array(await r.blob.arrayBuffer());
    const pdf = imagesToPdf([{ jpeg, w: r.w, h: r.h }], { pageSize: 'a4', margin: 10 });
    return new Blob([pdf], { type: 'application/pdf' });
  }

  /** Página HTML autónoma con el dibujo (SVG en línea): se abre en cualquier navegador. */
  @Method()
  async exportHtml(ids?: string[]): Promise<string> {
    const svg = await this.exportSvg(ids, false);
    const bg = this.resolveColor('var(--sami-surface)') || '#ffffff';
    const esc = (v: string) => v.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const lang = esc((document.documentElement.lang || 'es').slice(0, 12));
    return `<!DOCTYPE html>\n<html lang="${lang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(
      this.label || this.filename,
    )}</title>\n<style>html,body{margin:0;background:${bg}}main{display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}svg{max-width:100%;height:auto}</style>\n</head>\n<body>\n<main>${svg}</main>\n</body>\n</html>\n`;
  }

  /**
   * Archivo de draw.io / diagrams.net (`.drawio`, XML sin comprimir) con la pizarra o
   * solo `ids`: figuras, textos, notas, marcos, imágenes, iconos y flechas enganchadas.
   */
  @Method()
  async exportDrawio(ids?: string[]): Promise<string> {
    const els = ids && ids.length ? exportSet(this.elements, ids) : this.elements;
    return toDrawio(els, {
      resolve: k => this.resolveColor(color(k, STROKES)),
      iconSvg: (n, c) => this.iconSvg(n, c),
      name: this.label || this.filename,
    });
  }

  /** Diagrama de flujo Mermaid con las figuras y las flechas que las unen. */
  @Method()
  async exportMermaid(ids?: string[]): Promise<string> {
    return toMermaid(ids && ids.length ? exportSet(this.elements, ids) : this.elements);
  }

  /**
   * Abre o importa un archivo. Una pizarra de SAMI (JSON, o un PNG o SVG exportado
   * desde aquí) sustituye a la actual; draw.io, Excalidraw y Mermaid se añaden en el
   * centro de la vista; otras imágenes se insertan. Devuelve cuántos elementos entraron.
   */
  @Method()
  async importFile(file: File, at?: { x: number; y: number }): Promise<number> {
    if (this.readonly) return 0;
    try {
      // Más de 20 MB no es una pizarra razonable: se rechaza antes de leerlo
      if (file.size > 20 * 1024 * 1024) throw new Error('tamaño');
      const name = (file.name || '').toLowerCase();
      const isPng = file.type === 'image/png' || /\.png$/.test(name);
      const isSvg = file.type === 'image/svg+xml' || /\.svg$/.test(name);
      if (isPng) {
        const state = readPngState(new Uint8Array(await file.arrayBuffer()));
        if (state) return this.openState(state);
      }
      if (isSvg) {
        const state = readSvgState(await file.text());
        if (state) return this.openState(state);
      }
      if (isPng || isSvg || file.type.indexOf('image/') === 0) {
        this.insertImage(file, at);
        return 1;
      }
      return await this.importText(await file.text(), true);
    } catch (e) {
      this.importFailed(e);
      return 0;
    }
  }

  /**
   * Importa texto: Mermaid (diagramas de flujo y de estados, también dentro de un
   * bloque \`\`\`mermaid), XML de draw.io, JSON de Excalidraw o una pizarra de SAMI.
   */
  @Method()
  async importText(text: string, rethrow = false): Promise<number> {
    if (this.readonly) return 0;
    try {
      const src = String(text || '').trim();
      if (looksLikeDrawio(src)) return this.addImported(await fromDrawio(src, () => this.newId()), 'draw.io');
      if (src[0] === '{' || src[0] === '[') {
        const data = JSON.parse(src);
        if (looksLikeExcalidraw(data)) return this.addImported(fromExcalidraw(data, () => this.newId()), 'Excalidraw');
        const raw = Array.isArray(data) ? data : data && data.elements;
        if (Array.isArray(raw)) return this.openState(raw);
        throw new Error('formato');
      }
      if (/^<svg[\s>]/i.test(src) || /^<\?xml/i.test(src)) {
        const state = readSvgState(src);
        if (state) return this.openState(state);
      }
      if (looksLikeMermaid(src)) return this.addImported(mermaidToElements(src, { newId: () => this.newId() }), 'Mermaid');
      throw new Error('formato');
    } catch (e) {
      if (rethrow) throw e;
      this.importFailed(e);
      return 0;
    }
  }

  /** Sustituye la pizarra por otra (se puede deshacer). */
  private openState(raw: unknown[]): number {
    const els = clean(raw);
    if (raw.length && !els.length) throw new Error('formato');
    this.commit(relink(els));
    this.selected = [];
    requestAnimationFrame(() => this.zoomToFit());
    this.announce(t('wbImported', { n: els.length }));
    return els.length;
  }

  /** Añade lo importado en el centro de la vista, elegido y encuadrado. */
  private addImported(raw: WbElement[], format: string): number {
    const els = clean(raw);
    if (!els.length) throw new Error('vacío');
    const b = unionBounds(els);
    const c = this.svg ? this.viewCenter() : { x: 0, y: 0 };
    const dx = Math.round(c.x - (b.x + b.w / 2));
    const dy = Math.round(c.y - (b.y + b.h / 2));
    const moved = els.map(e => moveEl(e, dx, dy)).map(e => {
      if (!e.points) delete e.points;
      return e;
    });
    this.commit(relink([...this.elements, ...moved]));
    this.tool = 'select';
    this.selected = moved.map(e => e.id);
    requestAnimationFrame(() => this.zoomToFit(true, true));
    this.announce(t('wbImportedFrom', { n: moved.length, format }));
    return moved.length;
  }

  private importFailed(e: unknown) {
    const msg = e instanceof MermaidError ? (e.code === 'unsupported' ? t('wbMermaidUnsupported', { kind: e.kind || '' }) : t('wbMermaidEmpty')) : t('wbImportError');
    this.codeError = msg;
    this.announce(msg);
  }

  /** SVG de un icono de SAMI con su color (para exportarlo a otros programas). */
  private iconSvg(name: string, c: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${getIcon(name) || ''}</svg>`;
  }

  /** El SVG pasado a un lienzo: PNG o JPG (el JPG con fondo opaco). */
  private async raster(scale: number, ids: string[] | undefined, type: 'image/png' | 'image/jpeg'): Promise<{ blob: Blob; w: number; h: number }> {
    const svg = await this.exportSvg(ids, false);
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
    const g = c.getContext('2d')!;
    if (type === 'image/jpeg') {
      g.fillStyle = this.resolveColor('var(--sami-surface)') || '#ffffff';
      g.fillRect(0, 0, c.width, c.height);
    }
    g.scale(scale, scale);
    g.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    const blob = await new Promise<Blob>(res => c.toBlob(b => res(b!), type, 0.92));
    return { blob, w: c.width, h: c.height };
  }

  // ---------------------------------------------------------------- estado

  private resolveColor(v: string): string {
    if (!this.probe) {
      this.probe = document.createElement('span');
      this.probe.style.display = 'none';
      this.el.appendChild(this.probe);
    }
    this.probe.style.color = '';
    this.probe.style.color = v;
    return getComputedStyle(this.probe).color || v;
  }

  private measure() {
    const r = this.stage?.getBoundingClientRect();
    if (r && (r.width !== this.stageSize.w || r.height !== this.stageSize.h)) this.stageSize = { w: r.width, h: r.height };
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
        if (!this.warnedStorage) {
          this.warnedStorage = true;
          this.announce(t('wbStorageFull'));
        }
      }
    }, 300);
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
    return `el-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  private setTool(tool: WbTool) {
    this.tool = tool;
    if (DRAW_TOOLS.indexOf(tool) >= 0) this.drawTool = tool;
    this.hoverId = undefined;
    if (tool !== 'select') this.selected = [];
    this.announce(tool === 'shape' ? t('wbType_' + this.shapeKind) : t('wbTool_' + tool));
  }

  private setShape(kind: WbType) {
    this.shapeKind = kind;
    this.setTool('shape');
  }

  private world(ev: { clientX: number; clientY: number }) {
    const r = this.svg!.getBoundingClientRect();
    return { x: (ev.clientX - r.left - this.view.x) / this.view.z, y: (ev.clientY - r.top - this.view.y) / this.view.z };
  }

  private viewCenter() {
    const r = this.svg!.getBoundingClientRect();
    return this.world({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
  }

  private zoomAt(factor: number, cx?: number, cy?: number) {
    const r = this.svg!.getBoundingClientRect();
    const px = cx ?? r.width / 2;
    const py = cy ?? r.height / 2;
    const z = Math.min(4, Math.max(0.1, this.view.z * factor));
    const k = z / this.view.z;
    this.view = { z, x: px - (px - this.view.x) * k, y: py - (py - this.view.y) * k };
  }

  private onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    if (this.ctx) this.ctx = undefined;
    if (ev.ctrlKey || ev.metaKey) {
      const r = this.svg!.getBoundingClientRect();
      this.zoomAt(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
    } else this.view = { ...this.view, x: this.view.x - (ev.shiftKey ? ev.deltaY : ev.deltaX), y: this.view.y - (ev.shiftKey ? 0 : ev.deltaY) };
  };

  private byId(id?: string) {
    return id ? this.elements.find(e => e.id === id) : undefined;
  }

  /** Todos los ids del grupo del elemento (o solo el suyo). */
  private groupOf(id: string): string[] {
    const e = this.byId(id);
    if (!e || !e.groupId) return [id];
    return this.elements.filter(x => x.groupId === e.groupId).map(x => x.id);
  }

  private selectedEls() {
    return this.elements.filter(e => this.selected.indexOf(e.id) >= 0);
  }

  // --------------------------------------------------------------- puntero

  private hitId(ev: Event): string | undefined {
    const n = (ev.target as Element)?.closest?.('[data-id]');
    return n ? n.getAttribute('data-id') || undefined : undefined;
  }

  private defaultsFor(type: WbType, x: number, y: number): WbElement {
    const base: WbElement = { id: this.newId(), type, x, y, w: 0, h: 0, stroke: this.strokeKey, fill: this.fillKey, width: this.strokeWidth };
    if (this.dash !== 'solid') base.dash = this.dash;
    if (type === 'note') return { ...base, fill: this.fillKey === 'none' ? 'warning-soft' : this.fillKey, stroke: 'ink', width: 1, text: '', fontSize: 16, font: this.font, dash: undefined };
    if (type === 'text') return { ...base, w: 10, h: this.fontSize * 1.3, fill: 'none', text: '', fontSize: this.fontSize, font: this.font };
    if (type === 'frame') return { ...base, stroke: 'muted', fill: 'none', width: 1, text: t('wbType_frame'), fontSize: 14, dash: undefined };
    if (isConnector({ ...base, type })) return { ...base, fill: 'none', route: this.route };
    if (type === 'path') {
      const marker = this.tool === 'marker';
      return { ...base, fill: 'none', points: [x, y], width: marker ? 16 : this.strokeWidth, opacity: marker ? 0.4 : undefined, stroke: marker && this.strokeKey === 'ink' ? 'warning' : this.strokeKey };
    }
    return { ...base, font: this.font, fontSize: 16 };
  }

  private snapPoint(p: { x: number; y: number }, ev?: { altKey?: boolean }) {
    if (!this.snap || ev?.altKey) return p;
    return { x: snapValue(p.x, 8), y: snapValue(p.y, 8) };
  }

  private onDown = (ev: PointerEvent) => {
    if (this.ctx) this.ctx = undefined;
    const wasEditing = !!this.editing;
    if (this.editing) this.finishEdit();
    if (ev.button === 2) return;
    const p = this.world(ev);
    const handle = (ev.target as Element)?.closest?.('[data-handle]')?.getAttribute('data-handle');
    const hit = this.hitId(ev);
    this.downHit = hit;
    this.svg!.setPointerCapture(ev.pointerId);
    this.stage?.focus({ preventScroll: true });

    if (this.tool === 'hand' || this.spaceHand || ev.button === 1 || (this.readonly && this.tool !== 'laser')) {
      this.drag = { kind: 'pan', sx: ev.clientX, sy: ev.clientY, vx: this.view.x, vy: this.view.y };
      return;
    }
    if (this.tool === 'laser') {
      this.drag = { kind: 'laser' };
      this.laser = [...this.laser, { x: p.x, y: p.y, t: Date.now() }];
      this.startLaserFade();
      return;
    }

    // Puntos de conexión («+» de lo elegido o puntos de la figura bajo el puntero): sale una flecha de ese lado
    if ((this.tool === 'select' || this.tool === 'arrow') && handle && handle.indexOf('link-') === 0) {
      const srcId = (ev.target as Element).closest('[data-src]')?.getAttribute('data-src') || this.selected[0];
      const src = this.byId(srcId);
      if (!src) return;
      const side = handle.slice(5);
      this.snapshot();
      const e: WbElement = { ...this.defaultsFor('arrow', p.x, p.y), start: src.id, startAt: SIDE_ANCHORS[side], stroke: src.stroke && STROKES[src.stroke] ? src.stroke : 'ink', width: 2 };
      this.hoverId = undefined;
      this.elements = relink([...this.elements, e]);
      this.drag = { kind: 'create', id: e.id, start: p, linkFrom: src.id, side, moved: false };
      return;
    }

    if (this.tool === 'select') {
      if (handle === 'bend') {
        this.snapshot();
        this.drag = { kind: 'bend', id: this.selected[0] };
        return;
      }
      if (handle === 'start' || handle === 'end') {
        this.snapshot();
        this.drag = { kind: 'endpoint', which: handle, id: this.selected[0] };
        return;
      }
      if (handle && RESIZE_HANDLES.indexOf(handle) >= 0) {
        const origs = this.selectedEls()
          .filter(e => !e.locked)
          .map(e => ({ ...e, points: e.points ? [...e.points] : undefined }));
        if (!origs.length) return;
        this.snapshot();
        this.drag = { kind: 'resize', handle, box: unionBounds(origs), origs };
        return;
      }
      if (hit) {
        const ids = this.groupOf(hit);
        // Clic sobre la única figura ya elegida: al soltar sin mover se edita su texto (como en Miro)
        const editOnClick = !ev.shiftKey && this.selected.length === 1 && this.selected[0] === hit && this.clickEditable(hit);
        if (ev.shiftKey) {
          const on = this.selected.indexOf(hit) >= 0;
          this.selected = on ? this.selected.filter(i => ids.indexOf(i) < 0) : Array.from(new Set([...this.selected, ...ids]));
        } else if (this.selected.indexOf(hit) < 0) this.selected = ids;
        const sel = this.selectedEls();
        const moving = new Set<string>();
        sel.forEach(e => {
          if (e.locked) return;
          moving.add(e.id);
          if (e.type === 'frame') frameChildren(this.elements, e).forEach(id => !this.byId(id)?.locked && moving.add(id));
        });
        const orig = this.elements.filter(e => moving.has(e.id)).map(e => ({ ...e, points: e.points ? [...e.points] : undefined }));
        const others = this.elements.filter(e => !moving.has(e.id) && !isConnector(e) && e.type !== 'path').map(e => bounds(e));
        this.snapshot();
        this.drag = { kind: 'move', start: p, orig, ids: Array.from(moving), box0: unionBounds(orig.filter(e => !isConnector(e) || (!e.start && !e.end))), others, moved: false, hit, editOnClick };
        return;
      }
      if (!ev.shiftKey) this.selected = [];
      this.drag = { kind: 'marquee', start: p, base: [...this.selected] };
      return;
    }

    if (this.readonly) return;

    if (this.tool === 'eraser') {
      this.snapshot();
      this.drag = { kind: 'erase', removed: 0 };
      if (hit) this.erase(hit);
      return;
    }

    if (this.tool === 'text') {
      // Un clic fuera mientras se escribe solo termina el texto: no crea otro
      if (wasEditing) {
        this.setTool('select');
        return;
      }
      const sp = this.snapPoint(p, ev);
      const e = this.defaultsFor('text', sp.x, sp.y - this.fontSize * 0.65);
      this.commit([...this.elements, e]);
      // Como en otras pizarras: tras colocar el texto se vuelve a seleccionar (T para otro)
      this.setTool('select');
      this.selected = [e.id];
      this.startEdit(e.id);
      return;
    }

    const type: WbType = this.tool === 'pen' || this.tool === 'marker' ? 'path' : this.tool === 'shape' ? this.shapeKind : (this.tool as WbType);
    const sp = type === 'path' ? p : this.snapPoint(p, ev);
    const e = this.defaultsFor(type, sp.x, sp.y);
    if (isConnector(e)) {
      const target = shapeAt(this.elements, p, undefined, 4 / this.view.z);
      if (target) {
        e.start = target.id;
        // Donde se pulsa: en el centro queda flotante; en cualquier otro sitio, fijo en ese punto del borde
        const at = relAnchor(target, p);
        if (at) e.startAt = at;
      }
    }
    this.snapshot();
    this.elements = relink([...this.elements, e]);
    this.drag = { kind: 'create', id: e.id, start: sp };
  };

  private onMove = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d) {
      this.trackHover(ev);
      return;
    }
    if (d.kind === 'pan') {
      this.view = { ...this.view, x: d.vx + ev.clientX - d.sx, y: d.vy + ev.clientY - d.sy };
      return;
    }
    const p = this.world(ev);
    if (d.kind === 'laser') {
      const now = Date.now();
      this.laser = [...this.laser.filter(q => now - q.t < 700), { x: p.x, y: p.y, t: now }];
      return;
    }
    if (d.kind === 'erase') {
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      const id = el?.closest?.('[data-id]')?.getAttribute('data-id');
      if (id && this.el.contains(el!)) this.erase(id);
      return;
    }
    if (d.kind === 'move') {
      let dx = p.x - d.start.x;
      let dy = p.y - d.start.y;
      d.moved = d.moved || Math.abs(dx) + Math.abs(dy) > 1;
      let guides: { gx?: number; gy?: number } = {};
      if (this.snap && !ev.altKey && d.box0.w + d.box0.h > 0) {
        const moved = { ...d.box0, x: d.box0.x + dx, y: d.box0.y + dy };
        const s = snapToGuides(moved, d.others, 6 / this.view.z);
        if (s.gx !== undefined) dx += s.dx;
        else dx = snapValue(d.box0.x + dx, 8) - d.box0.x;
        if (s.gy !== undefined) dy += s.dy;
        else dy = snapValue(d.box0.y + dy, 8) - d.box0.y;
        guides = { gx: s.gx, gy: s.gy };
      }
      this.guides = guides;
      const byId: Record<string, WbElement> = {};
      d.orig.forEach((o: WbElement) => (byId[o.id] = o));
      this.elements = relink(this.elements.map(e => (byId[e.id] ? moveEl(byId[e.id], dx, dy) : e)));
      return;
    }
    if (d.kind === 'resize') {
      const single = d.origs.length === 1 ? d.origs[0] : undefined;
      const keep = ev.shiftKey || (single && (single.type === 'image' || single.type === 'text'));
      const nb = resizeBox(d.box, d.handle, this.snapPoint(p, ev), !!keep);
      const scaled: Record<string, WbElement> = {};
      scaleInto(d.origs, d.box, nb).forEach(e => (scaled[e.id] = e));
      this.elements = relink(this.elements.map(e => scaled[e.id] || e));
      return;
    }
    if (d.kind === 'bend') {
      this.elements = this.elements.map(e => {
        if (e.id !== d.id) return e;
        const n = { ...e };
        // En ángulo se mueve el tramo central; en las demás, la curva pasa por el puntero
        const bend = e.route === 'elbow' ? elbowBendThrough(e, p) : bendThrough(e, p);
        // Cerca de la posición de partida vuelve a ella
        if (Math.abs(bend) < 6 / this.view.z) delete n.bend;
        else n.bend = bend;
        return n;
      });
      return;
    }
    if (d.kind === 'endpoint') {
      const target = shapeAt(this.elements, p, d.id, 4 / this.view.z);
      const at = target ? relAnchor(target, p) : undefined;
      this.bindHint = target?.id;
      this.anchorHint = target && at ? anchorAt(target, at) : undefined;
      this.elements = relink(
        this.elements.map(e => {
          if (e.id !== d.id) return e;
          const n = { ...e };
          const key = d.which === 'start' ? 'startAt' : 'endAt';
          if (target && at) n[key] = at;
          else delete n[key];
          if (d.which === 'start') {
            const ex = e.x + e.w;
            const ey = e.y + e.h;
            if (target) n.start = target.id;
            else delete n.start;
            n.x = p.x;
            n.y = p.y;
            n.w = ex - p.x;
            n.h = ey - p.y;
          } else {
            if (target) n.end = target.id;
            else delete n.end;
            n.w = p.x - e.x;
            n.h = p.y - e.y;
          }
          return n;
        }),
      );
      return;
    }
    if (d.kind === 'marquee') {
      const x = Math.min(d.start.x, p.x);
      const y = Math.min(d.start.y, p.y);
      const m = { x, y, w: Math.abs(p.x - d.start.x), h: Math.abs(p.y - d.start.y) };
      this.marquee = m;
      const inside: string[] = [];
      this.elements.forEach(e => {
        const b = bounds(e);
        if (b.x >= m.x && b.y >= m.y && b.x + b.w <= m.x + m.w && b.y + b.h <= m.y + m.h) this.groupOf(e.id).forEach(id => inside.push(id));
      });
      this.selected = Array.from(new Set([...d.base, ...inside]));
      return;
    }
    if (d.kind === 'create') {
      d.moved = d.moved || Math.hypot(p.x - d.start.x, p.y - d.start.y) > 4;
      const cur = this.byId(d.id);
      if (cur && isConnector(cur)) {
        const found = shapeAt(this.elements, p, cur.start, 4 / this.view.z);
        const target = found && found.id !== cur.id ? found : undefined;
        d.endAt = target ? relAnchor(target, p) : undefined;
        this.bindHint = target?.id;
        this.anchorHint = target && d.endAt ? anchorAt(target, d.endAt) : undefined;
      }
      const sp = cur && cur.type === 'path' ? p : this.snapPoint(p, ev);
      this.elements = relink(
        this.elements.map(e => {
          if (e.id !== d.id) return e;
          if (e.type === 'path') return { ...e, points: [...(e.points || []), Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10] };
          let w = sp.x - d.start.x;
          let hh = sp.y - d.start.y;
          if (isConnector(e)) {
            const sx = e.start ? e.x : d.start.x;
            const sy = e.start ? e.y : d.start.y;
            w = sp.x - sx;
            hh = sp.y - sy;
            if (ev.shiftKey) {
              const a = Math.round(Math.atan2(hh, w) / (Math.PI / 4)) * (Math.PI / 4);
              const len = Math.hypot(w, hh);
              w = Math.cos(a) * len;
              hh = Math.sin(a) * len;
            }
            const n = { ...e, x: sx, y: sy, w, h: hh };
            delete n.end;
            return n;
          }
          if (ev.shiftKey) {
            const s = Math.max(Math.abs(w), Math.abs(hh));
            w = Math.sign(w || 1) * s;
            hh = Math.sign(hh || 1) * s;
          }
          return { ...e, x: Math.min(d.start.x, d.start.x + w), y: Math.min(d.start.y, d.start.y + hh), w: Math.abs(w), h: Math.abs(hh) };
        }),
      );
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
    this.guides = {};
    if (d.kind === 'laser' || d.kind === 'pan') return;
    if (d.kind === 'marquee') {
      this.marquee = undefined;
      if (this.selected.length) this.announce(t(this.selected.length === 1 ? 'wbSelectedOne' : 'wbSelected', { n: this.selected.length }));
      return;
    }
    if (d.kind === 'move') {
      if (!d.moved) {
        this.past = this.past.slice(0, -1);
        if (d.editOnClick && ev.pointerType !== 'touch') this.startEdit(d.hit);
        return;
      }
      // Un conector que se mueve sin su figura se suelta de ella
      const moving = new Set<string>(d.ids);
      this.elements = relink(
        this.elements.map(e => {
          if (!isConnector(e) || !moving.has(e.id)) return e;
          const n = { ...e };
          if (n.start && !moving.has(n.start)) delete n.start;
          if (n.end && !moving.has(n.end)) delete n.end;
          return n;
        }),
      );
      this.changed();
      return;
    }
    if (d.kind === 'bend') {
      this.changed();
      return;
    }
    if (d.kind === 'endpoint') {
      const hint = this.bindHint;
      this.bindHint = undefined;
      this.anchorHint = undefined;
      if (hint) this.announce(t('wbConnected', { type: t('wbType_' + this.byId(hint)!.type) }));
      this.changed();
      return;
    }
    if (d.kind === 'resize' || d.kind === 'erase') {
      this.changed();
      return;
    }
    if (d.kind === 'create') {
      const hint = this.bindHint;
      this.bindHint = undefined;
      this.anchorHint = undefined;
      const cur = this.byId(d.id);
      if (!cur) return;
      // «+» sin arrastrar: crea una figura igual al lado y la conecta
      if (d.linkFrom && !d.moved) {
        this.quickAdd(d.linkFrom, d.side, d.id);
        return;
      }
      let n = cur;
      const tiny = cur.type === 'path' ? (cur.points || []).length < 4 : Math.abs(cur.w) < 4 && Math.abs(cur.h) < 4;
      if (tiny && cur.type !== 'path') {
        if (isConnector(cur)) n = { ...cur, w: 120, h: 0 };
        else if (cur.type === 'note') n = { ...cur, x: cur.x - 80, y: cur.y - 80, w: 160, h: 160 };
        else if (cur.type === 'frame') n = { ...cur, x: cur.x - 160, y: cur.y - 120, w: 320, h: 240 };
        else n = { ...cur, x: cur.x - 60, y: cur.y - 40, w: 120, h: 80 };
      }
      if (isConnector(n) && hint && hint !== n.start) {
        n = { ...n, end: hint };
        if (d.endAt) n.endAt = d.endAt;
        else delete n.endAt;
      }
      if (cur.type === 'path' && cur.points) {
        const b = bounds(cur);
        n = { ...cur, x: b.x, y: b.y, w: b.w, h: b.h };
      }
      this.elements = relink(this.elements.map(e => (e.id === cur.id ? n : e)));
      this.changed();
      this.announce(t('wbCreated', { type: t('wbType_' + n.type) }));
      if (n.type !== 'path') {
        this.tool = 'select';
        this.selected = [n.id];
      }
      if (n.type === 'note' || n.type === 'frame') this.startEdit(n.id);
    }
  };

  /** Crea al lado de `fromId` una figura igual y la une con el conector `connId`. */
  private quickAdd(fromId: string, side: string, connId: string) {
    const src = this.byId(fromId);
    if (!src) return;
    const b = bounds(src);
    const gap = 80;
    const dx = side === 'e' ? b.w + gap : side === 'w' ? -(b.w + gap) : 0;
    const dy = side === 's' ? b.h + gap : side === 'n' ? -(b.h + gap) : 0;
    const copy: WbElement = { ...src, id: this.newId(), x: src.x + dx, y: src.y + dy, text: '', locked: undefined, groupId: undefined };
    if (copy.points) copy.points = copy.points.map((v, i) => v + (i % 2 ? dy : dx));
    const els = this.elements.map(e => (e.id === connId ? { ...e, end: copy.id, endAt: SIDE_ANCHORS[OPPOSITE[side]] } : e));
    this.elements = relink([...els, copy]);
    this.changed();
    this.selected = [copy.id];
    this.tool = 'select';
    this.announce(t('wbCreated', { type: t('wbType_' + copy.type) }));
    if (copy.type !== 'image') this.startEdit(copy.id);
  }

  /** Figura bajo el puntero (con «Seleccionar» o «Flecha»): enseña sus puntos de conexión. */
  private trackHover(ev: PointerEvent) {
    if (this.readonly || ev.pointerType === 'touch' || (this.tool !== 'select' && this.tool !== 'arrow')) {
      if (this.hoverId) this.hoverId = undefined;
      return;
    }
    const tgt = ev.target as Element;
    if (tgt && tgt.closest && tgt.closest('[data-handle]')) return;
    const id = this.hitId(ev);
    const e = this.byId(id);
    const next = e && isBindable(e) && e.type !== 'text' && !e.locked ? e.id : undefined;
    if (next !== this.hoverId) this.hoverId = next;
  }

  /** Inserta un icono de SAMI en el centro de la vista (con fondo suave, como en Miro). */
  private insertIcon(name: string) {
    if (this.readonly || !getIcon(name)) return;
    const c = this.viewCenter();
    const e: WbElement = {
      id: this.newId(),
      type: 'icon',
      icon: name,
      x: Math.round(c.x - 32),
      y: Math.round(c.y - 32),
      w: 64,
      h: 64,
      stroke: this.strokeKey === 'ink' ? 'accent' : this.strokeKey,
      fill: this.fillKey === 'none' ? 'accent-soft' : this.fillKey,
      width: 2,
    };
    this.commit([...this.elements, e]);
    this.tool = 'select';
    this.selected = [e.id];
    this.announce(t('wbCreated', { type: t('wbType_icon') }));
  }

  private erase(id: string) {
    const e = this.byId(id);
    if (!e || e.locked) return;
    this.elements = relink(this.elements.filter(x => x.id !== id));
    this.drag && (this.drag.removed += 1);
    this.announce(t('wbDeleted', { n: 1 }));
  }

  private startLaserFade() {
    if (this.laserTimer) return;
    this.laserTimer = window.setInterval(() => {
      const now = Date.now();
      const keep = this.laser.filter(q => now - q.t < 700);
      if (keep.length !== this.laser.length) this.laser = keep;
      if (!keep.length && this.drag?.kind !== 'laser') {
        window.clearInterval(this.laserTimer);
        this.laserTimer = undefined;
      }
    }, 50);
  }

  // ----------------------------------------------------------------- texto

  /** ¿Se puede escribir en él? (todo menos trazos a mano e imágenes). */
  private canEdit(id?: string): boolean {
    const e = this.byId(id);
    return !!e && e.type !== 'path' && e.type !== 'image' && e.type !== 'icon' && !e.locked && !this.readonly;
  }

  /** Figuras, notas y textos: un clic sobre ellos ya elegidos abre la edición. */
  private clickEditable(id?: string): boolean {
    const e = this.byId(id);
    return this.canEdit(id) && !!e && !isConnector(e) && e.type !== 'frame';
  }

  /**
   * Abre el editor de texto del elemento. Con `typed`, empieza con esa tecla
   * añadida (escribir con una figura elegida la edita directamente).
   */
  private startEdit(id?: string, typed?: string) {
    if (!id || !this.canEdit(id)) return;
    const e = this.byId(id)!;
    if (this.editing === id && !typed) return;
    if (this.editing && this.editing !== id) this.finishEdit();
    this.editing = id;
    this.selected = [id];
    this.editText = (e.text || '') + (typed || '');
    // Marco con su título por defecto: se selecciona para reemplazarlo
    const selectAll = !typed && (e.type === 'frame' ? e.text === t('wbType_frame') : false);
    requestAnimationFrame(() => {
      const ta = this.el.querySelector('.sami-wb__editor') as HTMLTextAreaElement;
      if (!ta) return;
      ta.focus();
      if (selectAll) ta.select();
      else ta.setSelectionRange(ta.value.length, ta.value.length);
    });
  }

  /** Alto que necesita el texto dentro de una figura o nota (para que no se salga). */
  private fitHeight(e: WbElement, text: string): number {
    if (!text || isConnector(e) || e.type === 'text' || e.type === 'frame') return e.h;
    const fs = e.fontSize || 16;
    if (e.type === 'note') {
      const lines = wrapText(text, e.w - 24, fs, e.font).length;
      return Math.max(e.h, Math.ceil(24 + fs * 0.4 + lines * fs * 1.3));
    }
    const la = labelArea(e);
    const lines = wrapText(text, Math.max(10, la.w), fs, e.font).length;
    const need = lines * fs * 1.3 + 12;
    const FRAC: Record<string, number> = { ellipse: 0.72, hexagon: 0.8, diamond: 0.55, triangle: 0.45, star: 0.4, parallelogram: 0.85, callout: 0.6, cylinder: 0.65 };
    const frac = FRAC[e.type] || 1;
    const avail = e.h * frac - (frac === 1 ? 8 : 0);
    return need > avail ? Math.ceil((need + (frac === 1 ? 8 : 0)) / frac) : e.h;
  }

  private textSize(text: string, fs: number, font?: WbFont) {
    const lines = text.split('\n');
    return { w: Math.max(20, Math.max(...lines.map(l => l.length)) * fs * charWidth(font)), h: lines.length * fs * 1.3 };
  }

  private finishEdit() {
    const id = this.editing;
    if (!id) return;
    this.editing = undefined;
    const text = this.editText.replace(/\s+$/, '');
    const e = this.byId(id);
    if (!e) return;
    if (e.type === 'text' && !text) {
      this.commit(this.elements.filter(x => x.id !== id));
      this.selected = [];
      return;
    }
    if ((e.text || '') === text) return;
    this.commit(
      relink(
        this.elements.map(x => {
          if (x.id !== id) return x;
          if (x.type !== 'text') return { ...x, text, h: this.fitHeight(x, text) };
          return { ...x, text, ...this.textSize(text, x.fontSize || 18, x.font) };
        }),
      ),
    );
    this.stage?.focus({ preventScroll: true });
  }

  // --------------------------------------------------------- portapapeles

  private copySelection(cut = false) {
    const sel = this.selectedEls();
    if (!sel.length) return;
    const ids = new Set(sel.map(e => e.id));
    // Incluye los conectores que unen dos elementos copiados
    const extra = this.elements.filter(e => isConnector(e) && !ids.has(e.id) && e.start && e.end && ids.has(e.start) && ids.has(e.end));
    this.clip = [...sel, ...extra].map(e => ({ ...e }));
    this.pasteCount = 0;
    try {
      navigator.clipboard?.writeText(JSON.stringify({ type: 'sami-whiteboard', version: 2, elements: this.clip }));
    } catch (e) {
      /* sin portapapeles del sistema */
    }
    if (cut) {
      this.commit(relink(this.elements.filter(e => !ids.has(e.id) || e.locked)));
      this.selected = [];
    }
    this.announce(t('wbCopied', { n: this.clip.length }));
  }

  private pasteElements(src: WbElement[], at?: { x: number; y: number }) {
    if (!src.length) return;
    this.pasteCount += 1;
    const map: Record<string, string> = {};
    const groups: Record<string, string> = {};
    src.forEach(e => (map[e.id] = this.newId()));
    const box = unionBounds(src);
    const off = at ? { x: at.x - (box.x + box.w / 2), y: at.y - (box.y + box.h / 2) } : { x: 24 * this.pasteCount, y: 24 * this.pasteCount };
    const copies = src.map(e => {
      const n: WbElement = moveEl({ ...e, id: map[e.id], locked: undefined }, off.x, off.y);
      if (e.groupId) n.groupId = groups[e.groupId] = groups[e.groupId] || this.newId();
      if (e.start) map[e.start] ? (n.start = map[e.start]) : delete n.start;
      if (e.end) map[e.end] ? (n.end = map[e.end]) : delete n.end;
      return n;
    });
    this.commit(relink([...this.elements, ...copies]));
    this.selected = copies.map(c => c.id);
    this.tool = 'select';
    this.announce(t('wbPasted', { n: copies.length }));
  }

  private onPaste = (ev: ClipboardEvent) => {
    if (this.editing || this.readonly) return;
    window.clearTimeout(this.pasteTimer);
    const dt = ev.clipboardData;
    if (!dt) return;
    const file = Array.from(dt.files || []).find(f => f.type.indexOf('image/') === 0);
    if (file) {
      ev.preventDefault();
      this.insertImage(file);
      return;
    }
    const text = dt.getData('text/plain');
    if (!text) {
      this.pasteElements(this.clip);
      return;
    }
    ev.preventDefault();
    try {
      const data = JSON.parse(text);
      if (data && data.type === 'sami-whiteboard' && Array.isArray(data.elements)) {
        this.pasteElements(clean(data.elements));
        return;
      }
    } catch (e) {
      /* texto normal */
    }
    // Código de un diagrama (Mermaid, draw.io o Excalidraw): se dibuja
    if (looksLikeMermaid(text) || looksLikeDrawio(text) || /^\s*\{\s*"type"\s*:\s*"excalidraw/.test(text)) {
      this.importText(text);
      return;
    }
    const c = this.viewCenter();
    const long = text.length > 60 || text.indexOf('\n') >= 0;
    const fs = 16;
    const el: WbElement = long
      ? { ...this.defaultsFor('note', c.x - 100, c.y - 80), w: 200, h: 160, text: text.slice(0, 2000) }
      : { ...this.defaultsFor('text', c.x, c.y), text, fontSize: fs, ...this.textSize(text, fs, this.font) };
    this.commit([...this.elements, el]);
    this.selected = [el.id];
    this.tool = 'select';
    this.announce(t('wbPasted', { n: 1 }));
  };

  // -------------------------------------------------------------- imágenes

  private insertImage(file: File, at?: { x: number; y: number }) {
    const r = new FileReader();
    r.onerror = () => this.announce(t('wbImageError'));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => this.announce(t('wbImageError'));
      img.onload = () => {
        let src = String(r.result);
        let w = img.naturalWidth || 320;
        let h = img.naturalHeight || 240;
        // Las fotos grandes se reducen para que quepan en localStorage
        const max = 1600;
        if (Math.max(w, h) > max) {
          const k = max / Math.max(w, h);
          const c = document.createElement('canvas');
          c.width = Math.round(w * k);
          c.height = Math.round(h * k);
          c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
          src = c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85);
        }
        const k = Math.min(1, 420 / w, 320 / h);
        w = Math.round(w * k);
        h = Math.round(h * k);
        const c = at || this.viewCenter();
        const el: WbElement = { id: this.newId(), type: 'image', x: Math.round(c.x - w / 2), y: Math.round(c.y - h / 2), w, h, stroke: 'none', fill: 'none', width: 0, src };
        this.commit([...this.elements, el]);
        this.selected = [el.id];
        this.tool = 'select';
        this.announce(t('wbCreated', { type: t('wbType_image') }));
      };
      img.src = String(r.result);
    };
    r.readAsDataURL(file);
  }

  private onDrop = (ev: DragEvent) => {
    ev.preventDefault();
    this.dropping = false;
    if (this.readonly) return;
    const files = Array.from(ev.dataTransfer?.files || []);
    const p = this.world(ev);
    files.forEach((f, i) => this.importFile(f, { x: p.x + i * 24, y: p.y + i * 24 }));
  };

  // --------------------------------------------------------------- teclado

  private insertAtCenter() {
    const c = this.viewCenter();
    const type: WbType = this.tool === 'pen' || this.tool === 'marker' ? 'rect' : this.tool === 'shape' ? this.shapeKind : (this.tool as WbType);
    let e = this.defaultsFor(type, c.x, c.y);
    if (isConnector(e)) e = { ...e, x: c.x - 60, w: 120, h: 0 };
    else if (type === 'note') e = { ...e, x: c.x - 80, y: c.y - 80, w: 160, h: 160 };
    else if (type === 'frame') e = { ...e, x: c.x - 160, y: c.y - 120, w: 320, h: 240 };
    else if (type !== 'text') e = { ...e, x: c.x - 60, y: c.y - 40, w: 120, h: 80 };
    this.commit([...this.elements, e]);
    this.tool = 'select';
    this.selected = [e.id];
    this.announce(t('wbCreated', { type: t('wbType_' + type) }));
    if (type === 'text' || type === 'note' || type === 'frame') this.startEdit(e.id);
  }

  /** Tab / Mayús+Tab recorren los elementos (y los centran si no se ven). */
  private cycle(back: boolean) {
    if (!this.elements.length) return;
    const cur = this.selected.length ? this.elements.findIndex(e => e.id === this.selected[this.selected.length - 1]) : -1;
    const n = this.elements.length;
    const i = cur < 0 ? (back ? n - 1 : 0) : (cur + (back ? -1 : 1) + n) % n;
    const e = this.elements[i];
    this.tool = 'select';
    this.selected = [e.id];
    const r = this.stage!.getBoundingClientRect();
    const c = center(e);
    const sx = this.view.x + c.x * this.view.z;
    const sy = this.view.y + c.y * this.view.z;
    if (sx < 40 || sy < 40 || sx > r.width - 40 || sy > r.height - 40) this.view = { ...this.view, x: r.width / 2 - c.x * this.view.z, y: r.height / 2 - c.y * this.view.z };
    this.announce(`${t('wbType_' + e.type)}${e.text ? `: ${e.text.slice(0, 80)}` : ''} (${i + 1}/${n})`);
  }

  private onKey = (ev: KeyboardEvent) => {
    if (this.editing) {
      if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && ['<', '>', ',', '.'].indexOf(ev.key) >= 0) {
        ev.preventDefault();
        this.stepFont(ev.key === '>' || ev.key === '.' ? 1 : -1);
        return;
      }
      // El editor aún no tiene el foco (se dibuja en el siguiente fotograma): no perder lo que se escribe
      const ta = this.el.querySelector('.sami-wb__editor') as HTMLTextAreaElement | null;
      if (ev.target !== ta && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.isComposing && ev.key.length === 1) {
        ev.preventDefault();
        this.editText += ev.key;
        if (ta) {
          ta.value = this.editText;
          ta.focus();
          ta.setSelectionRange(ta.value.length, ta.value.length);
        }
      }
      return;
    }
    const mod = ev.ctrlKey || ev.metaKey;
    const k = ev.key.toLowerCase();
    // Con un solo elemento con texto elegido, escribir lo edita (las letras no cambian de herramienta)
    if (!mod && !ev.altKey && !ev.isComposing && ev.key.length === 1 && ev.key !== ' ' && this.tool === 'select' && this.selected.length === 1 && this.canEdit(this.selected[0])) {
      ev.preventDefault();
      this.startEdit(this.selected[0], ev.key);
      return;
    }
    if (k === 'escape') {
      if (this.ctx) this.ctx = undefined;
      else {
        this.selected = [];
        this.tool = 'select';
      }
      return;
    }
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
      this.view = { ...HOME };
      return;
    }
    if (ev.shiftKey && (ev.code === 'Digit1' || k === '!')) {
      ev.preventDefault();
      this.zoomToFit();
      return;
    }
    if (ev.shiftKey && (ev.code === 'Digit2' || k === '"' || k === '@')) {
      ev.preventDefault();
      if (this.selected.length) this.zoomToFit(true, true);
      return;
    }
    if (k === '?') {
      ev.preventDefault();
      this.openShortcuts();
      return;
    }
    if (k === 'tab') {
      ev.preventDefault();
      this.cycle(ev.shiftKey);
      return;
    }
    if (k === 'k' && !mod) {
      this.setTool('laser');
      return;
    }
    if (this.readonly) return;
    if (mod && k === 'a') {
      ev.preventDefault();
      this.tool = 'select';
      this.selected = this.elements.map(e => e.id);
      this.announce(t(this.selected.length === 1 ? 'wbSelectedOne' : 'wbSelected', { n: this.selected.length }));
      return;
    }
    if (mod && k === 'd') {
      ev.preventDefault();
      this.duplicate();
      return;
    }
    if (mod && (k === 'c' || k === 'x')) {
      ev.preventDefault();
      this.copySelection(k === 'x');
      return;
    }
    if (mod && k === 'v') {
      // El evento «paste» trae lo del sistema; si no llega, se pega lo copiado aquí
      window.clearTimeout(this.pasteTimer);
      this.pasteTimer = window.setTimeout(() => this.pasteElements(this.clip), 80);
      return;
    }
    if (mod && k === 'g') {
      ev.preventDefault();
      ev.shiftKey ? this.ungroup() : this.group();
      return;
    }
    if (mod && ev.shiftKey && k === 'l') {
      ev.preventDefault();
      this.toggleLock();
      return;
    }
    // Ctrl+Shift+< / > (también , y .): texto más chico o más grande
    if (mod && ev.shiftKey && ['<', '>', ',', '.'].indexOf(k) >= 0) {
      ev.preventDefault();
      this.stepFont(k === '>' || k === '.' ? 1 : -1);
      return;
    }
    if (mod && (k === ']' || k === '[')) {
      ev.preventDefault();
      this.order(k === ']' ? (ev.shiftKey ? 'front' : 'forward') : ev.shiftKey ? 'back' : 'backward');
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
    if (k === 'enter') {
      ev.preventDefault();
      if (['select', 'hand', 'eraser', 'laser'].indexOf(this.tool) < 0) this.insertAtCenter();
      else if (this.selected.length === 1) this.startEdit(this.selected[0]);
      return;
    }
    if (k.indexOf('arrow') === 0 && this.selected.length) {
      ev.preventDefault();
      const s = ev.shiftKey ? 10 : 1;
      const dx = k === 'arrowleft' ? -s : k === 'arrowright' ? s : 0;
      const dy = k === 'arrowup' ? -s : k === 'arrowdown' ? s : 0;
      this.commit(relink(this.elements.map(e => (this.selected.indexOf(e.id) >= 0 && !e.locked ? moveEl(e, dx, dy) : e))));
      return;
    }
    if (mod || ev.altKey) return;
    if (k === 'i') {
      ev.preventDefault();
      (this.el.querySelector('.sami-wb__img-file') as HTMLInputElement)?.click();
      return;
    }
    if (SHAPE_KEYS[k]) {
      ev.preventDefault();
      this.setShape(SHAPE_KEYS[k]);
      return;
    }
    if (k === 's') {
      ev.preventDefault();
      this.setShape(this.shapeKind);
      return;
    }
    if (KEYMAP[k]) {
      ev.preventDefault();
      this.setTool(KEYMAP[k]);
    }
  };

  private onKeyUp = (ev: KeyboardEvent) => {
    if (ev.key === ' ') this.spaceHand = false;
  };

  // --------------------------------------------------------- operaciones

  private removeSelected() {
    const del = this.selected.filter(id => !this.byId(id)?.locked);
    if (!del.length) return;
    this.commit(relink(this.elements.filter(e => del.indexOf(e.id) < 0)));
    this.selected = this.selected.filter(id => del.indexOf(id) < 0);
    this.announce(t('wbDeleted', { n: del.length }));
  }

  private duplicate() {
    if (!this.selected.length) return;
    const src = this.selectedEls();
    this.pasteCount = 0;
    const keep = this.clip;
    this.clip = src;
    this.pasteElements(src);
    this.clip = keep;
    this.announce(t('wbDuplicated', { n: src.length }));
  }

  private order(op: WbOrder) {
    if (!this.selected.length) return;
    this.commit(reorder(this.elements, this.selected, op));
    this.announce(t('wbOrder_' + op));
  }

  private align(mode: WbAlign) {
    this.commit(alignElements(this.elements, this.selected, mode));
    this.announce(t('wbAlign_' + mode));
  }

  private spread(axis: 'h' | 'v') {
    this.commit(distribute(this.elements, this.selected, axis));
    this.announce(t('wbDistribute_' + axis));
  }

  private group() {
    if (this.selected.length < 2) return;
    const gid = this.newId();
    this.commit(this.elements.map(e => (this.selected.indexOf(e.id) >= 0 ? { ...e, groupId: gid } : e)));
    this.announce(t('wbGrouped'));
  }

  private ungroup() {
    if (!this.selectedEls().some(e => e.groupId)) return;
    this.commit(
      this.elements.map(e => {
        if (this.selected.indexOf(e.id) < 0 || !e.groupId) return e;
        const n = { ...e };
        delete n.groupId;
        return n;
      }),
    );
    this.announce(t('wbUngrouped'));
  }

  private toggleLock() {
    const sel = this.selectedEls();
    if (!sel.length) return;
    const lock = sel.some(e => !e.locked);
    this.commit(
      this.elements.map(e => {
        if (this.selected.indexOf(e.id) < 0) return e;
        const n = { ...e };
        if (lock) n.locked = true;
        else delete n.locked;
        return n;
      }),
    );
    this.announce(lock ? t('wbLockedMsg', { n: sel.length }) : t('wbUnlockedMsg'));
  }

  private unlockAll() {
    if (!this.elements.some(e => e.locked)) return;
    this.commit(
      this.elements.map(e => {
        if (!e.locked) return e;
        const n = { ...e };
        delete n.locked;
        return n;
      }),
    );
    this.announce(t('wbUnlockedMsg'));
  }

  /** Tamaño de texto libre (6–200 px) para lo elegido y para lo próximo que se cree. */
  private setFontSize(v: number) {
    if (!isFinite(v)) return;
    const fs = Math.round(Math.min(FONT_MAX, Math.max(FONT_MIN, v)));
    this.fontSize = fs;
    this.applyStyle({ fontSize: fs });
  }

  /** Agranda o achica el texto paso a paso; con tamaños distintos, cada uno cambia desde el suyo. */
  private stepFont(delta: number) {
    const fs = (e: WbElement) => Math.round(Math.min(FONT_MAX, Math.max(FONT_MIN, (e.fontSize || (e.type === 'text' ? 18 : 16)) + delta)));
    if (!this.selected.length) {
      this.fontSize = Math.round(Math.min(FONT_MAX, Math.max(FONT_MIN, this.fontSize + delta)));
      return;
    }
    const first = this.byId(this.selected[0]);
    if (first) this.fontSize = fs(first);
    this.applyStyle(e => ({ fontSize: fs(e) }));
  }

  private applyStyle(patchOrFn: Partial<WbElement> | ((e: WbElement) => Partial<WbElement>)) {
    if (!this.selected.length) return;
    this.commit(
      relink(
        this.elements.map(e => {
          if (this.selected.indexOf(e.id) < 0) return e;
          const p: Partial<WbElement> = { ...(typeof patchOrFn === 'function' ? patchOrFn(e) : patchOrFn) };
          if ((isConnector(e) || e.type === 'path' || e.type === 'text' || e.type === 'image') && 'fill' in p) delete p.fill;
          // Elegir otro recorrido quita la curvatura hecha a mano
          if ('route' in p && isConnector(e) && e.bend) return { ...e, ...p, bend: undefined };
          if (e.type === 'image' && ('stroke' in p || 'width' in p)) {
            delete p.stroke;
            delete p.width;
          }
          if (e.type === 'text' && (p.fontSize || p.font)) {
            const fs = p.fontSize || e.fontSize || 18;
            return { ...e, ...p, ...this.textSize(e.text || '', fs, p.font || e.font) };
          }
          return { ...e, ...p };
        }),
      ),
    );
  }

  /** Qué exporta el menú: todo, lo elegido o un marco. */
  private exportIds(): string[] | undefined {
    const sc = this.exportScope;
    if (sc === 'selection') return this.selected.length ? [...this.selected] : undefined;
    if (sc !== 'all' && this.byId(sc)) return [sc];
    return undefined;
  }

  private exportName(): string {
    const sc = this.exportScope;
    if (sc === 'selection' && this.selected.length) return `${this.filename}-${t('wbExportSlugSelection')}`;
    const f = sc !== 'all' ? this.byId(sc) : undefined;
    if (!f) return this.filename;
    let slug = String(f.text || t('wbType_frame')).toLowerCase();
    if (slug.normalize) slug = slug.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    slug = slug.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return slug ? `${this.filename}-${slug}` : this.filename;
  }

  private async download(kind: WbExportFormat, ids?: string[]) {
    let blob: Blob;
    const els = ids && ids.length ? exportSet(this.elements, ids) : this.elements;
    // El PNG y el SVG llevan dentro la pizarra: al abrirlos aquí se siguen editando
    if (kind === 'png') blob = await this.exportPng(2, ids);
    else if (kind === 'jpg') blob = (await this.raster(2, ids, 'image/jpeg')).blob;
    else if (kind === 'svg') blob = new Blob([await this.exportSvg(ids)], { type: 'image/svg+xml' });
    else if (kind === 'pdf') blob = await this.exportPdf(ids);
    else if (kind === 'html') blob = new Blob([await this.exportHtml(ids)], { type: 'text/html;charset=utf-8' });
    else if (kind === 'drawio') blob = new Blob([await this.exportDrawio(ids)], { type: 'application/xml' });
    else if (kind === 'mmd') blob = new Blob([await this.exportMermaid(ids)], { type: 'text/plain;charset=utf-8' });
    else blob = new Blob([JSON.stringify({ type: 'sami-whiteboard', version: 2, elements: els }, null, 2)], { type: 'application/json' });
    const file = `${ids ? this.exportName() : this.filename}.${kind}`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    this.announce(t('wbExported', { file }));
  }

  /** Abre el menú de exportar con lo elegido (o el marco elegido) ya marcado. */
  private openExport() {
    const sel = this.selectedEls();
    this.exportScope = sel.length === 1 && sel[0].type === 'frame' ? sel[0].id : sel.length ? 'selection' : 'all';
    const pop = this.el.querySelector('.sami-wb__export') as any;
    if (pop && pop.show) pop.show(true);
  }

  private async copyImage(ids?: string[]) {
    try {
      const blob = await this.exportPng(2, ids);
      const Item = (window as any).ClipboardItem;
      if (!Item || !navigator.clipboard || !(navigator.clipboard as any).write) throw new Error('clipboard');
      await (navigator.clipboard as any).write([new Item({ 'image/png': blob })]);
      this.announce(t('wbImageCopied'));
    } catch (e) {
      this.announce(t('wbCopyImageError'));
    }
  }

  /** Abre el diálogo «Pegar código». */
  private openCode() {
    this.codeError = '';
    this.codeOpen = true;
  }

  private async submitCode() {
    const text = this.codeText.trim();
    if (!text) {
      this.codeError = t('wbMermaidEmpty');
      return;
    }
    this.codeError = '';
    const n = await this.importText(text);
    if (n) {
      this.codeOpen = false;
      this.codeText = '';
    }
  }

  private renderCodeDialog() {
    if (this.readonly) return null;
    return (
      <sami-modal
        class="sami-wb__code"
        heading={t('wbPasteCode')}
        description={t('wbPasteCodeHint')}
        size="lg"
        open={this.codeOpen}
        onSamiClose={() => (this.codeOpen = false)}
        onKeyDown={(ev: KeyboardEvent) => ev.stopPropagation()}
      >
        <sami-textarea
          class="sami-wb__code-text"
          label={t('wbCode')}
          rows={10}
          value={this.codeText}
          placeholder={MERMAID_SAMPLE}
          error={this.codeError || undefined}
          onSamiInput={(ev: CustomEvent<string>) => {
            this.codeText = ev.detail || '';
            if (this.codeError) this.codeError = '';
          }}
        ></sami-textarea>
        <p class="sami-wb__code-formats">{t('wbCodeFormats')}</p>
        <div slot="footer" class="sami-wb__code-actions">
          <sami-button variant="ghost" size="sm" icon="sparkles" label={t('wbCodeSample')} onClick={() => (this.codeText = MERMAID_SAMPLE)}></sami-button>
          <sami-button variant="secondary" size="sm" label={t('cancel')} onClick={() => (this.codeOpen = false)}></sami-button>
          <sami-button variant="primary" size="sm" icon="shapes" label={t('wbCodeInsert')} onClick={() => this.submitCode()}></sami-button>
        </div>
      </sami-modal>
    );
  }

  private async toggleFullscreen() {
    const on = !this.fullscreen;
    try {
      if (on && this.el.requestFullscreen) await this.el.requestFullscreen();
      else if (!on && document.fullscreenElement) await document.exitFullscreen();
    } catch (e) {
      /* sin API: queda el modo de página completa por CSS */
    }
    this.fullscreen = on;
    requestAnimationFrame(() => this.measure());
  }

  private openShortcuts() {
    const m = this.el.querySelector('.sami-wb__keys') as any;
    m?.show?.();
  }

  private openContext = (ev: MouseEvent) => {
    ev.preventDefault();
    if (this.editing) this.finishEdit();
    const hit = this.hitId(ev);
    if (hit && this.selected.indexOf(hit) < 0) {
      this.selected = this.groupOf(hit);
      this.tool = 'select';
    }
    const r = this.stage!.getBoundingClientRect();
    this.ctx = { x: Math.min(ev.clientX - r.left, r.width - 230), y: Math.min(ev.clientY - r.top, r.height - 16) };
    requestAnimationFrame(() => (this.el.querySelector('.sami-wb__ctx button') as HTMLElement)?.focus());
  };

  // ---------------------------------------------------------------- dibujo

  private renderLabel(e: WbElement, cx: number, cy: number, maxW: number) {
    if (!e.text || this.editing === e.id) return null;
    const fs = e.fontSize || 16;
    const lines = wrapText(e.text, Math.max(10, maxW), fs, e.font);
    const top = cy - ((lines.length - 1) * fs * 1.3) / 2;
    const align = e.align || 'center';
    const ax = align === 'left' ? cx - maxW / 2 : align === 'right' ? cx + maxW / 2 : cx;
    return (
      <text
        class="sami-wb__label"
        style={{ fill: color('ink', STROKES), fontFamily: FONTS[e.font || 'sans'] }}
        font-size={fs}
        text-anchor={align === 'left' ? 'start' : align === 'right' ? 'end' : 'middle'}
        dominant-baseline="central"
      >
        {lines.map((l, i) => (
          <tspan x={ax} y={top + i * fs * 1.3}>
            {l || ' '}
          </tspan>
        ))}
      </text>
    );
  }

  private renderEl(e: WbElement) {
    const sw = e.width || 2;
    const st: any = { stroke: color(e.stroke, STROKES), fill: color(e.fill, FILLS) };
    const da = dashArray(e.dash, sw);
    const common: any = { style: st, 'stroke-width': sw, 'stroke-dasharray': da, 'stroke-linecap': e.dash === 'dotted' ? 'round' : undefined, 'stroke-linejoin': 'round' };
    const fs = e.fontSize || 16;
    if (isShape(e)) {
      const b = bounds(e);
      const la = labelArea(e);
      let body: any;
      if (e.type === 'rect' || e.type === 'pill') {
        const rx = e.type === 'pill' ? Math.min(b.w, b.h) / 2 : e.corners === 'sharp' ? 0 : Math.min(10, b.w / 4, b.h / 4);
        body = <rect x={b.x} y={b.y} width={Math.max(1, b.w)} height={Math.max(1, b.h)} rx={rx} {...common} pointer-events="all" />;
      } else if (e.type === 'ellipse') body = <ellipse cx={b.x + b.w / 2} cy={b.y + b.h / 2} rx={Math.max(0.5, b.w / 2)} ry={Math.max(0.5, b.h / 2)} {...common} pointer-events="all" />;
      else body = <path d={shapePath(e)} {...common} pointer-events="all" />;
      return [body, e.type === 'cylinder' ? <path d={cylinderRim(e)} {...common} style={{ stroke: st.stroke, fill: 'none' }} /> : null, this.renderLabel(e, la.cx, la.cy, la.w)];
    }
    switch (e.type) {
      case 'line':
      case 'arrow': {
        const g = connectorGeometry(e);
        const heads = headsOf(e);
        const x2 = e.x + e.w;
        const y2 = e.y + e.h;
        const hs = headPath(heads.start, e.x, e.y, g.startAngle, sw);
        const he = headPath(heads.end, x2, y2, g.endAngle, sw);
        const head = (hp: { d: string; filled: boolean } | null) =>
          hp ? <path d={hp.d} style={{ stroke: st.stroke, fill: hp.filled ? st.stroke : 'none' }} stroke-width={sw} stroke-linecap="round" stroke-linejoin="round" /> : null;
        const out: any[] = [
          <path d={g.d} style={{ stroke: st.stroke, fill: 'none' }} stroke-width={sw} stroke-dasharray={da} stroke-linecap="round" stroke-linejoin="round" />,
          head(hs),
          head(he),
          <path data-ui="hit" d={g.d} stroke="transparent" fill="none" stroke-width={Math.max(14, sw + 10)} pointer-events="stroke" />,
        ];
        if (e.text && this.editing !== e.id) {
          const lines = wrapText(e.text, 180, fs, e.font);
          const lw = Math.min(180, Math.max(...lines.map(l => l.length)) * fs * charWidth(e.font)) + 12;
          const lh = lines.length * fs * 1.3 + 6;
          out.push(<rect x={g.mid.x - lw / 2} y={g.mid.y - lh / 2} width={lw} height={lh} rx={4} style={{ fill: color('surface', FILLS) }} pointer-events="all" />);
          out.push(
            <text class="sami-wb__label" style={{ fill: color('ink', STROKES), fontFamily: FONTS[e.font || 'sans'] }} font-size={fs} text-anchor="middle" dominant-baseline="central">
              {lines.map((l, i) => (
                <tspan x={g.mid.x} y={g.mid.y - ((lines.length - 1) * fs * 1.3) / 2 + i * fs * 1.3}>
                  {l || ' '}
                </tspan>
              ))}
            </text>,
          );
        }
        return out;
      }
      case 'path': {
        const d = smooth(e.points || []);
        return [
          <path d={d} style={{ stroke: st.stroke, fill: 'none' }} stroke-width={sw} stroke-dasharray={da} stroke-linecap="round" stroke-linejoin="round" />,
          <path data-ui="hit" d={d} stroke="transparent" fill="none" stroke-width={Math.max(14, sw + 10)} pointer-events="stroke" />,
        ];
      }
      case 'text': {
        if (this.editing === e.id) return <rect x={e.x} y={e.y} width={Math.max(20, e.w)} height={e.h} fill="transparent" />;
        const lines = (e.text || '').split('\n');
        const align = e.align || 'left';
        const ax = align === 'center' ? e.x + e.w / 2 : align === 'right' ? e.x + e.w : e.x;
        return [
          <rect data-ui="hit" x={e.x} y={e.y} width={Math.max(20, e.w)} height={Math.max(fs, e.h)} fill="transparent" pointer-events="all" />,
          <text
            class="sami-wb__label"
            style={{ fill: color(e.stroke, STROKES), fontFamily: FONTS[e.font || 'sans'] }}
            font-size={fs}
            text-anchor={align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start'}
          >
            {lines.map((l, i) => (
              <tspan x={ax} y={e.y + fs * 0.95 + i * fs * 1.3}>
                {l || ' '}
              </tspan>
            ))}
          </text>,
        ];
      }
      case 'note': {
        const lines = this.editing === e.id ? [] : wrapText(e.text || '', e.w - 24, fs, e.font);
        const align = e.align || 'left';
        const ax = align === 'center' ? e.x + e.w / 2 : align === 'right' ? e.x + e.w - 12 : e.x + 12;
        return [
          <rect x={e.x + 2} y={e.y + 3} width={e.w} height={e.h} rx={4} style={{ fill: 'rgba(0,0,0,0.08)' }} />,
          <rect x={e.x} y={e.y} width={e.w} height={e.h} rx={4} style={{ fill: st.fill, stroke: 'rgba(0,0,0,0.08)' }} stroke-width={1} pointer-events="all" />,
          lines.length ? (
            <text
              class="sami-wb__label"
              style={{ fill: color('ink', STROKES), fontFamily: FONTS[e.font || 'sans'] }}
              font-size={fs}
              text-anchor={align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start'}
            >
              {lines.map((l, i) => (
                <tspan x={ax} y={e.y + 12 + fs + i * fs * 1.3}>
                  {l || ' '}
                </tspan>
              ))}
            </text>
          ) : null,
        ];
      }
      case 'frame': {
        const b = bounds(e);
        const title = this.editing === e.id ? '' : e.text || t('wbType_frame');
        return [
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} style={{ fill: e.fill && e.fill !== 'none' ? st.fill : color('muted-soft', FILLS), stroke: st.stroke }} stroke-width={1} pointer-events="none" />,
          <rect data-ui="hit" x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill="none" stroke="transparent" stroke-width={12} pointer-events="stroke" />,
          <text class="sami-wb__frame-title" x={b.x + 4} y={b.y - 8} font-size={e.fontSize || 14} style={{ fill: color('muted', STROKES) }} pointer-events="all">
            {title}
          </text>,
        ];
      }
      case 'icon': {
        const b = bounds(e);
        const size = Math.max(1, Math.min(b.w, b.h));
        const tile = !!e.fill && e.fill !== 'none';
        const inner = tile ? size * 0.62 : size;
        const k = inner / 24;
        const name = e.icon || '';
        return [
          <rect x={b.x} y={b.y} width={Math.max(1, b.w)} height={Math.max(1, b.h)} rx={tile ? size * 0.24 : 0} style={{ fill: tile ? st.fill : 'transparent' }} pointer-events="all" />,
          <g
            transform={`translate(${b.x + (b.w - inner) / 2} ${b.y + (b.h - inner) / 2}) scale(${k})`}
            style={{ stroke: st.stroke, fill: 'none' }}
            stroke-width={e.width || 2}
            stroke-linecap="round"
            stroke-linejoin="round"
            ref={(g: SVGGElement) => {
              // Trazos del registro de iconos de SAMI (nombre validado; nunca texto del usuario).
              // Stencil no asigna innerHTML en SVG: se pone a mano y solo cuando cambia el icono.
              if (g && g.getAttribute('data-icon') !== name) {
                g.innerHTML = getIcon(name) || '';
                g.setAttribute('data-icon', name);
              }
            }}
          ></g>,
        ];
      }
      case 'image': {
        const b = bounds(e);
        return [
          <image href={safeUrl(e.src, { images: true })} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />,
          <rect data-ui="hit" x={b.x} y={b.y} width={b.w} height={b.h} fill="transparent" pointer-events="all" />,
        ];
      }
      default:
        return null;
    }
  }

  private renderSelection() {
    const sel = this.selectedEls();
    if (!sel.length) return null;
    const z = this.view.z;
    const out: any[] = sel.filter(e => !isConnector(e)).map(e => {
      const b = bounds(e);
      return <rect data-ui="sel" class={{ 'sami-wb__sel': true, 'is-locked': !!e.locked }} x={b.x - 4 / z} y={b.y - 4 / z} width={b.w + 8 / z} height={b.h + 8 / z} rx={3 / z} stroke-width={1.5 / z} stroke-dasharray={`${4 / z} ${3 / z}`} />;
    });
    if (this.readonly) return out;
    const r = 5 / z;
    const single = sel.length === 1 ? sel[0] : undefined;
    if (single && isConnector(single)) {
      if (!single.locked) {
        // Centro: arrastrar curva la flecha; en ángulo, mueve el tramo central
        const g = connectorGeometry(single);
        const elbow = single.route === 'elbow';
        if ((elbow ? !!g.elbowAxis : true) && Math.hypot(single.w, single.h) * z > 40) {
          out.push(
            elbow ? (
              <rect
                data-ui="h"
                data-handle="bend"
                class={{ 'sami-wb__handle': true, 'is-bend': true, 'is-seg': true, 'is-x': g.elbowAxis === 'x' }}
                x={g.mid.x - (g.elbowAxis === 'x' ? r * 0.8 : r * 1.8)}
                y={g.mid.y - (g.elbowAxis === 'x' ? r * 1.8 : r * 0.8)}
                width={g.elbowAxis === 'x' ? r * 1.6 : r * 3.6}
                height={g.elbowAxis === 'x' ? r * 3.6 : r * 1.6}
                rx={r * 0.8}
                stroke-width={1.5 / z}
              >
                <title>{t('wbBendElbow')}</title>
              </rect>
            ) : (
              <circle data-ui="h" data-handle="bend" class="sami-wb__handle is-bend" cx={g.mid.x} cy={g.mid.y} r={r} stroke-width={1.5 / z}>
                <title>{t('wbBend')}</title>
              </circle>
            ),
          );
        }
        out.push(<circle data-ui="h" data-handle="start" class={{ 'sami-wb__handle': true, 'is-bound': !!single.start }} cx={single.x} cy={single.y} r={r * 1.2} stroke-width={1.5 / z} />);
        out.push(<circle data-ui="h" data-handle="end" class={{ 'sami-wb__handle': true, 'is-bound': !!single.end }} cx={single.x + single.w} cy={single.y + single.h} r={r * 1.2} stroke-width={1.5 / z} />);
      }
      return out;
    }
    const movable = sel.filter(e => !e.locked);
    if (!movable.length) return out;
    const b = unionBounds(movable);
    const pad = 4 / z;
    const x0 = b.x - pad;
    const y0 = b.y - pad;
    const x1 = b.x + b.w + pad;
    const y1 = b.y + b.h + pad;
    if (sel.length > 1) out.push(<rect data-ui="sel" class="sami-wb__selbox" x={x0} y={y0} width={x1 - x0} height={y1 - y0} stroke-width={1 / z} />);
    const pos: Record<string, [number, number]> = { nw: [x0, y0], n: [(x0 + x1) / 2, y0], ne: [x1, y0], e: [x1, (y0 + y1) / 2], se: [x1, y1], s: [(x0 + x1) / 2, y1], sw: [x0, y1], w: [x0, (y0 + y1) / 2] };
    const small = b.w * z < 40 || b.h * z < 40;
    RESIZE_HANDLES.forEach(hd => {
      if (small && hd.length === 1) return;
      const [hx, hy] = pos[hd];
      out.push(<rect data-ui="h" data-handle={hd} class={`sami-wb__handle is-${hd}`} x={hx - r} y={hy - r} width={r * 2} height={r * 2} rx={1.5 / z} stroke-width={1.5 / z} />);
    });
    // «+» para crear una figura conectada
    if (single && isBindable(single) && single.type !== 'text' && !this.editing) {
      const off = 22 / z;
      const pts: Record<string, [number, number]> = { n: [(x0 + x1) / 2, y0 - off], e: [x1 + off, (y0 + y1) / 2], s: [(x0 + x1) / 2, y1 + off], w: [x0 - off, (y0 + y1) / 2] };
      Object.keys(pts).forEach(side => {
        const [px, py] = pts[side];
        out.push(
          <g data-ui="h" data-handle={`link-${side}`} data-src={single.id} class="sami-wb__link">
            <title>{t('wbLinkAdd')}</title>
            <circle cx={px} cy={py} r={9 / z} stroke-width={1.5 / z} />
            <path d={`M${px - 4 / z} ${py}H${px + 4 / z}M${px} ${py - 4 / z}V${py + 4 / z}`} stroke-width={1.6 / z} />
          </g>,
        );
      });
    }
    return out;
  }

  private renderHint() {
    const e = this.byId(this.bindHint);
    if (!e) return null;
    const z = this.view.z;
    const b = bounds(e);
    const a = this.anchorHint;
    return [
      <rect data-ui="hint" class="sami-wb__hint" x={b.x - 6 / z} y={b.y - 6 / z} width={b.w + 12 / z} height={b.h + 12 / z} rx={8 / z} stroke-width={2 / z} />,
      a ? <circle data-ui="hint" class="sami-wb__anchor" cx={a.x} cy={a.y} r={5 / z} stroke-width={2 / z} /> : null,
    ];
  }

  /** Puntos de conexión de la figura bajo el puntero: se arrastran para sacar una flecha de ese lado. */
  private renderHover() {
    const e = this.byId(this.hoverId);
    if (!e || this.readonly || this.drag || this.editing || (this.selected.length === 1 && this.selected[0] === e.id)) return null;
    const z = this.view.z;
    const b = bounds(e);
    if (b.w * z < 24 || b.h * z < 24) return null;
    // El área sensible de cada punto toca el borde de la figura: al ir hacia él no desaparece
    const off = 10 / z;
    const pts: Record<string, [number, number]> = { n: [b.x + b.w / 2, b.y - off], e: [b.x + b.w + off, b.y + b.h / 2], s: [b.x + b.w / 2, b.y + b.h + off], w: [b.x - off, b.y + b.h / 2] };
    return Object.keys(pts).map(side => (
      <g data-ui="h" data-handle={`link-${side}`} data-src={e.id} class="sami-wb__port">
        <title>{t('wbConnectFrom')}</title>
        <circle cx={pts[side][0]} cy={pts[side][1]} r={12 / z} class="sami-wb__port-hit" />
        <circle cx={pts[side][0]} cy={pts[side][1]} r={4.5 / z} stroke-width={1.5 / z} />
      </g>
    ));
  }

  private renderGuides() {
    const { gx, gy } = this.guides;
    const z = this.view.z;
    const out: any[] = [];
    if (gx !== undefined) out.push(<line data-ui="guide" class="sami-wb__guide" x1={gx} x2={gx} y1={-1e5} y2={1e5} stroke-width={1 / z} />);
    if (gy !== undefined) out.push(<line data-ui="guide" class="sami-wb__guide" y1={gy} y2={gy} x1={-1e5} x2={1e5} stroke-width={1 / z} />);
    return out;
  }

  private renderLaser() {
    if (this.laser.length < 2) return null;
    const pts: number[] = [];
    this.laser.forEach(q => pts.push(q.x, q.y));
    const z = this.view.z;
    const last = this.laser[this.laser.length - 1];
    return [
      <path data-ui="laser" class="sami-wb__laser" d={smooth(pts)} stroke-width={5 / z} />,
      <circle data-ui="laser" class="sami-wb__laser-dot" cx={last.x} cy={last.y} r={5 / z} />,
    ];
  }

  private renderEditor() {
    const e = this.byId(this.editing);
    if (!e) return null;
    const z = this.view.z;
    const fs = (e.fontSize || 16) * z;
    const style: any = { fontSize: `${fs}px`, lineHeight: '1.3', fontFamily: FONTS[e.font || 'sans'], textAlign: e.align || (e.type === 'text' || e.type === 'note' ? 'left' : 'center') };
    if (isConnector(e)) {
      const g = connectorGeometry(e);
      style.left = `${this.view.x + g.mid.x * z - 90}px`;
      style.top = `${this.view.y + g.mid.y * z - fs}px`;
      style.width = '180px';
      style.height = `${fs * 2.6}px`;
      style.textAlign = 'center';
    } else if (e.type === 'frame') {
      const b = bounds(e);
      style.left = `${this.view.x + b.x * z}px`;
      style.top = `${this.view.y + b.y * z - fs * 1.8}px`;
      style.width = `${Math.max(160, b.w * z)}px`;
      style.height = `${fs * 1.6}px`;
      style.textAlign = 'left';
    } else if (e.type === 'text') {
      style.left = `${this.view.x + e.x * z}px`;
      style.top = `${this.view.y + e.y * z}px`;
      style.minWidth = `${Math.max(40, e.w * z)}px`;
      style.height = `${Math.max(fs * 1.3, e.h * z) + 4}px`;
      style.color = color(e.stroke, STROKES);
    } else {
      const b = bounds(e);
      const la = labelArea(e);
      const w = e.type === 'note' ? b.w : Math.max(60, la.w + 16);
      style.left = `${this.view.x + (e.type === 'note' ? b.x : la.cx - w / 2) * z}px`;
      style.top = `${this.view.y + b.y * z}px`;
      style.width = `${w * z}px`;
      style.height = `${b.h * z}px`;
      style.padding = e.type === 'note' ? `${12 * z}px` : `${8 * z}px`;
      if (e.type !== 'note') style.paddingTop = `${Math.max(0, (la.cy - b.y) * z - fs * 0.7)}px`;
    }
    return (
      <textarea
        class={{ 'sami-wb__editor': true, [`is-${e.type}`]: true }}
        style={style}
        aria-label={e.type === 'frame' ? t('wbFrameTitle') : t('wbEditText')}
        value={this.editText}
        onInput={(ev: any) => {
          this.editText = ev.target.value;
          if (e.type === 'text') {
            const s = this.textSize(this.editText, fs, e.font);
            ev.target.style.width = `${s.w + 8}px`;
            ev.target.style.height = `${s.h + 4}px`;
          }
        }}
        onKeyDown={(ev: KeyboardEvent) => {
          ev.stopPropagation();
          if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && ['<', '>', ',', '.'].indexOf(ev.key) >= 0) {
            ev.preventDefault();
            this.stepFont(ev.key === '>' || ev.key === '.' ? 1 : -1);
            return;
          }
          if (ev.key === 'Escape' || (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey || e.type === 'frame'))) {
            ev.preventDefault();
            this.finishEdit();
          }
        }}
        onBlur={() => this.finishEdit()}
      ></textarea>
    );
  }

  private renderMinimap() {
    if (!this.minimap || !this.elements.length || this.stageSize.w < 480 || this.panelRight) return null;
    const W = 168;
    const H = 108;
    const z = this.view.z;
    const vp = { x: -this.view.x / z, y: -this.view.y / z, w: this.stageSize.w / z, h: this.stageSize.h / z };
    const cb = unionBounds(this.elements);
    const x0 = Math.min(cb.x, vp.x);
    const y0 = Math.min(cb.y, vp.y);
    const x1 = Math.max(cb.x + cb.w, vp.x + vp.w);
    const y1 = Math.max(cb.y + cb.h, vp.y + vp.h);
    const k = Math.min(W / Math.max(1, x1 - x0), H / Math.max(1, y1 - y0)) * 0.9;
    const ox = (W - (x1 - x0) * k) / 2 - x0 * k;
    const oy = (H - (y1 - y0) * k) / 2 - y0 * k;
    const go = (ev: PointerEvent) => {
      const r = (ev.currentTarget as Element).getBoundingClientRect();
      const wx = (ev.clientX - r.left - ox) / k;
      const wy = (ev.clientY - r.top - oy) / k;
      this.view = { ...this.view, x: this.stageSize.w / 2 - wx * z, y: this.stageSize.h / 2 - wy * z };
    };
    return (
      <svg
        class="sami-wb__map"
        width={W}
        height={H}
        role="img"
        aria-label={t('wbMinimapLabel')}
        onPointerDown={(ev: PointerEvent) => {
          ev.stopPropagation();
          (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
          go(ev);
        }}
        onPointerMove={(ev: PointerEvent) => ev.buttons & 1 && go(ev)}
      >
        {this.elements.map(e => {
          if (isConnector(e)) return null;
          const b = bounds(e);
          return <rect class={{ 'sami-wb__map-el': true, 'is-frame': e.type === 'frame' }} x={ox + b.x * k} y={oy + b.y * k} width={Math.max(1.5, b.w * k)} height={Math.max(1.5, b.h * k)} rx={1} />;
        })}
        <rect class="sami-wb__map-vp" x={ox + vp.x * k} y={oy + vp.y * k} width={vp.w * k} height={vp.h * k} rx={2} />
      </svg>
    );
  }

  private swatches(kind: 'stroke' | 'fill', current: string) {
    const keys = kind === 'stroke' ? Object.keys(STROKES) : ['none', ...Object.keys(FILLS)];
    const custom = !(kind === 'stroke' ? STROKES : { none: 1, ...FILLS })[current];
    const name = (k: string) => t('wbColor_' + k);
    return (
      <div class="sami-wb__swatches" role="radiogroup" aria-label={kind === 'stroke' ? t('wbStroke') : t('wbFill')}>
        {keys.map(k => (
          <button
            type="button"
            role="radio"
            aria-checked={k === current ? 'true' : 'false'}
            class={{ 'sami-wb__swatch': true, 'is-none': k === 'none' }}
            style={k === 'none' ? {} : { background: color(k, kind === 'stroke' ? STROKES : FILLS) }}
            title={name(k)}
            aria-label={name(k)}
            onClick={() => {
              if (kind === 'stroke') this.strokeKey = k;
              else this.fillKey = k;
              this.applyStyle(kind === 'stroke' ? { stroke: k } : { fill: k });
            }}
          ></button>
        ))}
        <label class={{ 'sami-wb__swatch': true, 'is-custom': true, 'is-on': custom }} title={t('wbColor_custom')} style={custom ? { background: current } : {}}>
          <span class="sami-visually-hidden">{t('wbColor_custom')}</span>
          <input
            type="color"
            value={custom && /^#[0-9a-f]{6}$/i.test(current) ? current : '#2f6bea'}
            onChange={(ev: any) => {
              const v = ev.target.value;
              if (kind === 'stroke') this.strokeKey = v;
              else this.fillKey = v;
              this.applyStyle(kind === 'stroke' ? { stroke: v } : { fill: v });
            }}
          />
        </label>
      </div>
    );
  }

  /** Tamaño de texto: atajos S/M/L/XL y cualquier valor en px con − y +. */
  private fontSizeGroup(current: number) {
    const label = t('wbFontSize');
    return (
      <div class="sami-wb__group">
        <span class="sami-wb__glabel">{label}</span>
        <div class="sami-wb__opts" role="radiogroup" aria-label={label}>
          {SIZES.map((v, i) => (
            <button type="button" role="radio" aria-checked={current === v ? 'true' : 'false'} class="sami-wb__opt" title={`${v} px`} aria-label={`${v} px`} onClick={() => this.setFontSize(v)}>
              {['S', 'M', 'L', 'XL'][i]}
            </button>
          ))}
        </div>
        <div class="sami-wb__stepper">
          <button type="button" class="sami-wb__opt" title={`${t('wbFontSmaller')} (Ctrl+Shift+<)`} aria-label={t('wbFontSmaller')} disabled={current <= FONT_MIN} onClick={() => this.stepFont(-1)}>
            <sami-icon name="minus" size={14}></sami-icon>
          </button>
          <label class="sami-wb__num">
            <input
              type="number"
              inputMode="numeric"
              min={FONT_MIN}
              max={FONT_MAX}
              step={1}
              value={current}
              aria-label={t('wbFontSizePx')}
              onKeyDown={(ev: KeyboardEvent) => {
                ev.stopPropagation();
                if (ev.key === 'Enter') this.setFontSize(+(ev.target as HTMLInputElement).value);
              }}
              onChange={(ev: Event) => this.setFontSize(+(ev.target as HTMLInputElement).value)}
            />
            <span aria-hidden="true">px</span>
          </label>
          <button type="button" class="sami-wb__opt" title={`${t('wbFontBigger')} (Ctrl+Shift+>)`} aria-label={t('wbFontBigger')} disabled={current >= FONT_MAX} onClick={() => this.stepFont(1)}>
            <sami-icon name="plus" size={14}></sami-icon>
          </button>
        </div>
      </div>
    );
  }

  private opts<T extends string | number>(label: string, values: T[], current: T | undefined, render: (v: T) => any, name: (v: T) => string, pick: (v: T) => void) {
    return (
      <div class="sami-wb__group">
        <span class="sami-wb__glabel">{label}</span>
        <div class="sami-wb__opts" role="radiogroup" aria-label={label}>
          {values.map(v => (
            <button type="button" role="radio" aria-checked={current === v ? 'true' : 'false'} class="sami-wb__opt" title={name(v)} aria-label={name(v)} onClick={() => pick(v)}>
              {render(v)}
            </button>
          ))}
        </div>
      </div>
    );
  }

  private headIcon(kind: WbHead, flip = false) {
    const hp = headPath(kind, 20, 8, 0, 1.5);
    return (
      <svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : {}}>
        <path d="M3 8H20" stroke="currentColor" stroke-width="1.5" fill="none" />
        {hp ? <path d={hp.d} stroke="currentColor" stroke-width="1.5" fill={hp.filled ? 'currentColor' : 'none'} stroke-linejoin="round" stroke-linecap="round" /> : null}
      </svg>
    );
  }

  private actionBtn(icon: string, label: string, onClick: () => void, opts: { disabled?: boolean; pressed?: boolean; keys?: string } = {}) {
    return (
      <button
        type="button"
        class="sami-wb__btn"
        disabled={opts.disabled}
        aria-pressed={opts.pressed === undefined ? undefined : opts.pressed ? 'true' : 'false'}
        title={opts.keys ? `${label} (${opts.keys})` : label}
        aria-label={label}
        onClick={onClick}
      >
        <sami-icon name={icon} size={16}></sami-icon>
      </button>
    );
  }

  /** Barra flotante sobre la selección (como en Miro): editar texto, estilo, duplicar, bloquear y borrar. */
  private renderQuickBar() {
    if (this.readonly || this.editing || this.tool !== 'select' || (this.drag && this.drag.moved) || this.marquee) return null;
    const sel = this.selectedEls();
    if (!sel.length || !this.stageSize.w) return null;
    const single = sel.length === 1 ? sel[0] : undefined;
    const locked = sel.every(e => e.locked);
    const editable = !!single && this.canEdit(single.id);
    const z = this.view.z;
    const sb = unionBounds(sel);
    const l = this.view.x + sb.x * z;
    const r = l + sb.w * z;
    const top = this.view.y + sb.y * z;
    const bottom = top + sb.h * z;
    const multi = sel.length > 1;
    const grouped = sel.some(e => e.groupId);
    const btns: any[] = [];
    let nBtn = 0;
    const add = (node: any) => {
      btns.push(node);
      nBtn += 1;
    };
    const sep = () => btns.push(<span class="sami-wb__qsep" aria-hidden="true"></span>);
    if (editable) add(this.actionBtn('type', t('wbEditText'), () => this.startEdit(single!.id), { keys: 'Enter' }));
    add(this.actionBtn('palette', t('wbStyle'), () => (this.panelOpen = !this.panelOpen), { pressed: this.panelOpen }));
    if (multi) {
      sep();
      add(this.actionBtn('align-start-vertical', t('wbAlign_left'), () => this.align('left')));
      add(this.actionBtn('align-center-vertical', t('wbAlign_hcenter'), () => this.align('hcenter')));
      add(this.actionBtn('align-end-vertical', t('wbAlign_right'), () => this.align('right')));
      add(this.actionBtn('align-start-horizontal', t('wbAlign_top'), () => this.align('top')));
      add(this.actionBtn('align-center-horizontal', t('wbAlign_vcenter'), () => this.align('vcenter')));
      add(this.actionBtn('align-end-horizontal', t('wbAlign_bottom'), () => this.align('bottom')));
      if (sel.length > 2) {
        add(this.actionBtn('distribute-horizontal', t('wbDistribute_h'), () => this.spread('h')));
        add(this.actionBtn('distribute-vertical', t('wbDistribute_v'), () => this.spread('v')));
      }
      add(grouped ? this.actionBtn('ungroup', t('wbUngroup'), () => this.ungroup(), { keys: `Ctrl+${t('keyShift')}+G` }) : this.actionBtn('group', t('wbGroup'), () => this.group(), { keys: 'Ctrl+G' }));
    }
    sep();
    add(this.actionBtn('download', single && single.type === 'frame' ? t('wbExportFrameBtn') : t('wbExportSel'), () => this.openExport()));
    add(this.actionBtn('copy', t('wbDuplicate'), () => this.duplicate(), { keys: 'Ctrl+D' }));
    add(this.actionBtn(locked ? 'lock-open' : 'lock', locked ? t('wbUnlock') : t('wbLock'), () => this.toggleLock(), { pressed: locked }));
    add(this.actionBtn('trash', t('delete'), () => this.removeSelected(), { keys: 'Supr', disabled: locked }));
    const W = Math.min(this.stageSize.w - 16, nBtn * 34 + 30);
    // Por encima del «+» de conectar si lo hay; si no cabe, debajo
    const gap = single && isBindable(single) && single.type !== 'text' && !single.locked ? 84 : 52;
    let y = top - gap;
    if (y < 8) y = bottom + gap - 40;
    y = Math.max(8, Math.min(this.stageSize.h - 52, y));
    const x = Math.max(8, Math.min(this.stageSize.w - W - 8, (l + r) / 2 - W / 2));
    return (
      <div class="sami-wb__quick" role="toolbar" aria-label={t('wbQuickActions')} style={{ left: `${x}px`, top: `${y}px` }} onPointerDown={(ev: PointerEvent) => ev.stopPropagation()}>
        {btns}
      </div>
    );
  }

  private renderPanel() {
    this.panelRight = false;
    const sel = this.selectedEls();
    const types = new Set<string>(sel.map(e => e.type));
    const drawing = ['select', 'hand', 'eraser', 'laser'].indexOf(this.tool) < 0;
    if (drawing) types.add(this.tool === 'pen' || this.tool === 'marker' ? 'path' : this.tool === 'shape' ? this.shapeKind : this.tool);
    if (!types.size || this.readonly || this.editing) return null;
    if (!drawing && !this.panelOpen) return null;
    const has = (...xs: string[]) => xs.some(x => types.has(x));
    const shapeTypes = WB_SHAPES as string[];
    const hasShape = shapeTypes.some(x => types.has(x));
    const hasConn = has('line', 'arrow');
    const hasFill = hasShape || has('note', 'frame');
    const hasStroke = hasShape || hasConn || has('path', 'text', 'frame');
    const hasWidth = hasShape || hasConn || types.has('path');
    const hasText = hasShape || hasConn || has('text', 'note');
    const first = sel[0];
    const cur = <K extends keyof WbElement>(k: K, fallback: any) => (first && first[k] !== undefined ? first[k] : fallback);
    const locked = sel.length > 0 && sel.every(e => e.locked);
    const grouped = sel.some(e => e.groupId);
    // El panel va a la izquierda; si taparía la selección y a la derecha hay sitio, cambia de lado
    let right = false;
    if (sel.length && this.stageSize.w >= 640) {
      const sb = unionBounds(sel);
      const z = this.view.z;
      const l = this.view.x + sb.x * z;
      const r = l + sb.w * z;
      // Ancho del panel más el hueco de la barra de herramientas que tiene a su izquierda
      const PANEL = 236 + DOCK_INSET + 4;
      right = l < PANEL && r < this.stageSize.w - 236;
    }
    this.panelRight = right;
    return (
      <div class={{ 'sami-wb__panel': true, 'is-right': right }} role="group" aria-label={t('wbStyle')}>
        {!drawing ? (
          <div class="sami-wb__panel-head">
            <span class="sami-wb__glabel">{t('wbStyle')}</span>
            {this.actionBtn('x', t('close'), () => {
              this.panelOpen = false;
              this.stage?.focus({ preventScroll: true });
            })}
          </div>
        ) : null}
        {hasStroke ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbStroke')}</span>
            {this.swatches('stroke', cur('stroke', this.strokeKey))}
          </div>
        ) : null}
        {hasFill ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbFill')}</span>
            {this.swatches('fill', cur('fill', this.fillKey))}
          </div>
        ) : null}
        {hasWidth
          ? this.opts(
              t('wbWidth'),
              WIDTHS,
              cur('width', this.strokeWidth),
              w => <span class="sami-wb__line" style={{ height: `${w}px` }}></span>,
              w => t(['wbThin', 'wbMedium', 'wbThick'][WIDTHS.indexOf(w)]),
              w => {
                this.strokeWidth = w;
                this.applyStyle({ width: w });
              },
            )
          : null}
        {hasWidth
          ? this.opts<WbDash>(
              t('wbLineStyle'),
              ['solid', 'dashed', 'dotted'],
              cur('dash', this.dash),
              v => <span class={`sami-wb__line is-${v}`}></span>,
              v => t('wbDash_' + v),
              v => {
                this.dash = v;
                this.applyStyle({ dash: v === 'solid' ? undefined : v });
              },
            )
          : null}
        {hasConn
          ? this.opts<WbRoute>(
              t('wbRoute'),
              ['straight', 'elbow', 'curve'],
              cur('route', this.route),
              v => <sami-icon name={v === 'straight' ? 'route-straight' : v === 'elbow' ? 'route-elbow' : 'spline'} size={16}></sami-icon>,
              v => t('wbRoute_' + v),
              v => {
                this.route = v;
                this.applyStyle({ route: v });
              },
            )
          : null}
        {hasConn && sel.length
          ? this.opts<WbHead>(
              t('wbHeadStart'),
              HEADS,
              headsOf(first).start,
              v => this.headIcon(v, true),
              v => t('wbHead_' + v),
              v => this.applyStyle({ headStart: v }),
            )
          : null}
        {hasConn && sel.length
          ? this.opts<WbHead>(
              t('wbHeadEnd'),
              HEADS,
              headsOf(first).end,
              v => this.headIcon(v),
              v => t('wbHead_' + v),
              v => this.applyStyle({ headEnd: v }),
            )
          : null}
        {types.has('rect') && sel.length
          ? this.opts<'round' | 'sharp'>(
              t('wbCorners'),
              ['round', 'sharp'],
              cur('corners', 'round'),
              v => <span class={`sami-wb__corner is-${v}`}></span>,
              v => t('wbCorners_' + v),
              v => this.applyStyle({ corners: v === 'round' ? undefined : v }),
            )
          : null}
        {hasText
          ? this.opts<WbFont>(
              t('wbFont'),
              ['sans', 'hand', 'mono'],
              cur('font', this.font),
              v => <span style={{ fontFamily: FONTS[v] }}>Aa</span>,
              v => t('wbFont_' + v),
              v => {
                this.font = v;
                this.applyStyle({ font: v });
              },
            )
          : null}
        {hasText ? this.fontSizeGroup(cur('fontSize', this.fontSize)) : null}
        {hasText && sel.length
          ? this.opts<WbTextAlign>(
              t('wbTextAlign'),
              ['left', 'center', 'right'],
              cur('align', types.has('text') || types.has('note') ? 'left' : 'center'),
              v => <sami-icon name={`align-${v}`} size={16}></sami-icon>,
              v => t('wbAlignText_' + v),
              v => this.applyStyle({ align: v }),
            )
          : null}
        {sel.length ? (
          <div class="sami-wb__group">
            <label class="sami-wb__glabel" htmlFor={`${this.id}-op`}>
              {t('wbOpacity')} <span class="sami-wb__val">{Math.round(cur('opacity', 1) * 100)} %</span>
            </label>
            <input
              id={`${this.id}-op`}
              class="sami-wb__range"
              type="range"
              min="10"
              max="100"
              step="10"
              value={String(Math.round(cur('opacity', 1) * 100))}
              onChange={(ev: any) => {
                const v = Number(ev.target.value) / 100;
                this.applyStyle({ opacity: v >= 1 ? undefined : v });
              }}
            />
          </div>
        ) : null}
        {sel.length ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbArrange')}</span>
            <div class="sami-wb__row">
              {this.actionBtn('bring-to-front', t('wbOrder_front'), () => this.order('front'), { keys: `Ctrl+${t('keyShift')}+]` })}
              {this.actionBtn('chevron-up', t('wbOrder_forward'), () => this.order('forward'), { keys: 'Ctrl+]' })}
              {this.actionBtn('chevron-down', t('wbOrder_backward'), () => this.order('backward'), { keys: 'Ctrl+[' })}
              {this.actionBtn('send-to-back', t('wbOrder_back'), () => this.order('back'), { keys: `Ctrl+${t('keyShift')}+[` })}
            </div>
          </div>
        ) : null}
        {sel.length > 1 ? (
          <div class="sami-wb__group">
            <span class="sami-wb__glabel">{t('wbAlign')}</span>
            <div class="sami-wb__row">
              {this.actionBtn('align-start-vertical', t('wbAlign_left'), () => this.align('left'))}
              {this.actionBtn('align-center-vertical', t('wbAlign_hcenter'), () => this.align('hcenter'))}
              {this.actionBtn('align-end-vertical', t('wbAlign_right'), () => this.align('right'))}
              {this.actionBtn('align-start-horizontal', t('wbAlign_top'), () => this.align('top'))}
              {this.actionBtn('align-center-horizontal', t('wbAlign_vcenter'), () => this.align('vcenter'))}
              {this.actionBtn('align-end-horizontal', t('wbAlign_bottom'), () => this.align('bottom'))}
              {this.actionBtn('distribute-horizontal', t('wbDistribute_h'), () => this.spread('h'), { disabled: sel.length < 3 })}
              {this.actionBtn('distribute-vertical', t('wbDistribute_v'), () => this.spread('v'), { disabled: sel.length < 3 })}
            </div>
          </div>
        ) : null}
        {sel.length ? (
          <div class="sami-wb__group is-actions">
            <div class="sami-wb__row">
              {sel.length > 1 && !grouped ? this.actionBtn('group', t('wbGroup'), () => this.group(), { keys: 'Ctrl+G' }) : null}
              {grouped ? this.actionBtn('ungroup', t('wbUngroup'), () => this.ungroup(), { keys: `Ctrl+${t('keyShift')}+G` }) : null}
              {this.actionBtn(locked ? 'lock-open' : 'lock', locked ? t('wbUnlock') : t('wbLock'), () => this.toggleLock(), { keys: `Ctrl+${t('keyShift')}+L`, pressed: locked })}
              {this.actionBtn('copy', t('wbDuplicate'), () => this.duplicate(), { keys: 'Ctrl+D' })}
              {this.actionBtn('trash', t('delete'), () => this.removeSelected(), { keys: 'Supr', disabled: locked })}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  private renderContext() {
    if (!this.ctx) return null;
    const sel = this.selectedEls();
    const has = sel.length > 0;
    const locked = has && sel.every(e => e.locked);
    const item = (icon: string, label: string, run: () => void, opts: { keys?: string; disabled?: boolean; danger?: boolean } = {}) => (
      <button
        type="button"
        role="menuitem"
        class={{ 'sami-wb__ctx-item': true, 'is-danger': !!opts.danger }}
        disabled={opts.disabled}
        onClick={() => {
          this.ctx = undefined;
          run();
          this.stage?.focus({ preventScroll: true });
        }}
      >
        <sami-icon name={icon} size={16}></sami-icon>
        <span>{label}</span>
        {opts.keys ? <kbd>{opts.keys}</kbd> : null}
      </button>
    );
    const sep = () => <div class="sami-wb__ctx-sep" role="separator"></div>;
    const ro = this.readonly;
    return (
      <div
        class="sami-wb__ctx"
        role="menu"
        aria-label={t('wbContextMenu')}
        style={{ left: `${this.ctx.x}px`, top: `${this.ctx.y}px` }}
        onKeyDown={(ev: KeyboardEvent) => {
          ev.stopPropagation();
          const items = Array.from(this.el.querySelectorAll('.sami-wb__ctx-item:not([disabled])')) as HTMLElement[];
          const i = items.indexOf(document.activeElement as HTMLElement);
          if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            items[(i + (ev.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
          } else if (ev.key === 'Escape' || ev.key === 'Tab') {
            ev.preventDefault();
            this.ctx = undefined;
            this.stage?.focus({ preventScroll: true });
          }
        }}
      >
        {has && !ro
          ? [
              item('scissors', t('wbCut'), () => this.copySelection(true), { keys: 'Ctrl+X', disabled: locked }),
              item('copy', t('wbCopy'), () => this.copySelection(), { keys: 'Ctrl+C' }),
            ]
          : null}
        {!ro ? item('clipboard', t('wbPaste'), () => this.pasteElements(this.clip), { keys: 'Ctrl+V', disabled: !this.clip.length }) : null}
        {has && !ro ? item('layers', t('wbDuplicate'), () => this.duplicate(), { keys: 'Ctrl+D' }) : null}
        {has && !ro
          ? [
              sep(),
              item('bring-to-front', t('wbOrder_front'), () => this.order('front'), { keys: `Ctrl+${t('keyShift')}+]` }),
              item('chevron-up', t('wbOrder_forward'), () => this.order('forward'), { keys: 'Ctrl+]' }),
              item('chevron-down', t('wbOrder_backward'), () => this.order('backward'), { keys: 'Ctrl+[' }),
              item('send-to-back', t('wbOrder_back'), () => this.order('back'), { keys: `Ctrl+${t('keyShift')}+[` }),
              sep(),
              sel.some(e => e.groupId) ? item('ungroup', t('wbUngroup'), () => this.ungroup(), { keys: `Ctrl+${t('keyShift')}+G` }) : item('group', t('wbGroup'), () => this.group(), { keys: 'Ctrl+G', disabled: sel.length < 2 }),
              item(locked ? 'lock-open' : 'lock', locked ? t('wbUnlock') : t('wbLock'), () => this.toggleLock(), { keys: `Ctrl+${t('keyShift')}+L` }),
              item('target', t('wbZoomSelection'), () => this.zoomToFit(true, true), { keys: `${t('keyShift')}+2` }),
              sep(),
              item('trash', t('delete'), () => this.removeSelected(), { keys: 'Supr', danger: true, disabled: locked }),
            ]
          : [
              !ro ? item('mouse-pointer', t('wbSelectAll'), () => (this.selected = this.elements.map(e => e.id)), { keys: 'Ctrl+A', disabled: !this.elements.length }) : null,
              item('maximize', t('wbFit'), () => this.zoomToFit(), { keys: `${t('keyShift')}+1` }),
              item('grid-3x3', this.grid ? t('wbHideGrid') : t('wbShowGrid'), () => (this.grid = !this.grid)),
              !ro && this.elements.some(e => e.locked) ? item('lock-open', t('wbUnlockAll'), () => this.unlockAll()) : null,
            ]}
      </div>
    );
  }

  private shapeIcon(kind: WbType) {
    const e: WbElement = { id: 'i', type: kind, x: 3, y: 4, w: 18, h: 16, stroke: 'ink', fill: 'none', width: 1.6 };
    const common: any = { stroke: 'currentColor', 'stroke-width': 1.6, fill: 'none', 'stroke-linejoin': 'round' };
    let body: any;
    if (kind === 'rect') body = <rect x={3} y={5} width={18} height={14} rx={2.5} {...common} />;
    else if (kind === 'pill') body = <rect x={2} y={7} width={20} height={10} rx={5} {...common} />;
    else if (kind === 'ellipse') body = <ellipse cx={12} cy={12} rx={9} ry={7.5} {...common} />;
    else if (kind === 'cylinder') body = [<path d={shapePath(e)} {...common} />, <path d={cylinderRim(e)} {...common} />];
    else body = <path d={shapePath(e)} {...common} />;
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        {body}
      </svg>
    );
  }

  private renderShortcuts() {
    const rows: Array<[string, string]> = [
      ['V', t('wbTool_select')],
      ['H · ' + t('wbKeySpaceDrag'), t('wbTool_hand')],
      ['P / M', `${t('wbTool_pen')} / ${t('wbTool_marker')}`],
      ['K', t('wbTool_laser')],
      ['E', t('wbTool_eraser')],
      ['R / O / D', `${t('wbType_rect')} / ${t('wbType_ellipse')} / ${t('wbType_diamond')}`],
      ['S', t('wbShapes')],
      ['A / L', `${t('wbTool_arrow')} / ${t('wbTool_line')}`],
      ['T / N / F', `${t('wbTool_text')} / ${t('wbTool_note')} / ${t('wbTool_frame')}`],
      ['I', t('wbInsertImage')],
      ['Enter', t('wbKeyInsert')],
      [t('wbKeyTypeKeys'), t('wbKeyType')],
      [`Tab / ${t('keyShift')}+Tab`, t('wbKeyCycle')],
      ['← ↑ → ↓', t('wbKeyNudge')],
      ['Ctrl+Z / Ctrl+Y', `${t('wbUndo')} / ${t('wbRedo')}`],
      ['Ctrl+C / X / V', `${t('wbCopy')} / ${t('wbCut')} / ${t('wbPaste')}`],
      ['Ctrl+D', t('wbDuplicate')],
      [`Ctrl+G / Ctrl+${t('keyShift')}+G`, `${t('wbGroup')} / ${t('wbUngroup')}`],
      [`Ctrl+${t('keyShift')}+L`, `${t('wbLock')} / ${t('wbUnlock')}`],
      ['Ctrl+] / Ctrl+[', `${t('wbOrder_forward')} / ${t('wbOrder_backward')}`],
      [`Ctrl+${t('keyShift')}+< / >`, `${t('wbFontSmaller')} / ${t('wbFontBigger')}`],
      ['Ctrl + ' + t('wbKeyWheel'), t('wbZoom')],
      [`${t('keyShift')}+1 / ${t('keyShift')}+2`, `${t('wbFit')} / ${t('wbZoomSelection')}`],
      ['Alt', t('wbKeyNoSnap')],
      ['?', t('wbShortcuts')],
    ];
    return (
      <sami-modal class="sami-wb__keys" heading={t('wbShortcuts')} size="lg">
        <dl class="sami-wb__keylist">
          {rows.map(([k, label]) => [<dt>{label}</dt>, <dd>{k}</dd>])}
        </dl>
      </sami-modal>
    );
  }

  render() {
    const z = this.view.z;
    const gs = 24 * z;
    const cursor =
      this.spaceHand || this.tool === 'hand' ? (this.drag?.kind === 'pan' ? 'grabbing' : 'grab') : this.tool === 'select' ? 'default' : this.tool === 'text' ? 'text' : this.tool === 'laser' ? 'none' : 'crosshair';
    const ordered = [...this.elements.filter(e => e.type === 'frame'), ...this.elements.filter(e => e.type !== 'frame')];
    const def = (tool: WbTool) => TOOL_GROUPS.reduce((f: ToolDef | undefined, g) => f || g.find(x => x.tool === tool), undefined)!;
    const toolBtn = (x: ToolDef) => (
      <button
        type="button"
        class="sami-wb__btn"
        aria-pressed={this.tool === x.tool ? 'true' : 'false'}
        title={`${t('wbTool_' + x.tool)} (${x.key})`}
        aria-label={t('wbTool_' + x.tool)}
        aria-keyshortcuts={x.key}
        onClick={() => this.setTool(x.tool)}
      >
        <sami-icon name={x.icon} size={20}></sami-icon>
      </button>
    );
    const closePop = (ev: Event) => ((ev.currentTarget as Element).closest('sami-popover') as any)?.hide?.(true);
    const drawDef = def(this.drawTool);
    const frames = this.elements.filter(e => e.type === 'frame');
    const scope = this.exportScope === 'selection' ? (this.selected.length ? 'selection' : 'all') : this.exportScope !== 'all' && !this.byId(this.exportScope) ? 'all' : this.exportScope;
    // Pizarra estrecha (móvil): deshacer y rehacer suben a la barra de arriba y no chocan con el zoom
    const narrow = this.stageSize.w > 0 && this.stageSize.w < 480;
    const history = [
      <button type="button" class="sami-wb__btn" disabled={!this.past.length} title={`${t('wbUndo')} (Ctrl+Z)`} aria-label={t('wbUndo')} aria-keyshortcuts="Control+Z" onClick={() => this.undo()}>
        <sami-icon name="undo" size={18}></sami-icon>
      </button>,
      <button type="button" class="sami-wb__btn" disabled={!this.future.length} title={`${t('wbRedo')} (Ctrl+Y)`} aria-label={t('wbRedo')} aria-keyshortcuts="Control+Y" onClick={() => this.redo()}>
        <sami-icon name="redo" size={18}></sami-icon>
      </button>,
    ];
    const q = this.iconQuery.trim().toLowerCase();
    const icons = iconNames().filter(n => !q || n.indexOf(q) >= 0);
    return (
      <Host style={{ '--sami-wb-height': this.height }} class={{ 'is-fullscreen': this.fullscreen }}>
        <div class={{ 'sami-wb': true, 'is-fullscreen': this.fullscreen, 'is-readonly': this.readonly }}>
          <div key="dock" class="sami-wb__dock" role="toolbar" aria-orientation="vertical" aria-label={t('wbTools')}>
            {this.readonly
              ? [toolBtn(def('hand')), toolBtn(def('laser'))]
              : [
                  toolBtn(def('select')),
                  <sami-popover kind="menu" label={t('wbTemplates')} placement="right-start" width="232px">
                    <button slot="trigger" type="button" class="sami-wb__btn" title={t('wbTemplates')} aria-label={t('wbTemplates')}>
                      <sami-icon name="layout-template" size={20}></sami-icon>
                    </button>
                    {TEMPLATES.map(k => (
                      <sami-menu-item icon={TEMPLATE_ICONS[k]} onSamiSelect={() => this.insertTemplate(k)}>
                        {t('wbTpl_' + k)}
                      </sami-menu-item>
                    ))}
                  </sami-popover>,
                  toolBtn(def('text')),
                  toolBtn(def('note')),
                  <sami-popover class="sami-wb__shapes-pop" kind="dialog" label={t('wbShapes')} placement="right-start" width="248px">
                    <button
                      slot="trigger"
                      type="button"
                      class="sami-wb__btn has-more"
                      aria-pressed={this.tool === 'shape' || this.tool === 'line' ? 'true' : 'false'}
                      title={`${t('wbShapes')} (S)`}
                      aria-label={t('wbShapes')}
                      aria-keyshortcuts="S"
                      onClick={() => this.tool !== 'shape' && this.setShape(this.shapeKind)}
                    >
                      {this.shapeIcon(this.shapeKind)}
                    </button>
                    <div class="sami-wb__pop-title">{t('wbShapes')}</div>
                    <div class="sami-wb__shapes" role="group" aria-label={t('wbShapes')}>
                      {WB_SHAPES.map(k => (
                        <button
                          type="button"
                          class="sami-wb__shape"
                          aria-pressed={this.tool === 'shape' && this.shapeKind === k ? 'true' : 'false'}
                          title={t('wbType_' + k)}
                          aria-label={t('wbType_' + k)}
                          onClick={(ev: MouseEvent) => {
                            this.setShape(k);
                            closePop(ev);
                          }}
                        >
                          {this.shapeIcon(k)}
                          <span>{t('wbType_' + k)}</span>
                        </button>
                      ))}
                    </div>
                    <div class="sami-wb__pop-title">{t('wbLines')}</div>
                    <div class="sami-wb__shapes" role="group" aria-label={t('wbLines')}>
                      {(['arrow', 'line'] as WbTool[]).map(k => (
                        <button
                          type="button"
                          class="sami-wb__shape"
                          aria-pressed={this.tool === k ? 'true' : 'false'}
                          onClick={(ev: MouseEvent) => {
                            this.setTool(k);
                            closePop(ev);
                          }}
                        >
                          <sami-icon name={def(k).icon} size={18}></sami-icon>
                          <span>{t('wbTool_' + k)}</span>
                        </button>
                      ))}
                    </div>
                  </sami-popover>,
                  toolBtn(def('arrow')),
                  <sami-popover kind="dialog" label={t('wbDraw')} placement="right-start" width="200px">
                    <button
                      slot="trigger"
                      type="button"
                      class="sami-wb__btn has-more"
                      aria-pressed={DRAW_TOOLS.indexOf(this.tool) >= 0 ? 'true' : 'false'}
                      title={`${t('wbDraw')} (P)`}
                      aria-label={t('wbDraw')}
                      onClick={() => DRAW_TOOLS.indexOf(this.tool) < 0 && this.setTool(this.drawTool)}
                    >
                      <sami-icon name={drawDef.icon} size={20}></sami-icon>
                    </button>
                    <div class="sami-wb__shapes is-list" role="group" aria-label={t('wbDraw')}>
                      {DRAW_TOOLS.map(k => (
                        <button
                          type="button"
                          class="sami-wb__shape"
                          aria-pressed={this.tool === k ? 'true' : 'false'}
                          onClick={(ev: MouseEvent) => {
                            this.setTool(k);
                            closePop(ev);
                          }}
                        >
                          <sami-icon name={def(k).icon} size={18}></sami-icon>
                          <span>{t('wbTool_' + k)}</span>
                          <kbd class="sami-wb__kbd">{def(k).key}</kbd>
                        </button>
                      ))}
                    </div>
                  </sami-popover>,
                  toolBtn(def('frame')),
                  <sami-popover class="sami-wb__icons-pop" kind="dialog" label={t('wbIcons')} placement="right-start" width="296px">
                    <button slot="trigger" type="button" class="sami-wb__btn" title={t('wbIcons')} aria-label={t('wbIcons')}>
                      <sami-icon name="smile" size={20}></sami-icon>
                    </button>
                    <div class="sami-wb__icons-head" onKeyDown={(ev: KeyboardEvent) => ev.stopPropagation()}>
                      <sami-text-field
                        type="search"
                        size="sm"
                        icon="search"
                        label={t('wbIconSearch')}
                        hideLabel
                        placeholder={t('wbIconSearch')}
                        value={this.iconQuery}
                        onSamiInput={(ev: CustomEvent<string>) => (this.iconQuery = ev.detail || '')}
                      ></sami-text-field>
                    </div>
                    {icons.length ? (
                      <div class="sami-wb__icons" role="group" aria-label={t('wbIcons')}>
                        {icons.map(n => (
                          <button
                            type="button"
                            class="sami-wb__icon-btn"
                            title={n}
                            aria-label={n}
                            onClick={(ev: MouseEvent) => {
                              this.insertIcon(n);
                              closePop(ev);
                            }}
                          >
                            <sami-icon name={n} size={20}></sami-icon>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p class="sami-wb__icons-empty">{t('wbIconNone')}</p>
                    )}
                  </sami-popover>,
                  <button type="button" class="sami-wb__btn" title={`${t('wbInsertImage')} (I)`} aria-label={t('wbInsertImage')} aria-keyshortcuts="I" onClick={() => (this.el.querySelector('.sami-wb__img-file') as HTMLInputElement)?.click()}>
                    <sami-icon name="image" size={20}></sami-icon>
                  </button>,
                ]}
          </div>

          {this.readonly || narrow ? null : (
            <div key="history" class="sami-wb__history" role="group" aria-label={t('wbHistory')}>
              {history}
            </div>
          )}

          <div key="top" class="sami-wb__top" role="toolbar" aria-label={t('wbMore')}>
            {narrow && !this.readonly ? history : null}
            <sami-popover
              class="sami-wb__export"
              kind="dialog"
              label={t('wbExport')}
              placement="bottom-end"
              width="300px"
              onSamiOpen={() => {
                if (this.exportScope === 'all' && this.selected.length) {
                  const sel = this.selectedEls();
                  this.exportScope = sel.length === 1 && sel[0].type === 'frame' ? sel[0].id : 'selection';
                }
              }}
            >
              <sami-button slot="trigger" variant="secondary" size="sm" icon="download" label={t('wbExport')} iconOnly={narrow}></sami-button>
              <div class="sami-wb__exp" onKeyDown={(ev: KeyboardEvent) => ev.stopPropagation()}>
                <sami-select
                  label={t('wbExportWhat')}
                  size="sm"
                  value={scope}
                  options={JSON.stringify([
                    { value: 'all', label: t('wbExportAll'), icon: 'layout-grid' },
                    { value: 'selection', label: t('wbExportSelection', { n: this.selected.length }), icon: 'mouse-pointer', disabled: !this.selected.length },
                    ...frames.map(f => ({ value: f.id, label: t('wbExportFrame', { name: f.text || t('wbType_frame') }), icon: 'frame' })),
                  ])}
                  onSamiChange={(ev: CustomEvent<string>) => (this.exportScope = ev.detail)}
                ></sami-select>
                <span class="sami-wb__glabel">{t('wbExportFormat')}</span>
                <div class="sami-wb__fmts" role="radiogroup" aria-label={t('wbExportFormat')}>
                  {EXPORT_FORMATS.map(([f, icon]) => (
                    <button type="button" role="radio" class="sami-wb__fmt" aria-checked={this.exportFormat === f ? 'true' : 'false'} onClick={() => (this.exportFormat = f)}>
                      <sami-icon name={icon} size={16}></sami-icon>
                      <span>{FORMAT_LABELS[f] || f.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
                <p class="sami-wb__exp-hint">{t('wbFmtHint_' + this.exportFormat)}</p>
                <div class="sami-wb__exp-actions">
                  <sami-button
                    variant="primary"
                    size="sm"
                    icon="download"
                    label={t('wbDownload')}
                    onClick={(ev: MouseEvent) => {
                      this.exportScope = scope;
                      this.download(this.exportFormat, this.exportIds());
                      closePop(ev);
                    }}
                  ></sami-button>
                  <sami-button
                    variant="ghost"
                    size="sm"
                    icon="clipboard"
                    label={t('wbCopyImage')}
                    onClick={(ev: MouseEvent) => {
                      this.exportScope = scope;
                      this.copyImage(this.exportIds());
                      closePop(ev);
                    }}
                  ></sami-button>
                </div>
              </div>
            </sami-popover>
            <sami-popover kind="menu" label={t('wbMore')} placement="bottom-end" width="260px">
              <button slot="trigger" type="button" class="sami-wb__btn" title={t('wbMore')} aria-label={t('wbMore')}>
                <sami-icon name="more-horizontal" size={20}></sami-icon>
              </button>
              {this.readonly ? null : (
                <sami-menu-item icon="upload" hint={t('wbImportHint')} onSamiSelect={() => (this.el.querySelector('.sami-wb__file') as HTMLInputElement)?.click()}>
                  {t('wbImport')}
                </sami-menu-item>
              )}
              {this.readonly ? null : (
                <sami-menu-item icon="square-code" onSamiSelect={() => this.openCode()}>
                  {t('wbPasteCode')}
                </sami-menu-item>
              )}
              <sami-menu-item type="checkbox" checked={this.grid} onSamiSelect={() => (this.grid = !this.grid)}>
                {t('wbGrid')}
              </sami-menu-item>
              {this.readonly ? null : (
                <sami-menu-item type="checkbox" checked={this.snap} onSamiSelect={() => (this.snap = !this.snap)}>
                  {t('wbSnap')}
                </sami-menu-item>
              )}
              <sami-menu-item type="checkbox" checked={this.minimap} onSamiSelect={() => (this.minimap = !this.minimap)}>
                {t('wbMinimap')}
              </sami-menu-item>
              <sami-menu-item icon="keyboard" hint="?" onSamiSelect={() => this.openShortcuts()}>
                {t('wbShortcuts')}
              </sami-menu-item>
              {this.readonly ? null : <div class="sami-menu-separator" role="separator"></div>}
              {this.readonly ? null : (
                <sami-menu-item
                  icon="trash"
                  tone="danger"
                  onSamiSelect={async () => {
                    if (await confirmDialog({ title: t('wbClearTitle'), message: t('wbClearMsg'), confirmLabel: t('wbClear'), tone: 'danger' })) this.clear();
                  }}
                >
                  {t('wbClear')}
                </sami-menu-item>
              )}
            </sami-popover>
            <button type="button" class="sami-wb__btn" aria-pressed={this.fullscreen ? 'true' : 'false'} title={this.fullscreen ? t('wbExitFullscreen') : t('wbFullscreen')} aria-label={t('wbFullscreen')} onClick={() => this.toggleFullscreen()}>
              <sami-icon name={this.fullscreen ? 'minimize' : 'maximize'} size={20}></sami-icon>
            </button>
            <input
              type="file"
              class="sami-wb__file"
              accept={IMPORT_ACCEPT}
              hidden
              multiple
              onChange={(ev: any) => {
                const c = this.viewCenter();
                Array.from((ev.target.files || []) as FileList).forEach((f, i) => this.importFile(f, { x: c.x + i * 24, y: c.y + i * 24 }));
                ev.target.value = '';
              }}
            />
            <input
              type="file"
              class="sami-wb__img-file"
              accept="image/*"
              hidden
              multiple
              onChange={(ev: any) => {
                Array.from((ev.target.files || []) as FileList).forEach((f, i) => {
                  const c = this.viewCenter();
                  this.insertImage(f, { x: c.x + i * 24, y: c.y + i * 24 });
                });
                ev.target.value = '';
              }}
            />
          </div>

          <div
            key="stage"
            class={{ 'sami-wb__stage': true, 'is-dropping': this.dropping }}
            ref={el => this.setStage(el as HTMLElement)}
            tabindex={0}
            role="application"
            aria-roledescription={t('wbRole')}
            aria-label={this.label || t('wbLabel')}
            aria-describedby={`${this.id}-help`}
            onKeyDown={this.onKey}
            onKeyUp={this.onKeyUp}
            onPaste={this.onPaste}
            onDragOver={(ev: DragEvent) => {
              if (this.readonly) return;
              ev.preventDefault();
              this.dropping = true;
            }}
            onDragLeave={() => (this.dropping = false)}
            onDrop={this.onDrop}
          >
            <svg
              class="sami-wb__svg"
              ref={el => this.setSvg(el as SVGSVGElement)}
              style={{ cursor }}
              onPointerDown={this.onDown}
              onPointerMove={this.onMove}
              onPointerUp={this.onUp}
              onPointerCancel={this.onUp}
              onPointerLeave={() => !this.drag && this.hoverId && (this.hoverId = undefined)}
              onContextMenu={this.openContext}
              onDblClick={(ev: MouseEvent) => {
                if (this.readonly) return;
                const id = this.hitId(ev) || this.downHit;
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
                {ordered.map(e => (
                  <g class={{ 'sami-wb__el': true, 'is-selected': this.selected.indexOf(e.id) >= 0, [`is-${e.type}`]: true }} data-id={e.id} opacity={e.opacity}>
                    {this.renderEl(e)}
                  </g>
                ))}
                {this.renderHint()}
                {this.renderSelection()}
                {this.renderHover()}
                {this.renderGuides()}
                {this.renderLaser()}
                {this.marquee ? <rect data-ui="marquee" class="sami-wb__marquee" x={this.marquee.x} y={this.marquee.y} width={this.marquee.w} height={this.marquee.h} stroke-width={1 / z} /> : null}
              </g>
            </svg>
            {this.renderEditor()}
            {this.renderQuickBar()}
            {this.renderPanel()}
            {this.renderContext()}
            {this.elements.length || this.readonly ? null : (
              <div class="sami-wb__empty">
                <p>{t('wbEmpty')}</p>
                <div class="sami-wb__empty-tpls">
                  {TEMPLATES.map(k => (
                    <sami-button size="sm" variant="secondary" icon={TEMPLATE_ICONS[k]} label={t('wbTpl_' + k)} onClick={() => this.insertTemplate(k)}></sami-button>
                  ))}
                </div>
              </div>
            )}
            {this.dropping ? (
              <p class="sami-wb__drop" aria-hidden="true">
                {t('wbDropHint')}
              </p>
            ) : null}
            {this.renderMinimap()}
            <div class="sami-wb__zoom" role="group" aria-label={t('wbZoom')}>
              {this.readonly ? null : (
                <button
                  type="button"
                  class="sami-wb__btn"
                  aria-pressed={this.tool === 'hand' ? 'true' : 'false'}
                  aria-label={t('wbTool_hand')}
                  title={`${t('wbTool_hand')} (H · ${t('wbKeySpaceDrag')})`}
                  onClick={() => this.setTool(this.tool === 'hand' ? 'select' : 'hand')}
                >
                  <sami-icon name="hand" size={16}></sami-icon>
                </button>
              )}
              <button type="button" class="sami-wb__btn" aria-label={t('wbZoomOut')} title={`${t('wbZoomOut')} (Ctrl −)`} onClick={() => this.zoomAt(1 / 1.2)}>
                <sami-icon name="zoom-out" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-wb__zval" title={t('wbZoomReset')} aria-label={`${t('wbZoomReset')}: ${Math.round(z * 100)} %`} onClick={() => (this.view = { ...HOME })}>
                {Math.round(z * 100)} %
              </button>
              <button type="button" class="sami-wb__btn" aria-label={t('wbZoomIn')} title={`${t('wbZoomIn')} (Ctrl +)`} onClick={() => this.zoomAt(1.2)}>
                <sami-icon name="zoom-in" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-wb__btn" aria-label={t('wbFit')} title={`${t('wbFit')} (${t('keyShift')}+1)`} onClick={() => this.zoomToFit()}>
                <sami-icon name="maximize" size={16}></sami-icon>
              </button>
              <button type="button" class="sami-wb__btn is-keys" aria-label={t('wbShortcuts')} title={`${t('wbShortcuts')} (?)`} onClick={() => this.openShortcuts()}>
                <sami-icon name="keyboard" size={16}></sami-icon>
              </button>
            </div>
          </div>
          <p id={`${this.id}-help`} class="sami-visually-hidden">
            {this.readonly ? t('wbHelpReadonly') : t('wbHelp')}
          </p>
          <p class="sami-visually-hidden" aria-live="polite">
            {this.notice}
          </p>
          {this.renderShortcuts()}
          {this.renderCodeDialog()}
        </div>
      </Host>
    );
  }
}
