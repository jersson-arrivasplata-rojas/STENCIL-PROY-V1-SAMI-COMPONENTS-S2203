/*
  Páginas de comercio electrónico de la demo: tienda «Casa Norte».
  Mismo patrón que pages.js: cada página devuelve { html, init(root) }.
  Datos ficticios y deterministas; las imágenes de producto son SVG generados aquí.
*/
import { esc, j, ago, wave, money, num, ok, info, fail, header, stats, panel, grid, chart, table, drawer, dl, labeled, badge, $in, summaryRows } from './kit.js';

/* ------------------------------------------------------------ productos */
export const SHAPES = {
  taza: c => `<rect x="72" y="78" width="84" height="104" rx="12" fill="${c}"/><path d="M156 102h12a22 22 0 0 1 0 44h-12" fill="none" stroke="${c}" stroke-width="12"/><rect x="84" y="92" width="18" height="70" rx="9" fill="#fff" fill-opacity=".25"/>`,
  mochila: c => `<path d="M100 72v-10a20 20 0 0 1 40 0v10" fill="none" stroke="${c}" stroke-width="10"/><rect x="68" y="70" width="104" height="122" rx="32" fill="${c}"/><rect x="88" y="128" width="64" height="44" rx="12" fill="#fff" fill-opacity=".28"/><rect x="104" y="96" width="32" height="8" rx="4" fill="#fff" fill-opacity=".4"/>`,
  audifonos: c => `<path d="M72 146v-24a48 48 0 0 1 96 0v24" fill="none" stroke="${c}" stroke-width="12"/><rect x="56" y="128" width="34" height="58" rx="14" fill="${c}"/><rect x="150" y="128" width="34" height="58" rx="14" fill="${c}"/><rect x="64" y="140" width="8" height="34" rx="4" fill="#fff" fill-opacity=".35"/>`,
  lampara: c => `<path d="M84 64h72l26 54H58z" fill="${c}"/><rect x="116" y="118" width="8" height="62" fill="${c}" fill-opacity=".8"/><ellipse cx="120" cy="184" rx="42" ry="9" fill="${c}"/><path d="M92 76h28" stroke="#fff" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/>`,
  zapatilla: c => `<path d="M46 168v-38c0-10 8-16 18-16h34l30 22 54 10c12 2 18 10 18 20v2z" fill="${c}"/><rect x="44" y="166" width="156" height="14" rx="7" fill="#fff" fill-opacity=".7"/><path d="M98 124l8 10M108 118l8 10M118 114l8 10" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`,
  planta: c => `<ellipse cx="96" cy="96" rx="16" ry="38" transform="rotate(-28 96 96)" fill="${c}"/><ellipse cx="144" cy="96" rx="16" ry="38" transform="rotate(28 144 96)" fill="${c}"/><ellipse cx="120" cy="82" rx="16" ry="44" fill="${c}" fill-opacity=".85"/><path d="M84 138h72l-8 50h-56z" fill="#b8664a"/><rect x="80" y="134" width="80" height="12" rx="4" fill="#9d5239"/>`,
  botella: c => `<rect x="108" y="48" width="24" height="16" rx="4" fill="${c}" fill-opacity=".7"/><rect x="104" y="62" width="32" height="20" rx="6" fill="${c}"/><rect x="92" y="78" width="56" height="112" rx="18" fill="${c}"/><rect x="102" y="96" width="10" height="70" rx="5" fill="#fff" fill-opacity=".3"/>`,
  cuaderno: c => `<rect x="72" y="52" width="100" height="140" rx="8" fill="${c}"/><rect x="152" y="52" width="9" height="140" fill="#fff" fill-opacity=".4"/><rect x="88" y="78" width="48" height="10" rx="5" fill="#fff" fill-opacity=".5"/><path d="M72 64h-6M72 84h-6M72 104h-6M72 124h-6M72 144h-6M72 164h-6" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  reloj: c => `<rect x="102" y="48" width="36" height="40" rx="8" fill="${c}" fill-opacity=".75"/><rect x="102" y="162" width="36" height="40" rx="8" fill="${c}" fill-opacity=".75"/><circle cx="120" cy="125" r="44" fill="${c}"/><circle cx="120" cy="125" r="34" fill="#fff" fill-opacity=".9"/><path d="M120 104v22l14 8" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
};
const art = (kind, bg, fg) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240"><rect width="240" height="240" fill="${bg}"/><ellipse cx="120" cy="200" rx="72" ry="8" fill="#000" fill-opacity=".07"/>${SHAPES[kind](fg)}</svg>`,
  );

export const PRODUCTS = [
  { id: 'p1', name: 'Taza de cerámica Norte', cat: 'Hogar', kind: 'taza', bg: '#fde7d9', fg: '#d9572a', price: 18, compare: 24, stock: 142, rating: 4.6, reviews: 128, sold: 412 },
  { id: 'p2', name: 'Mochila urbana 22 L', cat: 'Accesorios', kind: 'mochila', bg: '#dfe9fb', fg: '#2f6bea', price: 89, stock: 36, rating: 4.8, reviews: 96, sold: 288 },
  { id: 'p3', name: 'Audífonos inalámbricos Aire', cat: 'Tecnología', kind: 'audifonos', bg: '#e8e3fb', fg: '#5b2bb5', price: 129, compare: 159, stock: 8, rating: 4.4, reviews: 211, sold: 530 },
  { id: 'p4', name: 'Lámpara de escritorio Lumen', cat: 'Oficina', kind: 'lampara', bg: '#fff3c9', fg: '#b97f00', price: 64, stock: 51, rating: 4.7, reviews: 54, sold: 140 },
  { id: 'p5', name: 'Zapatillas Ruta', cat: 'Moda', kind: 'zapatilla', bg: '#dcf3e6', fg: '#178a4f', price: 119, stock: 0, rating: 4.2, reviews: 77, sold: 196 },
  { id: 'p6', name: 'Monstera en maceta', cat: 'Hogar', kind: 'planta', bg: '#e2f2df', fg: '#2e7d32', price: 42, stock: 19, rating: 4.9, reviews: 63, sold: 121 },
  { id: 'p7', name: 'Botella térmica 750 ml', cat: 'Accesorios', kind: 'botella', bg: '#d9f1f5', fg: '#0f7c8c', price: 29, compare: 35, stock: 220, rating: 4.5, reviews: 340, sold: 802 },
  { id: 'p8', name: 'Cuaderno de tapa dura A5', cat: 'Oficina', kind: 'cuaderno', bg: '#f6e0e6', fg: '#b0334f', price: 14, stock: 4, rating: 4.3, reviews: 41, sold: 365 },
  { id: 'p9', name: 'Reloj Andino', cat: 'Moda', kind: 'reloj', bg: '#ece9e4', fg: '#5c4a3a', price: 159, stock: 23, rating: 4.6, reviews: 38, sold: 74 },
  { id: 'p10', name: 'Taza viajera Brisa', cat: 'Accesorios', kind: 'taza', bg: '#d9f1f5', fg: '#0f7c8c', price: 22, stock: 77, rating: 4.1, reviews: 29, sold: 158 },
  { id: 'p11', name: 'Audífonos de estudio Pro', cat: 'Tecnología', kind: 'audifonos', bg: '#e3e6ec', fg: '#2b3441', price: 189, stock: 12, rating: 4.7, reviews: 88, sold: 97 },
  { id: 'p12', name: 'Lámpara de pie Arco', cat: 'Hogar', kind: 'lampara', bg: '#ece9e4', fg: '#5c4a3a', price: 149, stock: 0, rating: 0, reviews: 0, sold: 0, draft: true },
].map((p, i) => ({ ...p, sku: `${p.cat.slice(0, 3).toUpperCase()}-${String(1001 + i)}`, img: art(p.kind, p.bg, p.fg) }));

/* ------------------------------------------------ fotos de la ficha */
const svgData = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const DEFS = `<defs><pattern id="tx" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#000" fill-opacity=".08"/><circle cx="4.5" cy="4.5" r=".5" fill="#fff" fill-opacity=".18"/></pattern><radialGradient id="lt" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
const ALT_COLORS = { taza: ['#e7eefc', '#2b3441'], mochila: ['#ece9e4', '#5c4a3a'], audifonos: ['#fde7d9', '#d9572a'], lampara: ['#e3e6ec', '#2b3441'], zapatilla: ['#e8e3fb', '#5b2bb5'], planta: ['#f6e0e6', '#2e7d32'], botella: ['#fff3c9', '#b97f00'], cuaderno: ['#dcf3e6', '#178a4f'], reloj: ['#dfe9fb', '#2f6bea'] };

/** Cuatro fotos de un producto (frente, detalle, ambiente y otro color) en 1200 × 1200. */
export function shots(p) {
  const studio = (vb, bg, fg) =>
    svgData(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="${vb}">${DEFS}<rect x="-60" y="-60" width="360" height="360" fill="${bg}"/><rect x="-60" y="-60" width="360" height="360" fill="url(#lt)"/><ellipse cx="120" cy="200" rx="72" ry="8" fill="#000" fill-opacity=".08"/>${SHAPES[p.kind](fg)}<rect x="-60" y="-60" width="360" height="360" fill="url(#tx)"/></svg>`,
    );
  const scene = svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 240 240">${DEFS}<rect width="240" height="240" fill="${p.bg}"/><rect x="150" y="34" width="62" height="46" rx="3" fill="#fff" fill-opacity=".7"/><path d="M156 72l14-16 10 10 8-6 18 12z" fill="${p.fg}" fill-opacity=".35"/><rect y="186" width="240" height="54" fill="#c9a27a"/><rect y="186" width="240" height="5" fill="#b38b62"/><path d="M28 186h26l-4-26H32z" fill="#b8664a"/><ellipse cx="34" cy="150" rx="7" ry="16" transform="rotate(-20 34 150)" fill="#2e7d32"/><ellipse cx="48" cy="148" rx="7" ry="16" transform="rotate(22 48 148)" fill="#3d8f40"/><g transform="translate(58 46) scale(.62)">${SHAPES[p.kind](p.fg)}</g><rect width="240" height="240" fill="url(#lt)"/><rect width="240" height="240" fill="url(#tx)"/></svg>`,
  );
  const [abg, afg] = ALT_COLORS[p.kind] || ['#e3e6ec', '#2b3441'];
  return [
    { src: studio('0 0 240 240', p.bg, p.fg), alt: `${p.name}, vista frontal` },
    { src: studio('62 52 116 116', p.bg, p.fg), alt: `${p.name}, detalle del acabado` },
    { src: scene, alt: `${p.name} en una mesa de trabajo` },
    { src: studio('0 0 240 240', abg, afg), alt: `${p.name}, otro color` },
  ];
}


const CATS = ['Hogar', 'Accesorios', 'Tecnología', 'Oficina', 'Moda'];
const stockState = p => (p.draft ? ['Borrador', 'neutral'] : p.stock === 0 ? ['Agotado', 'danger'] : p.stock < 15 ? ['Pocas unidades', 'warning'] : ['En stock', 'success']);
const priceHtml = p =>
  `<span class="sami-fs-md sami-fw-semibold sami-tabular-nums">${money(p.price)}</span>${p.compare ? ` <s class="sami-text-muted sami-fs-sm" aria-label="Antes ${money(p.compare)}">${money(p.compare)}</s>` : ''}`;

/** Tarjeta de producto (sami-panel con imagen, valoración, precio y estado). */
const productCard = (p, actions) => {
  const [st, tone] = stockState(p);
  const off = p.compare ? Math.round((1 - p.price / p.compare) * 100) : 0;
  return `<article class="sami-panel sami-panel--flush sami-d-flex sami-flex-column" data-id="${p.id}">
    <div class="sami-pos-relative">
      <img class="sami-panel__media sami-panel__media--square" src="${p.img}" alt="${esc(p.name)}" loading="lazy" />
      ${off ? `<sami-badge class="sami-pos-absolute sami-top-0 sami-start-0 sami-m-3" tone="danger" shape="square">−${off} %</sami-badge>` : ''}
    </div>
    <div class="sami-panel__body sami-flex-grow-1">
      <p class="sami-panel__eyebrow">${esc(p.cat)}</p>
      <h3 class="sami-panel__title sami-fs-base">${esc(p.name)}</h3>
      ${
        p.reviews
          ? `<div class="sami-hstack sami-gap-2 sami-mt-2 sami-text-muted sami-fs-xs sami-tabular-nums"><sami-rating value="${p.rating}" precision="0.5" readonly size="sm" label="Valoración de ${esc(p.name)}"></sami-rating><span>${String(p.rating).replace('.', ',')} · ${num(p.reviews)}</span></div>`
          : `<div class="sami-mt-2 sami-text-muted sami-fs-xs"><span>Sin reseñas todavía</span></div>`
      }
      <p class="sami-mt-2 sami-mb-0">${priceHtml(p)}</p>
    </div>
    <div class="sami-panel__foot sami-gap-2">${badge(st, tone)}${actions || ''}</div>
  </article>`;
};

/* ============================================================ RESUMEN */
function tiendaResumen() {
  const days = Array.from({ length: 30 }, (_, i) => `${i + 13 > 30 ? i - 17 : i + 13} ${i + 13 > 30 ? 'dic' : 'nov'}`);
  const sales = wave(1250, 18, 30, 260, 2).map((v, i) => v + (i % 7 === 5 ? 420 : i % 7 === 6 ? 300 : 0));
  const prev = wave(1080, 12, 30, 200, 5);
  const hours = ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h', '20 h', '22 h'];
  const heat = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d, r) => ({
    name: d,
    values: hours.map((_, c) => Math.round(6 + 10 * Math.sin((c + 1) * 0.7) + (c >= 5 ? 14 : 0) + (r >= 4 ? 9 : 0) + ((r * 3 + c) % 5))),
  }));
  const top = [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 5);
  return {
    html:
      header(
        'Resumen de la tienda',
        'Ventas, pedidos y productos de Casa Norte en los últimos 30 días.',
        `<sami-date-picker id="tr-range" label="Periodo" hide-label range value="2026-11-13/2026-12-12" max="2026-12-12"></sami-date-picker>
         <sami-button icon="external-link" href="#/tienda/vitrina" label="Ver la tienda"></sami-button>`,
      ) +
      `<sami-alert tone="info" heading="Campaña de Navidad activa">El cupón <strong>NAVIDAD15</strong> lleva 214 usos y vence el 26 de diciembre.<sami-button slot="actions" size="sm" href="#/tienda/promociones" label="Ver promociones"></sami-button></sami-alert>` +
      stats([
        { label: 'Ventas', value: '48,9 mil US$', delta: 12.4, trend: [31, 34, 33, 38, 41, 49], period: 'vs. 30 días anteriores' },
        { label: 'Pedidos', value: '1.236', delta: 8.1, trend: [880, 940, 960, 1040, 1120, 1236], period: 'vs. 30 días anteriores' },
        { label: 'Ticket medio', value: '39,60 US$', delta: 3.9, trend: [36, 37, 36, 38, 38, 39.6], period: 'vs. 30 días anteriores' },
        { label: 'Conversión', value: '3,4 %', delta: 0.3, suffix: ' pp', trend: [2.9, 3, 3.1, 3.1, 3.2, 3.4], period: 'vs. 30 días anteriores' },
      ]) +
      grid(
        panel(
          'Ventas por día',
          'Ingresos de pedidos pagados frente a los 30 días anteriores.',
          chart({ type: 'area', label: 'Ventas por día', format: 'currency', height: 280, data: { labels: days, series: [{ name: 'Ventas', values: sales }, { name: 'Periodo anterior', values: prev }] } }),
          8,
        ),
        panel(
          'Ventas por canal',
          'Reparto de ingresos del periodo.',
          chart({ type: 'donut', label: 'Ventas por canal', format: 'currency', height: 230, data: { labels: ['Web', 'App', 'Marketplace', 'Tienda física'], series: [{ name: 'Ventas', values: [24100, 11800, 8200, 4800] }] } }),
          4,
        ),
        panel(
          'Pedidos por día y hora',
          'Cuándo compran tus clientes: úsalo para programar campañas y turnos.',
          `<sami-chart id="tr-heat" type="heatmap" label="Pedidos por día y hora" height="250" show-values data="${j({ labels: hours, series: heat })}"></sami-chart>`,
          8,
        ),
        panel(
          'Más vendidos',
          'Unidades vendidas en el periodo.',
          `<sami-list-group mode="action" label="Productos más vendidos" items="${j(
            top.map(p => ({ id: p.id, label: p.name, description: `${p.cat} · ${money(p.price)}`, avatarSrc: p.img, meta: `${num(p.sold)} u.`, href: '#/tienda/producto' })),
          )}"></sami-list-group>`,
          4,
        ),
        panel(
          'Embudo de compra',
          'Sesiones que llegan a cada paso.',
          chart({ type: 'bar', label: 'Embudo de compra', height: 240, data: { labels: ['Visitas', 'Ven un producto', 'Añaden al carrito', 'Inician el pago', 'Compran'], series: [{ name: 'Sesiones', values: [36400, 21800, 5900, 2300, 1236] }] } }).replace(
            '<sami-chart ',
            '<sami-chart horizontal show-values ',
          ),
          6,
        ),
        panel(
          'Pedidos en vivo',
          'Lo último que entró en la tienda.',
          `<sami-timeline items="${j([
            { title: 'Pedido #4821 pagado', description: 'Mochila urbana 22 L · 89 US$ · Lima', tone: 'success', icon: 'check', time: ago(0.1) },
            { title: 'Pedido #4820 en preparación', description: '2 artículos · Arequipa', tone: 'accent', icon: 'package', time: ago(0.4) },
            { title: 'Pago rechazado en #4819', description: 'Tarjeta sin fondos · se avisó al cliente', tone: 'danger', icon: 'credit-card', time: ago(0.9) },
            { title: 'Reseña de 5 estrellas', description: '«La taza es preciosa y llegó en dos días»', tone: 'warning', icon: 'star', time: ago(1.6) },
            { title: 'Pedido #4818 enviado', description: 'Olva Courier · Cusco', icon: 'truck', time: ago(2.2) },
          ])}"></sami-timeline>`,
          6,
          `<sami-button size="sm" variant="ghost" href="#/pedidos" label="Ver pedidos"></sami-button>`,
        ),
      ),
    init(root) {
      $in(root, '#tr-range').addEventListener('samiChange', ev => info('Periodo actualizado', ev.detail.replace('/', ' → ')));
    },
  };
}

/* ========================================================== PRODUCTOS */
function tiendaProductos() {
  const per = 8;
  return {
    html:
      header(
        'Productos',
        'Catálogo de Casa Norte: filtra, ordena y edita. Cambia a la vista de tabla para acciones en lote.',
        `<sami-button icon="upload" id="tp-import" label="Importar CSV"></sami-button><sami-button variant="primary" icon="plus" href="#/tienda/producto" label="Nuevo producto"></sami-button>`,
      ) +
      `<section class="sami-panel sami-vstack sami-gap-4" aria-label="Filtros del catálogo">
        <div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-3">
          <sami-text-field id="tp-q" type="search" icon="search" label="Buscar productos" hide-label placeholder="Buscar por nombre o SKU"></sami-text-field>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
            <sami-select id="tp-sort" label="Ordenar" label-position="inline" value="sold"></sami-select>
            <sami-select id="tp-stock" label="Stock" label-position="inline" placeholder="Todos" value=""></sami-select>
            <sami-segmented id="tp-view" label="Vista" value="grid" icon-only></sami-segmented>
          </div>
        </div>
        <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-end sami-gap-4">
          <sami-chip-group id="tp-cats" label="Categorías" multiple></sami-chip-group>
          <sami-range id="tp-price" label="Precio" dual min="0" max="200" step="5" value="[0,200]" value-format="currency"></sami-range>
        </div>
      </section>
      <p class="sami-text-muted" id="tp-count" aria-live="polite"></p>
      <div id="tp-grid" class="sami-grid-fit" style="--sami-min: 220px"></div>
      <div id="tp-table-wrap" hidden>
        <sami-data-table id="tp-table" caption="Productos" selectable searchable="false" page-size="8" row-clickable>
          <div slot="toolbar" class="sami-hstack sami-flex-wrap sami-row-gap-2"><span class="sami-text-muted" id="tp-sel">Ninguno seleccionado</span><sami-button size="sm" variant="danger-ghost" icon="archive" id="tp-archive" label="Archivar" disabled></sami-button></div>
        </sami-data-table>
      </div>
      <div id="tp-empty-wrap" hidden><sami-empty-state icon="search" heading="Ningún producto coincide" description="Quita algún filtro o amplía el rango de precio."><sami-button id="tp-clear" label="Quitar filtros"></sami-button></sami-empty-state></div>
      <div id="tp-pages-wrap" class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-center"><sami-pagination id="tp-pages" page-size="${per}"></sami-pagination></div>` +
      `<sami-modal id="tp-import-modal" heading="Importar productos" description="Sube un CSV con columnas nombre, sku, precio y stock." size="md">
        <sami-file-upload id="tp-file" label="Archivo CSV" accept=".csv,text/csv" max-size-mb="5" hint="Hasta 5 MB. La primera fila son los nombres de columna."></sami-file-upload>
        <div slot="footer" style="display: contents"><sami-button id="tp-import-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="tp-import-go" label="Importar"></sami-button></div>
      </sami-modal>`,
    init(root) {
      let all = PRODUCTS.slice();
      const st = { q: '', cats: [], min: 0, max: 200, sort: 'sold', stock: '', view: 'grid', page: 1 };
      const sort = $in(root, '#tp-sort');
      sort.options = [
        { value: 'sold', label: 'Más vendidos', icon: 'trending-up' },
        { value: 'new', label: 'Más recientes', icon: 'clock' },
        { value: 'price-asc', label: 'Precio: menor a mayor', icon: 'arrow-up' },
        { value: 'price-desc', label: 'Precio: mayor a menor', icon: 'arrow-down' },
        { value: 'rating', label: 'Mejor valorados', icon: 'star' },
      ];
      $in(root, '#tp-stock').options = [
        { value: 'in', label: 'En stock', description: '15 unidades o más' },
        { value: 'low', label: 'Pocas unidades', description: 'Menos de 15' },
        { value: 'out', label: 'Agotados' },
      ];
      $in(root, '#tp-view').options = [
        { value: 'grid', label: 'Cuadrícula', title: 'Vista de cuadrícula', icon: 'layout-grid' },
        { value: 'table', label: 'Tabla', title: 'Vista de tabla', icon: 'table' },
      ];
      $in(root, '#tp-cats').options = CATS.map(c => ({ value: c, label: c }));
      const t = $in(root, '#tp-table');
      t.columns = [
        { key: 'name', label: 'Producto', sortable: true },
        { key: 'sku', label: 'SKU', hideBelow: 700 },
        { key: 'cat', label: 'Categoría', sortable: true, hideBelow: 900 },
        { key: 'price', label: 'Precio', type: 'currency', sortable: true },
        { key: 'stock', label: 'Stock', type: 'number', sortable: true },
        { key: 'state', label: 'Estado', type: 'badge', tones: { 'En stock': 'success', 'Pocas unidades': 'warning', Agotado: 'danger', Borrador: 'neutral' } },
      ];
      const filtered = () => {
        const q = st.q.trim().toLowerCase();
        let list = all.filter(
          p =>
            (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
            (!st.cats.length || st.cats.includes(p.cat)) &&
            p.price >= st.min &&
            p.price <= st.max &&
            (!st.stock || (st.stock === 'out' ? p.stock === 0 : st.stock === 'low' ? p.stock > 0 && p.stock < 15 : p.stock >= 15)),
        );
        const by = {
          sold: (a, b) => b.sold - a.sold,
          new: (a, b) => Number(b.id.slice(1)) - Number(a.id.slice(1)),
          'price-asc': (a, b) => a.price - b.price,
          'price-desc': (a, b) => b.price - a.price,
          rating: (a, b) => b.rating - a.rating,
        }[st.sort];
        return list.sort(by);
      };
      const render = () => {
        const list = filtered();
        const pages = Math.max(1, Math.ceil(list.length / per));
        st.page = Math.min(st.page, pages);
        $in(root, '#tp-count').textContent = `${list.length} de ${all.length} productos`;
        const empty = list.length === 0;
        $in(root, '#tp-empty-wrap').hidden = !empty;
        $in(root, '#tp-grid').hidden = empty || st.view !== 'grid';
        $in(root, '#tp-table-wrap').hidden = empty || st.view !== 'table';
        $in(root, '#tp-pages-wrap').hidden = empty || st.view !== 'grid' || list.length <= per;
        if (st.view === 'grid') {
          $in(root, '#tp-grid').innerHTML = list
            .slice((st.page - 1) * per, st.page * per)
            .map(p =>
              productCard(
                p,
                `<sami-button class="sami-ms-auto" size="sm" variant="ghost" icon="pencil" href="#/tienda/producto" label="Editar"></sami-button>`,
              ),
            )
            .join('');
          const pg = $in(root, '#tp-pages');
          pg.total = list.length;
          pg.page = st.page;
        } else {
          t.rows = list.map(p => ({ id: p.id, name: p.name, sku: p.sku, cat: p.cat, price: p.price, stock: p.stock, state: stockState(p)[0] }));
        }
      };
      $in(root, '#tp-q').addEventListener('samiInput', ev => {
        st.q = ev.detail || '';
        st.page = 1;
        render();
      });
      sort.addEventListener('samiChange', ev => {
        st.sort = ev.detail;
        render();
      });
      $in(root, '#tp-stock').addEventListener('samiChange', ev => {
        st.stock = ev.detail;
        st.page = 1;
        render();
      });
      $in(root, '#tp-view').addEventListener('samiChange', ev => {
        st.view = ev.detail;
        render();
      });
      $in(root, '#tp-cats').addEventListener('samiChange', ev => {
        st.cats = ev.detail || [];
        st.page = 1;
        render();
      });
      $in(root, '#tp-price').addEventListener('samiInput', ev => {
        [st.min, st.max] = ev.detail;
        st.page = 1;
        render();
      });
      $in(root, '#tp-pages').addEventListener('samiPageChange', ev => {
        st.page = ev.detail;
        render();
        $in(root, '#tp-count').scrollIntoView({ block: 'nearest' });
      });
      $in(root, '#tp-clear').addEventListener('click', () => {
        Object.assign(st, { q: '', cats: [], min: 0, max: 200, stock: '', page: 1 });
        $in(root, '#tp-q').value = '';
        $in(root, '#tp-cats').value = [];
        $in(root, '#tp-price').value = [0, 200];
        $in(root, '#tp-stock').value = '';
        render();
      });
      t.addEventListener('samiSelectionChange', ev => {
        const n = ev.detail.length;
        $in(root, '#tp-sel').textContent = n ? `${n} seleccionado${n === 1 ? '' : 's'}` : 'Ninguno seleccionado';
        $in(root, '#tp-archive').disabled = !n;
      });
      t.addEventListener('samiRowClick', ev => info(`Editar «${ev.detail.name}»`, 'En una app real abre la ficha del producto.'));
      $in(root, '#tp-archive').addEventListener('click', async () => {
        const ids = (Array.isArray(t.selected) ? t.selected : JSON.parse(t.selected || '[]')).map(String);
        const yes = await window.sami.confirm({
          title: `¿Archivar ${ids.length} producto${ids.length === 1 ? '' : 's'}?`,
          message: 'Dejarán de verse en la tienda. Podrás recuperarlos desde «Archivados».',
          confirmLabel: 'Archivar',
          tone: 'danger',
        });
        if (!yes) return;
        all = all.filter(p => !ids.includes(p.id));
        t.selected = [];
        $in(root, '#tp-sel').textContent = 'Ninguno seleccionado';
        $in(root, '#tp-archive').disabled = true;
        render();
        ok('Productos archivados', `${ids.length} producto${ids.length === 1 ? '' : 's'}`);
      });
      const im = $in(root, '#tp-import-modal');
      $in(root, '#tp-import').addEventListener('click', () => im.show());
      $in(root, '#tp-import-cancel').addEventListener('click', () => im.close());
      $in(root, '#tp-import-go').addEventListener('click', async () => {
        const files = await $in(root, '#tp-file').getFiles();
        const f = $in(root, '#tp-file');
        if (!files.length) {
          f.error = 'Elige un archivo CSV';
          return;
        }
        f.error = undefined;
        im.close();
        ok('Importación en curso', `${files[0].name} · te avisaremos al terminar`);
      });
      render();
    },
  };
}

/* ============================================================ EDITOR */
function tiendaProducto() {
  const p = PRODUCTS[1];
  return {
    html:
      `<sami-breadcrumbs items="${j([
        { label: 'Tienda', href: '#/tienda' },
        { label: 'Productos', href: '#/tienda/productos' },
        { label: p.name },
      ])}"></sami-breadcrumbs>` +
      header(
        p.name,
        `SKU ${p.sku} · última edición hace 2 días por Lucía Paredes.`,
        `<sami-button icon="eye" href="#/tienda/vitrina" label="Vista previa"></sami-button><sami-button variant="primary" id="pe-save" label="Guardar"></sami-button>`,
      ) +
      `<div class="sami-grid sami-items-start">
        <div class="sami-g-col-12 sami-g-col-xl-8 sami-vstack sami-gap-4 sami-min-w-0">
          ${panel(
            'Información',
            '',
            `<div class="sami-vstack sami-gap-4">
              <sami-text-field id="pe-name" label="Nombre" required value="${esc(p.name)}" hint="Hasta 70 caracteres. Aparece en la tienda y en Google."></sami-text-field>
              <div><span class="sami-d-block sami-mb-2 sami-small sami-fw-medium" id="pe-desc-l">Descripción</span>
              <sami-rich-text id="pe-desc" label="Descripción" hide-label value="${esc(
                '<p>Mochila de <strong>22 litros</strong> para el día a día: compartimento acolchado para portátil de 15″, bolsillo oculto para el pasaporte y tela resistente al agua.</p><ul><li>Peso: 780 g</li><li>Garantía de 2 años</li></ul>',
              )}"></sami-rich-text></div>
            </div>`,
          )}
          ${panel(
            'Imágenes',
            'Arrastra para elegir el orden: la primera es la portada. Al subir una foto puedes recortarla a 1:1 o 4:5.',
            `<div class="sami-grid sami-grid-cols-1 sami-grid-cols-md-2 sami-items-start">
              <div class="sami-vstack sami-gap-4 sami-min-w-0">
                <sami-sortable id="pe-imgs" label="Orden de las imágenes" handle></sami-sortable>
                <sami-file-upload id="pe-upload" label="Añadir imágenes" accept="image/*" multiple max-files="8" max-size-mb="10" hint="PNG o JPG, hasta 10 MB cada una."></sami-file-upload>
              </div>
              <div class="sami-vstack sami-gap-2 sami-min-w-0"><span class="sami-field__label">Así se ve en la tienda</span><sami-image-zoom id="pe-zoom" label="Fotos de ${esc(p.name)}"></sami-image-zoom></div>
            </div>
            <sami-modal id="pe-crop-modal" heading="Recortar foto" description="Elige la zona que se verá en la tienda." size="lg">
              <sami-image-cropper id="pe-crop" aspect="1:1" aspects="1:1,4:5" output-width="1200" height="380px" alt="Foto subida"></sami-image-cropper>
              <div slot="footer" style="display: contents"><sami-button id="pe-crop-skip" variant="ghost" label="Usar sin recortar"></sami-button><sami-button id="pe-crop-cancel" label="Descartar"></sami-button><sami-button id="pe-crop-ok" variant="primary" icon="crop" label="Usar recorte"></sami-button></div>
            </sami-modal>`,
          )}
          ${panel(
            'Variantes',
            'Combinaciones de talla y color con su propio stock.',
            `<div class="sami-grid-fit sami-mb-4">
              <sami-chips-input id="pe-sizes" type="text" label="Tallas" hint="Pulsa Enter para añadir"></sami-chips-input>
              <sami-color-picker id="pe-color" label="Color principal" value="#2f6bea"></sami-color-picker>
            </div>
            <sami-data-table id="pe-variants" caption="Variantes" searchable="false" page-size="6" density="compact"></sami-data-table>`,
          )}
          <sami-collapse label="Búsqueda y redes (SEO)" class="sami-panel sami-d-block">
            <div class="sami-vstack sami-gap-4">
              <sami-text-field id="pe-seo-t" label="Título para buscadores" value="Mochila urbana 22 L impermeable | Casa Norte" hint="Hasta 60 caracteres."></sami-text-field>
              <sami-textarea id="pe-seo-d" label="Descripción para buscadores" maxlength="160" value="Mochila de 22 L con compartimento para portátil, bolsillo oculto y tela resistente al agua. Envío en 48 h."></sami-textarea>
              <sami-text-field id="pe-slug" label="URL" prefix-text="casanorte.example/p/" value="mochila-urbana-22-l"></sami-text-field>
            </div>
          </sami-collapse>
        </div>
        <div class="sami-g-col-12 sami-g-col-xl-4 sami-vstack sami-gap-4 sami-min-w-0">
          ${panel(
            'Estado',
            '',
            `<sami-segmented id="pe-state" label="Estado" value="active" block></sami-segmented>
            <div id="pe-when" class="sami-vstack sami-gap-4" hidden>
              <sami-date-picker id="pe-date" label="Publicar el" min="2026-12-12"></sami-date-picker>
              <sami-time-picker id="pe-time" label="A las" step="30" value="09:00"></sami-time-picker>
            </div>
            <p class="sami-text-muted sami-mt-4" id="pe-state-note">Visible en la tienda y en la app.</p>`,
          )}
          ${panel(
            'Precio',
            '',
            `<div class="sami-vstack sami-gap-4">
              <sami-text-field id="pe-price" label="Precio" type="number" prefix-text="US$" value="${p.price}"></sami-text-field>
              <sami-text-field id="pe-compare" label="Precio anterior" type="number" prefix-text="US$" hint="Se muestra tachado si es mayor que el precio."></sami-text-field>
              <sami-text-field id="pe-cost" label="Coste" type="number" prefix-text="US$" value="41"></sami-text-field>
              <p class="sami-m-0 sami-px-3 sami-py-2 sami-rounded-md sami-bg-surface-2 sami-text-ink-2 sami-small" id="pe-margin" aria-live="polite"></p>
            </div>`,
          )}
          ${panel(
            'Organización',
            '',
            `<div class="sami-vstack sami-gap-4">
              <sami-combobox id="pe-cat" label="Categoría" value="Accesorios" clearable></sami-combobox>
              <sami-select id="pe-vendor" label="Proveedor" value="andes"></sami-select>
              <sami-chips-input id="pe-tags" type="text" label="Etiquetas" hint="Ayudan a encontrar el producto en la tienda."></sami-chips-input>
            </div>`,
          )}
          ${panel(
            'Inventario',
            '',
            `<div class="sami-vstack sami-gap-4">
              <sami-text-field id="pe-sku" label="SKU" value="${p.sku}"></sami-text-field>
              <sami-switch id="pe-track" label="Llevar el control del stock" checked></sami-switch>
              <sami-checkbox id="pe-oversell" label="Seguir vendiendo sin stock" hint="Los pedidos quedarán como «Reserva»."></sami-checkbox>
            </div>`,
          )}
        </div>
      </div>`,
    init(root) {
      const photos = shots(p).map((g, i) => ({ id: `i${i + 1}`, src: g.src, alt: g.alt, label: ['Portada · frente', 'Detalle del acabado', 'En uso · mesa de trabajo', 'Otro color'][i], meta: '1200 × 1200' }));
      const syncPhotos = () => {
        $in(root, '#pe-imgs').items = photos.map(x => ({ id: x.id, label: x.label, icon: 'image', meta: x.meta }));
        $in(root, '#pe-zoom').images = photos.map(x => ({ src: x.src, alt: x.alt }));
      };
      syncPhotos();
      $in(root, '#pe-imgs').addEventListener('samiChange', ev => {
        const order = ev.detail.items.map(x => x.id);
        photos.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        $in(root, '#pe-zoom').images = photos.map(x => ({ src: x.src, alt: x.alt }));
        $in(root, '#pe-zoom').index = 0;
      });
      $in(root, '#pe-sizes').value = ['S', 'M', 'L'];
      $in(root, '#pe-color').swatches = ['#2f6bea', '#1f2937', '#178a4f', '#b0334f', '#c98a00'];
      $in(root, '#pe-tags').value = ['impermeable', 'portátil', 'viaje'];
      $in(root, '#pe-cat').options = CATS.map(c => ({ value: c, label: c }));
      $in(root, '#pe-vendor').options = [
        { value: 'andes', label: 'Andes Textil', description: 'Lima · entrega en 5 días' },
        { value: 'sur', label: 'Manufacturas del Sur', description: 'Arequipa · entrega en 8 días' },
        { value: 'import', label: 'Importación directa', description: 'Ningbo · entrega en 35 días' },
      ];
      $in(root, '#pe-state').options = [
        { value: 'draft', label: 'Borrador' },
        { value: 'active', label: 'Activo' },
        { value: 'scheduled', label: 'Programado' },
      ];
      const v = $in(root, '#pe-variants');
      v.columns = [
        { key: 'name', label: 'Variante' },
        { key: 'sku', label: 'SKU', hideBelow: 700 },
        { key: 'price', label: 'Precio', type: 'currency' },
        { key: 'stock', label: 'Stock', type: 'number' },
      ];
      const colorName = hex => ({ '#2f6bea': 'Azul', '#1f2937': 'Grafito', '#178a4f': 'Verde', '#b0334f': 'Granate', '#c98a00': 'Mostaza' }[String(hex).toLowerCase()] || hex);
      const variants = () => {
        const sizes = $in(root, '#pe-sizes').value || [];
        const color = colorName($in(root, '#pe-color').value);
        const price = Number($in(root, '#pe-price').value) || 0;
        v.rows = sizes.map((s, i) => ({ id: s, name: `${color} / ${s}`, sku: `ACC-1002-${s}`, price, stock: [12, 18, 6, 9, 4][i % 5] }));
      };
      const margin = () => {
        const price = Number($in(root, '#pe-price').value) || 0;
        const cost = Number($in(root, '#pe-cost').value) || 0;
        const f = window.sami.formatValue;
        $in(root, '#pe-margin').innerHTML = price
          ? `Margen <strong>${f(((price - cost) / price) * 100, 'percent')}</strong> · ganas <strong>${f(price - cost, 'currency')}</strong> por unidad`
          : 'Escribe el precio para calcular el margen.';
        const cmp = $in(root, '#pe-compare');
        cmp.error = cmp.value && Number(cmp.value) <= price ? 'Debe ser mayor que el precio para mostrarse tachado.' : undefined;
      };
      ['#pe-price', '#pe-cost', '#pe-compare'].forEach(s => $in(root, s).addEventListener('samiInput', () => (margin(), variants())));
      $in(root, '#pe-sizes').addEventListener('samiChange', variants);
      $in(root, '#pe-color').addEventListener('samiChange', variants);
      $in(root, '#pe-state').addEventListener('samiChange', ev => {
        $in(root, '#pe-when').hidden = ev.detail !== 'scheduled';
        $in(root, '#pe-state-note').textContent =
          ev.detail === 'draft' ? 'Solo lo ve tu equipo.' : ev.detail === 'scheduled' ? 'Se publicará solo en la fecha y hora elegidas (GMT-5).' : 'Visible en la tienda y en la app.';
      });
      // Cada foto subida pasa por el recortador (una tras otra)
      const queue = [];
      let current = null;
      const modal = $in(root, '#pe-crop-modal');
      const cropper = $in(root, '#pe-crop');
      const nextCrop = () => {
        if (current) URL.revokeObjectURL(current.url);
        current = queue.shift() || null;
        if (!current) return modal.close();
        cropper.src = current.url;
        modal.heading = `Recortar ${current.file.name}`;
        modal.show();
      };
      const addPhoto = (src, w, h, label) => {
        photos.push({ id: `u${Date.now()}${photos.length}`, src, alt: `${p.name}, ${label}`, label, meta: `${w} × ${h} · nueva` });
        syncPhotos();
      };
      $in(root, '#pe-upload').addEventListener('samiChange', ev => {
        const files = (ev.detail || []).filter(f => /^image\//.test(f.type));
        if (!files.length) return;
        files.forEach(file => queue.push({ file, url: URL.createObjectURL(file) }));
        $in(root, '#pe-upload').clear();
        if (!current) nextCrop();
      });
      let busy = false;
      $in(root, '#pe-crop-ok').addEventListener('click', async () => {
        // Se guarda la foto en curso: el recorte es asíncrono y no debe mezclarse con la siguiente
        const cur = current;
        if (busy || !cur) return;
        busy = true;
        try {
          const c = await cropper.getCanvas();
          const blob = c && (await new Promise(res => c.toBlob(res, 'image/jpeg', 0.88)));
          if (blob) {
            addPhoto(URL.createObjectURL(blob), c.width, c.height, cur.file.name);
            ok('Foto recortada y añadida', `${c.width} × ${c.height} px · ${Math.round(blob.size / 1024)} KB`);
          }
        } finally {
          busy = false;
        }
        if (current === cur) nextCrop();
      });
      $in(root, '#pe-crop-skip').addEventListener('click', () => {
        if (current) {
          const name = current.file.name;
          const img = new Image();
          const src = URL.createObjectURL(current.file);
          img.onload = () => addPhoto(src, img.naturalWidth, img.naturalHeight, name);
          img.src = src;
          info('Foto añadida sin recortar', name);
        }
        nextCrop();
      });
      $in(root, '#pe-crop-cancel').addEventListener('click', () => nextCrop());
      modal.addEventListener('samiClose', ev => {
        // samiClose burbujea: solo cuenta el del propio modal (no el de un tooltip de dentro)
        if (ev.target !== modal) return;
        // Cerrar con Esc o la X descarta el resto de la cola
        if (current) URL.revokeObjectURL(current.url);
        queue.splice(0).forEach(x => URL.revokeObjectURL(x.url));
        current = null;
      });
      $in(root, '#pe-save').addEventListener('click', () => {
        const n = $in(root, '#pe-name');
        n.error = (n.value || '').trim() ? undefined : 'Escribe el nombre del producto';
        if (n.error) {
          n.setFocus && n.setFocus();
          return fail('Revisa los campos marcados');
        }
        const state = $in(root, '#pe-state').value;
        if (state === 'scheduled' && !$in(root, '#pe-date').value) {
          $in(root, '#pe-date').error = 'Elige la fecha de publicación';
          return;
        }
        $in(root, '#pe-date').error = undefined;
        ok('Producto guardado', state === 'scheduled' ? `Se publicará el ${$in(root, '#pe-date').value} a las ${$in(root, '#pe-time').value}` : n.value);
      });
      margin();
      variants();
    },
  };
}

/* ========================================================== INVENTARIO */
const WAREHOUSES = ['Almacén Central', 'Lima Norte', 'Miraflores', 'Arequipa', 'Cusco', 'Trujillo', 'Piura', 'Chiclayo'];
function tiendaInventario() {
  const rows = [];
  PRODUCTS.filter(p => !p.draft).forEach((p, i) =>
    WAREHOUSES.slice(0, 3 + (i % 3)).forEach((w, k) => {
      const stock = p.stock === 0 ? 0 : Math.max(0, Math.round(p.stock / (k + 2)) - (i % 4));
      const min = 10 + (i % 3) * 5;
      rows.push({ id: `${p.id}-${k}`, name: p.name, sku: p.sku, wh: w, stock, min, state: stock === 0 ? 'Agotado' : stock < min ? 'Bajo mínimo' : 'Correcto' });
    }),
  );
  const low = rows.filter(r => r.state !== 'Correcto');
  return {
    html:
      header(
        'Inventario',
        'Stock por almacén y tienda. Se actualiza con cada pedido, devolución y ajuste.',
        `<sami-button icon="download" id="in-export" label="Exportar"></sami-button><sami-button variant="primary" icon="sliders" id="in-adjust" label="Ajustar stock"></sami-button>`,
      ) +
      `<sami-nav-overflow id="in-wh" label="Almacenes" value="all" variant="pill"></sami-nav-overflow>` +
      stats([
        { label: 'Unidades', value: num(rows.reduce((s, r) => s + r.stock, 0)), delta: -4.2, period: 'vs. semana anterior' },
        { label: 'Valor del inventario', value: '41,2 mil US$', delta: 2.8, period: 'a precio de coste' },
        { label: 'Bajo mínimo', value: String(low.filter(r => r.state === 'Bajo mínimo').length), invert: true, delta: 3, suffix: '', period: 'vs. semana anterior' },
        { label: 'Agotados', value: String(low.filter(r => r.state === 'Agotado').length), invert: true, delta: 1, suffix: '', period: 'vs. semana anterior' },
      ]) +
      `<sami-alert tone="warning" heading="${low.length} existencias por debajo del mínimo">Repón antes del 18 de diciembre para llegar a la campaña de Navidad.<sami-button slot="actions" size="sm" id="in-reorder" label="Crear orden de compra"></sami-button></sami-alert>` +
      grid(
        panel('Existencias', '', table({ id: 'in-table', caption: 'Existencias por almacén', columns: [], rows: [], pageSize: 10, placeholder: 'Buscar producto o SKU' }), 8),
        panel(
          'Ocupación de almacenes',
          'Capacidad usada de cada almacén.',
          `<div class="sami-vstack sami-gap-4">${WAREHOUSES.slice(0, 6)
            .map((w, i) => {
              const v = [82, 64, 91, 47, 35, 58][i];
              return `<sami-progress label="${esc(w)}" value="${v}" tone="${v > 88 ? 'danger' : v > 75 ? 'warning' : 'accent'}" value-text="${v} % ocupado"></sami-progress>`;
            })
            .join('')}</div>`,
          4,
        ),
      ) +
      drawer(
        'in-drawer',
        'Ajustar stock',
        `<div class="sami-vstack sami-gap-4">
          <sami-select id="in-a-prod" label="Producto" placeholder="Elige un producto"></sami-select>
          <sami-select id="in-a-wh" label="Almacén" value="Almacén Central"></sami-select>
          <sami-radio-group id="in-a-why" label="Motivo" value="count"></sami-radio-group>
          <sami-text-field id="in-a-qty" label="Cantidad" type="number" hint="Usa un número negativo para restar."></sami-text-field>
          <sami-textarea id="in-a-note" label="Nota" placeholder="Opcional"></sami-textarea>
        </div>`,
        `<div slot="footer" style="display: contents"><sami-button id="in-a-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="in-a-save" label="Guardar ajuste"></sami-button></div>`,
      ),
    init(root) {
      const nav = $in(root, '#in-wh');
      nav.items = [{ id: 'all', label: 'Todos', count: rows.length, keep: true }, ...WAREHOUSES.map(w => ({ id: w, label: w, count: rows.filter(r => r.wh === w).length }))];
      const t = $in(root, '#in-table');
      t.columns = [
        { key: 'name', label: 'Producto', sortable: true },
        { key: 'sku', label: 'SKU', hideBelow: 800 },
        { key: 'wh', label: 'Almacén', sortable: true, hideBelow: 600 },
        { key: 'stock', label: 'Stock', type: 'number', sortable: true },
        { key: 'min', label: 'Mínimo', type: 'number', hideBelow: 900 },
        { key: 'state', label: 'Estado', type: 'badge', tones: { Correcto: 'success', 'Bajo mínimo': 'warning', Agotado: 'danger' } },
      ];
      const show = wh => (t.rows = wh === 'all' ? rows : rows.filter(r => r.wh === wh));
      show('all');
      nav.addEventListener('samiSelect', ev => {
        ev.preventDefault();
        nav.value = ev.detail.id;
        show(ev.detail.id);
      });
      const d = $in(root, '#in-drawer');
      $in(root, '#in-a-prod').options = PRODUCTS.filter(p => !p.draft).map(p => ({ value: p.id, label: p.name, description: `${p.sku} · ${p.stock} u. en total` }));
      $in(root, '#in-a-wh').options = WAREHOUSES;
      $in(root, '#in-a-why').options = [
        { value: 'count', label: 'Recuento', description: 'El stock real no coincide con el del sistema' },
        { value: 'receive', label: 'Recepción de mercadería' },
        { value: 'damage', label: 'Producto dañado o perdido' },
        { value: 'return', label: 'Devolución de cliente' },
      ];
      $in(root, '#in-adjust').addEventListener('click', () => d.show());
      $in(root, '#in-a-cancel').addEventListener('click', () => d.close());
      $in(root, '#in-a-save').addEventListener('click', () => {
        const prod = $in(root, '#in-a-prod');
        const qty = $in(root, '#in-a-qty');
        prod.error = prod.value ? undefined : 'Elige el producto';
        qty.error = Number(qty.value) ? undefined : 'Escribe una cantidad distinta de 0';
        if (prod.error || qty.error) return;
        const p = PRODUCTS.find(x => x.id === prod.value);
        d.close();
        ok('Stock ajustado', `${p.name}: ${Number(qty.value) > 0 ? '+' : ''}${qty.value} u. en ${$in(root, '#in-a-wh').value}`);
      });
      $in(root, '#in-export').addEventListener('click', () => ok('Inventario exportado', 'inventario.csv se descargó.'));
      $in(root, '#in-reorder').addEventListener('click', () => ok('Orden de compra creada', `${low.length} productos · borrador para Andes Textil`));
    },
  };
}

/* ============================================================ CHECKOUT */
/** Carrito compartido por la vitrina y el flujo de compra (dura lo que la pestaña abierta). */
const CART = [
  { ...PRODUCTS[1], qty: 1 },
  { ...PRODUCTS[6], qty: 2 },
  { ...PRODUCTS[0], qty: 1 },
];
const cartCount = () => CART.reduce((s, p) => s + p.qty, 0);
function addToCart(p) {
  const line = CART.find(x => x.id === p.id);
  if (line) line.qty = Math.min(9, line.qty + 1);
  else CART.push({ ...p, qty: 1 });
}

function tiendaCheckout() {
  const cart = CART;
  return {
    html:
      header('Flujo de compra', 'Así compra un cliente en Casa Norte: carrito, envío, pago y confirmación. Todo funciona: prueba el cupón NAVIDAD15.') +
      `<sami-stepper id="co-steps" clickable current="0"></sami-stepper>
      <div class="sami-grid sami-items-start sami-mt-5">
        <div class="sami-g-col-12 sami-g-col-lg-8 sami-vstack sami-gap-4 sami-min-w-0">
          <section class="sami-panel" data-step="0" aria-labelledby="co-h0">
            <h2 class="sami-panel__title sami-mb-4" id="co-h0">Tu carrito</h2>
            <ul class="sami-list-unstyled sami-m-0 sami-divide-y sami-border-bottom" id="co-cart"></ul>
            <form class="sami-input-group sami-mt-4" style="max-width: 420px" id="co-coupon" novalidate>
              <sami-text-field id="co-code" class="sami-input-group__grow" label="Cupón de descuento" hide-label icon="tag" placeholder="Cupón de descuento"></sami-text-field>
              <sami-button type="submit" label="Aplicar"></sami-button>
            </form>
          </section>
          <section class="sami-panel" data-step="1" hidden aria-labelledby="co-h1">
            <h2 class="sami-panel__title sami-mb-4" id="co-h1">Envío</h2>
            <div class="sami-grid-fit sami-mb-4">
              <sami-text-field id="co-name" label="Nombre y apellidos" required autocomplete="name" value="Ana Torres"></sami-text-field>
              <sami-text-field id="co-phone" label="Teléfono" type="tel" prefix-text="+51" autocomplete="tel" required></sami-text-field>
              <sami-text-field id="co-addr" label="Dirección" required autocomplete="street-address" placeholder="Calle, número, piso"></sami-text-field>
              <sami-select id="co-district" label="Distrito" placeholder="Elige el distrito" required></sami-select>
            </div>
            <sami-radio-group id="co-ship" label="Método de envío" value="std"></sami-radio-group>
            <div class="sami-grid-fit sami-mb-4 sami-mt-4" id="co-slot">
              <sami-date-picker id="co-date" label="Día de entrega" min="2026-12-14" max="2026-12-31" value="2026-12-15"></sami-date-picker>
              <sami-time-picker id="co-time" label="Franja (desde)" min="09:00" max="20:00" step="60" value="10:00" hint="Te llamamos 30 min antes."></sami-time-picker>
            </div>
          </section>
          <section class="sami-panel" data-step="2" hidden aria-labelledby="co-h2">
            <h2 class="sami-panel__title sami-mb-4" id="co-h2">Pago</h2>
            <sami-segmented id="co-pay" label="Forma de pago" value="card" block></sami-segmented>
            <div id="co-card" class="sami-grid-fit sami-mb-4 sami-mt-4">
              <sami-text-field id="co-cc" label="Número de tarjeta" autocomplete="cc-number" placeholder="4111 1111 1111 1111" icon="credit-card"></sami-text-field>
              <sami-text-field id="co-exp" label="Vence" placeholder="MM/AA" autocomplete="cc-exp"></sami-text-field>
              <sami-text-field id="co-cvc" label="CVC" autocomplete="cc-csc"></sami-text-field>
            </div>
            <div id="co-wallet" class="sami-mt-4" hidden><sami-alert tone="info" heading="Paga con tu billetera">Al confirmar te enviaremos una notificación a tu teléfono para aprobar el pago.</sami-alert></div>
            <div id="co-bank" class="sami-mt-4" hidden>${dl([
              ['Banco', 'Banco Andino'],
              ['Cuenta', '<code id="co-acc">191-2459876-0-12</code> <sami-copy-button size="sm" variant="ghost" icon-only target="#co-acc" label="Copiar la cuenta"></sami-copy-button>'],
              ['Titular', 'Casa Norte SAC'],
            ])}</div>
            <sami-checkbox id="co-terms" class="sami-mt-4" label="Acepto los términos y la política de devoluciones" required></sami-checkbox>
          </section>
          <section class="sami-panel" data-step="3" hidden aria-labelledby="co-h3">
            <sami-empty-state icon="check-circle" heading="¡Gracias por tu compra!" description="Te enviamos la confirmación a ana.torres@nortelabs.example.">
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2"><span>Pedido <strong id="co-order">#4822</strong></span><sami-copy-button size="sm" target="#co-order" label="Copiar número"></sami-copy-button><sami-button id="co-again" variant="primary" label="Seguir comprando"></sami-button></div>
            </sami-empty-state>
            <sami-timeline class="sami-d-block sami-mx-auto sami-mt-4" style="max-width: 420px" items="${j([
              { title: 'Pedido recibido', description: 'Ahora mismo', tone: 'success', icon: 'check' },
              { title: 'En preparación', description: 'Hoy antes de las 18:00', icon: 'package' },
              { title: 'En camino', description: 'Te avisamos por WhatsApp', icon: 'truck' },
              { title: 'Entregado', description: 'El día y la franja que elegiste', icon: 'home' },
            ])}"></sami-timeline>
          </section>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-between" id="co-nav">
            <sami-button id="co-back" variant="ghost" icon="chevron-left" label="Atrás" disabled></sami-button>
            <sami-button id="co-next" variant="primary" label="Continuar con el envío"></sami-button>
          </div>
        </div>
        <aside class="sami-g-col-12 sami-g-col-lg-4 sami-panel sami-sticky-top sami-min-w-0" style="top: calc(var(--sami-topbar-height, 60px) + var(--sami-space-4)); z-index: 1" aria-labelledby="co-sum-h">
          <h2 class="sami-panel__title sami-mb-4" id="co-sum-h">Resumen</h2>
          <dl class="sami-dl sami-tabular-nums sami-mb-4" id="co-sum"></dl>
          <p class="sami-hstack sami-gap-2 sami-m-0 sami-text-muted sami-fs-xs"><sami-icon name="shield" size="14"></sami-icon> Pago seguro · devoluciones gratis en 30 días</p>
        </aside>
      </div>
      <sami-modal id="co-otp-modal" heading="Confirma el pago" description="Tu banco envió un código por SMS al +51 ••• ••• 482." size="sm">
        <div class="sami-hstack sami-justify-center">
          <sami-otp-input id="co-otp" label="Código de 6 dígitos" length="6" hint="Prueba con 123456"></sami-otp-input>
        </div>
        <div slot="footer" style="display: contents"><sami-button id="co-otp-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="co-otp-ok" label="Confirmar"></sami-button></div>
      </sami-modal>
      <div class="sami-pos-fixed sami-inset-0 sami-z-modal sami-place-items-center" style="display: grid; background: color-mix(in oklab, var(--sami-bg) 70%, transparent)" id="co-paying" hidden role="status"><sami-spinner size="lg" label="Procesando el pago" show-label></sami-spinner></div>`,
    init(root) {
      const steps = $in(root, '#co-steps');
      steps.steps = [
        { label: 'Carrito', description: 'Revisa tus productos' },
        { label: 'Envío', description: 'Dirección y entrega' },
        { label: 'Pago', description: 'Tarjeta o billetera' },
        { label: 'Listo', description: 'Confirmación' },
      ];
      let step = 0;
      let discount = 0;
      const shipCost = { std: 6, express: 12, pickup: 0 };
      $in(root, '#co-district').options = ['Miraflores', 'San Isidro', 'Barranco', 'Surco', 'La Molina', 'San Borja', 'Jesús María', 'Lince'];
      $in(root, '#co-ship').options = [
        { value: 'std', label: 'Estándar · 6 US$', description: 'Entrega en 2 a 3 días' },
        { value: 'express', label: 'Express · 12 US$', description: 'Entrega mañana en la franja que elijas' },
        { value: 'pickup', label: 'Recojo en tienda · gratis', description: 'Casa Norte Miraflores, desde mañana a las 11:00' },
      ];
      $in(root, '#co-pay').options = [
        { value: 'card', label: 'Tarjeta', icon: 'credit-card' },
        { value: 'wallet', label: 'Billetera', icon: 'wallet' },
        { value: 'bank', label: 'Transferencia', icon: 'briefcase' },
      ];
      const fmt = v => window.sami.formatValue(v, 'currency', { maximumFractionDigits: 2 });
      const renderCart = () => {
        $in(root, '#co-cart').innerHTML = cart.length
          ? cart
              .map(
                (p, i) => `<li class="sami-hstack sami-items-start sami-gap-3 sami-py-3">
                <img class="sami-rounded-md" src="${p.img}" alt="" width="64" height="64" />
                <div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-3 sami-flex-grow-1 sami-min-w-0">
                  <div class="sami-vstack sami-gap-0 sami-min-w-0"><strong>${esc(p.name)}</strong><span class="sami-text-muted sami-fs-sm">${esc(p.cat)} · ${money(p.price)}</span></div>
                  <div class="sami-hstack sami-gap-3 sami-ms-auto">
                    <sami-text-field style="inline-size: 76px" size="sm" type="number" min="1" max="9" label="Cantidad de ${esc(p.name)}" hide-label value="${p.qty}" data-i="${i}"></sami-text-field>
                    <strong class="sami-text-end sami-tabular-nums" style="min-inline-size: 80px" data-line-total>${fmt(p.price * p.qty)}</strong>
                    <sami-tooltip text="Quitar del carrito"><sami-close-button size="sm" label="Quitar ${esc(p.name)}" data-rm="${i}"></sami-close-button></sami-tooltip>
                  </div>
                </div>
              </li>`,
              )
              .join('')
          : `<li><sami-empty-state icon="shopping-cart" heading="Tu carrito está vacío" description="Vuelve a la vitrina para añadir productos."><sami-button href="#/tienda/vitrina" label="Ir a la vitrina"></sami-button></sami-empty-state></li>`;
        summary();
      };
      const summary = () => {
        const sub = cart.reduce((s, p) => s + p.price * p.qty, 0);
        const ship = step >= 1 ? shipCost[$in(root, '#co-ship').value] : null;
        const off = Math.round(sub * discount * 100) / 100;
        const total = sub - off + (ship || 0);
        const n = cart.reduce((s, p) => s + p.qty, 0);
        $in(root, '#co-sum').innerHTML =
          `<dt>Productos (${n})</dt><dd>${fmt(sub)}</dd>` +
          (discount ? `<dt>Cupón NAVIDAD15</dt><dd class="sami-text-success">−${fmt(off)}</dd>` : '') +
          summaryRows([
            ['Envío', ship === null ? '<span class="sami-text-muted">Se calcula después</span>' : ship ? fmt(ship) : 'Gratis'],
            ['Total', fmt(total)],
          ]);
        $in(root, '#co-next').disabled = !cart.length;
      };
      const labels = ['Continuar con el envío', 'Continuar con el pago', 'Pagar', ''];
      const go = n => {
        step = n;
        steps.current = n;
        root.querySelectorAll('[data-step]').forEach(s => (s.hidden = Number(s.dataset.step) !== n));
        $in(root, '#co-nav').hidden = n === 3;
        $in(root, '#co-back').disabled = n === 0;
        $in(root, '#co-next').label = labels[n];
        summary();
        const h = $in(root, `#co-h${n}`);
        if (h) {
          h.setAttribute('tabindex', '-1');
          h.focus({ preventScroll: false });
        }
      };
      const validShipping = () => {
        const req = ['#co-name', '#co-phone', '#co-addr'].map(s => $in(root, s));
        req.forEach(f => (f.error = (f.value || '').trim() ? undefined : 'Este dato es obligatorio'));
        const d = $in(root, '#co-district');
        d.error = d.value ? undefined : 'Elige el distrito';
        const bad = [...req, d].find(f => f.error);
        if (bad) bad.setFocus && bad.setFocus();
        return !bad;
      };
      root.addEventListener('samiInput', ev => {
        const i = ev.target.dataset && ev.target.dataset.i;
        if (i === undefined) return;
        cart[i].qty = Math.max(1, Math.min(9, Number(ev.detail) || 1));
        ev.target.closest('li').querySelector('[data-line-total]').textContent = fmt(cart[i].price * cart[i].qty);
        summary();
      });
      root.addEventListener('click', ev => {
        const rm = ev.target.closest && ev.target.closest('[data-rm]');
        if (!rm) return;
        const [p] = cart.splice(Number(rm.dataset.rm), 1);
        renderCart();
        info('Producto quitado', p.name);
      });
      $in(root, '#co-coupon').addEventListener('submit', ev => {
        ev.preventDefault();
        const f = $in(root, '#co-code');
        const code = (f.value || '').trim().toUpperCase();
        if (code === 'NAVIDAD15') {
          discount = 0.15;
          f.error = undefined;
          f.hint = 'Cupón aplicado: 15 % de descuento.';
          summary();
          ok('Cupón aplicado', '15 % de descuento');
        } else {
          f.error = code ? `El cupón «${code}» no existe o ya venció.` : 'Escribe un cupón.';
        }
      });
      $in(root, '#co-ship').addEventListener('samiChange', ev => {
        $in(root, '#co-slot').hidden = ev.detail === 'pickup';
        $in(root, '#co-time').disabled = ev.detail === 'std';
        summary();
      });
      $in(root, '#co-pay').addEventListener('samiChange', ev => {
        $in(root, '#co-card').hidden = ev.detail !== 'card';
        $in(root, '#co-wallet').hidden = ev.detail !== 'wallet';
        $in(root, '#co-bank').hidden = ev.detail !== 'bank';
      });
      steps.addEventListener('samiStepClick', ev => {
        if (ev.detail < step && step < 3) go(ev.detail);
      });
      $in(root, '#co-back').addEventListener('click', () => step > 0 && go(step - 1));
      const modal = $in(root, '#co-otp-modal');
      const pay = () => {
        const paying = $in(root, '#co-paying');
        paying.hidden = false;
        setTimeout(() => {
          paying.hidden = true;
          if ($in(root, '#co-pay').value === 'card') {
            modal.show();
            // el foco va al código: es lo único que hay que hacer en el diálogo
            setTimeout(() => $in(root, '#co-otp').setFocus(), 120);
          }
          else finish();
        }, 1400);
      };
      const finish = () => {
        modal.close();
        go(3);
        ok('Pago confirmado', 'Pedido #4822');
        // Pedido hecho: el carrito queda vacío para la próxima visita a la vitrina
        CART.splice(0);
      };
      $in(root, '#co-next').addEventListener('click', () => {
        if (step === 0) go(1);
        else if (step === 1) validShipping() && go(2);
        else if (step === 2) {
          const terms = $in(root, '#co-terms');
          terms.error = terms.checked ? undefined : 'Acepta los términos para continuar';
          if (!terms.error) pay();
        }
      });
      $in(root, '#co-otp-cancel').addEventListener('click', () => modal.close());
      $in(root, '#co-otp-ok').addEventListener('click', () => {
        const o = $in(root, '#co-otp');
        if (o.value === '123456') finish();
        else o.error = 'El código no es correcto. Prueba con 123456.';
      });
      $in(root, '#co-otp').addEventListener('samiComplete', ev => {
        if (ev.detail === '123456') finish();
      });
      $in(root, '#co-again').addEventListener('click', () => (location.hash = '#/tienda/vitrina'));
      renderCart();
      go(0);
      // el primer paso no roba el foco al llegar a la página
      document.activeElement && document.activeElement.id === 'co-h0' && document.activeElement.blur();
    },
  };
}

/* ========================================================= PROMOCIONES */
const COUPONS = [
  { code: 'NAVIDAD15', title: '15 % en toda la tienda', from: '2026-12-01', to: '2026-12-26', used: 214, limit: 500, active: true, kind: 'percent' },
  { code: 'ENVIOGRATIS', title: 'Envío gratis desde 50 US$', from: '2026-11-15', to: '2027-01-15', used: 612, limit: 0, active: true, kind: 'shipping' },
  { code: 'BIENVENIDA10', title: '10 US$ en la primera compra', from: '2026-01-01', to: '2026-12-31', used: 1288, limit: 2000, active: true, kind: 'amount' },
  { code: 'CYBER30', title: '30 % en tecnología', from: '2026-11-27', to: '2026-11-30', used: 300, limit: 300, active: false, kind: 'percent' },
];
function tiendaPromociones() {
  const icon = { percent: 'percent', amount: 'tag', shipping: 'truck' };
  const card = (c, i) => {
    const pct = c.limit ? Math.round((c.used / c.limit) * 100) : 0;
    return `<article class="sami-panel sami-vstack sami-gap-2${c.active ? '' : ' sami-panel--muted'}" data-i="${i}">
      <div class="sami-hstack sami-gap-2">
        <span class="sami-d-inline-flex sami-rounded-md sami-bg-accent-soft sami-text-accent" style="inline-size: 36px; block-size: 36px; justify-content: center; align-items: center"><sami-icon name="${icon[c.kind]}" size="18"></sami-icon></span>
        <div class="sami-hstack sami-gap-1"><code class="sami-code sami-fw-semibold">${esc(c.code)}</code><sami-copy-button size="sm" variant="ghost" icon-only text="${esc(c.code)}" label="Copiar ${esc(c.code)}"></sami-copy-button></div>
        <sami-popover class="sami-ms-auto" label="Acciones de ${esc(c.code)}">
          <sami-button slot="trigger" size="sm" variant="ghost" icon-only icon="more-horizontal" label="Acciones de ${esc(c.code)}"></sami-button>
          <sami-menu-item icon="pencil" data-act="edit">Editar</sami-menu-item>
          <sami-menu-item icon="copy" data-act="dup">Duplicar</sami-menu-item>
          <div class="sami-menu-separator" role="separator"></div>
          <sami-menu-item icon="trash" tone="danger" data-act="del">Eliminar</sami-menu-item>
        </sami-popover>
      </div>
      <h3 class="sami-panel__title">${esc(c.title)}</h3>
      <p class="sami-text-muted sami-m-0">${esc(c.from.split('-').reverse().join('/'))} – ${esc(c.to.split('-').reverse().join('/'))}</p>
      ${
        c.limit
          ? `<sami-progress label="Usos" value="${c.used}" max="${c.limit}" tone="${pct >= 100 ? 'danger' : pct > 80 ? 'warning' : 'accent'}" value-text="${num(c.used)} de ${num(c.limit)}"></sami-progress>`
          : `<p class="sami-text-muted sami-m-0"><strong class="sami-text-ink">${num(c.used)}</strong> usos · sin límite</p>`
      }
      <div class="sami-panel__foot"><sami-switch label="Activa" ${c.active ? 'checked' : ''} data-sw="${i}"></sami-switch></div>
    </article>`;
  };
  return {
    html:
      header('Promociones', 'Cupones y descuentos de Casa Norte. Copia un código para compartirlo o desactívalo sin borrarlo.', `<sami-button variant="primary" icon="plus" id="pr-new" label="Nueva promoción"></sami-button>`) +
      `<sami-tabs id="pr-tabs" label="Filtrar promociones" value="all"></sami-tabs>
      <div class="sami-grid-fit sami-mt-4" style="--sami-min: 280px" id="pr-list"></div>` +
      drawer(
        'pr-drawer',
        'Nueva promoción',
        `<div class="sami-vstack sami-gap-4">
          <sami-text-field id="pr-code" label="Código" required placeholder="VERANO20" hint="Solo letras y números, sin espacios."></sami-text-field>
          <sami-text-field id="pr-title" label="Descripción" required placeholder="20 % en accesorios"></sami-text-field>
          ${labeled('Tipo', `<sami-segmented id="pr-kind" label="Tipo de descuento" value="percent" block></sami-segmented>`)}
          <div id="pr-pct-wrap"><sami-range id="pr-pct" label="Descuento" min="5" max="70" step="5" value="20" suffix=" %"></sami-range></div>
          <sami-date-picker id="pr-dates" label="Vigencia" range min="2026-12-12" required></sami-date-picker>
          <sami-chip-group id="pr-cats" label="Aplica a" show-label multiple></sami-chip-group>
          <sami-text-field id="pr-limit" label="Límite de usos" type="number" min="0" hint="Déjalo vacío para no limitar."></sami-text-field>
          <sami-checkbox id="pr-first" label="Solo en la primera compra"></sami-checkbox>
        </div>`,
        `<div slot="footer" style="display: contents"><sami-button id="pr-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="pr-save" label="Crear promoción"></sami-button></div>`,
      ),
    init(root) {
      const list = COUPONS.map(c => ({ ...c }));
      let filter = 'all';
      const tabs = $in(root, '#pr-tabs');
      const counts = () => [
        { value: 'all', label: 'Todas', badge: list.length },
        { value: 'on', label: 'Activas', badge: list.filter(c => c.active).length },
        { value: 'off', label: 'Inactivas', badge: list.filter(c => !c.active).length },
      ];
      const render = () => {
        tabs.items = counts();
        $in(root, '#pr-list').innerHTML = list
          .map((c, i) => [c, i])
          .filter(([c]) => filter === 'all' || (filter === 'on' ? c.active : !c.active))
          .map(([c, i]) => card(c, i))
          .join('');
      };
      tabs.addEventListener('samiChange', ev => {
        filter = ev.detail;
        render();
      });
      root.addEventListener('samiChange', ev => {
        const i = ev.target.dataset && ev.target.dataset.sw;
        if (i === undefined) return;
        list[i].active = ev.detail;
        render();
        info(ev.detail ? 'Promoción activada' : 'Promoción desactivada', list[i].code);
      });
      root.addEventListener('samiSelect', async ev => {
        const act = ev.target.dataset && ev.target.dataset.act;
        if (!act) return;
        const i = Number(ev.target.closest('[data-i]').dataset.i);
        const c = list[i];
        if (act === 'del') {
          const yes = await window.sami.confirm({ title: `¿Eliminar ${c.code}?`, message: 'Los clientes ya no podrán usarlo. Los pedidos con este cupón no cambian.', confirmLabel: 'Eliminar', tone: 'danger' });
          if (!yes) return;
          list.splice(i, 1);
          render();
          ok('Promoción eliminada', c.code);
        } else if (act === 'dup') {
          list.splice(i + 1, 0, { ...c, code: `${c.code}-2`, used: 0, active: false });
          render();
          ok('Promoción duplicada', `${c.code}-2 · inactiva`);
        } else info(`Editar ${c.code}`, 'En una app real abre el formulario con sus datos.');
      });
      const d = $in(root, '#pr-drawer');
      $in(root, '#pr-kind').options = [
        { value: 'percent', label: 'Porcentaje' },
        { value: 'amount', label: 'Importe' },
        { value: 'shipping', label: 'Envío gratis' },
      ];
      $in(root, '#pr-cats').options = ['Toda la tienda', ...CATS];
      $in(root, '#pr-cats').value = ['Toda la tienda'];
      $in(root, '#pr-kind').addEventListener('samiChange', ev => ($in(root, '#pr-pct-wrap').hidden = ev.detail !== 'percent'));
      $in(root, '#pr-code').addEventListener('samiInput', ev => {
        const v = String(ev.detail || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (v !== ev.detail) ev.target.value = v;
      });
      $in(root, '#pr-new').addEventListener('click', () => d.show());
      $in(root, '#pr-cancel').addEventListener('click', () => d.close());
      $in(root, '#pr-save').addEventListener('click', () => {
        const code = $in(root, '#pr-code');
        const title = $in(root, '#pr-title');
        const dates = $in(root, '#pr-dates');
        code.error = !code.value ? 'Escribe un código' : list.some(c => c.code === code.value) ? 'Ya existe una promoción con ese código' : undefined;
        title.error = title.value ? undefined : 'Describe la promoción';
        dates.error = dates.value && dates.value.includes('/') ? undefined : 'Elige las fechas de inicio y fin';
        if (code.error || title.error || dates.error) return;
        const [from, to] = dates.value.split('/');
        list.unshift({ code: code.value, title: title.value, from, to, used: 0, limit: Number($in(root, '#pr-limit').value) || 0, active: true, kind: $in(root, '#pr-kind').value });
        render();
        d.close();
        ok('Promoción creada', code.value);
      });
      render();
    },
  };
}

/* ============================================================ RESEÑAS */
const REVIEWS = [
  { who: 'Lucía Paredes', p: 0, stars: 5, h: 3, text: 'La taza es preciosa y llegó en dos días. El esmalte es más bonito en persona.', helpful: 12, photo: true },
  { who: 'Diego Ramos', p: 1, stars: 4, h: 20, text: 'Muy cómoda y cabe mi portátil de 15″. Le falta un bolsillo lateral para la botella.', helpful: 8 },
  { who: 'Camila Rojas', p: 2, stars: 2, h: 30, text: 'Suenan bien, pero la batería dura menos de lo que dice la ficha. Pedí el cambio.', helpful: 15, open: true },
  { who: 'Mateo Quispe', p: 6, stars: 5, h: 52, text: 'Mantiene el café caliente toda la mañana. Ya compré otra para regalar.', helpful: 21, photo: true },
  { who: 'Valeria Soto', p: 3, stars: 5, h: 75, text: 'Luz cálida perfecta para trabajar de noche. Muy fácil de montar.', helpful: 5 },
  { who: 'Andrés Villca', p: 4, stars: 3, h: 98, text: 'Buen diseño, pero tallan pequeño. Pide una talla más.', helpful: 19, open: true },
  { who: 'Sofía Medina', p: 5, stars: 5, h: 130, text: 'La planta llegó sana y muy bien embalada. ¡Gracias!', helpful: 9, photo: true },
  { who: 'Tomás Huamán', p: 7, stars: 4, h: 170, text: 'Papel grueso, no traspasa la tinta. La tapa se raya un poco.', helpful: 3 },
];
function tiendaResenas() {
  const dist = [5, 4, 3, 2, 1].map(s => [s, [312, 121, 44, 18, 11][5 - s]]);
  const total = dist.reduce((s, [, n]) => s + n, 0);
  const avg = dist.reduce((s, [st, n]) => s + st * n, 0) / total;
  return {
    html:
      header('Reseñas', 'Lo que opinan tus clientes. Responde las negativas primero: una respuesta rápida recupera a la mitad de ellos.') +
      `<div class="sami-grid sami-items-start">
        <aside class="sami-g-col-12 sami-g-col-lg-4 sami-g-col-xl-3 sami-panel sami-text-center sami-min-w-0">
          <p class="sami-display-3 sami-fw-bold sami-tabular-nums sami-m-0">${String(avg.toFixed(1)).replace('.', ',')}</p>
          <sami-rating value="${Math.round(avg * 2) / 2}" precision="0.5" readonly label="Valoración media"></sami-rating>
          <p class="sami-text-muted">${num(total)} reseñas</p>
          <div class="sami-vstack sami-gap-4 sami-mt-4 sami-text-start">${dist
            .map(([s, n]) => `<sami-progress size="sm" label="${s} estrella${s === 1 ? '' : 's'}" value="${n}" max="${total}" tone="${s >= 4 ? 'success' : s === 3 ? 'warning' : 'danger'}" value-text="${n}"></sami-progress>`)
            .join('')}</div>
        </aside>
        <div class="sami-g-col-12 sami-g-col-lg-8 sami-g-col-xl-9 sami-vstack sami-gap-4 sami-min-w-0">
          <div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-3">
            <sami-chip-group id="rv-filter" label="Filtrar reseñas" value="all"></sami-chip-group>
            <sami-select id="rv-sort" label="Ordenar" label-position="inline" value="recent"></sami-select>
          </div>
          <ul class="sami-list-unstyled sami-m-0 sami-vstack sami-gap-3" id="rv-list" aria-live="polite"></ul>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-center" id="rv-pages-wrap"><sami-pagination id="rv-pages" page-size="4"></sami-pagination></div>
        </div>
      </div>`,
    init(root) {
      const list = REVIEWS.map((r, i) => ({ ...r, id: i, replied: false, featured: false }));
      const st = { filter: 'all', sort: 'recent', page: 1 };
      $in(root, '#rv-filter').options = [
        { value: 'all', label: 'Todas' },
        { value: 'open', label: 'Sin responder' },
        { value: 'bad', label: '1–3 estrellas' },
        { value: 'photo', label: 'Con fotos' },
      ];
      $in(root, '#rv-sort').options = [
        { value: 'recent', label: 'Más recientes' },
        { value: 'helpful', label: 'Más útiles' },
        { value: 'low', label: 'Peor valoradas' },
      ];
      const rel = h => window.sami.relativeTime(new Date(Date.now() - h * 3600 * 1000));
      const render = () => {
        let rows = list.filter(r => (st.filter === 'all' ? true : st.filter === 'open' ? r.open && !r.replied : st.filter === 'bad' ? r.stars <= 3 : r.photo));
        rows.sort(st.sort === 'helpful' ? (a, b) => b.helpful - a.helpful : st.sort === 'low' ? (a, b) => a.stars - b.stars : (a, b) => a.h - b.h);
        const pg = $in(root, '#rv-pages');
        pg.total = rows.length;
        const pages = Math.max(1, Math.ceil(rows.length / 4));
        st.page = Math.min(st.page, pages);
        pg.page = st.page;
        $in(root, '#rv-pages-wrap').hidden = rows.length <= 4;
        rows = rows.slice((st.page - 1) * 4, st.page * 4);
        $in(root, '#rv-list').innerHTML = rows.length
          ? rows
              .map(r => {
                const p = PRODUCTS[r.p];
                return `<li class="sami-panel" data-r="${r.id}">
              <div class="sami-hstack sami-items-start sami-gap-3">
                <sami-avatar name="${esc(r.who)}" size="36" decorative></sami-avatar>
                <div><strong>${esc(r.who)}</strong><span class="sami-text-muted"> · ${rel(r.h)}</span><br /><sami-rating value="${r.stars}" readonly size="sm" label="${r.stars} de 5"></sami-rating></div>
                ${r.open && !r.replied ? `<sami-badge class="sami-ms-auto" tone="warning" dot>Sin responder</sami-badge>` : r.replied ? `<sami-badge class="sami-ms-auto" tone="success" dot>Respondida</sami-badge>` : ''}
              </div>
              <p class="sami-mt-3 sami-mb-2 sami-text-ink-2">${esc(r.text)}</p>
              <p class="sami-hstack sami-gap-2 sami-mt-0 sami-mb-3 sami-text-muted sami-fs-sm"><img class="sami-rounded-sm" src="${p.img}" alt="" width="28" height="28" />${esc(p.name)}${r.photo ? ' · <sami-icon name="image" size="14"></sami-icon> con fotos' : ''}</p>
              ${r.replied ? `<blockquote class="sami-blockquote sami-mt-0 sami-mb-3 sami-fs-sm"><strong>Casa Norte</strong> respondió: ${esc(r.reply)}</blockquote>` : ''}
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
                <sami-toggle-button size="sm" icon="thumbs-up" label="Útil (${r.helpful})" data-help="${r.id}"></sami-toggle-button>
                <sami-toggle-button size="sm" icon="star" icon-pressed="star-filled" label="Destacar" label-pressed="Destacada" ${r.featured ? 'pressed' : ''} data-feat="${r.id}"></sami-toggle-button>
                ${r.replied ? '' : `<sami-button size="sm" variant="ghost" icon="message-square" data-reply="${r.id}" label="Responder"></sami-button>`}
              </div>
              <form class="sami-vstack sami-gap-2 sami-mt-3" data-form="${r.id}" hidden novalidate>
                <sami-textarea label="Tu respuesta" rows="3" maxlength="500" hint="Se publica con el nombre de la tienda."></sami-textarea>
                <div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-button type="submit" size="sm" variant="primary" label="Publicar respuesta"></sami-button><sami-button size="sm" variant="ghost" data-cancel="${r.id}" label="Cancelar"></sami-button></div>
              </form>
            </li>`;
              })
              .join('')
          : `<li><sami-empty-state icon="check-circle" heading="Nada por aquí" description="No hay reseñas con este filtro."></sami-empty-state></li>`;
      };
      $in(root, '#rv-filter').addEventListener('samiChange', ev => {
        st.filter = ev.detail || 'all';
        st.page = 1;
        render();
      });
      $in(root, '#rv-sort').addEventListener('samiChange', ev => {
        st.sort = ev.detail;
        render();
      });
      $in(root, '#rv-pages').addEventListener('samiPageChange', ev => {
        st.page = ev.detail;
        render();
      });
      root.addEventListener('click', ev => {
        const el = ev.target.closest && ev.target.closest('[data-reply],[data-cancel]');
        if (!el) return;
        const id = el.dataset.reply || el.dataset.cancel;
        const form = $in(root, `[data-form="${id}"]`);
        form.hidden = !!el.dataset.cancel;
        if (!form.hidden) requestAnimationFrame(() => form.querySelector('textarea') && form.querySelector('textarea').focus());
      });
      root.addEventListener('submit', ev => {
        const form = ev.target.closest('[data-form]');
        if (!form) return;
        ev.preventDefault();
        const ta = form.querySelector('sami-textarea');
        const text = (ta.value || '').trim();
        ta.error = text ? undefined : 'Escribe la respuesta';
        if (!text) return;
        const r = list[Number(form.dataset.form)];
        r.replied = true;
        r.reply = text;
        render();
        ok('Respuesta publicada', `Reseña de ${r.who}`);
      });
      root.addEventListener('samiChange', ev => {
        const ds = ev.target.dataset || {};
        if (ds.help !== undefined) {
          const r = list[Number(ds.help)];
          r.helpful += ev.detail ? 1 : -1;
          ev.target.label = `Útil (${r.helpful})`;
        } else if (ds.feat !== undefined) {
          list[Number(ds.feat)].featured = ev.detail;
          if (ev.detail) info('Reseña destacada', 'Aparecerá primero en la ficha del producto.');
        }
      });
      render();
    },
  };
}

/* ============================================================ VITRINA */
function tiendaVitrina() {
  const nav = [
    { label: 'Novedades', href: '#/tienda/vitrina', current: true },
    {
      label: 'Categorías',
      children: CATS.map(c => ({ label: c, href: '#/tienda/vitrina', icon: { Hogar: 'home', Accesorios: 'package', Tecnología: 'zap', Oficina: 'briefcase', Moda: 'tag' }[c] })),
    },
    { label: 'Ofertas', href: '#/tienda/vitrina' },
    { label: 'Tiendas', href: '#/sedes' },
  ];
  const slides = [
    ['Navidad en Casa Norte', '15 % en toda la tienda con NAVIDAD15', '#2f6bea', '#c7d8ff'],
    ['Envío gratis', 'En pedidos desde 50 US$ a todo el Perú', '#178a4f', '#c9f0d9'],
    ['Nuevos audífonos Pro', 'Sonido de estudio, 40 h de batería', '#5b2bb5', '#e2d6ff'],
  ];
  const featured = PRODUCTS.filter(p => !p.draft).slice(0, 8);
  return {
    html:
      header(
        'Vitrina online',
        'Vista previa de la tienda que ven tus clientes, hecha con los mismos componentes. Cambia a móvil para ver cómo se adapta.',
        `<sami-segmented id="vt-device" label="Dispositivo" value="desktop"></sami-segmented>`,
      ) +
      `<sami-preview-frame id="vt-frame" url="casanorte.example" label="Vista previa de la tienda" min-height="640">
        <sami-navbar id="vt-nav" brand="Casa Norte" brand-href="#/tienda/vitrina" label="Tienda" expand="md" translucent>
          <div slot="actions" style="display: contents">
            <sami-button variant="ghost" icon-only icon="search" label="Buscar en la tienda"></sami-button>
            <span class="sami-pos-relative sami-d-inline-flex"><sami-button variant="ghost" icon-only icon="shopping-cart" id="vt-cart-btn" href="#/tienda/checkout" label="Carrito, 0 productos"></sami-button><sami-badge class="sami-pos-absolute sami-top-0 sami-start-100 sami-translate-middle sami-pe-none" tone="danger" variant="solid" size="sm" id="vt-cart-badge" hidden aria-hidden="true"><span id="vt-cart-n">0</span></sami-badge></span>
          </div>
        </sami-navbar>
        <div class="sami-p-5" id="vt-body">
          <sami-carousel label="Destacados" autoplay="6000" loop peek="0">
            ${slides
              .map(
                ([t, s, c, bg]) => `<div class="sami-hstack sami-rounded-lg sami-py-6 sami-px-16" style="min-height: 220px; background: ${bg}; color: #0f1729"><div><p class="sami-eyebrow sami-m-0" style="color: ${c}">Casa Norte</p><h2 class="sami-heading-2 sami-my-1" style="color: ${c}">${esc(t)}</h2><p class="sami-mt-0 sami-mb-4">${esc(s)}</p><sami-button variant="primary" label="Comprar ahora"></sami-button></div></div>`,
              )
              .join('')}
          </sami-carousel>
          <div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-3 sami-mt-4">
            <h2 class="sami-section-title">Lo más vendido</h2>
            <sami-chip-group id="vt-cats" label="Categoría" value="all" size="sm"></sami-chip-group>
          </div>
          <div class="sami-grid-fit sami-mt-4" style="--sami-min: 220px" id="vt-grid"></div>
        </div>
        <sami-bottom-nav id="vt-bottom" always hidden label="Navegación de la tienda" active="#/tienda/vitrina"></sami-bottom-nav>
      </sami-preview-frame>`,
    init(root) {
      const n = $in(root, '#vt-nav');
      n.items = nav;
      const bottom = $in(root, '#vt-bottom');
      const setBottom = () =>
        (bottom.items = [
          { label: 'Inicio', icon: 'home', href: '#/tienda/vitrina' },
          { label: 'Buscar', icon: 'search', href: '#/tienda/vitrina/buscar' },
          { label: 'Carrito', icon: 'shopping-cart', href: '#/tienda/checkout', badge: cartCount() || undefined },
          { label: 'Cuenta', icon: 'user', href: '#/perfil' },
        ]);
      const setCount = () => {
        const count = cartCount();
        $in(root, '#vt-cart-badge').hidden = !count;
        $in(root, '#vt-cart-n').textContent = String(count);
        $in(root, '#vt-cart-btn').label = `Ir al carrito, ${count} producto${count === 1 ? '' : 's'}`;
        setBottom();
      };
      setCount();
      bottom.addEventListener('samiNavigate', ev => {
        if (ev.detail.href.indexOf('buscar') >= 0) {
          ev.preventDefault();
          info('Buscar', 'En la tienda real abre el buscador a pantalla completa.');
        }
      });
      $in(root, '#vt-cats').options = [{ value: 'all', label: 'Todo' }, ...CATS.map(c => ({ value: c, label: c }))];
      const render = cat => {
        $in(root, '#vt-grid').innerHTML = featured
          .filter(p => cat === 'all' || p.cat === cat)
          .map(p =>
            productCard(
              p,
              p.stock === 0
                ? `<sami-button class="sami-ms-auto" size="sm" variant="ghost" icon="bell" data-notify="${p.id}" label="Avísame"></sami-button>`
                : `<sami-button class="sami-ms-auto" size="sm" variant="primary" icon="plus" data-add="${p.id}" label="Añadir"></sami-button>`,
            ),
          )
          .join('');
      };
      $in(root, '#vt-cats').addEventListener('samiChange', ev => render(ev.detail || 'all'));
      root.addEventListener('click', ev => {
        const add = ev.target.closest && ev.target.closest('[data-add]');
        const notify = ev.target.closest && ev.target.closest('[data-notify]');
        if (add) {
          const p = PRODUCTS.find(x => x.id === add.dataset.add);
          addToCart(p);
          setCount();
          window.sami.toast.success('Añadido al carrito', { description: p.name, action: { label: 'Ir a pagar', onClick: () => (location.hash = '#/tienda/checkout') } });
        } else if (notify) {
          ok('Te avisaremos', 'Recibirás un correo cuando vuelva a estar disponible.');
        }
      });
      $in(root, '#vt-device').options = [
        { value: 'desktop', label: 'Escritorio', icon: 'layout-dashboard' },
        { value: 'mobile', label: 'Móvil', icon: 'phone' },
      ];
      $in(root, '#vt-device').addEventListener('samiChange', ev => {
        const mobile = ev.detail === 'mobile';
        $in(root, '#vt-frame').device = mobile ? 'mobile' : 'desktop';
        $in(root, '#vt-body').className = mobile ? 'sami-p-3' : 'sami-p-5';
        bottom.hidden = !mobile;
      });
      render('all');
    },
  };
}

export const STORE_PAGES = {
  '#/tienda': tiendaResumen,
  '#/tienda/productos': tiendaProductos,
  '#/tienda/producto': tiendaProducto,
  '#/tienda/inventario': tiendaInventario,
  '#/tienda/checkout': tiendaCheckout,
  '#/tienda/promociones': tiendaPromociones,
  '#/tienda/resenas': tiendaResenas,
  '#/tienda/vitrina': tiendaVitrina,
};
