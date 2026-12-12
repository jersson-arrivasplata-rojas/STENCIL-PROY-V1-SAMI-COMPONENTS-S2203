/**
 * Exportación sin dependencias: Excel (.xlsx), Word (.docx), PDF, CSV, JSON, HTML y Markdown.
 *
 * - Tablas: `exportTable(format, { title, columns, rows })`.
 * - Documentos: un `ExportDocument` con bloques (título, párrafos con negrita/cursiva,
 *   listas, tablas, pares clave-valor, barras y saltos de página) → `toPdf`, `toDocx`,
 *   `toHtml`, `toMarkdown`. `htmlToBlocks` convierte el HTML de `sami-rich-text`.
 * - Hojas de cálculo: `toXlsx([{ name, columns, rows, totals }])`, con fórmulas
 *   (valores que empiezan por «=»), totales, filtros y la cabecera fija.
 *
 * Los .xlsx y .docx son paquetes OOXML guardados sin compresión (ZIP «store»): Excel,
 * Word, LibreOffice y Google lo abren igual. El PDF usa las fuentes estándar
 * Helvetica (sin incrustar), con acentos y ñ en WinAnsi.
 */

export type ExportFormat = 'xlsx' | 'csv' | 'json' | 'pdf' | 'docx' | 'html' | 'md';
export type ExportColumnType = 'text' | 'number' | 'integer' | 'currency' | 'percent' | 'date';

export interface ExportColumn {
  key: string;
  label: string;
  type?: ExportColumnType;
  /** Total de la columna en la fila final (xlsx con fórmula; el resto, calculado). */
  total?: 'sum' | 'avg' | 'count' | 'min' | 'max';
}

export interface ExportRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}
export type ExportText = string | ExportRun[];

export type ExportBlock =
  | { type: 'heading'; text: string; level?: 1 | 2 | 3 }
  | { type: 'paragraph'; text: ExportText; align?: 'left' | 'center' | 'right' }
  | { type: 'list'; items: ExportText[]; ordered?: boolean }
  | { type: 'quote'; text: ExportText }
  | { type: 'table'; columns: ExportColumn[]; rows: Array<Record<string, unknown>>; caption?: string }
  | { type: 'keyValue'; pairs: Array<[string, string]> }
  | { type: 'bars'; title?: string; items: Array<{ label: string; value: number }>; format?: 'number' | 'currency' | 'percent' }
  | { type: 'pageBreak' };

export interface ExportDocument {
  title?: string;
  subtitle?: string;
  author?: string;
  blocks: ExportBlock[];
  orientation?: 'portrait' | 'landscape';
  /** Configuración regional para números y fechas (por defecto, la del documento). */
  locale?: string;
  /** Moneda de las columnas `currency` (ISO 4217). */
  currency?: string;
  /** Texto del pie de página (PDF y Word); se añade la numeración. */
  footer?: string;
}

export interface ExportSheet {
  name: string;
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
  /** Título encima de la tabla. */
  title?: string;
  /** Añade una fila de totales a las columnas numéricas (o a las que tengan `total`). */
  totals?: boolean;
}

export const EXPORT_MIME: Record<ExportFormat, string> = {
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  html: 'text/html;charset=utf-8',
  md: 'text/markdown;charset=utf-8',
};

/* ================================================================ utilidades */
const NUMERIC: ExportColumnType[] = ['number', 'integer', 'currency', 'percent'];
const isNumericCol = (c: ExportColumn) => NUMERIC.indexOf(c.type || 'text') >= 0;

export function utf8(text: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text);
  const s = unescape(encodeURIComponent(text));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const xml = (s: unknown) =>
  String(s === null || s === undefined ? '' : s)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const runsOf = (t: ExportText): ExportRun[] => (typeof t === 'string' ? [{ text: t }] : t || []);

const toNumber = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
  return null;
};

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

/** Texto de una celda según el tipo de columna (para PDF, Word, HTML y Markdown). */
export function formatCell(v: unknown, col: ExportColumn, locale = 'es', currency = 'USD'): string {
  if (v === null || v === undefined || v === '') return '';
  const n = toNumber(v);
  const type = col.type || 'text';
  try {
    if (type === 'currency' && n !== null) return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    if (type === 'percent' && n !== null) return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(n / 100);
    if (type === 'integer' && n !== null) return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
    if (type === 'number' && n !== null) return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(n);
    if (type === 'date' && typeof v === 'string' && ISO_DATE.test(v)) {
      const [, y, m, d] = ISO_DATE.exec(v) as RegExpExecArray;
      return new Date(Date.UTC(+y, +m - 1, +d)).toLocaleDateString(locale, { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
    }
  } catch (e) {
    /* Intl sin soporte para la moneda o el idioma: texto tal cual */
  }
  return String(v);
}

/** Valores de la fila de totales (calculados), por clave de columna. */
export function columnTotals(columns: ExportColumn[], rows: Array<Record<string, unknown>>, all = false): Record<string, number> | null {
  const out: Record<string, number> = {};
  let any = false;
  columns.forEach(c => {
    const kind = c.total || (all && isNumericCol(c) && c.type !== 'percent' ? 'sum' : undefined);
    if (!kind) return;
    const nums = rows.map(r => toNumber(r[c.key])).filter((x): x is number => x !== null);
    any = true;
    if (kind === 'count') out[c.key] = rows.length;
    else if (!nums.length) out[c.key] = 0;
    else if (kind === 'sum') out[c.key] = nums.reduce((a, b) => a + b, 0);
    else if (kind === 'avg') out[c.key] = nums.reduce((a, b) => a + b, 0) / nums.length;
    else if (kind === 'min') out[c.key] = Math.min(...nums);
    else out[c.key] = Math.max(...nums);
  });
  return any ? out : null;
}

/* ================================================================ ZIP (store) */
let CRC_TABLE: number[] | null = null;
function crc32(data: Uint8Array): number {
  if (!CRC_TABLE) {
    CRC_TABLE = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE.push(c >>> 0);
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Empaqueta archivos en un ZIP sin compresión. */
export function zipStore(files: Array<{ name: string; data: string | Uint8Array }>, date = new Date()): Uint8Array {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => [v & 0xff, (v >>> 8) & 0xff];
  const u32 = (v: number) => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];
  files.forEach(f => {
    const name = utf8(f.name);
    const data = typeof f.data === 'string' ? utf8(f.data) : f.data;
    const crc = crc32(data);
    const common = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(time), ...u16(day), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
    const local = new Uint8Array([...u32(0x04034b50), ...common]);
    chunks.push(local, name, data);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...common, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), name);
    offset += local.length + name.length + data.length;
  });
  const cdSize = central.reduce((a, c) => a + c.length, 0);
  const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), ...u16(0)]);
  const all = [...chunks, ...central, end];
  const out = new Uint8Array(all.reduce((a, c) => a + c.length, 0));
  let p = 0;
  all.forEach(c => {
    out.set(c, p);
    p += c.length;
  });
  return out;
}

/* ================================================================ CSV / JSON */
export function toCsv(columns: ExportColumn[], rows: Array<Record<string, unknown>>, opts: { separator?: string; decimal?: string; bom?: boolean } = {}): string {
  const sep = opts.separator || ',';
  const dec = opts.decimal || '.';
  const cell = (v: unknown) => {
    let s = v === null || v === undefined ? '' : typeof v === 'number' && dec !== '.' ? String(v).replace('.', dec) : String(v);
    if (/^[=+\-@\t\r]/.test(s) && typeof v !== 'number') s = `'${s}`; // evita la inyección de fórmulas al abrir en Excel
    return /[",\n\r;]/.test(s) || s.indexOf(sep) >= 0 ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map(c => cell(c.label)).join(sep), ...rows.map(r => columns.map(c => cell(r[c.key])).join(sep))];
  return (opts.bom === false ? '' : '﻿') + lines.join('\r\n');
}

export function toJson(columns: ExportColumn[], rows: Array<Record<string, unknown>>): string {
  return JSON.stringify(
    rows.map(r => {
      const o: Record<string, unknown> = {};
      columns.forEach(c => (o[c.key] = r[c.key] === undefined ? null : r[c.key]));
      return o;
    }),
    null,
    2,
  );
}

/* ================================================================ XLSX */
const colName = (i: number) => {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};
const excelSerial = (iso: string) => {
  const [, y, m, d] = ISO_DATE.exec(iso) as RegExpExecArray;
  return (Date.UTC(+y, +m - 1, +d) - Date.UTC(1899, 11, 30)) / 86400000;
};
const sheetName = (s: string, i: number) => (String(s || `Hoja ${i + 1}`).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || `Hoja ${i + 1}`);

/* Estilos: 0 normal · 1 cabecera · 2 #,##0.00 · 3 #,##0 · 4 0.0% · 5 fecha · 6 total (texto) · 7 total #,##0.00 · 8 total #,##0 · 9 título · 10 total 0.0% */
const XLSX_STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.0%"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="14"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF9AA5B8"/></bottom><diagonal/></border><border><left/><right/><top style="thin"><color rgb="FF5B6475"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1"/><xf numFmtId="4" fontId="1" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

function sheetXml(sheet: ExportSheet): { xml: string; filterRef: string } {
  const cols = sheet.columns;
  const rowsXml: string[] = [];
  let r = 1;
  if (sheet.title) {
    rowsXml.push(`<row r="1"><c r="A1" t="inlineStr" s="9"><is><t xml:space="preserve">${xml(sheet.title)}</t></is></c></row>`);
    r = 3;
  }
  const headRow = r;
  rowsXml.push(`<row r="${r}">${cols.map((c, i) => `<c r="${colName(i)}${r}" t="inlineStr" s="1"><is><t xml:space="preserve">${xml(c.label)}</t></is></c>`).join('')}</row>`);
  const numStyle = (c: ExportColumn) => (c.type === 'integer' ? 3 : c.type === 'percent' ? 4 : c.type === 'number' || c.type === 'currency' ? 2 : 0);
  sheet.rows.forEach(row => {
    r++;
    const cells = cols.map((c, i) => {
      const ref = `${colName(i)}${r}`;
      const v = row[c.key];
      if (v === null || v === undefined || v === '') return '';
      if (typeof v === 'string' && v.charAt(0) === '=' && v.length > 1) return `<c r="${ref}" s="${numStyle(c)}"><f>${xml(v.slice(1))}</f></c>`;
      const n = toNumber(v);
      if (isNumericCol(c) && n !== null) return `<c r="${ref}" s="${numStyle(c)}"><v>${c.type === 'percent' ? n / 100 : n}</v></c>`;
      if (c.type === 'date' && typeof v === 'string' && ISO_DATE.test(v)) return `<c r="${ref}" s="5"><v>${excelSerial(v)}</v></c>`;
      if (typeof v === 'number') return `<c r="${ref}"><v>${v}</v></c>`;
      if (typeof v === 'boolean') return `<c r="${ref}" t="b"><v>${v ? 1 : 0}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    });
    rowsXml.push(`<row r="${r}">${cells.join('')}</row>`);
  });
  const lastData = r;
  const wantTotals = sheet.totals || cols.some(c => c.total);
  if (wantTotals && sheet.rows.length) {
    r++;
    const from = headRow + 1;
    const fn = { sum: 'SUM', avg: 'AVERAGE', count: 'COUNTA', min: 'MIN', max: 'MAX' };
    const cells = cols.map((c, i) => {
      const ref = `${colName(i)}${r}`;
      const kind = c.total || (sheet.totals && isNumericCol(c) && c.type !== 'percent' ? 'sum' : undefined);
      if (kind) {
        const style = c.type === 'integer' || kind === 'count' ? 8 : c.type === 'percent' ? 10 : 7;
        return `<c r="${ref}" s="${style}"><f>${fn[kind]}(${colName(i)}${from}:${colName(i)}${lastData})</f></c>`;
      }
      return i === 0 ? `<c r="${ref}" t="inlineStr" s="6"><is><t>Total</t></is></c>` : `<c r="${ref}" s="6"/>`;
    });
    rowsXml.push(`<row r="${r}">${cells.join('')}</row>`);
  }
  const widths = cols.map(c => {
    const longest = Math.max(String(c.label).length, ...sheet.rows.slice(0, 200).map(row => formatCell(row[c.key], c).length));
    return Math.max(8, Math.min(60, longest + 3));
  });
  const filterRef = `A${headRow}:${colName(cols.length - 1)}${lastData}`;
  const body = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${headRow}" topLeftCell="A${headRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${widths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('')}</cols><sheetData>${rowsXml.join('')}</sheetData>${sheet.rows.length ? `<autoFilter ref="${filterRef}"/>` : ''}</worksheet>`;
  return { xml: body, filterRef };
}

/** Libro de Excel (.xlsx) con una hoja por elemento. */
export function toXlsx(sheets: ExportSheet[], meta: { title?: string; author?: string } = {}): Uint8Array {
  const list = sheets.length ? sheets : [{ name: 'Hoja 1', columns: [], rows: [] }];
  const names = list.map((s, i) => sheetName(s.name, i));
  const built = list.map(sheetXml);
  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const files = [
    {
      name: '[Content_Types].xml',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${list
        .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
        .join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    },
    {
      name: '_rels/.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    },
    { name: 'docProps/core.xml', data: coreXml(meta.title || names[0], meta.author, now) },
    {
      name: 'xl/workbook.xml',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${names
        .map((n, i) => `<sheet name="${xml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
        .join('')}</sheets><definedNames>${built
        .map((b, i) => (list[i].rows.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xml(names[i].replace(/'/g, "''"))}'!${b.filterRef.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : ''))
        .join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list
        .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
        .join('')}<Relationship Id="rId${list.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    },
    { name: 'xl/styles.xml', data: XLSX_STYLES },
    ...built.map((b, i) => ({ name: `xl/worksheets/sheet${i + 1}.xml`, data: b.xml })),
  ];
  return zipStore(files);
}

function coreXml(title = '', author = '', now = new Date().toISOString()): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xml(title)}</dc:title><dc:creator>${xml(author || 'SAMI')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
}

/* ================================================================ DOCX */
const DOCX_STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="80"/></w:pPr><w:rPr><w:b/><w:color w:val="1A2233"/><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:color w:val="5B6475"/><w:sz w:val="24"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="1A2233"/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1A2233"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="9AA5B8"/></w:pBdr><w:ind w:left="360"/></w:pPr><w:rPr><w:i/><w:color w:val="3A4356"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/><w:ind w:left="720" w:hanging="360"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:rPr><w:color w:val="5B6475"/><w:sz w:val="18"/></w:rPr></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/><w:left w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/><w:right w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="C9D1DE"/></w:tblBorders><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;

const wRuns = (t: ExportText, extra = '') =>
  runsOf(t)
    .map(r => {
      const props = `${r.bold ? '<w:b/>' : ''}${r.italic ? '<w:i/>' : ''}${r.underline ? '<w:u w:val="single"/>' : ''}${extra}`;
      return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${xml(r.text)}</w:t></w:r>`;
    })
    .join('');
const wPara = (t: ExportText, style = '', ppr = '', rpr = '') => `<w:p>${style || ppr ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${ppr}</w:pPr>` : ''}${wRuns(t, rpr)}</w:p>`;

function wTable(header: string[] | null, rows: string[][], align: Array<'left' | 'right'>, boldFirstCol = false, totals: string[] | null = null): string {
  const n = Math.max(header ? header.length : 0, ...rows.map(r => r.length), 1);
  const cell = (text: string, i: number, opts: { bold?: boolean; shade?: boolean } = {}) =>
    `<w:tc><w:tcPr>${opts.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="E8EEF8"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/>${align[i] === 'right' ? '<w:jc w:val="right"/>' : ''}</w:pPr>${wRuns(text, `${opts.bold ? '<w:b/>' : ''}<w:sz w:val="20"/><w:szCs w:val="20"/>`)}</w:p></w:tc>`;
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="5000" w:type="pct"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${new Array(n)
    .fill(0)
    .map(() => `<w:gridCol w:w="${Math.floor(9638 / n)}"/>`)
    .join('')}</w:tblGrid>${header ? `<w:tr><w:trPr><w:tblHeader/></w:trPr>${header.map((h, i) => cell(h, i, { bold: true, shade: true })).join('')}</w:tr>` : ''}${rows
    .map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((c, i) => cell(c, i, { bold: boldFirstCol && i === 0 })).join('')}</w:tr>`)
    .join('')}${totals ? `<w:tr>${totals.map((c, i) => cell(c, i, { bold: true })).join('')}</w:tr>` : ''}</w:tbl><w:p><w:pPr><w:spacing w:after="120"/></w:pPr></w:p>`;
}

/** Documento de Word (.docx). */
export function toDocx(doc: ExportDocument): Uint8Array {
  const locale = doc.locale || 'es';
  const cur = doc.currency || 'USD';
  const body: string[] = [];
  if (doc.title) body.push(wPara(doc.title, 'Title'));
  if (doc.subtitle) body.push(wPara(doc.subtitle, 'Subtitle'));
  doc.blocks.forEach(b => {
    switch (b.type) {
      case 'heading':
        body.push(wPara(b.text, `Heading${b.level || 1}`));
        break;
      case 'paragraph':
        body.push(wPara(b.text, '', b.align && b.align !== 'left' ? `<w:jc w:val="${b.align === 'right' ? 'right' : 'center'}"/>` : ''));
        break;
      case 'quote':
        body.push(wPara(b.text, 'Quote'));
        break;
      case 'list':
        b.items.forEach((it, i) => body.push(`<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>${wRuns(b.ordered ? `${i + 1}.\t` : '•\t')}${wRuns(it)}</w:p>`));
        break;
      case 'table': {
        if (b.caption) body.push(wPara([{ text: b.caption, bold: true }]));
        const totals = columnTotals(b.columns, b.rows);
        body.push(
          wTable(
            b.columns.map(c => c.label),
            b.rows.map(r => b.columns.map(c => formatCell(r[c.key], c, locale, cur))),
            b.columns.map(c => (isNumericCol(c) ? 'right' : 'left')),
            false,
            totals ? b.columns.map((c, i) => (totals[c.key] !== undefined ? formatCell(totals[c.key], c, locale, cur) : i === 0 ? 'Total' : '')) : null,
          ),
        );
        break;
      }
      case 'keyValue':
        body.push(wTable(null, b.pairs.map(([k, v]) => [k, v]), ['left', 'left'], true));
        break;
      case 'bars': {
        if (b.title) body.push(wPara([{ text: b.title, bold: true }]));
        const total = b.items.reduce((a, it) => a + it.value, 0) || 1;
        const col: ExportColumn = { key: 'v', label: '', type: b.format === 'currency' ? 'currency' : b.format === 'percent' ? 'percent' : 'number' };
        body.push(wTable(['', 'Valor', '%'], b.items.map(it => [it.label, formatCell(it.value, col, locale, cur), `${Math.round((it.value / total) * 100)} %`]), ['left', 'right', 'right']));
        break;
      }
      case 'pageBreak':
        body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
        break;
    }
  });
  const land = doc.orientation === 'landscape';
  const sect = `<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="${land ? 16838 : 11906}" w:h="${land ? 11906 : 16838}"${land ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>`;
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body.join('')}${sect}</w:body></w:document>`;
  const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:p><w:pPr><w:pStyle w:val="Footer"/><w:tabs><w:tab w:val="right" w:pos="${land ? 14570 : 9638}"/></w:tabs></w:pPr>${wRuns(doc.footer || doc.title || '')}<w:r><w:tab/><w:t xml:space="preserve">Página </w:t></w:r><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple><w:r><w:t xml:space="preserve"> de </w:t></w:r><w:fldSimple w:instr=" NUMPAGES "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`;
  return zipStore([
    {
      name: '[Content_Types].xml',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    },
    {
      name: '_rels/.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    },
    { name: 'docProps/core.xml', data: coreXml(doc.title, doc.author) },
    {
      name: 'word/_rels/document.xml.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`,
    },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: DOCX_STYLES },
    { name: 'word/footer1.xml', data: footerXml },
  ]);
}

/* ================================================================ PDF */
// Anchos de Helvetica (AFM, 1/1000 em) para ASCII 32–126
// prettier-ignore
const HELV = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const WIN_ANSI: Record<string, number> = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };

/** Texto a bytes WinAnsi (como cadena de caracteres 0–255). */
function winAnsi(s: string): string {
  let out = '';
  for (const ch of String(s)) {
    const c = ch.charCodeAt(0);
    if (ch === ' ' || ch === ' ' || ch === '\t') out += ' ';
    else if ((c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff)) out += ch;
    else if (WIN_ANSI[ch]) out += String.fromCharCode(WIN_ANSI[ch]);
    else {
      const base = ch.normalize ? ch.normalize('NFD').replace(/[̀-ͯ]/g, '') : '';
      out += base && base.charCodeAt(0) < 256 ? base : '?';
    }
  }
  return out;
}
const glyphWidth = (c: number) => {
  if (c >= 32 && c <= 126) return HELV[c - 32];
  if (c >= 0xc0 && c <= 0xff) {
    const base = String.fromCharCode(c).normalize('NFD').charCodeAt(0);
    return base >= 32 && base <= 126 ? HELV[base - 32] : 556;
  }
  const latin: Record<number, number> = { 0xa0: 278, 0xa1: 333, 0xa2: 556, 0xa3: 556, 0xa9: 737, 0xaa: 370, 0xab: 556, 0xb0: 400, 0xb7: 278, 0xba: 365, 0xbb: 556, 0xbf: 611 };
  if (latin[c]) return latin[c];
  return c === 0x95 ? 350 : c === 0x96 ? 556 : c === 0x97 ? 1000 : c === 0x85 ? 1000 : c === 0x80 ? 556 : 556;
};
const textWidth = (s: string, size: number, bold = false) => {
  let w = 0;
  for (let i = 0; i < s.length; i++) w += glyphWidth(s.charCodeAt(i));
  return (w * size * (bold ? 1.07 : 1)) / 1000;
};
const pdfEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const n2 = (v: number) => (Math.round(v * 100) / 100).toString();

type Font = 'F1' | 'F2' | 'F3' | 'F4';
const fontOf = (r: { bold?: boolean; italic?: boolean }): Font => (r.bold && r.italic ? 'F4' : r.bold ? 'F2' : r.italic ? 'F3' : 'F1');

interface Word {
  text: string;
  font: Font;
  underline: boolean;
  w: number;
  space: number;
}

/** PDF (A4) con texto real seleccionable: títulos, párrafos, listas, tablas y barras. */
export function toPdf(doc: ExportDocument): Uint8Array {
  const locale = doc.locale || 'es';
  const cur = doc.currency || 'USD';
  const land = doc.orientation === 'landscape';
  const W = land ? 841.89 : 595.28;
  const H = land ? 595.28 : 841.89;
  const M = 56;
  const CW = W - M * 2;
  const BOTTOM = M + 24;
  const INK = '0.1 0.13 0.2';
  const MUTED = '0.36 0.39 0.46';
  const ACCENT = '0.18 0.42 0.92';
  const pages: string[][] = [];
  let ops: string[] = [];
  let y = 0;
  const newPage = () => {
    ops = [];
    pages.push(ops);
    y = H - M;
  };
  newPage();
  const ensure = (h: number) => {
    if (y - h < BOTTOM) newPage();
  };
  const text = (s: string, x: number, yy: number, size: number, font: Font = 'F1', color = INK) => ops.push(`BT ${color} rg /${font} ${n2(size)} Tf ${n2(x)} ${n2(yy)} Td (${pdfEsc(s)}) Tj ET`);
  const line = (x1: number, y1: number, x2: number, y2: number, color = '0.8 0.83 0.88', width = 0.6) => ops.push(`${color} RG ${n2(width)} w ${n2(x1)} ${n2(y1)} m ${n2(x2)} ${n2(y2)} l S`);
  const rect = (x: number, yy: number, w: number, h: number, color: string) => ops.push(`${color} rg ${n2(x)} ${n2(yy)} ${n2(w)} ${n2(h)} re f`);

  /** Parte runs en líneas de ancho `width`. */
  const layout = (t: ExportText, size: number, width: number, base: { bold?: boolean; italic?: boolean } = {}): Word[][] => {
    const words: Word[] = [];
    runsOf(t).forEach(r => {
      const font = fontOf({ bold: r.bold || base.bold, italic: r.italic || base.italic });
      const bold = font === 'F2' || font === 'F4';
      const parts = winAnsi(r.text.replace(/\s+/g, ' ')).split(' ');
      parts.forEach((p, i) => {
        if (p === '' && i > 0) {
          if (words.length) words[words.length - 1].space = textWidth(' ', size);
          return;
        }
        if (i > 0 && words.length) words[words.length - 1].space = textWidth(' ', size);
        if (p) words.push({ text: p, font, underline: !!r.underline, w: textWidth(p, size, bold), space: 0 });
      });
    });
    const lines: Word[][] = [];
    let cur: Word[] = [];
    let cw = 0;
    words.forEach(w => {
      // palabra más larga que la línea: se corta
      if (w.w > width) {
        const per = Math.max(1, Math.floor((w.text.length * width) / w.w));
        for (let i = 0; i < w.text.length; i += per) {
          const piece = w.text.slice(i, i + per);
          const pw = textWidth(piece, size, w.font === 'F2' || w.font === 'F4');
          if (cur.length) lines.push(cur);
          cur = [{ ...w, text: piece, w: pw, space: 0 }];
          cw = pw;
        }
        cur[cur.length - 1].space = w.space;
        return;
      }
      const prevSpace = cur.length ? cur[cur.length - 1].space : 0;
      if (cur.length && cw + prevSpace + w.w > width) {
        lines.push(cur);
        cur = [];
        cw = 0;
      }
      cw += (cur.length ? prevSpace : 0) + w.w;
      cur.push(w);
    });
    if (cur.length) lines.push(cur);
    return lines.length ? lines : [[]];
  };
  const lineWidth = (ln: Word[]) => ln.reduce((a, w, i) => a + w.w + (i < ln.length - 1 ? w.space : 0), 0);
  const drawLine = (ln: Word[], x: number, yy: number, size: number, color = INK) => {
    let cx = x;
    ln.forEach(w => {
      text(w.text, cx, yy, size, w.font, color);
      if (w.underline) line(cx, yy - 1.5, cx + w.w, yy - 1.5, color, 0.5);
      cx += w.w + w.space;
    });
  };
  const para = (t: ExportText, opts: { size?: number; indent?: number; width?: number; color?: string; align?: string; base?: { bold?: boolean; italic?: boolean }; after?: number } = {}) => {
    const size = opts.size || 10.5;
    const lh = size * 1.45;
    const x = M + (opts.indent || 0);
    const width = opts.width || CW - (opts.indent || 0);
    layout(t, size, width, opts.base).forEach(ln => {
      ensure(lh);
      y -= lh;
      const lw = lineWidth(ln);
      const dx = opts.align === 'center' ? (width - lw) / 2 : opts.align === 'right' ? width - lw : 0;
      drawLine(ln, x + dx, y + size * 0.3, size, opts.color);
    });
    y -= opts.after === undefined ? size * 0.6 : opts.after;
  };

  // Título
  if (doc.title) {
    para([{ text: doc.title, bold: true }], { size: 20, after: 2 });
    if (doc.subtitle) para(doc.subtitle, { size: 11, color: MUTED, after: 4 });
    y -= 4;
    line(M, y, W - M, y, '0.75 0.79 0.86', 0.8);
    y -= 14;
  }

  const table = (columns: ExportColumn[], rows: Array<Record<string, unknown>>, caption?: string) => {
    if (caption) para([{ text: caption, bold: true }], { size: 11, after: 4 });
    const size = 9;
    const lh = size * 1.35;
    const pad = 4;
    const totals = columnTotals(columns, rows);
    // Anchos proporcionales al contenido
    const want = columns.map(c => {
      const sample = rows.slice(0, 60).map(r => formatCell(r[c.key], c, locale, cur));
      const longest = Math.max(textWidth(winAnsi(c.label), size, true), ...sample.map(s => textWidth(winAnsi(s), size)));
      return Math.max(40, Math.min(longest + pad * 2, CW * 0.45));
    });
    const sum = want.reduce((a, b) => a + b, 0);
    const widths = want.map(w => (w * CW) / sum);
    const right = columns.map(isNumericCol);
    const drawRow = (cells: string[], opts: { bold?: boolean; head?: boolean; total?: boolean }) => {
      const laid = cells.map((c, i) => layout(c, size, widths[i] - pad * 2, { bold: opts.bold }));
      const h = Math.max(...laid.map(l => l.length)) * lh + pad * 2;
      return { laid, h, draw: () => {
        if (opts.head) rect(M, y - h, CW, h, '0.91 0.93 0.97');
        let x = M;
        laid.forEach((lines, i) => {
          lines.forEach((ln, k) => {
            const lw = lineWidth(ln);
            const dx = right[i] ? widths[i] - pad * 2 - lw : 0;
            drawLine(ln, x + pad + dx, y - pad - (k + 1) * lh + size * 0.3, size, opts.head ? '0.2 0.24 0.32' : INK);
          });
          x += widths[i];
        });
        y -= h;
        line(M, y, W - M, y, opts.total ? '0.36 0.39 0.46' : '0.85 0.87 0.91', opts.total ? 0.8 : 0.5);
      } };
    };
    const head = () => {
      const r = drawRow(columns.map(c => c.label), { bold: true, head: true });
      ensure(r.h);
      r.draw();
    };
    head();
    rows.forEach(row => {
      const r = drawRow(columns.map(c => formatCell(row[c.key], c, locale, cur)), {});
      if (y - r.h < BOTTOM) {
        newPage();
        head();
      }
      r.draw();
    });
    if (totals) {
      const r = drawRow(columns.map((c, i) => (totals[c.key] !== undefined ? formatCell(totals[c.key], c, locale, cur) : i === 0 ? 'Total' : '')), { bold: true, total: true });
      ensure(r.h);
      line(M, y, W - M, y, '0.36 0.39 0.46', 0.8);
      r.draw();
    }
    y -= 12;
  };

  doc.blocks.forEach(b => {
    switch (b.type) {
      case 'heading': {
        const size = b.level === 3 ? 11.5 : b.level === 2 ? 13.5 : 16;
        ensure(size * 3);
        y -= size * 0.5;
        para([{ text: b.text, bold: true }], { size, after: 4 });
        break;
      }
      case 'paragraph':
        para(b.text, { align: b.align });
        break;
      case 'quote': {
        const top = y;
        para(b.text, { indent: 14, base: { italic: true }, color: '0.23 0.26 0.34', after: 2 });
        line(M + 4, top - 2, M + 4, y + 4, '0.6 0.65 0.72', 2);
        y -= 6;
        break;
      }
      case 'list':
        b.items.forEach((it, i) => {
          const marker = b.ordered ? `${i + 1}.` : '•';
          const top = y;
          para(it, { indent: 18, after: 2 });
          text(winAnsi(marker), M + 4, top - 10.5 * 1.45 + 10.5 * 0.3, 10.5, 'F1');
        });
        y -= 6;
        break;
      case 'keyValue': {
        const size = 10;
        b.pairs.forEach(([k, v]) => {
          const kl = layout(k, size, CW * 0.32, { bold: true });
          const vl = layout(v, size, CW * 0.66);
          const h = Math.max(kl.length, vl.length) * size * 1.45 + 4;
          ensure(h);
          kl.forEach((ln, i) => drawLine(ln, M, y - (i + 1) * size * 1.45 + size * 0.3, size, MUTED));
          vl.forEach((ln, i) => drawLine(ln, M + CW * 0.34, y - (i + 1) * size * 1.45 + size * 0.3, size));
          y -= h;
        });
        y -= 8;
        break;
      }
      case 'table':
        table(b.columns, b.rows, b.caption);
        break;
      case 'bars': {
        if (b.title) para([{ text: b.title, bold: true }], { size: 11, after: 6 });
        const max = Math.max(1, ...b.items.map(it => it.value));
        const col: ExportColumn = { key: 'v', label: '', type: b.format === 'currency' ? 'currency' : b.format === 'percent' ? 'percent' : 'number' };
        const labelW = CW * 0.28;
        const valueW = CW * 0.16;
        const barW = CW - labelW - valueW - 12;
        b.items.forEach(it => {
          ensure(20);
          const label = winAnsi(it.label);
          let shown = label;
          while (shown.length > 3 && textWidth(shown, 9.5) > labelW - 6) shown = shown.slice(0, -2);
          if (shown !== label) shown = `${shown.slice(0, -1)}…`;
          text(winAnsi(shown), M, y - 12, 9.5, 'F1');
          const w = Math.max(2, (it.value / max) * barW);
          rect(M + labelW, y - 15, w, 11, ACCENT);
          const v = winAnsi(formatCell(it.value, col, locale, cur));
          text(v, M + labelW + barW + 12 + valueW - textWidth(v, 9.5), y - 12, 9.5, 'F1');
          y -= 20;
        });
        y -= 10;
        break;
      }
      case 'pageBreak':
        newPage();
        break;
    }
  });

  // Pie con numeración
  const total = pages.length;
  pages.forEach((p, i) => {
    const left = winAnsi(doc.footer || doc.title || '');
    const right = winAnsi(`Página ${i + 1} de ${total}`);
    p.push(`BT ${MUTED} rg /F1 8.5 Tf ${n2(M)} ${n2(M - 20)} Td (${pdfEsc(left)}) Tj ET`);
    p.push(`BT ${MUTED} rg /F1 8.5 Tf ${n2(W - M - textWidth(right, 8.5))} ${n2(M - 20)} Td (${pdfEsc(right)}) Tj ET`);
  });

  // Objetos
  const objs: string[] = [];
  const fontsStart = 3;
  const pageStart = 8;
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = `<< /Type /Pages /Kids [${pages.map((_, i) => `${pageStart + i * 2} 0 R`).join(' ')}] /Count ${total} >>`;
  ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique'].forEach((f, i) => (objs[fontsStart + i] = `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
  const d = new Date();
  const pad2 = (v: number) => String(v).padStart(2, '0');
  const stamp = `D:${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
  objs[7] = `<< /Title (${pdfEsc(winAnsi(doc.title || ''))}) /Author (${pdfEsc(winAnsi(doc.author || ''))}) /Producer (SAMI) /CreationDate (${stamp}) >>`;
  pages.forEach((p, i) => {
    const content = p.join('\n');
    objs[pageStart + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n2(W)} ${n2(H)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> /Contents ${pageStart + i * 2 + 1} 0 R >>`;
    objs[pageStart + i * 2 + 1] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
  });
  let out = '%PDF-1.4\n%âãÏÓ\n';
  const offsets: number[] = [];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xrefAt = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}

/* ================================================================ HTML / Markdown */
const hRuns = (t: ExportText) =>
  runsOf(t)
    .map(r => {
      let s = xml(r.text);
      if (r.bold) s = `<strong>${s}</strong>`;
      if (r.italic) s = `<em>${s}</em>`;
      if (r.underline) s = `<u>${s}</u>`;
      return s;
    })
    .join('');

export function toHtml(doc: ExportDocument): string {
  const locale = doc.locale || 'es';
  const cur = doc.currency || 'USD';
  const parts: string[] = [];
  if (doc.title) parts.push(`<h1>${xml(doc.title)}</h1>`);
  if (doc.subtitle) parts.push(`<p class="sub">${xml(doc.subtitle)}</p>`);
  doc.blocks.forEach(b => {
    if (b.type === 'heading') parts.push(`<h${(b.level || 1) + 1}>${xml(b.text)}</h${(b.level || 1) + 1}>`);
    else if (b.type === 'paragraph') parts.push(`<p${b.align && b.align !== 'left' ? ` style="text-align:${b.align}"` : ''}>${hRuns(b.text)}</p>`);
    else if (b.type === 'quote') parts.push(`<blockquote>${hRuns(b.text)}</blockquote>`);
    else if (b.type === 'list') parts.push(`<${b.ordered ? 'ol' : 'ul'}>${b.items.map(i => `<li>${hRuns(i)}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`);
    else if (b.type === 'keyValue') parts.push(`<dl>${b.pairs.map(([k, v]) => `<dt>${xml(k)}</dt><dd>${xml(v)}</dd>`).join('')}</dl>`);
    else if (b.type === 'table') {
      const totals = columnTotals(b.columns, b.rows);
      const al = (c: ExportColumn) => (isNumericCol(c) ? ' class="num"' : '');
      parts.push(
        `<table>${b.caption ? `<caption>${xml(b.caption)}</caption>` : ''}<thead><tr>${b.columns.map(c => `<th scope="col"${al(c)}>${xml(c.label)}</th>`).join('')}</tr></thead><tbody>${b.rows
          .map(r => `<tr>${b.columns.map(c => `<td${al(c)}>${xml(formatCell(r[c.key], c, locale, cur))}</td>`).join('')}</tr>`)
          .join('')}</tbody>${totals ? `<tfoot><tr>${b.columns.map((c, i) => `<td${al(c)}>${totals[c.key] !== undefined ? xml(formatCell(totals[c.key], c, locale, cur)) : i === 0 ? 'Total' : ''}</td>`).join('')}</tr></tfoot>` : ''}</table>`,
      );
    } else if (b.type === 'bars') {
      const max = Math.max(1, ...b.items.map(i => i.value));
      const col: ExportColumn = { key: 'v', label: '', type: b.format === 'currency' ? 'currency' : b.format === 'percent' ? 'percent' : 'number' };
      parts.push(`${b.title ? `<h4>${xml(b.title)}</h4>` : ''}<div class="bars">${b.items.map(i => `<div class="bar"><span>${xml(i.label)}</span><i style="width:${Math.round((i.value / max) * 100)}%"></i><b>${xml(formatCell(i.value, col, locale, cur))}</b></div>`).join('')}</div>`);
    } else if (b.type === 'pageBreak') parts.push('<hr class="page-break">');
  });
  return `<!DOCTYPE html>
<html lang="${xml(locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${xml(doc.title || '')}</title>
<style>body{font:15px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1a2233;max-width:880px;margin:40px auto;padding:0 24px}h1{font-size:28px;margin:0 0 4px}.sub{color:#5b6475;margin:0 0 24px}h2{font-size:20px;margin:28px 0 8px}h3{font-size:17px}h4{font-size:15px}table{border-collapse:collapse;width:100%;margin:12px 0 20px;font-size:14px}caption{text-align:left;font-weight:600;margin-bottom:6px}th,td{border-bottom:1px solid #d9dee8;padding:7px 10px;text-align:left}th{background:#e8eef8}.num{text-align:right;font-variant-numeric:tabular-nums}tfoot td{font-weight:600;border-top:2px solid #5b6475}blockquote{border-left:3px solid #9aa5b8;margin:12px 0;padding:2px 14px;color:#3a4356;font-style:italic}dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 20px}dt{color:#5b6475}dd{margin:0}.bars{display:grid;gap:6px;margin:8px 0 20px}.bar{display:grid;grid-template-columns:180px 1fr 110px;align-items:center;gap:10px}.bar i{display:block;height:12px;border-radius:3px;background:#2f6bea}.bar b{text-align:right;font-weight:500}.page-break{border:0;page-break-after:always}</style></head>
<body>${parts.join('\n')}</body></html>`;
}

const mdRuns = (t: ExportText) =>
  runsOf(t)
    .map(r => {
      let s = r.text.replace(/([*_`\\|])/g, '\\$1');
      if (r.bold) s = `**${s}**`;
      if (r.italic) s = `*${s}*`;
      return s;
    })
    .join('');

export function toMarkdown(doc: ExportDocument): string {
  const locale = doc.locale || 'es';
  const cur = doc.currency || 'USD';
  const out: string[] = [];
  if (doc.title) out.push(`# ${doc.title}`);
  if (doc.subtitle) out.push(`_${doc.subtitle}_`);
  const mdTable = (head: string[], rows: string[][], right: boolean[]) =>
    [`| ${head.join(' | ')} |`, `| ${right.map(r => (r ? '---:' : '---')).join(' | ')} |`, ...rows.map(r => `| ${r.map(c => c.replace(/\|/g, '\\|')).join(' | ')} |`)].join('\n');
  doc.blocks.forEach(b => {
    if (b.type === 'heading') out.push(`${'#'.repeat((b.level || 1) + 1)} ${b.text}`);
    else if (b.type === 'paragraph') out.push(mdRuns(b.text));
    else if (b.type === 'quote') out.push(`> ${mdRuns(b.text)}`);
    else if (b.type === 'list') out.push(b.items.map((i, k) => `${b.ordered ? `${k + 1}.` : '-'} ${mdRuns(i)}`).join('\n'));
    else if (b.type === 'keyValue') out.push(mdTable(['', ''], b.pairs.map(([k, v]) => [`**${k}**`, v]), [false, false]));
    else if (b.type === 'table') {
      const totals = columnTotals(b.columns, b.rows);
      const rows = b.rows.map(r => b.columns.map(c => formatCell(r[c.key], c, locale, cur)));
      if (totals) rows.push(b.columns.map((c, i) => (totals[c.key] !== undefined ? `**${formatCell(totals[c.key], c, locale, cur)}**` : i === 0 ? '**Total**' : '')));
      out.push((b.caption ? `**${b.caption}**\n\n` : '') + mdTable(b.columns.map(c => c.label), rows, b.columns.map(isNumericCol)));
    } else if (b.type === 'bars') {
      const col: ExportColumn = { key: 'v', label: '', type: b.format === 'currency' ? 'currency' : b.format === 'percent' ? 'percent' : 'number' };
      out.push((b.title ? `**${b.title}**\n\n` : '') + mdTable(['', 'Valor'], b.items.map(i => [i.label, formatCell(i.value, col, locale, cur)]), [false, true]));
    } else if (b.type === 'pageBreak') out.push('---');
  });
  return out.join('\n\n') + '\n';
}

/* ================================================================ HTML → bloques */
/** Convierte HTML (p. ej. el de `sami-rich-text`) en bloques exportables. Solo en el navegador. */
export function htmlToBlocks(html: string): ExportBlock[] {
  if (typeof DOMParser === 'undefined') return [{ type: 'paragraph', text: String(html).replace(/<[^>]+>/g, ' ') }];
  const docEl = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body;
  const blocks: ExportBlock[] = [];
  const inline = (node: Node, fmt: { bold?: boolean; italic?: boolean; underline?: boolean } = {}): ExportRun[] => {
    const out: ExportRun[] = [];
    node.childNodes.forEach(ch => {
      if (ch.nodeType === 3) {
        const t = (ch.textContent || '').replace(/\s+/g, ' ');
        if (t) out.push({ text: t, ...fmt });
      } else if (ch.nodeType === 1) {
        const tag = (ch as Element).tagName.toLowerCase();
        if (tag === 'br') out.push({ text: ' ', ...fmt });
        else
          out.push(
            ...inline(ch, {
              bold: fmt.bold || tag === 'b' || tag === 'strong',
              italic: fmt.italic || tag === 'i' || tag === 'em',
              underline: fmt.underline || tag === 'u',
            }),
          );
      }
    });
    return out;
  };
  const trimRuns = (r: ExportRun[]) => {
    if (r.length) {
      r[0] = { ...r[0], text: r[0].text.replace(/^\s+/, '') };
      r[r.length - 1] = { ...r[r.length - 1], text: r[r.length - 1].text.replace(/\s+$/, '') };
    }
    return r.filter(x => x.text);
  };
  const walk = (parent: Element) => {
    parent.childNodes.forEach(node => {
      if (node.nodeType === 3) {
        const t = (node.textContent || '').trim();
        if (t) blocks.push({ type: 'paragraph', text: t });
        return;
      }
      if (node.nodeType !== 1) return;
      const el = node as Element;
      const tag = el.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag)) blocks.push({ type: 'heading', text: (el.textContent || '').trim(), level: Math.min(3, Number(tag[1])) as 1 | 2 | 3 });
      else if (tag === 'p' || tag === 'pre') {
        const runs = trimRuns(inline(el));
        if (runs.length) {
          const align = (el as HTMLElement).style && (el as HTMLElement).style.textAlign;
          blocks.push({ type: 'paragraph', text: runs, align: align === 'center' || align === 'right' ? align : undefined });
        }
      } else if (tag === 'blockquote') blocks.push({ type: 'quote', text: trimRuns(inline(el)) });
      else if (tag === 'ul' || tag === 'ol')
        blocks.push({ type: 'list', ordered: tag === 'ol', items: Array.from(el.children).filter(c => c.tagName.toLowerCase() === 'li').map(li => trimRuns(inline(li))) });
      else if (tag === 'table') {
        const trs = Array.from(el.querySelectorAll('tr'));
        if (!trs.length) return;
        const head = Array.from(trs[0].children).map(c => (c.textContent || '').trim());
        const columns = head.map((label, i) => ({ key: `c${i}`, label: label || `Columna ${i + 1}` }));
        const rows = trs.slice(1).map(tr => {
          const o: Record<string, unknown> = {};
          Array.from(tr.children).forEach((c, i) => (o[`c${i}`] = (c.textContent || '').trim()));
          return o;
        });
        blocks.push({ type: 'table', columns, rows });
      } else if (tag === 'hr') return;
      else if (tag === 'div' || tag === 'section' || tag === 'article') walk(el);
      else {
        const runs = trimRuns(inline(el));
        if (runs.length) blocks.push({ type: 'paragraph', text: runs });
      }
    });
  };
  walk(docEl);
  return blocks;
}

/* ================================================================ alto nivel */
export interface ExportTableOptions {
  title?: string;
  subtitle?: string;
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
  locale?: string;
  currency?: string;
  /** Fila de totales en las columnas numéricas. */
  totals?: boolean;
  /** Separador del CSV (por defecto «,»; usa «;» para Excel en español). */
  separator?: string;
  orientation?: 'portrait' | 'landscape';
}

/** Genera el archivo de una tabla en el formato pedido. */
export function exportTable(format: ExportFormat, o: ExportTableOptions): Blob {
  const columns = o.totals ? o.columns.map(c => (c.total || !isNumericCol(c) || c.type === 'percent' ? c : { ...c, total: 'sum' as const })) : o.columns;
  const doc: ExportDocument = {
    title: o.title,
    subtitle: o.subtitle,
    locale: o.locale,
    currency: o.currency,
    orientation: o.orientation || (columns.length > 6 ? 'landscape' : 'portrait'),
    blocks: [{ type: 'table', columns, rows: o.rows }],
  };
  return exportDocument(format, doc, { separator: o.separator, sheetName: o.title });
}

/** Genera el archivo de un documento (en xlsx, csv y json se exportan sus tablas). */
export function exportDocument(format: ExportFormat, doc: ExportDocument, opts: { separator?: string; sheetName?: string } = {}): Blob {
  const tables = doc.blocks.filter((b): b is Extract<ExportBlock, { type: 'table' }> => b.type === 'table');
  const mime = EXPORT_MIME[format];
  switch (format) {
    case 'xlsx':
      return new Blob([toXlsx(tables.map((t, i) => ({ name: t.caption || (i === 0 ? opts.sheetName || doc.title || 'Datos' : `Tabla ${i + 1}`), title: i === 0 ? doc.title : t.caption, columns: t.columns, rows: t.rows })), { title: doc.title, author: doc.author })], { type: mime });
    case 'csv': {
      const t = tables[0] || { columns: [], rows: [] };
      return new Blob([toCsv(t.columns, t.rows, { separator: opts.separator })], { type: mime });
    }
    case 'json': {
      const t = tables[0] || { columns: [], rows: [] };
      return new Blob([toJson(t.columns, t.rows)], { type: mime });
    }
    case 'pdf':
      return new Blob([toPdf(doc)], { type: mime });
    case 'docx':
      return new Blob([toDocx(doc)], { type: mime });
    case 'html':
      return new Blob([toHtml(doc)], { type: mime });
    default:
      return new Blob([toMarkdown(doc)], { type: mime });
  }
}

/** Nombre de archivo seguro con extensión. */
export function fileName(base: string, format: ExportFormat): string {
  const clean = String(base || 'exportacion')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\- .]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .toLowerCase();
  return `${clean || 'exportacion'}.${format}`;
}

/** Descarga un Blob con un nombre (crea y suelta un enlace temporal). */
export function downloadBlob(blob: Blob, name: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 1000);
}
