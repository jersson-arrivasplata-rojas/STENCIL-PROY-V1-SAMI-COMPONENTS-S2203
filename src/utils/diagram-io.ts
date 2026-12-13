/**
 * Formatos de diagramas para la pizarra (`sami-whiteboard`):
 *
 * - **draw.io / diagrams.net** (`.drawio`, XML mxGraph): exportar e importar (también
 *   los archivos comprimidos que guarda draw.io).
 * - **Excalidraw** (`.excalidraw`): importar.
 * - **Estado dentro de la imagen**: el PNG y el SVG exportados llevan la pizarra
 *   completa; al volver a abrirlos se recupera para seguir editando.
 *
 * Funciones puras salvo `inflateRaw` (usa `DecompressionStream` del navegador).
 */
import type { WbElement, WbHead, WbRoute, WbType } from '../components/organims/whiteboard/whiteboard';
import { isConnector, isShape } from './whiteboard';

/* ------------------------------------------------------------ XML mínimo */

export interface XNode {
  tag: string;
  attrs: Record<string, string>;
  children: XNode[];
  text: string;
}

export function decodeEntities(s: string): string {
  return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos|nbsp);/gi, (_, e: string) => {
    const k = e.toLowerCase();
    if (k[0] === '#') return String.fromCharCode(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return ({ lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' } as Record<string, string>)[k];
  });
}

export function escapeXml(s: string): string {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c] as string));
}

/** Árbol de un XML sencillo (sin espacios de nombres ni DTD). No ejecuta nada. */
export function parseXml(src: string): XNode {
  const root: XNode = { tag: '#root', attrs: {}, children: [], text: '' };
  const stack: XNode[] = [root];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  let guard = 0;
  while ((m = re.exec(src)) && guard++ < 2e6) {
    const top = stack[stack.length - 1];
    if (m[1] !== undefined) top.text += m[1];
    else if (m[3]) {
      if (m[2]) {
        for (let i = stack.length - 1; i > 0; i--) {
          if (stack[i].tag === m[3]) {
            stack.length = i;
            break;
          }
        }
      } else {
        const attrs: Record<string, string> = {};
        const ar = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
        let a: RegExpExecArray | null;
        while ((a = ar.exec(m[4] || ''))) attrs[a[1]] = decodeEntities(a[2] !== undefined ? a[2] : a[3] || '');
        const node: XNode = { tag: m[3], attrs, children: [], text: '' };
        top.children.push(node);
        if (!m[5]) stack.push(node);
      }
    } else if (m[6]) top.text += decodeEntities(m[6]);
  }
  return root;
}

function walk(n: XNode, fn: (x: XNode) => void) {
  fn(n);
  n.children.forEach(c => walk(c, fn));
}

function find(n: XNode, tag: string): XNode | undefined {
  let out: XNode | undefined;
  walk(n, x => {
    if (!out && x.tag === tag) out = x;
  });
  return out;
}

/* ------------------------------------------------------------- base64 */

/** Texto UTF-8 → base64 (y al revés), sin depender de Buffer. */
export function utf8ToBase64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + 0x8000)));
  return btoa(bin);
}
export function base64ToUtf8(b64: string): string {
  return new TextDecoder().decode(base64ToBytes(b64));
}
export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Descomprime «deflate» sin cabecera (lo que usa draw.io). Requiere `DecompressionStream`. */
export async function inflateRaw(bytes: Uint8Array): Promise<string> {
  const DS = (globalThis as any).DecompressionStream;
  if (!DS) throw new Error('[sami] Este navegador no descomprime archivos draw.io; guárdalo sin comprimir.');
  const stream = (new Blob([bytes as BlobPart]).stream() as any).pipeThrough(new DS('deflate-raw'));
  return new Response(stream).text();
}

/* --------------------------------------------------- estado en la imagen */

/** Lo que se guarda dentro del PNG o el SVG exportado. */
export interface WbDocument {
  type: 'sami-whiteboard';
  version: number;
  elements: WbElement[];
}

export function wbDocument(elements: WbElement[]): WbDocument {
  return { type: 'sami-whiteboard', version: 2, elements };
}

const SVG_MARK = 'data-sami-whiteboard';

/** SVG con la pizarra dentro (en `<metadata>`, en base64): se ve igual y se puede volver a abrir. */
export function embedInSvg(svg: string, elements: WbElement[]): string {
  const data = utf8ToBase64(JSON.stringify(wbDocument(elements)));
  return svg.replace(/^<svg\b([^>]*)>/, `<svg$1><metadata ${SVG_MARK}="${data}"></metadata>`);
}

/** Pizarra guardada dentro de un SVG exportado por SAMI (o `null`). */
export function readSvgState(svg: string): WbElement[] | null {
  const m = new RegExp(`${SVG_MARK}="([A-Za-z0-9+/=]+)"`).exec(svg);
  if (!m) return null;
  try {
    const doc = JSON.parse(base64ToUtf8(m[1]));
    return doc && doc.type === 'sami-whiteboard' && Array.isArray(doc.elements) ? doc.elements : null;
  } catch (e) {
    return null;
  }
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const PNG_SIG = [137, 80, 78, 71, 13, 10, 26, 10];
const PNG_KEY = 'sami-whiteboard';

function isPng(b: Uint8Array): boolean {
  return b.length > 8 && PNG_SIG.every((v, i) => b[i] === v);
}

/** PNG con un bloque de texto `tEXt` (antes de `IEND`). */
export function pngWithText(png: Uint8Array, key: string, text: string): Uint8Array {
  if (!isPng(png)) throw new Error('[sami] No es un PNG.');
  const data = new TextEncoder().encode(`${key}\u0000${text}`);
  const chunk = new Uint8Array(12 + data.length);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, data.length);
  chunk.set([116, 69, 88, 116], 4); // tEXt
  chunk.set(data, 8);
  dv.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
  // IEND son los últimos 12 bytes
  const cut = png.length - 12;
  const out = new Uint8Array(png.length + chunk.length);
  out.set(png.subarray(0, cut), 0);
  out.set(chunk, cut);
  out.set(png.subarray(cut), cut + chunk.length);
  return out;
}

/** Texto de un bloque `tEXt` del PNG (o `null`). */
export function pngText(png: Uint8Array, key: string): string | null {
  if (!isPng(png)) return null;
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let p = 8;
  while (p + 12 <= png.length) {
    const len = dv.getUint32(p);
    const type = String.fromCharCode(png[p + 4], png[p + 5], png[p + 6], png[p + 7]);
    if (type === 'tEXt') {
      const body = png.subarray(p + 8, p + 8 + len);
      const zero = body.indexOf(0);
      if (zero > 0 && new TextDecoder().decode(body.subarray(0, zero)) === key) return new TextDecoder().decode(body.subarray(zero + 1));
    }
    if (type === 'IEND') break;
    p += 12 + len;
  }
  return null;
}

/** PNG con la pizarra dentro. */
export function embedInPng(png: Uint8Array, elements: WbElement[]): Uint8Array {
  return pngWithText(png, PNG_KEY, utf8ToBase64(JSON.stringify(wbDocument(elements))));
}

/** Pizarra guardada dentro de un PNG exportado por SAMI (o `null`). */
export function readPngState(png: Uint8Array): WbElement[] | null {
  const t = pngText(png, PNG_KEY);
  if (!t) return null;
  try {
    const doc = JSON.parse(base64ToUtf8(t));
    return doc && doc.type === 'sami-whiteboard' && Array.isArray(doc.elements) ? doc.elements : null;
  } catch (e) {
    return null;
  }
}

/* --------------------------------------------------------------- draw.io */

export interface DrawioExportOptions {
  /** Color CSS real (hex o rgb) de una clave de la paleta o de un token. */
  resolve?: (key: string) => string;
  /** SVG de un icono de SAMI (para exportarlo como imagen). */
  iconSvg?: (name: string, color: string) => string;
  /** Nombre de la página. */
  name?: string;
}

const HEAD_TO_DRAWIO: Record<WbHead, string> = { none: 'none', arrow: 'open', triangle: 'block', dot: 'oval', bar: 'dash' };

function hexOf(v: string): string {
  const m = /^rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(v || '');
  if (m) return '#' + [m[1], m[2], m[3]].map(n => Number(n).toString(16).padStart(2, '0')).join('');
  return v;
}

function htmlLabel(text?: string): string {
  return text ? escapeXml(text).replace(/\n/g, '&lt;br&gt;') : '';
}

const DRAWIO_SHAPE: Partial<Record<WbType, string>> = {
  ellipse: 'ellipse;',
  diamond: 'rhombus;',
  triangle: 'triangle;direction=north;',
  hexagon: 'shape=hexagon;perimeter=hexagonPerimeter2;fixedSize=1;size=18;',
  parallelogram: 'shape=parallelogram;perimeter=parallelogramPerimeter;fixedSize=1;size=18;',
  cylinder: 'shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=12;',
  star: 'shape=mxgraph.basic.star;',
  callout: 'shape=callout;perimeter=calloutPerimeter;size=18;position=0.3;',
  note: 'shape=note;size=16;',
};

/** Pizarra → archivo `.drawio` (XML sin comprimir, se abre en draw.io / diagrams.net). */
export function toDrawio(els: WbElement[], opts: DrawioExportOptions = {}): string {
  const res = (k: string) => {
    if (!k || k === 'none') return 'none';
    return hexOf(opts.resolve ? opts.resolve(k) : k);
  };
  const ids = new Map<string, string>();
  els.forEach((e, i) => ids.set(e.id, `s${i + 2}`));
  const font = (e: WbElement) => `fontSize=${Math.round(e.fontSize || 16)};${e.font === 'mono' ? 'fontFamily=Courier New;' : e.font === 'hand' ? 'fontFamily=Comic Sans MS;' : ''}`;
  const common = (e: WbElement) =>
    `${e.dash === 'dashed' ? 'dashed=1;' : e.dash === 'dotted' ? 'dashed=1;dashPattern=1 4;' : ''}${e.opacity !== undefined && e.opacity < 1 ? `opacity=${Math.round(e.opacity * 100)};` : ''}`;
  const cells: string[] = [];
  els.forEach(e => {
    const id = ids.get(e.id);
    const geo = (x: number, y: number, w: number, h: number) => `<mxGeometry x="${Math.round(x)}" y="${Math.round(y)}" width="${Math.round(w)}" height="${Math.round(h)}" as="geometry"/>`;
    if (isConnector(e)) {
      let style = `html=1;${e.route === 'elbow' ? 'edgeStyle=orthogonalEdgeStyle;rounded=1;' : e.route === 'curve' ? 'curved=1;' : 'edgeStyle=none;'}`;
      const hs = e.headStart || 'none';
      const he = e.headEnd || (e.type === 'arrow' ? 'arrow' : 'none');
      style += `startArrow=${HEAD_TO_DRAWIO[hs]};startFill=${hs === 'triangle' || hs === 'dot' ? 1 : 0};endArrow=${HEAD_TO_DRAWIO[he]};endFill=${he === 'triangle' || he === 'dot' ? 1 : 0};`;
      style += `strokeColor=${res(e.stroke)};strokeWidth=${e.width || 2};${common(e)}${font({ ...e, fontSize: e.fontSize || 14 })}`;
      if (e.startAt) style += `exitX=${e.startAt[0]};exitY=${e.startAt[1]};exitDx=0;exitDy=0;`;
      if (e.endAt) style += `entryX=${e.endAt[0]};entryY=${e.endAt[1]};entryDx=0;entryDy=0;`;
      const src = e.start && ids.get(e.start) ? ` source="${ids.get(e.start)}"` : '';
      const tgt = e.end && ids.get(e.end) ? ` target="${ids.get(e.end)}"` : '';
      cells.push(
        `<mxCell id="${id}" value="${htmlLabel(e.text)}" style="${style}" edge="1" parent="1"${src}${tgt}><mxGeometry relative="1" as="geometry"><mxPoint x="${Math.round(e.x)}" y="${Math.round(e.y)}" as="sourcePoint"/><mxPoint x="${Math.round(
          e.x + e.w,
        )}" y="${Math.round(e.y + e.h)}" as="targetPoint"/></mxGeometry></mxCell>`,
      );
      return;
    }
    if (e.type === 'path' && e.points && e.points.length >= 4) {
      const p = e.points;
      const n = p.length / 2;
      const step = Math.max(1, Math.ceil(n / 60));
      const mids: string[] = [];
      for (let i = step; i < n - 1; i += step) mids.push(`<mxPoint x="${Math.round(p[i * 2])}" y="${Math.round(p[i * 2 + 1])}"/>`);
      cells.push(
        `<mxCell id="${id}" value="" style="html=1;curved=1;endArrow=none;strokeColor=${res(e.stroke)};strokeWidth=${e.width || 2};${common(e)}" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${Math.round(p[0])}" y="${Math.round(
          p[1],
        )}" as="sourcePoint"/><mxPoint x="${Math.round(p[p.length - 2])}" y="${Math.round(p[p.length - 1])}" as="targetPoint"/>${mids.length ? `<Array as="points">${mids.join('')}</Array>` : ''}</mxGeometry></mxCell>`,
      );
      return;
    }
    const fill = res(e.fill);
    const stroke = res(e.stroke);
    let style = '';
    if (e.type === 'text') style = `text;html=1;whiteSpace=wrap;align=${e.align || 'left'};verticalAlign=middle;fontColor=${stroke};${font(e)}`;
    else if (e.type === 'image' && e.src) {
      // draw.io guarda las imágenes en el estilo sin «;base64»
      const src = e.src.replace(/^data:([^;,]+);base64,/, 'data:$1,');
      style = `shape=image;imageAspect=0;aspect=fixed;image=${src};`;
    } else if (e.type === 'icon' && e.icon && opts.iconSvg) {
      const svg = opts.iconSvg(e.icon, stroke === 'none' ? '#0f1728' : stroke);
      style = `shape=image;imageAspect=0;aspect=fixed;image=data:image/svg+xml,${utf8ToBase64(svg)};fillColor=${fill};`;
    } else if (e.type === 'frame') style = `rounded=1;arcSize=4;whiteSpace=wrap;html=1;verticalAlign=top;align=left;spacingLeft=10;spacingTop=4;fontStyle=1;fillColor=${fill};strokeColor=${stroke};container=1;collapsible=0;${font({ ...e, fontSize: 14 })}`;
    else {
      const shape = DRAWIO_SHAPE[e.type] || (e.type === 'pill' ? 'rounded=1;arcSize=50;' : e.corners === 'sharp' ? 'rounded=0;' : 'rounded=1;arcSize=12;');
      style = `${shape}whiteSpace=wrap;html=1;fillColor=${fill};strokeColor=${stroke};strokeWidth=${e.width || 2};${font(e)}${e.align && e.align !== 'center' ? `align=${e.align};` : ''}`;
    }
    style += common(e);
    if (e.locked) style += 'movable=0;resizable=0;deletable=0;';
    cells.push(`<mxCell id="${id}" value="${htmlLabel(e.type === 'image' || e.type === 'icon' ? '' : e.text)}" style="${style}" vertex="1" parent="1">${geo(e.x, e.y, e.w, e.h)}</mxCell>`);
  });
  const name = escapeXml(opts.name || 'Pizarra');
  return `<mxfile host="SAMI" type="device" compressed="false"><diagram id="sami" name="${name}"><mxGraphModel dx="1000" dy="700" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${cells.join(
    '',
  )}</root></mxGraphModel></diagram></mxfile>\n`;
}

/** Estilo de draw.io (`clave=valor;forma;`) → objeto. */
export function parseDrawioStyle(style: string): Record<string, string> {
  const out: Record<string, string> = {};
  String(style || '')
    .split(';')
    .forEach(part => {
      if (!part) return;
      const i = part.indexOf('=');
      if (i < 0) out[part.trim()] = '1';
      else out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    });
  return out;
}

/** Etiqueta HTML de draw.io → texto plano con saltos de línea. */
export function drawioText(v: string): string {
  return decodeEntities(
    String(v || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(div|p|li)>/gi, '\n')
      .replace(/<[^>]*>/g, ''),
  )
    .replace(/ /g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 5000);
}

const DRAWIO_HEAD: Record<string, WbHead> = { none: 'none', classic: 'triangle', classicThin: 'triangle', block: 'triangle', blockThin: 'triangle', open: 'arrow', openThin: 'arrow', oval: 'dot', diamond: 'dot', dash: 'bar', cross: 'bar', ERmandOne: 'bar', ERone: 'bar' };

function color(v: string | undefined, fallback: string): string {
  if (!v || v === 'default') return fallback;
  if (v === 'none') return 'none';
  return /^#[0-9a-f]{3,8}$/i.test(v) || /^rgba?\(/i.test(v) ? v : fallback;
}

/** XML de draw.io (archivo `.drawio`, `<mxGraphModel>` suelto o comprimido) → elementos. */
export async function fromDrawio(xml: string, newId: () => string): Promise<WbElement[]> {
  const doc = parseXml(String(xml || ''));
  let model = find(doc, 'mxGraphModel');
  if (!model) {
    const diagram = find(doc, 'diagram');
    const raw = diagram && diagram.text.trim();
    if (!raw) throw new Error('[sami] No es un diagrama de draw.io.');
    const inflated = await inflateRaw(base64ToBytes(raw));
    let inner = inflated;
    try {
      inner = decodeURIComponent(inflated);
    } catch (e) {
      /* ya venía sin codificar */
    }
    model = find(parseXml(inner), 'mxGraphModel');
    if (!model) throw new Error('[sami] No es un diagrama de draw.io.');
  }
  // Celdas (las que van dentro de <object>/<UserObject> toman de él id y texto)
  interface Cell {
    id: string;
    value: string;
    style: Record<string, string>;
    vertex: boolean;
    edge: boolean;
    parent?: string;
    source?: string;
    target?: string;
    geo?: XNode;
  }
  const cells: Cell[] = [];
  const collect = (n: XNode, wrap?: XNode) => {
    if (n.tag === 'mxCell') {
      cells.push({
        id: (wrap && wrap.attrs.id) || n.attrs.id || '',
        value: wrap && wrap.attrs.label !== undefined ? wrap.attrs.label : n.attrs.value || '',
        style: parseDrawioStyle(n.attrs.style || ''),
        vertex: n.attrs.vertex === '1',
        edge: n.attrs.edge === '1',
        parent: n.attrs.parent,
        source: n.attrs.source,
        target: n.attrs.target,
        geo: n.children.find(c => c.tag === 'mxGeometry'),
      });
      return;
    }
    const isWrap = n.tag === 'object' || n.tag === 'UserObject';
    n.children.forEach(c => collect(c, isWrap ? n : undefined));
  };
  collect(model);
  const byId = new Map(cells.map(c => [c.id, c] as [string, Cell]));
  const num = (v: string | undefined, d = 0) => {
    const n = parseFloat(v || '');
    return isFinite(n) ? n : d;
  };
  // Posición absoluta: suma la de los contenedores (grupos y marcos)
  const offset = (c?: Cell): { x: number; y: number } => {
    let x = 0;
    let y = 0;
    let p = c && c.parent ? byId.get(c.parent) : undefined;
    let guard = 0;
    while (p && p.vertex && p.geo && guard++ < 50) {
      x += num(p.geo.attrs.x);
      y += num(p.geo.attrs.y);
      p = p.parent ? byId.get(p.parent) : undefined;
    }
    return { x, y };
  };
  const ids = new Map<string, string>();
  const out: WbElement[] = [];
  // Etiquetas de flecha que vienen como celda aparte (hija de la flecha)
  const edgeLabels = new Map<string, string>();
  cells.forEach(c => {
    if (c.vertex && c.parent && byId.get(c.parent)?.edge && c.value) edgeLabels.set(c.parent, drawioText(c.value));
  });
  cells.forEach(c => {
    if (!c.vertex || !c.geo || (c.parent && byId.get(c.parent)?.edge)) return;
    const s = c.style;
    const o = offset(c);
    const x = num(c.geo.attrs.x) + o.x;
    const y = num(c.geo.attrs.y) + o.y;
    const w = Math.max(1, num(c.geo.attrs.width, 120));
    const h = Math.max(1, num(c.geo.attrs.height, 60));
    const text = drawioText(c.value);
    const shape = s.shape || '';
    let type: WbType = 'rect';
    let corners: 'round' | 'sharp' | undefined;
    if (s.text || shape === 'text' || (s.strokeColor === 'none' && s.fillColor === 'none' && text && !s.container)) type = 'text';
    else if (shape === 'image' || s.image) type = 'image';
    else if (s.swimlane || s.container === '1' || s.group || shape === 'swimlane' || shape === 'mxgraph.basic.frame') type = 'frame';
    else if (s.ellipse || shape === 'ellipse' || s.doubleEllipse || shape === 'doubleEllipse') type = 'ellipse';
    else if (s.rhombus || shape === 'rhombus') type = 'diamond';
    else if (s.triangle || shape === 'triangle') type = 'triangle';
    else if (shape.indexOf('hexagon') >= 0) type = 'hexagon';
    else if (shape.indexOf('parallelogram') >= 0 || shape.indexOf('trapezoid') >= 0) type = 'parallelogram';
    else if (shape.indexOf('cylinder') >= 0 || shape === 'datastore') type = 'cylinder';
    else if (shape === 'note' || shape.indexOf('note') >= 0 || shape.indexOf('sticky') >= 0) type = 'note';
    else if (shape.indexOf('callout') >= 0) type = 'callout';
    else if (shape.indexOf('star') >= 0) type = 'star';
    else if (s.rounded === '1' && num(s.arcSize, 15) >= 40) type = 'pill';
    else corners = s.rounded === '1' ? 'round' : 'sharp';
    if (type === 'image' && !/^(data:image\/|https?:)/.test(s.image || '')) return;
    const id = newId();
    ids.set(c.id, id);
    const el: WbElement = {
      id,
      type,
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      stroke: type === 'text' ? color(s.fontColor, 'ink') : color(s.strokeColor, 'ink'),
      fill: type === 'text' ? 'none' : color(s.fillColor, type === 'frame' ? 'none' : type === 'note' ? 'warning-soft' : 'surface'),
      width: Math.max(1, Math.min(12, num(s.strokeWidth, type === 'frame' || type === 'note' ? 1 : 2))),
    };
    if (corners && type === 'rect') el.corners = corners;
    if (text && type !== 'image') el.text = text;
    if (s.fontSize) el.fontSize = Math.max(8, Math.min(96, num(s.fontSize, 16)));
    else if (text) el.fontSize = type === 'frame' ? 14 : 16;
    if (s.align === 'left' || s.align === 'right') el.align = s.align;
    if (s.dashed === '1') el.dash = s.dashPattern && /^1\s/.test(s.dashPattern) ? 'dotted' : 'dashed';
    if (s.opacity) el.opacity = Math.max(0.05, Math.min(1, num(s.opacity, 100) / 100));
    if (type === 'image') {
      // draw.io quita «;base64» del estilo: se vuelve a poner
      el.src = (s.image || '').replace(/^data:([^,;]+),(?!.*;base64)/, 'data:$1;base64,');
      el.stroke = 'none';
      el.fill = 'none';
    }
    out.push(el);
  });
  // Marcos detrás de todo
  out.sort((a, b) => (a.type === 'frame' ? 0 : 1) - (b.type === 'frame' ? 0 : 1));
  cells.forEach(c => {
    if (!c.edge || !c.geo) return;
    const s = c.style;
    const o = offset(c);
    const pt = (as: string) => {
      const p = c.geo!.children.find(x => x.tag === 'mxPoint' && x.attrs.as === as);
      return p ? { x: num(p.attrs.x) + o.x, y: num(p.attrs.y) + o.y } : undefined;
    };
    const a = c.source ? ids.get(c.source) : undefined;
    const b = c.target ? ids.get(c.target) : undefined;
    const p1 = pt('sourcePoint');
    const p2 = pt('targetPoint');
    const center = (id?: string) => {
      const e = id ? out.find(x => x.id === id) : undefined;
      return e ? { x: e.x + e.w / 2, y: e.y + e.h / 2 } : undefined;
    };
    const A = center(a) || p1;
    const B = center(b) || p2;
    if (!A || !B) return;
    const endArrow = s.endArrow === undefined ? 'classic' : s.endArrow;
    const startArrow = s.startArrow === undefined ? 'none' : s.startArrow;
    const route: WbRoute = /orthogonal|elbow|entityRelation/i.test(s.edgeStyle || '') ? 'elbow' : s.curved === '1' ? 'curve' : 'straight';
    const headEnd = DRAWIO_HEAD[endArrow] || (endArrow === 'none' ? 'none' : 'arrow');
    const headStart = DRAWIO_HEAD[startArrow] || (startArrow === 'none' ? 'none' : 'arrow');
    const el: WbElement = {
      id: newId(),
      type: headEnd === 'none' && headStart === 'none' ? 'line' : 'arrow',
      x: Math.round(A.x),
      y: Math.round(A.y),
      w: Math.round(B.x - A.x),
      h: Math.round(B.y - A.y),
      stroke: color(s.strokeColor, 'ink'),
      fill: 'none',
      width: Math.max(1, Math.min(12, num(s.strokeWidth, 2))),
      route,
      headStart,
      headEnd,
    };
    if (a) el.start = a;
    if (b) el.end = b;
    const at = (x?: string, y?: string): [number, number] | undefined =>
      x !== undefined && y !== undefined ? [Math.max(0, Math.min(1, num(x, 0.5))), Math.max(0, Math.min(1, num(y, 0.5)))] : undefined;
    if (a && s.exitX !== undefined) el.startAt = at(s.exitX, s.exitY);
    if (b && s.entryX !== undefined) el.endAt = at(s.entryX, s.entryY);
    const text = drawioText(c.value) || edgeLabels.get(c.id);
    if (text) {
      el.text = text;
      el.fontSize = Math.max(8, Math.min(48, num(s.fontSize, 14)));
    }
    if (s.dashed === '1') el.dash = 'dashed';
    out.push(el);
  });
  return out;
}

/** ¿Es un XML de draw.io? */
export function looksLikeDrawio(text: string): boolean {
  return /<mxfile[\s>]|<mxGraphModel[\s>]/.test(String(text || '').slice(0, 4000));
}

/* ------------------------------------------------------------ Excalidraw */

const EX_HEAD: Record<string, WbHead> = { arrow: 'arrow', triangle: 'triangle', triangle_outline: 'triangle', dot: 'dot', circle: 'dot', circle_outline: 'dot', bar: 'bar', diamond: 'dot', diamond_outline: 'dot' };

/** ¿Es un archivo de Excalidraw? */
export function looksLikeExcalidraw(data: any): boolean {
  return !!data && typeof data === 'object' && (data.type === 'excalidraw' || data.type === 'excalidraw/clipboard') && Array.isArray(data.elements);
}

/** Archivo de Excalidraw (`.excalidraw`, JSON) → elementos. */
export function fromExcalidraw(data: any, newId: () => string): WbElement[] {
  if (!looksLikeExcalidraw(data)) throw new Error('[sami] No es un archivo de Excalidraw.');
  const files = (data.files && typeof data.files === 'object' ? data.files : {}) as Record<string, { dataURL?: string }>;
  const src = (data.elements as any[]).filter(e => e && !e.isDeleted);
  const ids = new Map<string, string>();
  const out: WbElement[] = [];
  const col = (v: any, fb: string) => (typeof v === 'string' && v && v !== 'transparent' ? v : fb);
  const n = (v: any, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
  // Texto dentro de una figura: se le pasa a la figura
  const inner = new Map<string, any>();
  src.forEach(e => e.type === 'text' && e.containerId && inner.set(e.containerId, e));
  src.forEach(e => {
    const common = {
      stroke: col(e.strokeColor, 'ink'),
      width: Math.max(1, Math.min(12, n(e.strokeWidth, 2) * 1.5)),
      opacity: e.opacity !== undefined && e.opacity < 100 ? Math.max(0.05, n(e.opacity, 100) / 100) : undefined,
      dash: e.strokeStyle === 'dashed' ? ('dashed' as const) : e.strokeStyle === 'dotted' ? ('dotted' as const) : undefined,
    };
    const base = (type: WbType): WbElement => {
      const id = newId();
      ids.set(e.id, id);
      const el: WbElement = { id, type, x: Math.round(n(e.x)), y: Math.round(n(e.y)), w: Math.round(n(e.width, 1)), h: Math.round(n(e.height, 1)), stroke: common.stroke, fill: col(e.backgroundColor, 'none'), width: common.width };
      if (common.opacity !== undefined) el.opacity = common.opacity;
      if (common.dash) el.dash = common.dash;
      return el;
    };
    if (e.type === 'rectangle' || e.type === 'ellipse' || e.type === 'diamond') {
      const el = base(e.type === 'rectangle' ? 'rect' : e.type);
      if (e.type === 'rectangle') el.corners = e.roundness ? 'round' : 'sharp';
      const t = inner.get(e.id);
      if (t && t.text) {
        el.text = String(t.text).slice(0, 5000);
        el.fontSize = n(t.fontSize, 20);
      }
      out.push(el);
    } else if (e.type === 'frame' || e.type === 'magicframe') {
      const el = base('frame');
      el.fill = 'none';
      el.stroke = 'muted';
      el.width = 1;
      if (e.name) el.text = String(e.name).slice(0, 200);
      out.push(el);
    } else if (e.type === 'text' && !e.containerId) {
      const el = base('text');
      el.fill = 'none';
      el.text = String(e.text || '').slice(0, 5000);
      el.fontSize = n(e.fontSize, 20);
      el.font = e.fontFamily === 1 ? 'hand' : e.fontFamily === 3 ? 'mono' : 'sans';
      if (e.textAlign === 'center' || e.textAlign === 'right') el.align = e.textAlign;
      out.push(el);
    } else if (e.type === 'image') {
      const f = e.fileId && files[e.fileId];
      if (!f || !f.dataURL || !/^data:image\//.test(f.dataURL)) return;
      const el = base('image');
      el.src = f.dataURL;
      el.fill = 'none';
      el.stroke = 'none';
      out.push(el);
    } else if (e.type === 'freedraw' && Array.isArray(e.points)) {
      const el = base('path');
      el.fill = 'none';
      el.points = ([] as number[]).concat(...e.points.map((p: number[]) => [Math.round(n(e.x) + n(p[0])), Math.round(n(e.y) + n(p[1]))]));
      el.x = Math.min(...el.points.filter((_, i) => i % 2 === 0));
      el.y = Math.min(...el.points.filter((_, i) => i % 2 === 1));
      out.push(el);
    }
  });
  // Flechas y líneas al final, ya con los ids de las figuras
  src.forEach(e => {
    if ((e.type !== 'arrow' && e.type !== 'line') || !Array.isArray(e.points) || e.points.length < 2) return;
    const p0 = e.points[0];
    const pl = e.points[e.points.length - 1];
    const x = n(e.x) + n(p0[0]);
    const y = n(e.y) + n(p0[1]);
    const el: WbElement = {
      id: newId(),
      type: e.type === 'arrow' ? 'arrow' : 'line',
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(n(e.x) + n(pl[0]) - x),
      h: Math.round(n(e.y) + n(pl[1]) - y),
      stroke: col(e.strokeColor, 'ink'),
      fill: 'none',
      width: Math.max(1, Math.min(12, n(e.strokeWidth, 2) * 1.5)),
      route: e.elbowed ? 'elbow' : e.roundness && e.points.length > 2 ? 'curve' : 'straight',
      headStart: (e.startArrowhead && EX_HEAD[e.startArrowhead]) || 'none',
      headEnd: (e.endArrowhead && EX_HEAD[e.endArrowhead]) || 'none',
    };
    const a = e.startBinding && ids.get(e.startBinding.elementId);
    const b = e.endBinding && ids.get(e.endBinding.elementId);
    if (a) el.start = a;
    if (b) el.end = b;
    if (e.strokeStyle === 'dashed') el.dash = 'dashed';
    else if (e.strokeStyle === 'dotted') el.dash = 'dotted';
    const t = inner.get(e.id);
    if (t && t.text) {
      el.text = String(t.text).slice(0, 2000);
      el.fontSize = n(t.fontSize, 16);
    }
    out.push(el);
  });
  return out;
}

/* ------------------------------------------------------- Mermaid (salida) */

/** Pizarra → diagrama de flujo Mermaid (figuras con su texto y las flechas entre ellas). */
export function toMermaid(els: WbElement[]): string {
  const nodes = els.filter(e => isShape(e) || e.type === 'note' || e.type === 'text' || e.type === 'icon' || e.type === 'image');
  const ids = new Map<string, string>();
  nodes.forEach((e, i) => ids.set(e.id, `n${i + 1}`));
  const q = (t?: string) => `"${String(t || ' ').replace(/"/g, '#quot;').replace(/\n/g, '<br>')}"`;
  const shape = (e: WbElement) => {
    const t = q(e.text || (e.type === 'icon' ? e.icon : ''));
    switch (e.type) {
      case 'ellipse':
        return `((${t}))`;
      case 'diamond':
        return `{${t}}`;
      case 'pill':
        return `([${t}])`;
      case 'hexagon':
        return `{{${t}}}`;
      case 'parallelogram':
        return `[/${t}/]`;
      case 'cylinder':
        return `[(${t})]`;
      case 'rect':
        return e.corners === 'sharp' ? `[${t}]` : `(${t})`;
      default:
        return `[${t}]`;
    }
  };
  // Dirección: la del eje en el que más se reparten las figuras
  const xs = nodes.map(e => e.x);
  const ys = nodes.map(e => e.y);
  const spread = (v: number[]) => (v.length ? Math.max(...v) - Math.min(...v) : 0);
  const dir = spread(xs) > spread(ys) * 1.2 ? 'LR' : 'TD';
  const lines = [`flowchart ${dir}`];
  nodes.forEach(e => lines.push(`  ${ids.get(e.id)}${shape(e)}`));
  els.forEach(e => {
    if (!isConnector(e) || !e.start || !e.end || !ids.get(e.start) || !ids.get(e.end)) return;
    const he = e.headEnd || (e.type === 'arrow' ? 'arrow' : 'none');
    const hs = e.headStart || 'none';
    const dashed = e.dash && e.dash !== 'solid';
    let op = dashed ? '-.-' : '---';
    if (he !== 'none') op = dashed ? '-.->' : '-->';
    if (hs !== 'none' && he !== 'none') op = dashed ? '<-.->' : '<-->';
    const label = e.text ? `|${q(e.text)}|` : '';
    lines.push(`  ${ids.get(e.start)} ${op}${label} ${ids.get(e.end)}`);
  });
  return lines.join('\n') + '\n';
}
