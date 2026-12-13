/**
 * Geometría y operaciones de la pizarra (`sami-whiteboard`): cajas, figuras,
 * conectores enlazados, alineación, orden de capas, guías y plantillas.
 * Funciones puras (sin DOM) para poder probarlas por separado.
 */
import type { WbElement, WbHead, WbRoute, WbSide, WbType } from '../components/organims/whiteboard/whiteboard';

export interface WbBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface WbPoint {
  x: number;
  y: number;
}

/** Figuras con contorno cerrado (admiten relleno, texto y conectores). */
export const WB_SHAPES: WbType[] = ['rect', 'pill', 'ellipse', 'diamond', 'triangle', 'hexagon', 'parallelogram', 'cylinder', 'star', 'callout'];

export function isConnector(e: WbElement): boolean {
  return e.type === 'line' || e.type === 'arrow';
}

export function isShape(e: WbElement): boolean {
  return WB_SHAPES.indexOf(e.type) >= 0;
}

/** Se le puede enganchar un conector. */
export function isBindable(e: WbElement): boolean {
  return isShape(e) || e.type === 'note' || e.type === 'text' || e.type === 'image' || e.type === 'icon';
}

/** Punta por defecto de cada extremo. */
export function headsOf(e: WbElement): { start: WbHead; end: WbHead } {
  return { start: e.headStart || 'none', end: e.headEnd || (e.type === 'arrow' ? 'arrow' : 'none') };
}

/** Caja que ocupa un elemento (normalizada, sin anchos negativos). */
export function bounds(e: WbElement): WbBox {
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

/** Caja que envuelve varios elementos. */
export function unionBounds(els: WbElement[]): WbBox {
  if (!els.length) return { x: 0, y: 0, w: 0, h: 0 };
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

export function center(e: WbElement): WbPoint {
  const b = bounds(e);
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

export function contains(outer: WbBox, inner: WbBox): boolean {
  return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
}

export function pointIn(b: WbBox, p: WbPoint, pad = 0): boolean {
  return p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
}

/** Desplaza un elemento (incluidos los puntos de un trazo). */
export function moveEl(e: WbElement, dx: number, dy: number): WbElement {
  return { ...e, x: e.x + dx, y: e.y + dy, points: e.points ? e.points.map((v, i) => v + (i % 2 ? dy : dx)) : undefined };
}

/** Elemento enganchable bajo un punto (el de más arriba). */
export function shapeAt(els: WbElement[], p: WbPoint, exclude?: string, pad = 0): WbElement | undefined {
  for (let i = els.length - 1; i >= 0; i--) {
    const e = els[i];
    if (e.id === exclude || !isBindable(e)) continue;
    if (pointIn(bounds(e), p, pad)) return e;
  }
  return undefined;
}

/** Elementos dentro de un marco (los que caben enteros). */
export function frameChildren(els: WbElement[], frame: WbElement): string[] {
  const fb = bounds(frame);
  return els.filter(e => e.id !== frame.id && contains(fb, bounds(e))).map(e => e.id);
}

/* -------------------------------------------------------------- figuras */

/** Contorno SVG de las figuras que no son rect ni elipse. */
export function shapePath(e: WbElement): string {
  const { x, y, w, h } = bounds(e);
  const cx = x + w / 2;
  const cy = y + h / 2;
  switch (e.type) {
    case 'diamond':
      return `M${cx} ${y}L${x + w} ${cy}L${cx} ${y + h}L${x} ${cy}Z`;
    case 'triangle':
      return `M${cx} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
    case 'hexagon': {
      const k = Math.min(w * 0.25, h * 0.5);
      return `M${x + k} ${y}L${x + w - k} ${y}L${x + w} ${cy}L${x + w - k} ${y + h}L${x + k} ${y + h}L${x} ${cy}Z`;
    }
    case 'parallelogram': {
      const k = Math.min(w * 0.2, h * 0.6);
      return `M${x + k} ${y}L${x + w} ${y}L${x + w - k} ${y + h}L${x} ${y + h}Z`;
    }
    case 'star': {
      let d = '';
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 0.45 : 1;
        d += `${i ? 'L' : 'M'}${round(cx + Math.cos(a) * (w / 2) * r)} ${round(cy + Math.sin(a) * (h / 2) * r)}`;
      }
      return d + 'Z';
    }
    case 'callout': {
      const r = Math.min(10, w / 4, h / 4);
      const bh = h * 0.78;
      return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + bh - r}Q${x + w} ${y + bh} ${x + w - r} ${y + bh}H${x + w * 0.4}L${x + w * 0.2} ${y + h}L${x + w * 0.24} ${y + bh}H${x + r}Q${x} ${y + bh} ${x} ${y + bh - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
    }
    case 'cylinder': {
      const ry = cylinderRy(w, h);
      return `M${x} ${y + ry}A${w / 2} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${w / 2} ${ry} 0 0 1 ${x} ${y + h - ry}Z`;
    }
    default:
      return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  }
}

export function cylinderRy(w: number, h: number): number {
  return Math.max(2, Math.min(h * 0.15, w * 0.25, 24));
}

/** Borde frontal de la tapa del cilindro (se dibuja encima del cuerpo). */
export function cylinderRim(e: WbElement): string {
  const { x, y, w, h } = bounds(e);
  const ry = cylinderRy(w, h);
  return `M${x} ${y + ry}A${w / 2} ${ry} 0 0 0 ${x + w} ${y + ry}`;
}

/** Zona donde va el texto dentro de cada figura: centro y ancho útil. */
export function labelArea(e: WbElement): { cx: number; cy: number; w: number } {
  const { x, y, w, h } = bounds(e);
  const cx = x + w / 2;
  switch (e.type) {
    case 'ellipse':
    case 'hexagon':
      return { cx, cy: y + h / 2, w: w * 0.7 };
    case 'diamond':
      return { cx, cy: y + h / 2, w: w * 0.55 };
    case 'triangle':
      return { cx, cy: y + h * 0.64, w: w * 0.5 };
    case 'parallelogram':
      return { cx, cy: y + h / 2, w: w * 0.6 };
    case 'cylinder':
      return { cx, cy: y + h * 0.55, w: w - 16 };
    case 'star':
      return { cx, cy: y + h * 0.54, w: w * 0.4 };
    case 'callout':
      return { cx, cy: y + h * 0.39, w: w - 20 };
    case 'pill':
      return { cx, cy: y + h / 2, w: w - h * 0.6 };
    default:
      return { cx, cy: y + h / 2, w: w - 16 };
  }
}

/** Ancho medio de un carácter, en em, según la fuente. */
export function charWidth(font?: string): number {
  return font === 'mono' || font === 'hand' ? 0.6 : 0.56;
}

/** Parte el texto en líneas que caben en `max` px (aproximado). */
export function wrapText(text: string, max: number, size: number, font?: string): string[] {
  const per = Math.max(1, Math.floor(max / (size * charWidth(font))));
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

/** Trazo a mano alzada suavizado (curvas cuadráticas por los puntos medios). */
export function smooth(p: number[]): string {
  if (p.length < 4) return p.length === 2 ? `M${p[0]} ${p[1]} l0.1 0` : '';
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) {
    const mx = (p[i] + p[i + 2]) / 2;
    const my = (p[i + 1] + p[i + 3]) / 2;
    d += ` Q${p[i]} ${p[i + 1]} ${mx} ${my}`;
  }
  return d + ` L${p[p.length - 2]} ${p[p.length - 1]}`;
}

/* ----------------------------------------------------------- conectores */

/** Punto del borde de `s` en dirección a `toward` (con una pequeña separación). */
export function anchor(s: WbElement, toward: WbPoint, route: WbRoute = 'straight', gap = 4): WbPoint {
  const b = bounds(s);
  const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (!dx && !dy) return { x: c.x, y: b.y - gap };
  if (route === 'elbow') {
    if (Math.abs(dx) / (b.w || 1) >= Math.abs(dy) / (b.h || 1)) return { x: dx > 0 ? b.x + b.w + gap : b.x - gap, y: c.y };
    return { x: c.x, y: dy > 0 ? b.y + b.h + gap : b.y - gap };
  }
  const hw = b.w / 2 || 0.5;
  const hh = b.h / 2 || 0.5;
  let t: number;
  if (s.type === 'ellipse') t = 1 / Math.sqrt((dx * dx) / (hw * hw) + (dy * dy) / (hh * hh));
  else if (s.type === 'diamond') t = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh);
  else t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
  const g = gap / Math.hypot(dx, dy);
  return { x: round(c.x + dx * (t + g)), y: round(c.y + dy * (t + g)) };
}

/** Punto fijo dentro de la caja de `s` (`rel` en 0–1). */
export function relPoint(s: WbElement, rel: [number, number]): WbPoint {
  const b = bounds(s);
  return { x: b.x + rel[0] * b.w, y: b.y + rel[1] * b.h };
}

/**
 * Punto del contorno de `s` para un extremo enganchado en un sitio concreto
 * (`rel`, posición relativa en la caja). Sigue en el mismo sitio aunque la figura
 * se mueva o cambie de tamaño.
 */
export function anchorAt(s: WbElement, rel: [number, number], gap = 4): WbPoint {
  return anchor(s, relPoint(s, rel), 'straight', gap);
}

/**
 * Dónde se engancha un extremo soltado en `p` sobre `s`: en el centro de la figura
 * queda «flotante» (`undefined`: busca el lado más cercano a la otra punta); en
 * cualquier otro sitio queda fijo en ese punto del contorno.
 */
export function relAnchor(s: WbElement, p: WbPoint, floatZone = 0.34): [number, number] | undefined {
  const b = bounds(s);
  if (!b.w || !b.h) return undefined;
  const rx = Math.max(0, Math.min(1, (p.x - b.x) / b.w));
  const ry = Math.max(0, Math.min(1, (p.y - b.y) / b.h));
  if (Math.abs(rx - 0.5) < floatZone / 2 && Math.abs(ry - 0.5) < floatZone / 2) return undefined;
  return [Math.round(rx * 1000) / 1000, Math.round(ry * 1000) / 1000];
}

/** Hacia dónde mira cada lado. */
export const SIDE_DIRS: Record<WbSide, WbPoint> = { n: { x: 0, y: -1 }, e: { x: 1, y: 0 }, s: { x: 0, y: 1 }, w: { x: -1, y: 0 } };

/** Lado de `s` en el que está `p` (por su posición relativa: vale para elipses y rombos). */
export function sideOf(s: WbElement, p: WbPoint): WbSide {
  const b = bounds(s);
  const rx = (p.x - (b.x + b.w / 2)) / (b.w / 2 || 1);
  const ry = (p.y - (b.y + b.h / 2)) / (b.h / 2 || 1);
  if (Math.abs(rx) >= Math.abs(ry)) return rx >= 0 ? 'e' : 'w';
  return ry >= 0 ? 's' : 'n';
}

/** Punto medio de un lado de la figura, separado `gap` del borde. */
export function sidePoint(s: WbElement, side: WbSide, gap = 4): WbPoint {
  const b = bounds(s);
  if (side === 'n') return { x: b.x + b.w / 2, y: b.y - gap };
  if (side === 's') return { x: b.x + b.w / 2, y: b.y + b.h + gap };
  if (side === 'e') return { x: b.x + b.w + gap, y: b.y + b.h / 2 };
  return { x: b.x - gap, y: b.y + b.h / 2 };
}

/**
 * Lados para una flecha en ángulo con los dos extremos flotantes: si las figuras
 * quedan en diagonal, la que dibuja un solo codo («L»: sale por arriba y entra por el
 * lado, como se haría a mano). `null` si no cabe un codo limpio.
 */
export function elbowSides(s: WbElement, t: WbElement): { start: WbSide; end: WbSide; p1: WbPoint; p2: WbPoint } | null {
  const a = bounds(s);
  const z = bounds(t);
  const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const cz = { x: z.x + z.w / 2, y: z.y + z.h / 2 };
  const dx = cz.x - ca.x;
  const dy = cz.y - ca.y;
  const S = ELBOW_STUB;
  // Sale en vertical y entra por un lado, o al revés: primero el eje dominante
  const vertical: { start: WbSide; end: WbSide } = { start: dy > 0 ? 's' : 'n', end: dx > 0 ? 'w' : 'e' };
  const horizontal: { start: WbSide; end: WbSide } = { start: dx > 0 ? 'e' : 'w', end: dy > 0 ? 'n' : 's' };
  const order = Math.abs(dy) / (a.h + z.h || 1) >= Math.abs(dx) / (a.w + z.w || 1) ? [vertical, horizontal] : [horizontal, vertical];
  for (let i = 0; i < order.length; i++) {
    const o = order[i];
    const p1 = sidePoint(s, o.start);
    const p2 = sidePoint(t, o.end);
    const d1 = SIDE_DIRS[o.start];
    const d2 = SIDE_DIRS[o.end];
    const c = d1.x ? { x: p2.x, y: p1.y } : { x: p1.x, y: p2.y };
    // El codo tiene que quedar delante de las dos salidas, con sitio para la punta
    const run1 = (c.x - p1.x) * d1.x + (c.y - p1.y) * d1.y;
    const run2 = (c.x - p2.x) * d2.x + (c.y - p2.y) * d2.y;
    if (run1 >= S && run2 >= S) return { start: o.start, end: o.end, p1, p2 };
  }
  return null;
}

/** Lado (punto medio) de una figura en coordenadas relativas: para los «+» de conectar. */
export const SIDE_ANCHORS: Record<string, [number, number]> = { n: [0.5, 0], e: [1, 0.5], s: [0.5, 1], w: [0, 0.5] };

/** Recalcula los extremos de los conectores enganchados a figuras. */
export function relink(els: WbElement[]): WbElement[] {
  const byId: Record<string, WbElement> = {};
  els.forEach(e => (byId[e.id] = e));
  return els.map(e => {
    if (!isConnector(e)) return e;
    if (!e.start && !e.end) {
      if (!e.startAt && !e.endAt && !e.startSide && !e.endSide) return e;
      const n = { ...e };
      delete n.startAt;
      delete n.endAt;
      delete n.startSide;
      delete n.endSide;
      return n;
    }
    const s = e.start ? byId[e.start] : undefined;
    const t = e.end ? byId[e.end] : undefined;
    let p1 = { x: e.x, y: e.y };
    let p2 = { x: e.x + e.w, y: e.y + e.h };
    const route = e.route || 'straight';
    // Un extremo fijo apunta a su punto; uno flotante, al centro de la figura
    const c1 = s ? (e.startAt ? relPoint(s, e.startAt) : center(s)) : p1;
    const c2 = t ? (e.endAt ? relPoint(t, e.endAt) : center(t)) : p2;
    if (s) p1 = e.startAt ? anchorAt(s, e.startAt) : anchor(s, c2, route);
    if (t) p2 = e.endAt ? anchorAt(t, e.endAt) : anchor(t, c1, route);
    // En ángulo, con las dos puntas flotantes y las figuras en diagonal: un solo codo
    const l = route === 'elbow' && s && t && !e.startAt && !e.endAt && s !== t ? elbowSides(s, t) : null;
    if (l) {
      p1 = l.p1;
      p2 = l.p2;
    }
    const n: WbElement = { ...e, x: p1.x, y: p1.y, w: round(p2.x - p1.x), h: round(p2.y - p1.y) };
    if (s) n.startSide = sideOf(s, p1);
    else {
      delete n.start;
      delete n.startAt;
      delete n.startSide;
    }
    if (t) n.endSide = sideOf(t, p2);
    else {
      delete n.end;
      delete n.endAt;
      delete n.endSide;
    }
    return n;
  });
}

/** Curvatura que hace pasar el conector por `p` (distancia con signo a la recta entre sus extremos). */
export function bendThrough(e: WbElement, p: WbPoint): number {
  const len = Math.hypot(e.w, e.h) || 1;
  const nx = -e.h / len;
  const ny = e.w / len;
  return round((p.x - (e.x + e.w / 2)) * nx + (p.y - (e.y + e.h / 2)) * ny);
}

/**
 * Elementos que salen al exportar `ids`: los elegidos, lo que hay dentro de los
 * marcos elegidos y los conectores entre ellos (o sueltos por un extremo).
 */
export function exportSet(els: WbElement[], ids: string[]): WbElement[] {
  const set = new Set<string>(ids);
  els.forEach(e => {
    if (set.has(e.id) && e.type === 'frame') frameChildren(els, e).forEach(id => set.add(id));
  });
  els.forEach(e => {
    if (!isConnector(e) || set.has(e.id) || (!e.start && !e.end)) return;
    const ok = (id?: string) => !id || set.has(id);
    if (ok(e.start) && ok(e.end)) set.add(e.id);
  });
  return els.filter(e => set.has(e.id));
}

export interface ConnectorGeometry {
  /** Trazado SVG. */
  d: string;
  /** Dirección de llegada a cada extremo (radianes), para orientar la punta. */
  startAngle: number;
  endAngle: number;
  /** Punto medio (para la etiqueta). */
  mid: WbPoint;
  /** En ángulo: eje en el que se arrastra el tramo central y su posición sin desplazar. */
  elbowAxis?: 'x' | 'y';
  elbowBase?: number;
  /** En ángulo: vértices del recorrido. */
  points?: WbPoint[];
}

/** Hacia dónde sale un extremo suelto: por el eje en el que más se separa del otro. */
function freeDir(from: WbPoint, to: WbPoint): WbPoint {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return { x: dx >= 0 ? 1 : -1, y: 0 };
  return { x: 0, y: dy >= 0 ? 1 : -1 };
}

/** Quita vértices repetidos o en línea recta. */
function simplify(pts: WbPoint[]): WbPoint[] {
  const out: WbPoint[] = [];
  pts.forEach(p => {
    const q = { x: round(p.x), y: round(p.y) };
    const last = out[out.length - 1];
    if (last && last.x === q.x && last.y === q.y) return;
    const prev = out[out.length - 2];
    if (prev && last && ((prev.x === last.x && last.x === q.x) || (prev.y === last.y && last.y === q.y))) out[out.length - 1] = q;
    else out.push(q);
  });
  return out;
}

/** Tramo recto que sale de cada figura antes del primer codo. */
const ELBOW_STUB = 18;
/** Radio de los codos. */
const ELBOW_RADIUS = 10;

/**
 * Recorrido en ángulo entre `p1` (sale hacia `d1`) y `p2` (entra desde `d2`, que mira
 * hacia fuera de su figura): con un codo si se puede; si no, rodeando por fuera.
 * `bend` desplaza el tramo central.
 */
export function elbowRoute(p1: WbPoint, d1: WbPoint, p2: WbPoint, d2: WbPoint, bend = 0): { points: WbPoint[]; axis?: 'x' | 'y'; base?: number } {
  const S = ELBOW_STUB;
  const a = { x: p1.x + d1.x * S, y: p1.y + d1.y * S };
  const b = { x: p2.x + d2.x * S, y: p2.y + d2.y * S };
  const h1 = d1.x !== 0;
  const h2 = d2.x !== 0;
  // Los dos en horizontal o los dos en vertical: se resuelve igual cambiando de eje
  if (h1 === h2) {
    const k: 'x' | 'y' = h1 ? 'x' : 'y';
    const o: 'x' | 'y' = h1 ? 'y' : 'x';
    const pt = (main: number, other: number) => (k === 'x' ? { x: main, y: other } : { x: other, y: main });
    if (d1[k] === -d2[k] && (b[k] - a[k]) * d1[k] >= 0) {
      // De frente y con sitio: un tramo central entre los dos
      const base = (p1[k] + p2[k]) / 2;
      const m = base + bend;
      return { points: simplify([p1, pt(m, p1[o]), pt(m, p2[o]), p2]), axis: k, base };
    }
    if (d1[k] === d2[k]) {
      // Salen por el mismo lado: rodean por fuera de la que sobresale más
      const base = d1[k] > 0 ? Math.max(a[k], b[k]) : Math.min(a[k], b[k]);
      const m = base + bend;
      return { points: simplify([p1, pt(m, p1[o]), pt(m, p2[o]), p2]), axis: k, base };
    }
    // De espaldas: salen, cruzan por en medio y entran
    const base = (p1[o] + p2[o]) / 2;
    const m = base + bend;
    return { points: simplify([p1, a, pt(a[k], m), pt(b[k], m), b, p2]), axis: o, base };
  }
  if (h1) {
    // Sale en horizontal y entra en vertical: un codo si queda delante de las dos
    const c = { x: p2.x, y: p1.y };
    if (!bend && (c.x - p1.x) * d1.x > 0 && (c.y - p2.y) * d2.y > 0) return { points: simplify([p1, c, p2]) };
    const base = (c.x - p1.x) * d1.x > 0 && (c.y - p2.y) * d2.y > 0 ? p2.x : a.x;
    const m = base + bend;
    return { points: simplify([p1, { x: m, y: p1.y }, { x: m, y: b.y }, b, p2]), axis: 'x', base };
  }
  const c = { x: p1.x, y: p2.y };
  if (!bend && (c.y - p1.y) * d1.y > 0 && (c.x - p2.x) * d2.x > 0) return { points: simplify([p1, c, p2]) };
  const base = (c.y - p1.y) * d1.y > 0 && (c.x - p2.x) * d2.x > 0 ? p2.y : a.y;
  const m = base + bend;
  return { points: simplify([p1, { x: p1.x, y: m }, { x: b.x, y: m }, b, p2]), axis: 'y', base };
}

/** Trazado de una polilínea con los codos redondeados. */
export function roundedPath(pts: WbPoint[], radius = ELBOW_RADIUS): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const a = pts[i - 1];
    const c = pts[i + 1];
    const la = Math.hypot(p.x - a.x, p.y - a.y);
    const lc = Math.hypot(c.x - p.x, c.y - p.y);
    const r = Math.min(radius, la / 2, lc / 2);
    if (r < 0.5) {
      d += `L${p.x} ${p.y}`;
      continue;
    }
    const b1 = { x: round(p.x + ((a.x - p.x) / la) * r), y: round(p.y + ((a.y - p.y) / la) * r) };
    const b2 = { x: round(p.x + ((c.x - p.x) / lc) * r), y: round(p.y + ((c.y - p.y) / lc) * r) };
    d += `L${b1.x} ${b1.y}Q${p.x} ${p.y} ${b2.x} ${b2.y}`;
  }
  const z = pts[pts.length - 1];
  return d + `L${z.x} ${z.y}`;
}

/** Recorrido en ángulo de un conector (usa los lados a los que está enganchado). */
export function elbowOf(e: WbElement, bend = e.bend || 0): { points: WbPoint[]; axis?: 'x' | 'y'; base?: number } {
  const p1 = { x: e.x, y: e.y };
  const p2 = { x: e.x + e.w, y: e.y + e.h };
  const d1 = e.startSide ? SIDE_DIRS[e.startSide] : freeDir(p1, p2);
  const d2 = e.endSide ? SIDE_DIRS[e.endSide] : freeDir(p2, p1);
  return elbowRoute(p1, d1, p2, d2, bend);
}

/** Desplazamiento del tramo central que lo hace pasar por `p` (conector en ángulo). */
export function elbowBendThrough(e: WbElement, p: WbPoint): number {
  const r = elbowOf(e, 0);
  if (!r.axis) return 0;
  return round(p[r.axis] - (r.base as number));
}

export function connectorGeometry(e: WbElement): ConnectorGeometry {
  const x1 = e.x;
  const y1 = e.y;
  const x2 = e.x + e.w;
  const y2 = e.y + e.h;
  const route = e.route || 'straight';
  const horiz = Math.abs(e.w) >= Math.abs(e.h);
  // Curvatura a mano (arrastrando el centro): curva que pasa por el punto medio desplazado
  if (e.bend && route !== 'elbow' && (e.w || e.h)) {
    const len = Math.hypot(e.w, e.h) || 1;
    const nx = -e.h / len;
    const ny = e.w / len;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const qx = round(mx + nx * e.bend * 2);
    const qy = round(my + ny * e.bend * 2);
    return {
      d: `M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}`,
      startAngle: Math.atan2(y1 - qy, x1 - qx),
      endAngle: Math.atan2(y2 - qy, x2 - qx),
      mid: { x: round(mx + nx * e.bend), y: round(my + ny * e.bend) },
    };
  }
  if (route === 'elbow' && (e.w || e.h)) {
    const r = elbowOf(e);
    const pts = r.points;
    const n = pts.length;
    // La etiqueta y el asa van en el centro del tramo que se arrastra (o del más largo)
    let seg = 0;
    let best = -1;
    for (let i = 0; i < n - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      const movable = r.axis && (r.axis === 'x' ? pts[i].x === pts[i + 1].x : pts[i].y === pts[i + 1].y) && i > 0 && i < n - 2;
      const score = (movable ? 1e6 : 0) + len;
      if (score > best) {
        best = score;
        seg = i;
      }
    }
    const last = pts[n - 1];
    const prev = pts[n - 2] || pts[0];
    return {
      d: roundedPath(pts),
      startAngle: Math.atan2(pts[0].y - pts[1].y, pts[0].x - pts[1].x),
      endAngle: Math.atan2(last.y - prev.y, last.x - prev.x),
      mid: { x: round((pts[seg].x + pts[seg + 1].x) / 2), y: round((pts[seg].y + pts[seg + 1].y) / 2) },
      elbowAxis: r.axis,
      elbowBase: r.base,
      points: pts,
    };
  }
  if (route === 'curve' && (e.w || e.h)) {
    const k = Math.max(30, (horiz ? Math.abs(e.w) : Math.abs(e.h)) * 0.5);
    // Enganchada a figuras, la curva sale y entra de frente al lado de cada una
    const kk = Math.max(30, Math.hypot(e.w, e.h) * 0.4);
    const d1 = e.startSide ? SIDE_DIRS[e.startSide] : undefined;
    const d2 = e.endSide ? SIDE_DIRS[e.endSide] : undefined;
    const c1 = d1 ? { x: x1 + d1.x * kk, y: y1 + d1.y * kk } : horiz ? { x: x1 + Math.sign(e.w || 1) * k, y: y1 } : { x: x1, y: y1 + Math.sign(e.h || 1) * k };
    const c2 = d2 ? { x: x2 + d2.x * kk, y: y2 + d2.y * kk } : horiz ? { x: x2 - Math.sign(e.w || 1) * k, y: y2 } : { x: x2, y: y2 - Math.sign(e.h || 1) * k };
    return {
      d: `M${x1} ${y1}C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${x2} ${y2}`,
      startAngle: Math.atan2(y1 - c1.y, x1 - c1.x),
      endAngle: Math.atan2(y2 - c2.y, x2 - c2.x),
      mid: { x: (x1 + 3 * c1.x + 3 * c2.x + x2) / 8, y: (y1 + 3 * c1.y + 3 * c2.y + y2) / 8 },
    };
  }
  const a = Math.atan2(e.h, e.w);
  return { d: `M${x1} ${y1}L${x2} ${y2}`, startAngle: a + Math.PI, endAngle: a, mid: { x: (x1 + x2) / 2, y: (y1 + y2) / 2 } };
}

/** Punta de flecha en (x, y) llegando con el ángulo `a`. */
export function headPath(kind: WbHead, x: number, y: number, a: number, sw: number): { d: string; filled: boolean } | null {
  const L = 8 + sw * 2.2;
  const p = (ang: number, len: number) => `${round(x - len * Math.cos(ang))} ${round(y - len * Math.sin(ang))}`;
  switch (kind) {
    case 'arrow':
      return { d: `M${p(a - 0.45, L)}L${round(x)} ${round(y)}L${p(a + 0.45, L)}`, filled: false };
    case 'triangle':
      return { d: `M${p(a - 0.4, L)}L${round(x)} ${round(y)}L${p(a + 0.4, L)}Z`, filled: true };
    case 'dot': {
      const r = 3 + sw;
      const cx = x - r * Math.cos(a);
      const cy = y - r * Math.sin(a);
      return { d: `M${round(cx - r)} ${round(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, filled: true };
    }
    case 'bar': {
      const half = L / 2;
      return {
        d: `M${round(x + half * Math.cos(a + Math.PI / 2))} ${round(y + half * Math.sin(a + Math.PI / 2))}L${round(x - half * Math.cos(a + Math.PI / 2))} ${round(y - half * Math.sin(a + Math.PI / 2))}`,
        filled: false,
      };
    }
    default:
      return null;
  }
}

/* -------------------------------------------------- orden y alineación */

export type WbOrder = 'front' | 'forward' | 'backward' | 'back';

/** Cambia el orden de capas de los elementos `ids`. */
export function reorder(els: WbElement[], ids: string[], op: WbOrder): WbElement[] {
  const sel = (e: WbElement) => ids.indexOf(e.id) >= 0;
  if (op === 'front') return [...els.filter(e => !sel(e)), ...els.filter(sel)];
  if (op === 'back') return [...els.filter(sel), ...els.filter(e => !sel(e))];
  const out = els.slice();
  if (op === 'forward') {
    for (let i = out.length - 2; i >= 0; i--) {
      if (sel(out[i]) && !sel(out[i + 1])) [out[i], out[i + 1]] = [out[i + 1], out[i]];
    }
  } else {
    for (let i = 1; i < out.length; i++) {
      if (sel(out[i]) && !sel(out[i - 1])) [out[i], out[i - 1]] = [out[i - 1], out[i]];
    }
  }
  return out;
}

export type WbAlign = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';

/** Alinea los elementos `ids` con la caja que forman entre todos. */
export function alignElements(els: WbElement[], ids: string[], mode: WbAlign): WbElement[] {
  const sel = els.filter(e => ids.indexOf(e.id) >= 0 && !e.locked && !(isConnector(e) && (e.start || e.end)));
  if (sel.length < 2) return els;
  const box = unionBounds(sel);
  const moved: Record<string, WbElement> = {};
  sel.forEach(e => {
    const b = bounds(e);
    let dx = 0;
    let dy = 0;
    if (mode === 'left') dx = box.x - b.x;
    if (mode === 'hcenter') dx = box.x + box.w / 2 - (b.x + b.w / 2);
    if (mode === 'right') dx = box.x + box.w - (b.x + b.w);
    if (mode === 'top') dy = box.y - b.y;
    if (mode === 'vcenter') dy = box.y + box.h / 2 - (b.y + b.h / 2);
    if (mode === 'bottom') dy = box.y + box.h - (b.y + b.h);
    moved[e.id] = moveEl(e, round(dx), round(dy));
  });
  return relink(els.map(e => moved[e.id] || e));
}

/** Reparte los elementos `ids` con la misma separación (3 o más). */
export function distribute(els: WbElement[], ids: string[], axis: 'h' | 'v'): WbElement[] {
  const sel = els.filter(e => ids.indexOf(e.id) >= 0 && !e.locked && !(isConnector(e) && (e.start || e.end)));
  if (sel.length < 3) return els;
  const key = axis === 'h' ? 'x' : 'y';
  const size = axis === 'h' ? 'w' : 'h';
  const sorted = sel.slice().sort((a, b) => bounds(a)[key] + bounds(a)[size] / 2 - (bounds(b)[key] + bounds(b)[size] / 2));
  const first = bounds(sorted[0]);
  const last = bounds(sorted[sorted.length - 1]);
  const total = sorted.reduce((s, e) => s + bounds(e)[size], 0);
  const gap = (last[key] + last[size] - first[key] - total) / (sorted.length - 1);
  let cursor = first[key];
  const moved: Record<string, WbElement> = {};
  sorted.forEach(e => {
    const b = bounds(e);
    const d = round(cursor - b[key]);
    moved[e.id] = axis === 'h' ? moveEl(e, d, 0) : moveEl(e, 0, d);
    cursor += b[size] + gap;
  });
  return relink(els.map(e => moved[e.id] || e));
}

/** Escala elementos de la caja `from` a la caja `to` (redimensionar una selección). */
export function scaleInto(origs: WbElement[], from: WbBox, to: WbBox): WbElement[] {
  const sx = from.w ? to.w / from.w : 1;
  const sy = from.h ? to.h / from.h : 1;
  return origs.map(o => {
    const n: WbElement = { ...o, x: round(to.x + (o.x - from.x) * sx), y: round(to.y + (o.y - from.y) * sy), w: round(o.w * sx), h: round(o.h * sy) };
    if (o.points) n.points = o.points.map((v, i) => round(i % 2 ? to.y + (v - from.y) * sy : to.x + (v - from.x) * sx));
    if (o.type === 'text' && o.fontSize) n.fontSize = Math.max(8, Math.round(o.fontSize * Math.min(sx, sy)));
    return n;
  });
}

/** Caja nueva al arrastrar un tirador (n, s, e, w, ne, nw, se, sw). */
export function resizeBox(box: WbBox, handle: string, p: WbPoint, keepRatio: boolean, min = 8): WbBox {
  let x0 = box.x;
  let y0 = box.y;
  let x1 = box.x + box.w;
  let y1 = box.y + box.h;
  if (handle.indexOf('w') >= 0) x0 = Math.min(p.x, x1 - min);
  if (handle.indexOf('e') >= 0) x1 = Math.max(p.x, x0 + min);
  if (handle.indexOf('n') >= 0) y0 = Math.min(p.y, y1 - min);
  if (handle.indexOf('s') >= 0) y1 = Math.max(p.y, y0 + min);
  let w = x1 - x0;
  let h = y1 - y0;
  if (keepRatio && box.w && box.h) {
    const corner = handle.length === 2;
    const k = corner ? Math.max(w / box.w, h / box.h) : handle === 'e' || handle === 'w' ? w / box.w : h / box.h;
    w = box.w * k;
    h = box.h * k;
    if (handle.indexOf('w') >= 0) x0 = x1 - w;
    if (handle.indexOf('n') >= 0) y0 = y1 - h;
    if (handle === 'n' || handle === 's') x0 = box.x + (box.w - w) / 2;
    if (handle === 'e' || handle === 'w') y0 = box.y + (box.h - h) / 2;
  }
  return { x: round(x0), y: round(y0), w: round(w), h: round(h) };
}

/* ------------------------------------------------------------- guías */

export interface WbSnap {
  dx: number;
  dy: number;
  /** Guías verticales (x) y horizontales (y) que se cumplen. */
  gx?: number;
  gy?: number;
}

/** Ajusta una caja en movimiento a los bordes y centros de otras (guías inteligentes). */
export function snapToGuides(b: WbBox, others: WbBox[], tol: number): WbSnap {
  const xs = [b.x, b.x + b.w / 2, b.x + b.w];
  const ys = [b.y, b.y + b.h / 2, b.y + b.h];
  let best: { d: number; g: number } | undefined;
  let bestY: { d: number; g: number } | undefined;
  others.forEach(o => {
    [o.x, o.x + o.w / 2, o.x + o.w].forEach(t =>
      xs.forEach(s => {
        const d = t - s;
        if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, g: t };
      }),
    );
    [o.y, o.y + o.h / 2, o.y + o.h].forEach(t =>
      ys.forEach(s => {
        const d = t - s;
        if (Math.abs(d) <= tol && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d, g: t };
      }),
    );
  });
  return { dx: best ? best.d : 0, dy: bestY ? bestY.d : 0, gx: best ? best.g : undefined, gy: bestY ? bestY.g : undefined };
}

export function snapValue(v: number, step: number): number {
  return Math.round(v / step) * step;
}

/* ---------------------------------------------------------- plantillas */

export type WbTemplate = 'flow' | 'retro' | 'kanban' | 'swot' | 'mindmap';

type Base = Omit<WbElement, 'id'> & { key?: string };

/**
 * Elementos de una plantilla centrada en (cx, cy). `label` traduce las claves
 * de texto (así la plantilla sale en el idioma de la interfaz).
 */
export function templateElements(kind: WbTemplate, cx: number, cy: number, newId: () => string, label: (key: string) => string): WbElement[] {
  const S = { stroke: 'ink', fill: 'none', width: 2 };
  const ids: Record<string, string> = {};
  const id = (k: string) => (ids[k] = ids[k] || newId());
  const items: Array<Base & { key: string }> = [];
  const add = (key: string, e: Base) => items.push({ ...e, key });
  const note = (key: string, x: number, y: number, fill: string, text: string) => add(key, { ...S, type: 'note', x, y, w: 150, h: 110, fill, width: 1, text, fontSize: 15 });
  const frame = (key: string, x: number, y: number, w: number, h: number, text: string, fill = 'none') => add(key, { ...S, type: 'frame', x, y, w, h, stroke: 'muted', fill, width: 1, text, fontSize: 14 });
  const link = (key: string, from: string, to: string, route: WbRoute = 'elbow', text?: string) =>
    add(key, { ...S, type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: id(from), end: id(to), route, text, fontSize: 14 });

  if (kind === 'flow') {
    add('a', { ...S, type: 'pill', x: 0, y: 0, w: 160, h: 56, stroke: 'success', fill: 'success-soft', text: label('wbTplStart'), fontSize: 16 });
    add('b', { ...S, type: 'rect', x: 0, y: 110, w: 160, h: 72, stroke: 'accent', fill: 'accent-soft', text: label('wbTplStep'), fontSize: 16 });
    add('c', { ...S, type: 'diamond', x: -10, y: 236, w: 180, h: 120, stroke: 'warning', fill: 'warning-soft', text: label('wbTplDecision'), fontSize: 16 });
    add('d', { ...S, type: 'pill', x: 0, y: 410, w: 160, h: 56, stroke: 'success', fill: 'success-soft', text: label('wbTplEnd'), fontSize: 16 });
    add('e', { ...S, type: 'rect', x: 260, y: 260, w: 160, h: 72, stroke: 'danger', fill: 'danger-soft', text: label('wbTplFix'), fontSize: 16 });
    link('l1', 'a', 'b', 'straight');
    link('l2', 'b', 'c', 'straight');
    link('l3', 'c', 'd', 'straight', label('wbTplYes'));
    link('l4', 'c', 'e', 'straight', label('wbTplNo'));
    link('l5', 'e', 'b', 'elbow');
  } else if (kind === 'retro' || kind === 'kanban') {
    const cols = kind === 'retro' ? ['wbTplWell', 'wbTplImprove', 'wbTplActions'] : ['wbTplTodo', 'wbTplDoing', 'wbTplDone'];
    const fills = kind === 'retro' ? ['success-soft', 'warning-soft', 'accent-soft'] : ['warning-soft', 'accent-soft', 'success-soft'];
    cols.forEach((k, i) => {
      frame(`f${i}`, i * 220, 0, 200, 420, label(k));
      note(`n${i}`, i * 220 + 25, 30, fills[i], label(kind === 'retro' ? 'wbTplNoteIdea' : 'wbTplNoteTask'));
    });
  } else if (kind === 'swot') {
    const q = [
      ['wbTplStrengths', 'success-soft'],
      ['wbTplWeaknesses', 'danger-soft'],
      ['wbTplOpportunities', 'accent-soft'],
      ['wbTplThreats', 'warning-soft'],
    ];
    q.forEach(([k, fill], i) => {
      const x = (i % 2) * 300;
      const y = Math.floor(i / 2) * 260;
      frame(`f${i}`, x, y, 280, 240, label(k), fill);
    });
  } else {
    add('c', { ...S, type: 'ellipse', x: 0, y: 0, w: 200, h: 100, stroke: 'accent', fill: 'accent-soft', width: 3, text: label('wbTplCentral'), fontSize: 20 });
    const branches = [
      [-300, -150, 'violet'],
      [300, -150, 'teal'],
      [-300, 150, 'orange'],
      [300, 150, 'pink'],
    ] as Array<[number, number, string]>;
    branches.forEach(([bx, by, col], i) => {
      add(`b${i}`, { ...S, type: 'rect', x: bx + 20, y: by + 22, w: 160, h: 56, stroke: col, fill: `${col}-soft`, text: label('wbTplBranch').replace('{n}', String(i + 1)), fontSize: 16 });
      link(`l${i}`, 'c', `b${i}`, 'curve');
    });
  }

  const els: WbElement[] = items.map(({ key, ...e }) => ({ ...e, id: id(key) }) as WbElement);
  const box = unionBounds(els.filter(e => !isConnector(e)));
  const dx = round(cx - (box.x + box.w / 2));
  const dy = round(cy - (box.y + box.h / 2));
  return relink(els.map(e => (isConnector(e) ? e : moveEl(e, dx, dy))));
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

/* ---------- Importación segura ---------- */

const WB_TYPES: WbType[] = [...WB_SHAPES, 'line', 'arrow', 'path', 'text', 'note', 'frame', 'image', 'icon'];
const WB_HEADS = ['none', 'arrow', 'triangle', 'dot', 'bar'];
const WB_ROUTES = ['straight', 'elbow', 'curve'];
const WB_DASHES = ['solid', 'dashed', 'dotted'];
const WB_FONTS = ['sans', 'hand', 'mono'];
const WB_ALIGNS = ['left', 'center', 'right'];
/** Límites para que un archivo malicioso no congele la página. */
export const WB_MAX_ELEMENTS = 5000;
const WB_MAX_POINTS = 20000;
const WB_MAX_TEXT = 5000;
const WB_MAX_COORD = 1e6;

function num(v: unknown, fallback: number, min = -WB_MAX_COORD, max = WB_MAX_COORD): number {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  if (!isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
function pick<T extends string>(v: unknown, list: string[]): T | undefined {
  return typeof v === 'string' && list.indexOf(v) >= 0 ? (v as T) : undefined;
}
function str(v: unknown, max: number): string | undefined {
  if (typeof v !== 'string') return undefined;
  return v.length > max ? v.slice(0, max) : v;
}

/**
 * Color seguro para atributos SVG: clave de la paleta, `none`, hex, rgb/hsl/oklch
 * o un nombre CSS. Rechaza `url(…)`, `var(…)` ajenos y cualquier otra cosa.
 */
export function safeColor(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const s = v.trim();
  if (/^[a-z][a-z0-9-]{0,30}$/i.test(s)) return s;
  if (/^#[0-9a-f]{3,8}$/i.test(s)) return s;
  if (/^(rgba?|hsla?|oklch|oklab|lab|lch)\(\s*[-0-9.,%\s/a-z]{1,60}\)$/i.test(s) && !/url|var|expression/i.test(s)) return s;
  return fallback;
}

/**
 * Valida elementos que llegan de fuera (archivo JSON, portapapeles, almacenamiento
 * local o la propiedad `value`): descarta tipos desconocidos, fuerza números finitos,
 * acota textos y puntos, limpia colores y solo admite imágenes con `data:image`,
 * `blob:`, http(s) o rutas relativas.
 */
export function sanitizeElements(input: unknown, safeImage: (src: string) => string | undefined): WbElement[] {
  if (!Array.isArray(input)) return [];
  const out: WbElement[] = [];
  const seen: Record<string, boolean> = {};
  for (let i = 0; i < input.length && out.length < WB_MAX_ELEMENTS; i++) {
    const r = input[i];
    if (!r || typeof r !== 'object') continue;
    const type = pick<WbType>(r.type, WB_TYPES as string[]);
    if (!type) continue;
    let id = str(r.id, 64) || '';
    if (!id || seen[id]) id = `wb-imp-${i}-${out.length}`;
    seen[id] = true;
    const el: WbElement = {
      id,
      type,
      x: num(r.x, 0),
      y: num(r.y, 0),
      w: num(r.w, 0),
      h: num(r.h, 0),
      stroke: safeColor(r.stroke, 'ink'),
      fill: safeColor(r.fill, 'none'),
      width: num(r.width, 2, 0, 64),
    };
    if (Array.isArray(r.points)) {
      el.points = r.points.slice(0, WB_MAX_POINTS).map((p: unknown) => num(p, 0));
      if (el.points.length % 2) el.points.pop();
    }
    const text = str(r.text, WB_MAX_TEXT);
    if (text !== undefined) el.text = text;
    if (r.fontSize !== undefined) el.fontSize = num(r.fontSize, 16, 4, 400);
    const font = pick<any>(r.font, WB_FONTS);
    if (font) el.font = font;
    const align = pick<any>(r.align, WB_ALIGNS);
    if (align) el.align = align;
    const dash = pick<any>(r.dash, WB_DASHES);
    if (dash) el.dash = dash;
    if (r.opacity !== undefined) el.opacity = num(r.opacity, 1, 0, 1);
    if (r.corners === 'round' || r.corners === 'sharp') el.corners = r.corners;
    const start = str(r.start, 64);
    if (start) el.start = start;
    const end = str(r.end, 64);
    if (end) el.end = end;
    const rel = (v: unknown): [number, number] | undefined =>
      Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && isFinite(n)) ? [num(v[0], 0.5, 0, 1), num(v[1], 0.5, 0, 1)] : undefined;
    const startAt = el.start ? rel(r.startAt) : undefined;
    if (startAt) el.startAt = startAt;
    const endAt = el.end ? rel(r.endAt) : undefined;
    if (endAt) el.endAt = endAt;
    const SIDES = ['n', 'e', 's', 'w'];
    const ss = el.start ? pick<WbSide>(r.startSide, SIDES) : undefined;
    if (ss) el.startSide = ss;
    const es = el.end ? pick<WbSide>(r.endSide, SIDES) : undefined;
    if (es) el.endSide = es;
    if (r.bend !== undefined && isConnector(el)) {
      const bend = num(r.bend, 0);
      if (bend) el.bend = bend;
    }
    const route = pick<WbRoute>(r.route, WB_ROUTES);
    if (route) el.route = route;
    const hs = pick<WbHead>(r.headStart, WB_HEADS);
    if (hs) el.headStart = hs;
    const he = pick<WbHead>(r.headEnd, WB_HEADS);
    if (he) el.headEnd = he;
    const group = str(r.groupId, 64);
    if (group) el.groupId = group;
    if (r.locked === true) el.locked = true;
    if (type === 'image') {
      const src = typeof r.src === 'string' ? safeImage(r.src) : undefined;
      if (!src) continue;
      el.src = src;
    }
    if (type === 'icon') {
      const icon = typeof r.icon === 'string' && /^[a-z0-9-]{1,48}$/.test(r.icon) ? r.icon : undefined;
      if (!icon) continue;
      el.icon = icon;
    }
    out.push(el);
  }
  return out;
}
