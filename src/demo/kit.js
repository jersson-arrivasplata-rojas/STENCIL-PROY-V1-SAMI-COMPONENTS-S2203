/*
  Piezas compartidas por las páginas de la demo: formato, datos ficticios y bloques de layout.
*/

/* ------------------------------------------------------------ utilidades */
export const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const j = v => esc(JSON.stringify(v));
export const H = 3600 * 1000;
export const NOW = Date.now();
export const ago = h => new Date(NOW - h * H).toISOString();
export const inH = h => new Date(NOW + h * H).toISOString();
export const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const wave = (base, step, n, amp = 0, seed = 1) => Array.from({ length: n }, (_, i) => Math.round(base + step * i + amp * Math.sin((i + seed) * 1.3)));
export const pick = (arr, i) => arr[i % arr.length];
export const money = v =>
  new Intl.NumberFormat('es', {
    style: 'currency',
    currency: 'USD',
    notation: Math.abs(v) >= 100000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(v) >= 100000 ? 1 : 0,
  }).format(v);
export const num = v => new Intl.NumberFormat('es').format(v);
export const dateLong = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
export const ok = (msg, description) => window.samiToast && window.samiToast.success(msg, description ? { description } : undefined);
export const info = (msg, description) => window.samiToast && window.samiToast(msg, description ? { description } : undefined);
export const fail = (msg, description) => window.samiToast && window.samiToast.error(msg, description ? { description } : undefined);

export const COMPANIES = [
  'Rumbo Logística',
  'Altiplano Foods',
  'Clínica Austral',
  'Kuntur Energía',
  'Pacífico Retail',
  'Andes Software',
  'Mercado Sur',
  'Vértice Legal',
  'Nazca Studio',
  'Brisa Hoteles',
  'Selva Viva',
  'Puerto Claro',
];
export const PEOPLE = ['Lucía Paredes', 'Mateo Quispe', 'Valeria Soto', 'Diego Ramos', 'Camila Rojas', 'Andrés Villca', 'Sofía Medina', 'Tomás Huamán'];
export const mail = name =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '.') + '@nortelabs.example';

/* ------------------------------------------------------- piezas de layout */
export const header = (title, desc, actions = '', extra = '') =>
  `<sami-page-header heading="${esc(title)}"${desc ? ` description="${esc(desc)}"` : ''}>${extra}${
    actions ? `<div slot="actions" style="display: contents">${actions}</div>` : ''
  }</sami-page-header>`;

export const stat = s =>
  `<sami-stat label="${esc(s.label)}" value="${esc(s.value)}"${s.delta !== undefined ? ` delta="${s.delta}"` : ''}${
    s.suffix !== undefined ? ` delta-suffix="${esc(s.suffix)}"` : ''
  }${s.invert ? ' invert' : ''}${s.trend ? ` trend="${j(s.trend)}"` : ''}${s.hint ? ` hint="${esc(s.hint)}"` : ''} period="${esc(
    s.period || 'vs. mes anterior',
  )}"></sami-stat>`;
export const stats = list => `<div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2 sami-grid-cols-xl-4">${list.map(stat).join('')}</div>`;

export const panel = (title, sub, body, span = 12, extra = '') =>
  `<article class="sami-panel sami-min-w-0 sami-g-col-12${span === 12 ? '' : ` sami-g-col-xl-${span}`}"><header class="sami-panel__head"><div><h3 class="sami-panel__title">${esc(title)}</h3>${
    sub ? `<p class="sami-panel__sub">${esc(sub)}</p>` : ''
  }</div>${extra}</header>${body}</article>`;
export const grid = (...panels) => `<div class="sami-grid sami-mt-4">${panels.join('')}</div>`;

export const chart = o =>
  `<sami-chart type="${o.type}" label="${esc(o.label)}" data="${j(o.data)}" height="${o.height || 260}"${o.format ? ` value-format="${o.format}"` : ''}${
    o.stacked ? ' stacked' : ''
  }${o.target ? ` target="${o.target}" target-label="${esc(o.targetLabel || 'Objetivo')}"` : ''}${o.horizontal ? ' horizontal' : ''}${o.values ? ' show-values' : ''}${o.max ? ` max="${o.max}"` : ''}${
    o.xLabel ? ` x-label="${esc(o.xLabel)}"` : ''
  }${o.yLabel ? ` y-label="${esc(o.yLabel)}"` : ''}${o.xFormat ? ` x-format="${o.xFormat}"` : ''}${o.compact ? ' compact' : ''}${o.id ? ` id="${o.id}"` : ''}></sami-chart>`;

export const table = o =>
  `<sami-data-table${o.id ? ` id="${o.id}"` : ''} caption="${esc(o.caption)}" columns="${j(o.columns)}" rows="${j(o.rows)}" page-size="${
    o.pageSize || 8
  }"${o.clickable ? ' row-clickable' : ''}${o.searchable === false ? ' searchable="false"' : ''}${
    o.placeholder ? ` search-placeholder="${esc(o.placeholder)}"` : ''
  }${o.empty ? ` empty-heading="${esc(o.empty)}"` : ''}>${o.toolbar || ''}</sami-data-table>`;

export const drawer = (id, heading, body, footer = '', size = 'md') =>
  `<sami-drawer id="${id}" heading="${esc(heading)}" size="${size}"><div class="js-body">${body}</div>${footer}</sami-drawer>`;

export const dl = pairs => `<dl class="sami-dl sami-mb-5">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd class="sami-text-break sami-min-w-0">${v}</dd>`).join('')}</dl>`;
/** sami-segmented no pinta etiqueta visible: se añade encima (el control ya tiene su aria-label). */
export const labeled = (label, control) => `<div class="sami-vstack sami-items-start sami-gap-2 sami-min-w-0 sami-mw-100"><span class="sami-field__label" aria-hidden="true">${esc(label)}</span>${control}</div>`;
export const badge = (text, tone) => `<sami-badge tone="${tone}" dot>${esc(text)}</sami-badge>`;

export const $in = (root, sel) => root.querySelector(sel);
export const valueOf = el => (el ? el.value : '');


/* ---- Piezas de maquetación con clases de SAMI (sin CSS propio de la demo) ---- */
/** Columnas que se apilan por debajo de 1024 px: cols([8, 4], main, side). */
export const cols = (spans, ...children) =>
  `<div class="sami-grid sami-items-start">${children
    .map((c, i) => `<div class="sami-g-col-12 sami-g-col-lg-${spans[i] || 12} sami-vstack sami-gap-4 sami-min-w-0">${c}</div>`)
    .join('')}</div>`;
/** Fondo suave y tinta de un tono de SAMI (para fichas, celdas y estados). */
export const tone = t =>
  t === 'neutral' || !t ? 'sami-bg-surface-2 sami-text-ink-2' : `sami-bg-${t}-soft sami-text-${t === 'accent' ? 'accent' : t}`;
/** Resumen con total: [[etiqueta, valor], …]; la última fila es el total. */
export const summary = (rows, id = '') =>
  `<dl class="sami-dl sami-tabular-nums"${id ? ` id="${id}"` : ''}>${summaryRows(rows)}</dl>`;
export const summaryRows = rows =>
  rows
    .map(([k, v], i) =>
      i === rows.length - 1
        ? `<dt class="sami-fw-semibold sami-text-ink sami-border-top sami-pt-2">${k}</dt><dd class="sami-fw-semibold sami-fs-md sami-border-top sami-pt-2">${v}</dd>`
        : `<dt>${k}</dt><dd>${v}</dd>`,
    )
    .join('');
/** Barra de controles de una llamada (micrófono, cámara…) y botón de colgar. */
export const callBar = (items, endId, endLabel) =>
  `<div class="sami-hstack sami-flex-wrap sami-justify-center sami-gap-2" role="toolbar" aria-label="Controles de la llamada">${items
    .map(([ic, label, on]) => `<sami-toggle-button icon="${ic}" icon-only label="${label}" ${on ? 'pressed' : ''}></sami-toggle-button>`)
    .join('')}<sami-button variant="danger" icon="phone" id="${endId}" label="${endLabel}"></sami-button></div>`;
/** Imagen o vídeo de ejemplo: degradado con icono (sustituye a una foto real). */
export const mediaStyle = (hue, ratio = '16 / 9') =>
  `aspect-ratio: ${ratio}; background: linear-gradient(135deg, hsl(${hue % 360} 55% 58%), hsl(${(hue + 40) % 360} 60% 38%))`;
export const media = (hue, o = {}) =>
  `<div class="sami-d-grid sami-place-items-center sami-rounded-md sami-w-100 sami-text-color-white ${o.cls || ''}" style="${mediaStyle(hue, o.ratio)}" aria-hidden="true"><sami-icon name="${
    o.icon || 'image'
  }" size="${o.size || 28}"></sami-icon></div>`;
/** Código QR de ejemplo (SVG determinista; no codifica datos reales). */
export const qr = (label, size = 148) => {
  const n = 21;
  const on = (x, y) => {
    const finder = (a, b) => x >= a && x < a + 7 && y >= b && y < b + 7 && (x === a || x === a + 6 || y === b || y === b + 6 || (x >= a + 2 && x <= a + 4 && y >= b + 2 && y <= b + 4));
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) return true;
    if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return false;
    return (x * 7 + y * 13 + x * y) % 5 < 2;
  };
  let d = '';
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (on(x, y)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="sami-border sami-rounded-md sami-p-2" style="background: #fff; flex: none" width="${size}" height="${size}" viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges"><path d="${d}" fill="#111" /></svg>`;
};
