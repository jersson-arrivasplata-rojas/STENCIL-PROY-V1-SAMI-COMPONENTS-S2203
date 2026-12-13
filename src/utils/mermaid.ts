/**
 * Mermaid → pizarra. Lee diagramas de flujo (`graph` / `flowchart`) y de estados
 * (`stateDiagram`), y los coloca por niveles (de arriba abajo, de izquierda a
 * derecha… según la dirección del diagrama) con flechas enganchadas a las figuras.
 *
 *   import { mermaidToElements } from '@jersson-arrivasplata-rojas/sami';
 *   const els = mermaidToElements('graph LR\n  A[Pedido] --> B{¿Pagado?}\n  B -->|Sí| C([Enviar])');
 *
 * Sin dependencias y sin DOM: no ejecuta nada del texto (solo lo lee).
 */
import type { WbElement, WbHead, WbType } from '../components/organims/whiteboard/whiteboard';
import { charWidth, wrapText } from './whiteboard';

export type MermaidDirection = 'TB' | 'BT' | 'LR' | 'RL';

/** Error con el motivo: `empty`, `unsupported` (otro tipo de diagrama) o `nothing` (sin nodos). */
export class MermaidError extends Error {
  constructor(public code: 'empty' | 'unsupported' | 'nothing', public kind?: string) {
    super(`[sami] Mermaid: ${code}${kind ? ` (${kind})` : ''}`);
  }
}

interface MNode {
  id: string;
  text: string;
  type: WbType;
  corners?: 'round' | 'sharp';
  fill?: string;
  stroke?: string;
  width?: number;
  group?: string;
  /** Inicio o fin de un diagrama de estados. */
  dot?: 'start' | 'end';
  order: number;
}
interface MEdge {
  from: string;
  to: string;
  text?: string;
  headStart: WbHead;
  headEnd: WbHead;
  dash?: 'dashed' | 'dotted';
  width?: number;
  hidden?: boolean;
}
interface MGroup {
  id: string;
  title: string;
  parent?: string;
}
interface MGraph {
  dir: MermaidDirection;
  nodes: Map<string, MNode>;
  edges: MEdge[];
  groups: MGroup[];
}

const MAX_NODES = 2000;

/** Saca el código de un bloque ```mermaid de Markdown (o devuelve el texto tal cual). */
export function extractMermaid(text: string): string {
  const m = /```\s*mermaid[^\n]*\n([\s\S]*?)```/i.exec(String(text || ''));
  return (m ? m[1] : String(text || '')).replace(/^﻿/, '');
}

/** ¿Parece un diagrama Mermaid? (para reconocerlo al pegar o al soltar un archivo). */
export function looksLikeMermaid(text: string): boolean {
  const src = extractMermaid(text)
    .replace(/^\s*%%.*$/gm, '')
    .replace(/^\s*---[\s\S]*?---\s*/, '')
    .trim();
  return MERMAID_KINDS.test(src);
}

/** Cabeceras de todos los tipos de diagrama Mermaid (los no admitidos dan un error claro). */
const MERMAID_KINDS = /^(graph|flowchart|stateDiagram(-v2)?|sequenceDiagram|classDiagram(-v2)?|erDiagram|gantt|pie|journey|gitGraph|mindmap|timeline|quadrantChart|requirementDiagram|C4(Context|Container|Component|Dynamic|Deployment)|sankey(-beta)?|xychart(-beta)?|block(-beta)?|packet(-beta)?|kanban|architecture(-beta)?|zenuml|radar(-beta)?|treemap(-beta)?)\b/i;

/** Texto de un nodo: sin comillas, `<br>` como salto de línea y sin otras etiquetas. */
function cleanText(t: string): string {
  let s = String(t || '').trim();
  if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === '`' && s[s.length - 1] === '`')) s = s.slice(1, -1);
  return s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/#quot;/g, '"')
    .replace(/#amp;/g, '&')
    .replace(/#lt;/g, '<')
    .replace(/#gt;/g, '>')
    .replace(/#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .trim()
    .slice(0, 500);
}

/** Separa por `;` fuera de comillas y corchetes. */
function splitStatements(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  let depth = 0;
  for (const ch of line) {
    if (ch === '"') q = !q;
    if (!q && '[({'.indexOf(ch) >= 0) depth++;
    if (!q && '])}'.indexOf(ch) >= 0) depth = Math.max(0, depth - 1);
    if (ch === ';' && !q && !depth) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim()).filter(Boolean);
}

/** Formas de nodo de los diagramas de flujo: [apertura, cierre(s), tipo, esquinas]. */
const SHAPES: Array<[string, string[], WbType, ('round' | 'sharp')?]> = [
  ['(((', [')))'], 'ellipse'],
  ['((', ['))'], 'ellipse'],
  ['([', ['])'], 'pill'],
  ['[[', [']]'], 'rect', 'sharp'],
  ['[(', [')]'], 'cylinder'],
  ['{{', ['}}'], 'hexagon'],
  ['[/', ['/]', '\\]'], 'parallelogram'],
  ['[\\', ['\\]', '/]'], 'parallelogram'],
  ['(', [')'], 'rect', 'round'],
  ['[', [']'], 'rect', 'sharp'],
  ['{', ['}'], 'diamond'],
  ['>', [']'], 'parallelogram'],
];

const ID = /^\s*([\wÀ-ɏ]+(?:-(?![-.>])[\wÀ-ɏ]+)*)/;

/** Cierre de la forma fuera de comillas, desde `from`. */
function findClose(s: string, from: number, closers: string[]): [number, string] | null {
  let q = false;
  for (let i = from; i < s.length; i++) {
    if (s[i] === '"') q = !q;
    if (q) continue;
    const c = closers.find(x => s.startsWith(x, i));
    if (c) return [i, c];
  }
  return null;
}

interface NodeRef {
  id: string;
  text?: string;
  type?: WbType;
  corners?: 'round' | 'sharp';
  cls?: string;
}

/** Lee un nodo (`A`, `A[Texto]`, `A((x)):::clase`) al principio de `s`. */
function readNode(s: string): { node: NodeRef; rest: string } | null {
  const m = ID.exec(s);
  if (!m) return null;
  let rest = s.slice(m[0].length);
  const node: NodeRef = { id: m[1] };
  for (const [open, closers, type, corners] of SHAPES) {
    if (!rest.startsWith(open)) continue;
    const c = findClose(rest, open.length, closers);
    if (!c) continue;
    node.text = cleanText(rest.slice(open.length, c[0]));
    node.type = type;
    node.corners = corners;
    rest = rest.slice(c[0] + c[1].length);
    break;
  }
  const cls = /^:::([\w-]+)/.exec(rest);
  if (cls) {
    node.cls = cls[1];
    rest = rest.slice(cls[0].length);
  }
  return { node, rest };
}

/** Lee una flecha al principio de `s`. */
function readEdge(s: string): { edge: Omit<MEdge, 'from' | 'to'>; rest: string } | null {
  // Texto en medio: A-- texto -->B, A-. texto .->B, A== texto ==>B
  let m = /^\s*([<ox])?(--|==|-\.)\s*([^-=.>|\s][^|]*?)\s*(-{2,}>|-{3,}|\.-+>|\.-+|={2,}>|={3,}|--[ox]|==[ox])(?=[\s\w"(\[{>À-ɏ]|$)/.exec(s);
  if (m) {
    const kind = m[2] + m[4];
    const end = m[4].slice(-1);
    return {
      edge: {
        text: cleanText(m[3]),
        headStart: m[1] === '<' ? 'arrow' : m[1] === 'o' ? 'dot' : m[1] === 'x' ? 'bar' : 'none',
        headEnd: end === '>' ? 'arrow' : end === 'o' ? 'dot' : end === 'x' ? 'bar' : 'none',
        dash: kind.indexOf('.') >= 0 ? 'dashed' : undefined,
        width: kind.indexOf('=') >= 0 ? 4 : undefined,
      },
      rest: s.slice(m[0].length),
    };
  }
  // Normal, con etiqueta opcional entre barras: A -->|texto| B
  m = /^\s*([<ox])?(-{2,}|={2,}|-\.+-|~{3,})(>|[ox](?=\s|$))?\s*(?:\|([^|]*)\|)?/.exec(s);
  if (!m) return null;
  return {
    edge: {
      text: m[4] ? cleanText(m[4]) : undefined,
      headStart: m[1] === '<' ? 'arrow' : m[1] === 'o' ? 'dot' : m[1] === 'x' ? 'bar' : 'none',
      headEnd: m[3] === '>' ? 'arrow' : m[3] === 'o' ? 'dot' : m[3] === 'x' ? 'bar' : 'none',
      dash: m[2].indexOf('.') >= 0 ? 'dashed' : undefined,
      width: m[2][0] === '=' ? 4 : undefined,
      hidden: m[2][0] === '~',
    },
    rest: s.slice(m[0].length),
  };
}

/** Estilos `fill:#f9f,stroke:#333,stroke-width:4px` → colores de la pizarra. */
function readStyle(spec: string): Partial<MNode> {
  const out: Partial<MNode> = {};
  spec.split(',').forEach(part => {
    const [k, v] = part.split(':').map(x => (x || '').trim());
    if (!v) return;
    if (k === 'fill') out.fill = v;
    else if (k === 'stroke') out.stroke = v;
    else if (k === 'stroke-width') out.width = Math.max(1, Math.min(12, parseFloat(v) || 2));
  });
  return out;
}

function parseFlowchart(lines: string[], header: string): MGraph {
  const dirMatch = /^(?:graph|flowchart)\s+(TB|TD|BT|LR|RL)/i.exec(header);
  const d = dirMatch ? dirMatch[1].toUpperCase() : 'TB';
  const g: MGraph = { dir: (d === 'TD' ? 'TB' : d) as MermaidDirection, nodes: new Map(), edges: [], groups: [] };
  const classes: Record<string, Partial<MNode>> = {};
  const pendingClass: Array<[string, string]> = [];
  const groupStack: string[] = [];
  let order = 0;
  const touch = (ref: NodeRef): MNode => {
    let n = g.nodes.get(ref.id);
    if (!n) {
      if (g.nodes.size >= MAX_NODES) throw new MermaidError('nothing');
      n = { id: ref.id, text: ref.id, type: 'rect', corners: 'sharp', order: order++, group: groupStack[groupStack.length - 1] };
      g.nodes.set(ref.id, n);
    }
    if (ref.text !== undefined) n.text = ref.text;
    if (ref.type) {
      n.type = ref.type;
      n.corners = ref.corners;
    }
    if (ref.cls) pendingClass.push([ref.id, ref.cls]);
    return n;
  };
  lines.forEach(line => {
    splitStatements(line).forEach(st => {
      let m: RegExpExecArray | null;
      if ((m = /^subgraph\s+(.+)$/i.exec(st))) {
        // subgraph id [Título] · subgraph "Título" · subgraph Título
        const raw = m[1].trim();
        const idT = /^([\w-]+)\s*\[(.+)\]\s*$/.exec(raw);
        const id = idT ? idT[1] : /^[\w-]+$/.test(raw) ? raw : `sg${g.groups.length + 1}`;
        const title = cleanText(idT ? idT[2] : raw);
        g.groups.push({ id, title, parent: groupStack[groupStack.length - 1] });
        groupStack.push(id);
        return;
      }
      if (/^end$/i.test(st)) {
        groupStack.pop();
        return;
      }
      if (/^(direction|linkStyle|click|accTitle|accDescr|%%)/i.test(st)) return;
      if ((m = /^classDef\s+([\w,-]+)\s+(.+)$/i.exec(st))) {
        const style = readStyle(m[2]);
        m[1].split(',').forEach(c => (classes[c.trim()] = style));
        return;
      }
      if ((m = /^class\s+([\w,\s-]+?)\s+([\w-]+)\s*$/i.exec(st))) {
        const cls = m[2];
        m[1].split(',').forEach(id => pendingClass.push([id.trim(), cls]));
        return;
      }
      if ((m = /^style\s+([\w-]+)\s+(.+)$/i.exec(st))) {
        const n = g.nodes.get(m[1]);
        if (n) Object.assign(n, readStyle(m[2]));
        return;
      }
      // Cadena de nodos y flechas: A & B --> C -->|sí| D
      let rest = st;
      let prev: MNode[] | null = null;
      let edge: Omit<MEdge, 'from' | 'to'> | null = null;
      while (rest.trim()) {
        const group: MNode[] = [];
        let r = readNode(rest);
        if (!r) break;
        group.push(touch(r.node));
        rest = r.rest;
        let amp: RegExpExecArray | null;
        while ((amp = /^\s*&\s*/.exec(rest))) {
          r = readNode(rest.slice(amp[0].length));
          if (!r) break;
          group.push(touch(r.node));
          rest = r.rest;
        }
        if (prev && edge) {
          const e = edge;
          prev.forEach(a => group.forEach(b => g.edges.push({ ...e, from: a.id, to: b.id })));
        }
        const er = readEdge(rest);
        if (!er) break;
        edge = er.edge;
        rest = er.rest;
        prev = group;
      }
    });
  });
  pendingClass.forEach(([id, cls]) => {
    const n = g.nodes.get(id);
    if (n && classes[cls]) Object.assign(n, classes[cls]);
  });
  return g;
}

function parseState(lines: string[]): MGraph {
  const g: MGraph = { dir: 'TB', nodes: new Map(), edges: [], groups: [] };
  const stack: string[] = [];
  let order = 0;
  let inNote = false;
  const ctx = () => stack[stack.length - 1] || 'root';
  const touch = (rawId: string, side: 'from' | 'to'): MNode => {
    let id = rawId.trim();
    let dot: 'start' | 'end' | undefined;
    if (id === '[*]') {
      dot = side === 'from' ? 'start' : 'end';
      id = `__${dot}_${ctx()}`;
    }
    let n = g.nodes.get(id);
    if (!n) {
      if (g.nodes.size >= MAX_NODES) throw new MermaidError('nothing');
      n = dot
        ? { id, text: '', type: 'ellipse', dot, order: order++, group: stack[stack.length - 1] }
        : { id, text: id, type: 'rect', corners: 'round', order: order++, group: stack[stack.length - 1] };
      g.nodes.set(id, n);
    }
    return n;
  };
  lines.forEach(line => {
    const st = line.trim();
    if (inNote) {
      if (/^end\s+note$/i.test(st)) inNote = false;
      return;
    }
    let m: RegExpExecArray | null;
    if ((m = /^direction\s+(TB|BT|LR|RL)/i.exec(st))) {
      if (!stack.length) g.dir = m[1].toUpperCase() as MermaidDirection;
      return;
    }
    if (/^note\s/i.test(st)) {
      if (!/:/.test(st)) inNote = true;
      return;
    }
    if (/^(--|classDef|class\s|accTitle|accDescr|%%)/i.test(st)) return;
    if ((m = /^state\s+"([^"]*)"\s+as\s+([\w-]+)\s*(\{)?\s*$/i.exec(st))) {
      const n = touch(m[2], 'from');
      n.text = cleanText(m[1]);
      if (m[3]) {
        g.nodes.delete(n.id);
        g.groups.push({ id: m[2], title: cleanText(m[1]), parent: stack[stack.length - 1] });
        stack.push(m[2]);
      }
      return;
    }
    if ((m = /^state\s+([\w-]+)\s*\{\s*$/i.exec(st))) {
      g.groups.push({ id: m[1], title: m[1], parent: stack[stack.length - 1] });
      stack.push(m[1]);
      return;
    }
    if ((m = /^state\s+([\w-]+)\s*<<(fork|join|choice)>>/i.exec(st))) {
      const n = touch(m[1], 'from');
      n.text = '';
      n.type = m[2].toLowerCase() === 'choice' ? 'diamond' : 'rect';
      n.corners = 'sharp';
      n.fill = 'ink';
      return;
    }
    if (st === '}') {
      stack.pop();
      return;
    }
    if ((m = /^(\[\*\]|[\w-]+)\s*(-->|<--)\s*(\[\*\]|[\w-]+)\s*(?::\s*(.*))?$/.exec(st))) {
      const back = m[2] === '<--';
      const a = touch(back ? m[3] : m[1], 'from');
      const b = touch(back ? m[1] : m[3], 'to');
      g.edges.push({ from: a.id, to: b.id, text: m[4] ? cleanText(m[4]) : undefined, headStart: 'none', headEnd: 'arrow' });
      return;
    }
    if ((m = /^([\w-]+)\s*:\s*(.+)$/.exec(st))) {
      const n = touch(m[1], 'from');
      n.text = n.text === n.id ? cleanText(m[2]) : `${n.text}\n${cleanText(m[2])}`;
      return;
    }
    if ((m = /^([\w-]+)$/.exec(st))) touch(m[1], 'from');
  });
  return g;
}

/** Lee el texto Mermaid (sin colocar nada). */
export function parseMermaid(text: string): MGraph {
  const src = extractMermaid(text)
    .replace(/^\s*---[\s\S]*?---\s*/, '')
    .replace(/%%\{[\s\S]*?\}%%/g, '');
  const lines = src
    .split(/\r?\n/)
    .map(l => l.replace(/%%.*$/, '').trim())
    .filter(Boolean);
  if (!lines.length) throw new MermaidError('empty');
  const header = lines[0];
  if (/^(graph|flowchart)\b/i.test(header)) {
    const rest = header.replace(/^(graph|flowchart)\s*(TB|TD|BT|LR|RL)?\s*;?/i, '').trim();
    return parseFlowchart(rest ? [rest, ...lines.slice(1)] : lines.slice(1), header);
  }
  if (/^stateDiagram(-v2)?\b/i.test(header)) return parseState(lines.slice(1));
  throw new MermaidError('unsupported', header.split(/\s+/)[0]);
}

/* ------------------------------------------------------------- colocar */

const FS = 16;

function sizeOf(n: MNode): { w: number; h: number } {
  if (n.dot) return { w: 28, h: 28 };
  if (!n.text && n.fill === 'ink') return n.type === 'diamond' ? { w: 36, h: 36 } : { w: 120, h: 10 };
  const lines = wrapText(n.text, 200, FS);
  const longest = Math.max(1, ...lines.map(l => l.length)) * FS * charWidth();
  const textH = lines.length * FS * 1.3;
  let w = Math.max(120, Math.ceil(longest + 40));
  let h = Math.max(56, Math.ceil(textH + 28));
  if (n.type === 'diamond') {
    w = Math.max(140, Math.ceil(longest / 0.55 + 20));
    h = Math.max(96, Math.ceil(textH * 2 + 24));
  } else if (n.type === 'ellipse') {
    w = Math.max(w, h * 1.4);
    if (n.text.length <= 6) h = w = Math.max(80, w * 0.75);
  } else if (n.type === 'hexagon' || n.type === 'parallelogram') w += 30;
  else if (n.type === 'cylinder') h += 18;
  return { w: Math.round(w), h: Math.round(h) };
}

/** Niveles: el camino más largo desde los nodos de partida (los ciclos se rompen). */
function ranks(nodes: MNode[], edges: MEdge[]): Map<string, number> {
  const out = new Map<string, string[]>();
  nodes.forEach(n => out.set(n.id, []));
  edges.forEach(e => e.from !== e.to && out.get(e.from)?.push(e.to));
  // Quita las flechas que vuelven atrás (DFS)
  const state = new Map<string, number>();
  const back = new Set<string>();
  const visit = (id: string) => {
    state.set(id, 1);
    (out.get(id) || []).forEach(t => {
      const s = state.get(t) || 0;
      if (s === 1) back.add(`${id}>${t}`);
      else if (s === 0) visit(t);
    });
    state.set(id, 2);
  };
  nodes.forEach(n => !state.get(n.id) && visit(n.id));
  const indeg = new Map<string, number>();
  nodes.forEach(n => indeg.set(n.id, 0));
  const dag: Array<[string, string]> = [];
  edges.forEach(e => {
    if (e.from === e.to || back.has(`${e.from}>${e.to}`)) return;
    dag.push([e.from, e.to]);
    indeg.set(e.to, (indeg.get(e.to) || 0) + 1);
  });
  const rank = new Map<string, number>();
  const queue = nodes.filter(n => !indeg.get(n.id)).map(n => n.id);
  queue.forEach(id => rank.set(id, 0));
  while (queue.length) {
    const id = queue.shift()!;
    dag.forEach(([a, b]) => {
      if (a !== id) return;
      rank.set(b, Math.max(rank.get(b) || 0, (rank.get(a) || 0) + 1));
      indeg.set(b, (indeg.get(b) || 0) - 1);
      if (!indeg.get(b)) queue.push(b);
    });
  }
  nodes.forEach(n => !rank.has(n.id) && rank.set(n.id, 0));
  return rank;
}

export interface MermaidOptions {
  /** Genera los ids de los elementos (por defecto `mm-1`, `mm-2`…). */
  newId?: () => string;
  /** Recorrido de las flechas (por defecto `elbow`, en ángulo). */
  route?: 'straight' | 'elbow' | 'curve';
}

/** Elementos de pizarra listos para insertar, colocados a partir de (0, 0). */
export function mermaidToElements(text: string, opts: MermaidOptions = {}): WbElement[] {
  const g = parseMermaid(text);
  let seq = 0;
  const newId = opts.newId || (() => `mm-${++seq}`);
  const nodes = Array.from(g.nodes.values()).sort((a, b) => a.order - b.order);
  if (!nodes.length) throw new MermaidError('nothing');
  const rank = ranks(nodes, g.edges);
  const size = new Map(nodes.map(n => [n.id, sizeOf(n)] as [string, { w: number; h: number }]));
  const groupIdx = new Map<string, number>();
  g.groups.forEach((gr, i) => groupIdx.set(gr.id, i));

  // Filas por nivel; dentro de cada una, juntos los del mismo grupo y luego por baricentro
  const maxRank = Math.max(...nodes.map(n => rank.get(n.id) || 0));
  const rows: MNode[][] = Array.from({ length: maxRank + 1 }, () => []);
  nodes.forEach(n => rows[rank.get(n.id) || 0].push(n));
  const pos = new Map<string, number>();
  const index = () => rows.forEach(r => r.forEach((n, i) => pos.set(n.id, i)));
  index();
  const neighbours = (id: string, up: boolean) => g.edges.filter(e => (up ? e.to === id : e.from === id)).map(e => (up ? e.from : e.to));
  const sortRow = (r: MNode[], up: boolean) => {
    const bc = new Map<string, number>();
    r.forEach(n => {
      const ns = neighbours(n.id, up).filter(x => pos.has(x));
      bc.set(n.id, ns.length ? ns.reduce((s, x) => s + (pos.get(x) || 0), 0) / ns.length : pos.get(n.id) || 0);
    });
    r.sort((a, b) => {
      const ga = a.group ? groupIdx.get(a.group) ?? -1 : -1;
      const gb = b.group ? groupIdx.get(b.group) ?? -1 : -1;
      return ga - gb || (bc.get(a.id) || 0) - (bc.get(b.id) || 0) || a.order - b.order;
    });
  };
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < rows.length; i++) {
      sortRow(rows[i], true);
      index();
    }
    for (let i = rows.length - 2; i >= 0; i--) {
      sortRow(rows[i], false);
      index();
    }
  }

  // Coordenadas: los niveles avanzan en el eje principal; cada fila se centra
  const vertical = g.dir === 'TB' || g.dir === 'BT';
  const GAP_RANK = vertical ? 72 : 96;
  const GAP_NODE = vertical ? 48 : 36;
  const thick = rows.map(r => Math.max(0, ...r.map(n => (vertical ? size.get(n.id)!.h : size.get(n.id)!.w))));
  const spans = rows.map(r => r.reduce((s, n) => s + (vertical ? size.get(n.id)!.w : size.get(n.id)!.h), 0) + GAP_NODE * Math.max(0, r.length - 1));
  const widest = Math.max(...spans);
  const xy = new Map<string, { x: number; y: number }>();
  let main = 0;
  rows.forEach((r, i) => {
    let cross = (widest - spans[i]) / 2;
    r.forEach(n => {
      const s = size.get(n.id)!;
      const along = main + (thick[i] - (vertical ? s.h : s.w)) / 2;
      xy.set(n.id, vertical ? { x: cross, y: along } : { x: along, y: cross });
      cross += (vertical ? s.w : s.h) + GAP_NODE;
    });
    main += thick[i] + GAP_RANK;
  });
  const total = main - GAP_RANK;
  if (g.dir === 'BT' || g.dir === 'RL') {
    xy.forEach((p, id) => {
      const s = size.get(id)!;
      if (g.dir === 'BT') p.y = total - p.y - s.h;
      else p.x = total - p.x - s.w;
    });
  }

  const ids = new Map<string, string>();
  const els: WbElement[] = [];
  const shapes: WbElement[] = nodes.map(n => {
    const p = xy.get(n.id)!;
    const s = size.get(n.id)!;
    const id = newId();
    ids.set(n.id, id);
    const el: WbElement = {
      id,
      type: n.type,
      x: Math.round(p.x),
      y: Math.round(p.y),
      w: s.w,
      h: s.h,
      stroke: n.stroke || (n.dot ? 'ink' : 'accent'),
      fill: n.fill || (n.dot ? (n.dot === 'start' ? 'ink' : 'surface') : 'accent-soft'),
      width: n.width || (n.dot === 'end' ? 6 : 2),
    };
    if (n.text) {
      el.text = n.text;
      el.fontSize = FS;
    }
    if (n.type === 'rect') el.corners = n.corners || 'round';
    return el;
  });

  // Marcos de los subgrafos (los de dentro primero, para que el de fuera los abarque)
  const frameBox = new Map<string, { x: number; y: number; w: number; h: number }>();
  const PAD = 24;
  const TITLE = 28;
  const members = (gid: string): Array<{ x: number; y: number; w: number; h: number }> => {
    const boxes: Array<{ x: number; y: number; w: number; h: number }> = [];
    nodes.forEach((n, i) => n.group === gid && boxes.push(shapes[i]));
    g.groups.forEach(c => {
      if (c.parent !== gid) return;
      const b = frameBox.get(c.id) || boxOf(c.id);
      if (b) boxes.push(b);
    });
    return boxes;
  };
  const boxOf = (gid: string) => {
    const bs = members(gid);
    if (!bs.length) return undefined;
    const x = Math.min(...bs.map(b => b.x)) - PAD;
    const y = Math.min(...bs.map(b => b.y)) - PAD - TITLE;
    const x2 = Math.max(...bs.map(b => b.x + b.w)) + PAD;
    const y2 = Math.max(...bs.map(b => b.y + b.h)) + PAD;
    const b = { x, y, w: x2 - x, h: y2 - y };
    frameBox.set(gid, b);
    return b;
  };
  g.groups.forEach(gr => {
    const b = frameBox.get(gr.id) || boxOf(gr.id);
    if (!b) return;
    els.push({ id: newId(), type: 'frame', x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h), stroke: 'muted', fill: 'muted-soft', width: 1, text: gr.title });
  });
  // Los marcos de fuera, detrás de los de dentro
  els.sort((a, b) => b.w * b.h - a.w * a.h);
  els.push(...shapes);

  // Flechas (a un subgrafo: al primero de sus nodos)
  const target = (id: string) => ids.get(id) || ids.get((nodes.find(n => n.group === id) || ({} as MNode)).id || '');
  g.edges.forEach(e => {
    if (e.hidden) return;
    const a = target(e.from);
    const b = target(e.to);
    if (!a || !b) return;
    const sa = shapes.find(s => s.id === a)!;
    const sb = shapes.find(s => s.id === b)!;
    const c: WbElement = {
      id: newId(),
      type: e.headEnd === 'none' && e.headStart === 'none' ? 'line' : 'arrow',
      x: sa.x + sa.w / 2,
      y: sa.y + sa.h / 2,
      w: sb.x + sb.w / 2 - (sa.x + sa.w / 2),
      h: sb.y + sb.h / 2 - (sa.y + sa.h / 2),
      stroke: 'ink',
      fill: 'none',
      width: e.width || 2,
      start: a,
      end: b,
      route: opts.route || 'elbow',
      headStart: e.headStart,
      headEnd: e.headEnd,
    };
    if (e.dash) c.dash = e.dash;
    // Flecha de vuelta (contra el sentido del diagrama): rodea por fuera en vez de
    // pisar la de ida (por debajo en LR/RL, por la derecha en TB/BT)
    const ra = rank.get(e.from);
    const rb = rank.get(e.to);
    if (c.route === 'elbow' && a !== b && ra !== undefined && rb !== undefined && ra > rb) {
      const side: [number, number] = vertical ? [1, 0.5] : [0.5, 1];
      c.startAt = side;
      c.endAt = [side[0], side[1]];
    }
    if (e.text) {
      c.text = e.text;
      c.fontSize = 14;
    }
    els.push(c);
  });
  return els;
}
