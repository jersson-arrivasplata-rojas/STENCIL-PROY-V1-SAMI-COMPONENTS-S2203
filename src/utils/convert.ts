/**
 * Conversión de archivos en el navegador, sin servidor ni librerías:
 *
 * - Imágenes (PNG, JPG, WebP, GIF, BMP, SVG, AVIF) → PNG, JPG, WebP o PDF (una o varias en un solo PDF).
 * - PDF → PNG o JPG (una imagen por página) si la página tiene cargado pdf.js
 *   (`window.pdfjsLib`, o `registerPdfEngine`); sin él, extrae las fotos JPEG
 *   incrustadas. PDF → TXT también necesita pdf.js.
 * - Word (DOCX) → PDF, HTML, Markdown, TXT.
 * - Excel (XLSX) → CSV, JSON, PDF, DOCX, HTML (una tabla por hoja).
 * - CSV/TSV y JSON (lista de objetos) → XLSX, CSV, JSON, PDF, DOCX, HTML, Markdown.
 * - TXT, Markdown y HTML → PDF, DOCX, HTML, Markdown, TXT.
 *
 * Leer DOCX y XLSX necesita `DecompressionStream` (navegadores de 2023 en adelante).
 * `registerConverter` añade conversiones propias.
 */
import {
  ExportBlock,
  ExportColumn,
  ExportDocument,
  EXPORT_MIME,
  htmlToBlocks,
  toCsv,
  toDocx,
  toHtml,
  toJson,
  toMarkdown,
  toPdf,
  toXlsx,
} from './export';

export type FileKind = 'image' | 'svg' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'tsv' | 'json' | 'txt' | 'md' | 'html' | 'unknown';
export type TargetFormat = 'png' | 'jpg' | 'webp' | 'pdf' | 'docx' | 'xlsx' | 'csv' | 'json' | 'html' | 'md' | 'txt';

export interface ConvertOptions {
  /** Calidad de JPG y WebP (0–1). */
  quality?: number;
  /** Tamaño de página al pasar imágenes a PDF. */
  pageSize?: 'a4' | 'letter' | 'fit';
  /** Margen en mm (imágenes a PDF). */
  margin?: number;
  /** Escala al pasar PDF a imagen (1 = 72 ppp; 2 = 144 ppp). */
  scale?: number;
  /** Ancho máximo en px al convertir imágenes (0 = sin cambio). */
  maxWidth?: number;
  /** Progreso (0–1) de conversiones largas. */
  onProgress?: (p: number) => void;
}

export interface ConvertResult {
  name: string;
  blob: Blob;
  /** Nota para el usuario (p. ej. «Se extrajeron 3 fotos: falta pdf.js para las páginas»). */
  note?: string;
}

export class ConvertError extends Error {
  constructor(public code: 'unsupported' | 'needsEngine' | 'noDecompression' | 'invalid' | 'empty', message?: string) {
    super(message || code);
  }
}

export const TARGET_MIME: Record<TargetFormat, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  pdf: EXPORT_MIME.pdf,
  docx: EXPORT_MIME.docx,
  xlsx: EXPORT_MIME.xlsx,
  csv: EXPORT_MIME.csv,
  json: EXPORT_MIME.json,
  html: EXPORT_MIME.html,
  md: EXPORT_MIME.md,
  txt: 'text/plain;charset=utf-8',
};

const TARGETS: Record<FileKind, TargetFormat[]> = {
  image: ['png', 'jpg', 'webp', 'pdf'],
  svg: ['png', 'jpg', 'webp', 'pdf'],
  pdf: ['png', 'jpg', 'txt'],
  docx: ['pdf', 'html', 'md', 'txt'],
  xlsx: ['csv', 'json', 'pdf', 'docx', 'html'],
  csv: ['xlsx', 'json', 'pdf', 'docx', 'html', 'md'],
  tsv: ['xlsx', 'csv', 'json', 'pdf', 'docx', 'html'],
  json: ['xlsx', 'csv', 'pdf', 'docx', 'html'],
  txt: ['pdf', 'docx', 'html', 'md'],
  md: ['pdf', 'docx', 'html', 'txt'],
  html: ['pdf', 'docx', 'md', 'txt'],
  unknown: [],
};

type Converter = (file: File, opts: ConvertOptions) => Promise<ConvertResult[]>;
const custom: Record<string, Converter> = {};

/** Añade (o sustituye) una conversión: `registerConverter('pptx', 'pdf', fn)`. */
export function registerConverter(from: FileKind | string, to: TargetFormat | string, fn: Converter) {
  custom[`${from}>${to}`] = fn;
  const k = from as FileKind;
  if (!TARGETS[k]) (TARGETS as any)[k] = [];
  if (!TARGETS[k].includes(to as TargetFormat)) TARGETS[k].push(to as TargetFormat);
}

let pdfEngine: any = null;
/** Motor para leer PDF (el objeto `pdfjsLib` de pdf.js). */
export function registerPdfEngine(engine: any) {
  pdfEngine = engine;
}
function engine(): any {
  return pdfEngine || (typeof window !== 'undefined' ? (window as any).pdfjsLib : null);
}
/** ¿Hay motor de PDF disponible? */
export function hasPdfEngine(): boolean {
  return !!engine();
}

/** Tipo de archivo por extensión y MIME. */
export function detectKind(file: { name: string; type?: string }): FileKind {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const type = (file.type || '').toLowerCase();
  if (ext === 'svg' || type === 'image/svg+xml') return 'svg';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif', 'ico'].includes(ext) || (type.startsWith('image/') && type !== 'image/svg+xml')) return 'image';
  if (ext === 'pdf' || type === 'application/pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if (ext === 'xlsx') return 'xlsx';
  if (ext === 'csv' || type === 'text/csv') return 'csv';
  if (ext === 'tsv' || type === 'text/tab-separated-values') return 'tsv';
  if (ext === 'json' || type === 'application/json') return 'json';
  if (ext === 'md' || ext === 'markdown') return 'md';
  if (ext === 'html' || ext === 'htm' || type === 'text/html') return 'html';
  if (ext === 'txt' || type === 'text/plain') return 'txt';
  return 'unknown';
}

/** Formatos a los que se puede convertir un tipo. */
export function targetsFor(kind: FileKind): TargetFormat[] {
  return [...(TARGETS[kind] || [])];
}

function toRecord(pairs: Array<[string, unknown]>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  pairs.forEach(([k, v]) => (o[k] = v));
  return o;
}

function baseName(name: string) {
  return name.replace(/\.[^.]+$/, '') || 'archivo';
}

// ------------------------------------------------------------------ imágenes

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      res(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new ConvertError('invalid'));
    };
    img.src = url;
  });
}

function drawToCanvas(img: CanvasImageSource & { width: number; height: number }, maxWidth = 0, background?: string): HTMLCanvasElement {
  let w = (img as any).naturalWidth || img.width || 1;
  let h = (img as any).naturalHeight || img.height || 1;
  if (maxWidth && w > maxWidth) {
    h = Math.round((h * maxWidth) / w);
    w = maxWidth;
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);
  return c;
}

function canvasBlob(c: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new ConvertError('unsupported'))), type, quality));
}

async function imageTo(file: File, to: 'png' | 'jpg' | 'webp', opts: ConvertOptions): Promise<ConvertResult[]> {
  const img = await loadImage(file);
  const c = drawToCanvas(img, opts.maxWidth, to === 'jpg' ? '#ffffff' : undefined);
  const blob = await canvasBlob(c, TARGET_MIME[to], to === 'png' ? undefined : opts.quality ?? 0.9);
  if (to === 'webp' && blob.type !== 'image/webp') throw new ConvertError('unsupported', 'webp');
  return [{ name: `${baseName(file.name)}.${to}`, blob }];
}

// ----------------------------------------------------------- imágenes → PDF

interface PdfImage {
  jpeg: Uint8Array;
  w: number;
  h: number;
}

async function jpegOf(file: Blob, opts: ConvertOptions): Promise<PdfImage> {
  const img = await loadImage(file);
  const c = drawToCanvas(img, opts.maxWidth, '#ffffff');
  const blob = await canvasBlob(c, 'image/jpeg', opts.quality ?? 0.92);
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height };
}

/** PDF con una imagen JPEG por página. */
export function imagesToPdf(images: PdfImage[], opts: ConvertOptions = {}): Uint8Array {
  const MM = 72 / 25.4;
  const size = opts.pageSize || 'a4';
  const margin = (opts.margin ?? 10) * MM;
  const parts: Array<string | Uint8Array> = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (x: string | Uint8Array) => {
    parts.push(x);
    length += typeof x === 'string' ? latin1(x).length : x.length;
  };
  const obj = (n: number, body: Array<string | Uint8Array>) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    body.forEach(push);
    push('\nendobj\n');
  };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = images.length;
  // 1 catálogo, 2 páginas, luego por imagen: página, contenido, imagen
  const kids = images.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
  images.forEach((im, i) => {
    const pageN = 3 + i * 3;
    let pw: number, ph: number;
    const ptW = im.w * 0.75;
    const ptH = im.h * 0.75;
    if (size === 'fit') {
      pw = ptW + margin * 2;
      ph = ptH + margin * 2;
    } else {
      const base = size === 'letter' ? [612, 792] : [595.28, 841.89];
      const land = im.w > im.h;
      pw = land ? base[1] : base[0];
      ph = land ? base[0] : base[1];
    }
    const k = Math.min((pw - margin * 2) / ptW, (ph - margin * 2) / ptH, size === 'fit' ? 1 : Infinity);
    const dw = ptW * k;
    const dh = ptH * k;
    const dx = (pw - dw) / 2;
    const dy = (ph - dh) / 2;
    const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im${i} Do Q`;
    obj(pageN, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /Im${i} ${pageN + 2} 0 R >> >> /Contents ${pageN + 1} 0 R >>`]);
    obj(pageN + 1, [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`]);
    obj(pageN + 2, [`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.jpeg.length} >>\nstream\n`, im.jpeg, '\nendstream']);
  });
  const total = 3 + n * 3;
  const xref = length;
  let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) x += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  push(x);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(length);
  let pos = 0;
  parts.forEach(p => {
    const b = typeof p === 'string' ? latin1(p) : p;
    out.set(b, pos);
    pos += b.length;
  });
  return out;
}

/** Cadena a bytes 1:1 (las cadenas del PDF son ASCII o Latin-1). */
function latin1(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 0xff;
  return out;
}

/** Varias imágenes en un solo PDF. */
export async function mergeImagesToPdf(files: File[], opts: ConvertOptions = {}, name = 'imagenes.pdf'): Promise<ConvertResult> {
  const imgs: PdfImage[] = [];
  for (let i = 0; i < files.length; i++) {
    imgs.push(await jpegOf(files[i], opts));
    opts.onProgress?.((i + 1) / files.length);
  }
  return { name, blob: new Blob([imagesToPdf(imgs, opts)], { type: TARGET_MIME.pdf }) };
}

// -------------------------------------------------------------------- PDF

async function pdfToImages(file: File, to: 'png' | 'jpg', opts: ConvertOptions): Promise<ConvertResult[]> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const lib = engine();
  const base = baseName(file.name);
  if (lib) {
    const doc = await lib.getDocument({ data: bytes }).promise;
    const out: ConvertResult[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp = page.getViewport({ scale: opts.scale ?? 2 });
      const c = document.createElement('canvas');
      c.width = Math.ceil(vp.width);
      c.height = Math.ceil(vp.height);
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      out.push({ name: `${base}-${String(i).padStart(2, '0')}.${to}`, blob: await canvasBlob(c, TARGET_MIME[to], to === 'jpg' ? opts.quality ?? 0.9 : undefined) });
      opts.onProgress?.(i / doc.numPages);
    }
    return out;
  }
  // sin motor: fotos JPEG incrustadas (DCTDecode)
  const jpgs = extractPdfJpegs(bytes);
  if (!jpgs.length) throw new ConvertError('needsEngine');
  const out: ConvertResult[] = [];
  for (let i = 0; i < jpgs.length; i++) {
    let blob = new Blob([jpgs[i]], { type: 'image/jpeg' });
    if (to === 'png') blob = await canvasBlob(drawToCanvas(await loadImage(blob)), 'image/png');
    out.push({ name: `${base}-imagen-${i + 1}.${to}`, blob, note: 'extracted' });
  }
  return out;
}

/** Fotos JPEG incrustadas en un PDF (sin renderizar páginas). */
export function extractPdfJpegs(bytes: Uint8Array): Uint8Array[] {
  const out: Uint8Array[] = [];
  const text = new TextDecoder('latin1').decode(bytes);
  const re = /\/Filter\s*\/DCTDecode[\s\S]{0,400}?stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const start = m.index + m[0].length;
    const end = text.indexOf('endstream', start);
    if (end < 0) break;
    let stop = end;
    while (stop > start && (bytes[stop - 1] === 0x0a || bytes[stop - 1] === 0x0d)) stop--;
    if (bytes[start] === 0xff && bytes[start + 1] === 0xd8) out.push(bytes.slice(start, stop));
    re.lastIndex = end;
  }
  return out;
}

async function pdfToText(file: File): Promise<ConvertResult[]> {
  const lib = engine();
  if (!lib) throw new ConvertError('needsEngine');
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    let line = '';
    const lines: string[] = [];
    tc.items.forEach((it: any) => {
      line += it.str;
      if (it.hasEOL) {
        lines.push(line);
        line = '';
      }
    });
    if (line) lines.push(line);
    pages.push(lines.join('\n'));
  }
  return [{ name: `${baseName(file.name)}.txt`, blob: new Blob([pages.join('\n\n\f')], { type: TARGET_MIME.txt }) }];
}

// -------------------------------------------------------------------- ZIP

/** Entradas de un ZIP (DOCX, XLSX…); descomprime con `DecompressionStream`. */
export async function unzip(bytes: Uint8Array): Promise<Record<string, Uint8Array>> {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--)
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  if (eocd < 0) throw new ConvertError('invalid');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const out: Record<string, Uint8Array> = {};
  const dec = new TextDecoder();
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true);
    const csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true);
    const xlen = dv.getUint16(p + 30, true);
    const clen = dv.getUint16(p + 32, true);
    const local = dv.getUint32(p + 42, true);
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nlen));
    p += 46 + nlen + xlen + clen;
    const lnlen = dv.getUint16(local + 26, true);
    const lxlen = dv.getUint16(local + 28, true);
    const data = bytes.subarray(local + 30 + lnlen + lxlen, local + 30 + lnlen + lxlen + csize);
    if (method === 0) out[name] = data;
    else if (method === 8) out[name] = await inflateRaw(data);
  }
  return out;
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const DS = typeof window !== 'undefined' ? (window as any).DecompressionStream : (self as any).DecompressionStream;
  if (!DS) throw new ConvertError('noDecompression');
  const stream = (new Blob([data]).stream() as any).pipeThrough(new DS('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function xml(bytes: Uint8Array | undefined): Document | null {
  if (!bytes) return null;
  return new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'application/xml');
}

function byTag(root: Element | Document, local: string): Element[] {
  return Array.from(root.getElementsByTagNameNS('*', local));
}

// -------------------------------------------------------------------- DOCX

/** Contenido de un DOCX como bloques (títulos, párrafos con negrita/cursiva, listas, tablas). */
export async function docxToBlocks(bytes: Uint8Array): Promise<{ title?: string; blocks: ExportBlock[] }> {
  const files = await unzip(bytes);
  const doc = xml(files['word/document.xml']);
  if (!doc) throw new ConvertError('invalid');
  const body = byTag(doc, 'body')[0];
  const blocks: ExportBlock[] = [];
  let list: { items: any[]; ordered: boolean } | null = null;
  const flush = () => {
    if (list) blocks.push({ type: 'list', items: list.items, ordered: list.ordered });
    list = null;
  };
  const runs = (p: Element) =>
    byTag(p, 'r')
      .map(r => {
        const text = byTag(r, 't')
          .map(x => x.textContent || '')
          .join('');
        const tabs = byTag(r, 'tab').length ? '\t' : '';
        const rpr = byTag(r, 'rPr')[0];
        return { text: tabs + text, bold: !!(rpr && byTag(rpr, 'b').length), italic: !!(rpr && byTag(rpr, 'i').length), underline: !!(rpr && byTag(rpr, 'u').length) };
      })
      .filter(r => r.text);
  Array.from(body ? body.children : []).forEach(node => {
    const ln = node.localName;
    if (ln === 'p') {
      const style = (byTag(node, 'pStyle')[0]?.getAttribute('w:val') || byTag(node, 'pStyle')[0]?.getAttributeNS('*', 'val') || '').toLowerCase();
      const rs = runs(node);
      const plain = rs.map(r => r.text).join('');
      const num = byTag(node, 'numPr').length > 0;
      const heading = /^(heading|ttulo|titulo|title)\s?(\d)?/.exec(style);
      if (num || /list/.test(style)) {
        if (!list) list = { items: [], ordered: /number|numer/.test(style) };
        list.items.push(rs.length ? rs : plain);
        return;
      }
      flush();
      if (!plain.trim()) return;
      if (heading) blocks.push({ type: 'heading', text: plain, level: (Math.min(3, Number(heading[2] || 1)) as 1 | 2 | 3) || 1 });
      else if (/quote|cita/.test(style)) blocks.push({ type: 'quote', text: rs });
      else {
        const jc = byTag(node, 'jc')[0];
        const align = jc ? (jc.getAttribute('w:val') || '') : '';
        blocks.push({ type: 'paragraph', text: rs, align: align === 'center' ? 'center' : align === 'right' || align === 'end' ? 'right' : undefined });
      }
    } else if (ln === 'tbl') {
      flush();
      const rows = byTag(node, 'tr').map(tr =>
        byTag(tr, 'tc').map(tc =>
          byTag(tc, 'p')
            .map(p => runs(p).map(r => r.text).join(''))
            .join('\n'),
        ),
      );
      if (rows.length) {
        const head = rows[0];
        const columns: ExportColumn[] = head.map((h, i) => ({ key: `c${i}`, label: h || `Col ${i + 1}` }));
        blocks.push({ type: 'table', columns, rows: rows.slice(1).map(r => toRecord(r.map((v, i) => [`c${i}`, v] as [string, unknown]))) });
      }
    }
  });
  flush();
  const titleBlock = blocks.find(b => b.type === 'heading') as any;
  return { title: titleBlock ? titleBlock.text : undefined, blocks };
}

// -------------------------------------------------------------------- XLSX

export interface Sheet {
  name: string;
  rows: string[][];
}

function colIndex(ref: string): number {
  const letters = (ref.match(/^[A-Z]+/) || ['A'])[0];
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** Hojas de un XLSX como filas de texto. */
export async function xlsxToSheets(bytes: Uint8Array): Promise<Sheet[]> {
  const files = await unzip(bytes);
  const shared = xml(files['xl/sharedStrings.xml']);
  const strings = shared ? byTag(shared, 'si').map(si => byTag(si, 't').map(t => t.textContent || '').join('')) : [];
  const wb = xml(files['xl/workbook.xml']);
  const rels = xml(files['xl/_rels/workbook.xml.rels']);
  const target: Record<string, string> = {};
  if (rels) byTag(rels, 'Relationship').forEach(r => (target[r.getAttribute('Id') || ''] = r.getAttribute('Target') || ''));
  const sheets = wb ? byTag(wb, 'sheet') : [];
  const out: Sheet[] = [];
  sheets.forEach((s, i) => {
    const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || '';
    let path = target[rid] || `worksheets/sheet${i + 1}.xml`;
    path = path.replace(/^\/?xl\//, '').replace(/^\//, '');
    const doc = xml(files[`xl/${path}`]);
    if (!doc) return;
    const rows: string[][] = [];
    byTag(doc, 'row').forEach(r => {
      const ri = Number(r.getAttribute('r') || rows.length + 1) - 1;
      const row: string[] = [];
      byTag(r, 'c').forEach(c => {
        const ci = colIndex(c.getAttribute('r') || 'A');
        const tp = c.getAttribute('t');
        const v = byTag(c, 'v')[0]?.textContent ?? '';
        let val = v;
        if (tp === 's') val = strings[Number(v)] ?? '';
        else if (tp === 'inlineStr') val = byTag(c, 't').map(x => x.textContent || '').join('');
        else if (tp === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
        row[ci] = val;
      });
      rows[ri] = Array.from(row, x => x ?? '');
    });
    out.push({ name: s.getAttribute('name') || `Hoja ${i + 1}`, rows: Array.from(rows, r => r || []) });
  });
  return out;
}

// ------------------------------------------------------------- texto y datos

/** Lee CSV o TSV (comillas, saltos dentro de comillas; detecta `,`, `;` o tabulador). */
export function parseDelimited(text: string, sep?: string): string[][] {
  const src = text.replace(/^﻿/, '');
  if (!sep) {
    const first = src.split(/\r?\n/, 1)[0] || '';
    const counts = [',', ';', '\t'].map(s => [s, first.split(s).length] as [string, number]);
    sep = counts.sort((a, b) => b[1] - a[1])[0][0];
  }
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}

function tableFrom(rows: string[][]): { columns: ExportColumn[]; data: Array<Record<string, unknown>> } {
  const head = rows[0] || [];
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const columns: ExportColumn[] = Array.from({ length: width }, (_, i) => ({ key: `c${i}`, label: String(head[i] ?? `Col ${i + 1}`) }));
  const data = rows.slice(1).map(r => {
    const o: Record<string, unknown> = {};
    columns.forEach((c, i) => {
      const v = r[i] ?? '';
      o[c.key] = v !== '' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
    });
    return o;
  });
  // columnas numéricas
  columns.forEach(c => {
    if (data.length && data.every(d => typeof d[c.key] === 'number' || d[c.key] === '')) c.type = 'number';
  });
  return { columns, data };
}

function jsonTable(text: string): { columns: ExportColumn[]; data: Array<Record<string, unknown>> } {
  let v = JSON.parse(text);
  if (!Array.isArray(v)) v = Array.isArray(v?.data) ? v.data : Array.isArray(v?.rows) ? v.rows : [v];
  const keys: string[] = [];
  v.forEach((o: any) => o && typeof o === 'object' && Object.keys(o).forEach(k => !keys.includes(k) && keys.push(k)));
  const columns: ExportColumn[] = keys.map(k => ({ key: k, label: k, type: v.every((o: any) => typeof o?.[k] === 'number' || o?.[k] == null) ? 'number' : 'text' }));
  const data = v.map((o: any) => {
    const r: Record<string, unknown> = {};
    keys.forEach(k => (r[k] = o && typeof o[k] === 'object' && o[k] !== null ? JSON.stringify(o[k]) : o?.[k] ?? ''));
    return r;
  });
  return { columns, data };
}

/** Markdown sencillo a bloques (títulos, listas, citas, párrafos, **negrita**, *cursiva*). */
export function markdownToBlocks(md: string): ExportBlock[] {
  const blocks: ExportBlock[] = [];
  const inline = (s: string) => {
    const out: any[] = [];
    const re = /(\*\*[^*]+\*\*|\*[^*]+\*|_[^_]+_)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ text: s.slice(last, m.index) });
      const tok = m[0];
      if (tok.startsWith('**')) out.push({ text: tok.slice(2, -2), bold: true });
      else out.push({ text: tok.slice(1, -1), italic: true });
      last = m.index + tok.length;
    }
    if (last < s.length) out.push({ text: s.slice(last) });
    return out.length ? out : s;
  };
  let para: string[] = [];
  let list: { ordered: boolean; items: any[] } | null = null;
  const flushPara = () => {
    if (para.length) blocks.push({ type: 'paragraph', text: inline(para.join(' ')) });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: 'list', items: list.items, ordered: list.ordered });
    list = null;
  };
  md.replace(/\r/g, '')
    .split('\n')
    .forEach(line => {
      const h = /^(#{1,6})\s+(.*)$/.exec(line);
      const ul = /^\s*[-*+]\s+(.*)$/.exec(line);
      const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
      const q = /^>\s?(.*)$/.exec(line);
      if (h) {
        flushPara();
        flushList();
        blocks.push({ type: 'heading', text: h[2], level: Math.min(3, h[1].length) as 1 | 2 | 3 });
      } else if (ul || ol) {
        flushPara();
        const ordered = !!ol;
        if (list && list.ordered !== ordered) flushList();
        if (!list) list = { ordered, items: [] };
        list.items.push(inline((ul || ol)![1]));
      } else if (q) {
        flushPara();
        flushList();
        blocks.push({ type: 'quote', text: inline(q[1]) });
      } else if (/^\s*(---|\*\*\*)\s*$/.test(line)) {
        flushPara();
        flushList();
      } else if (!line.trim()) {
        flushPara();
        flushList();
      } else {
        flushList();
        para.push(line.trim());
      }
    });
  flushPara();
  flushList();
  return blocks;
}

function blocksToText(blocks: ExportBlock[]): string {
  const txt = (x: any) => (typeof x === 'string' ? x : (x || []).map((r: any) => r.text).join(''));
  return blocks
    .map(b => {
      switch (b.type) {
        case 'heading':
          return b.text.toUpperCase();
        case 'paragraph':
        case 'quote':
          return txt(b.text);
        case 'list':
          return b.items.map((it, i) => `${b.ordered ? `${i + 1}.` : '•'} ${txt(it)}`).join('\n');
        case 'table':
          return [b.columns.map(c => c.label).join('\t'), ...b.rows.map(r => b.columns.map(c => String(r[c.key] ?? '')).join('\t'))].join('\n');
        case 'keyValue':
          return b.pairs.map(([k, v]) => `${k}: ${v}`).join('\n');
        default:
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

function docBlob(to: TargetFormat, doc: ExportDocument): Blob {
  switch (to) {
    case 'pdf':
      return new Blob([toPdf(doc)], { type: TARGET_MIME.pdf });
    case 'docx':
      return new Blob([toDocx(doc)], { type: TARGET_MIME.docx });
    case 'html':
      return new Blob([toHtml(doc)], { type: TARGET_MIME.html });
    case 'md':
      return new Blob([toMarkdown(doc)], { type: TARGET_MIME.md });
    case 'txt':
      return new Blob([[doc.title, blocksToText(doc.blocks)].filter(Boolean).join('\n\n')], { type: TARGET_MIME.txt });
    default:
      throw new ConvertError('unsupported');
  }
}

function tableBlob(to: TargetFormat, title: string, sheets: Array<{ name: string; columns: ExportColumn[]; data: Array<Record<string, unknown>> }>): Blob {
  if (to === 'xlsx') return new Blob([toXlsx(sheets.map(s => ({ name: s.name.slice(0, 31), columns: s.columns, rows: s.data })), { title })], { type: TARGET_MIME.xlsx });
  if (to === 'csv') return new Blob([toCsv(sheets[0].columns, sheets[0].data, { bom: true })], { type: TARGET_MIME.csv });
  if (to === 'json') {
    const one = (s: (typeof sheets)[0]) => JSON.parse(toJson(s.columns, s.data));
    const v = sheets.length === 1 ? one(sheets[0]) : toRecord(sheets.map(s => [s.name, one(s)] as [string, unknown]));
    return new Blob([JSON.stringify(v, null, 2)], { type: TARGET_MIME.json });
  }
  const blocks: ExportBlock[] = [];
  sheets.forEach((s, i) => {
    if (sheets.length > 1) blocks.push({ type: 'heading', text: s.name, level: 2 });
    blocks.push({ type: 'table', columns: s.columns, rows: s.data });
    if (to === 'pdf' && i < sheets.length - 1) blocks.push({ type: 'pageBreak' });
  });
  const wide = sheets.some(s => s.columns.length > 6);
  return docBlob(to, { title, blocks, orientation: wide ? 'landscape' : 'portrait' });
}

// ---------------------------------------------------------------- principal

/** Convierte un archivo. Puede devolver varios (p. ej. una imagen por página de un PDF). */
export async function convertFile(file: File, to: TargetFormat, opts: ConvertOptions = {}): Promise<ConvertResult[]> {
  const kind = detectKind(file);
  const own = custom[`${kind}>${to}`];
  if (own) return own(file, opts);
  if (!targetsFor(kind).includes(to)) throw new ConvertError('unsupported');
  const base = baseName(file.name);
  const name = `${base}.${to}`;

  if (kind === 'image' || kind === 'svg') {
    if (to === 'pdf') return [await mergeImagesToPdf([file], opts, name)];
    return imageTo(file, to as 'png' | 'jpg' | 'webp', opts);
  }
  if (kind === 'pdf') return to === 'txt' ? pdfToText(file) : pdfToImages(file, to as 'png' | 'jpg', opts);

  if (kind === 'docx') {
    const { title, blocks } = await docxToBlocks(new Uint8Array(await file.arrayBuffer()));
    if (!blocks.length) throw new ConvertError('empty');
    const first = blocks[0] as any;
    const rest = first && first.type === 'heading' && first.text === title ? blocks.slice(1) : blocks;
    return [{ name, blob: docBlob(to, { title, blocks: rest }) }];
  }

  if (kind === 'xlsx') {
    const sheets = (await xlsxToSheets(new Uint8Array(await file.arrayBuffer()))).filter(s => s.rows.length);
    if (!sheets.length) throw new ConvertError('empty');
    const tables = sheets.map(s => ({ name: s.name, ...tableFrom(s.rows) }));
    if (to === 'csv' && tables.length > 1) return tables.map(tb => ({ name: `${base}-${tb.name}.csv`, blob: tableBlob('csv', base, [tb]) }));
    return [{ name, blob: tableBlob(to, base, tables) }];
  }

  const text = await file.text();
  if (kind === 'csv' || kind === 'tsv' || kind === 'json') {
    let tb: { columns: ExportColumn[]; data: Array<Record<string, unknown>> };
    try {
      tb = kind === 'json' ? jsonTable(text) : tableFrom(parseDelimited(text, kind === 'tsv' ? '\t' : undefined));
    } catch (e) {
      throw new ConvertError('invalid');
    }
    if (!tb.columns.length) throw new ConvertError('empty');
    if (to === 'md') return [{ name, blob: docBlob('md', { title: base, blocks: [{ type: 'table', columns: tb.columns, rows: tb.data }] }) }];
    return [{ name, blob: tableBlob(to, base, [{ name: base, ...tb }]) }];
  }

  let blocks: ExportBlock[];
  if (kind === 'md') blocks = markdownToBlocks(text);
  else if (kind === 'html') blocks = htmlToBlocks(new DOMParser().parseFromString(text, 'text/html').body.innerHTML);
  else
    blocks = text
      .replace(/\r/g, '')
      .split(/\n{2,}/)
      .filter(p => p.trim())
      .map(p => ({ type: 'paragraph', text: p.trim() }) as ExportBlock);
  if (!blocks.length) throw new ConvertError('empty');
  if (kind === 'txt' && to === 'md') return [{ name, blob: new Blob([text], { type: TARGET_MIME.md }) }];
  return [{ name, blob: docBlob(to, { blocks }) }];
}
