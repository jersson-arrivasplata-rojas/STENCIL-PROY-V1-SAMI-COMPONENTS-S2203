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
export const stats = list => `<div class="demo-stats">${list.map(stat).join('')}</div>`;

export const panel = (title, sub, body, span = 12, extra = '') =>
  `<article class="sami-panel demo-span-${span}"><header class="sami-panel__head"><div><h3 class="sami-panel__title">${esc(title)}</h3>${
    sub ? `<p class="sami-panel__sub">${esc(sub)}</p>` : ''
  }</div>${extra}</header>${body}</article>`;
export const grid = (...panels) => `<div class="demo-charts">${panels.join('')}</div>`;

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

export const dl = pairs => `<dl class="demo-dl">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
/** sami-segmented no pinta etiqueta visible: se añade encima (el control ya tiene su aria-label). */
export const labeled = (label, control) => `<div class="demo-labeled"><span class="sami-field__label" aria-hidden="true">${esc(label)}</span>${control}</div>`;
export const badge = (text, tone) => `<sami-badge tone="${tone}" dot>${esc(text)}</sami-badge>`;

export const $in = (root, sel) => root.querySelector(sel);
export const valueOf = el => (el ? el.value : '');

