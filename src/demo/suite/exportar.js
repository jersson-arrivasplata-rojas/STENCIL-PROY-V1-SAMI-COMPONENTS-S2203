/*
  Exportar y construir documentos: centro de exportación (Excel, CSV, JSON, PDF,
  Word, HTML y Markdown), hoja de cálculo con fórmulas, editor de documentos
  para Word/PDF y constructor de informes en PDF. Los archivos se generan en el
  navegador con window.sami (utils/export de SAMI). Datos ficticios.
*/
import { esc, j, ok, info, fail, header, panel, cols, labeled, $in, COMPANIES, PEOPLE, mail } from '../kit.js';
import { PRODUCTS } from '../store.js';

/* ---------------------------------------------------------------- datos */
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const r2 = v => Math.round(v * 100) / 100;
const CHANNELS = ['Tienda online', 'Tienda física', 'Marketplace', 'Venta telefónica'];
const CITIES = ['Lima', 'Arequipa', 'Trujillo', 'Cusco', 'Piura', 'Chiclayo'];
const SALES = (() => {
  const rnd = rng(42);
  const live = PRODUCTS.filter(p => !p.draft);
  return Array.from({ length: 64 }, (_, i) => {
    const p = live[Math.floor(rnd() * live.length)];
    const qty = 1 + Math.floor(rnd() * 6);
    const day = 1 + Math.floor((i * 11) / 64);
    const disc = rnd() < 0.3 ? [5, 10, 15][Math.floor(rnd() * 3)] : 0;
    return {
      id: `PED-${String(20871 + i)}`,
      date: `2026-12-${String(day).padStart(2, '0')}`,
      customer: COMPANIES[Math.floor(rnd() * COMPANIES.length)],
      product: p.name,
      channel: CHANNELS[Math.floor(rnd() * CHANNELS.length)],
      qty,
      price: p.price,
      discount: disc,
      total: r2(qty * p.price * (1 - disc / 100)),
    };
  });
})();
const CUSTOMERS = COMPANIES.map((c, i) => {
  const mine = SALES.filter(s => s.customer === c);
  return {
    id: `C${String(i + 1).padStart(3, '0')}`,
    company: c,
    contact: PEOPLE[i % PEOPLE.length],
    email: mail(PEOPLE[i % PEOPLE.length]).replace('@nortelabs.example', `@${c.toLowerCase().split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '')}.example`),
    city: CITIES[i % CITIES.length],
    orders: mine.length,
    spent: r2(mine.reduce((a, s) => a + s.total, 0)),
    last: mine.length ? mine.map(s => s.date).sort().pop() : '2026-11-20',
  };
});
const STOCK = PRODUCTS.map(p => ({ sku: p.sku, name: p.name, cat: p.cat, stock: p.stock, price: p.price, value: r2(p.stock * p.price), state: p.draft ? 'Borrador' : p.stock === 0 ? 'Agotado' : p.stock < 10 ? 'Bajo' : 'Disponible' }));

/** Conjuntos: columnas (tipo para exportar + tipo para la tabla de SAMI). */
const DATASETS = {
  ventas: {
    title: 'Ventas de diciembre',
    desc: `${SALES.length} pedidos de la tienda Casa Norte`,
    icon: 'shopping-cart',
    rows: SALES,
    cols: [
      { key: 'id', label: 'Pedido' },
      { key: 'date', label: 'Fecha', type: 'date' },
      { key: 'customer', label: 'Cliente' },
      { key: 'product', label: 'Producto' },
      { key: 'channel', label: 'Canal' },
      { key: 'qty', label: 'Unidades', type: 'integer' },
      { key: 'price', label: 'Precio', type: 'currency' },
      { key: 'discount', label: 'Descuento', type: 'percent' },
      { key: 'total', label: 'Total', type: 'currency' },
    ],
    pick: ['id', 'date', 'customer', 'product', 'qty', 'total'],
  },
  clientes: {
    title: 'Clientes',
    desc: `${CUSTOMERS.length} empresas con su gasto del mes`,
    icon: 'users',
    rows: CUSTOMERS,
    cols: [
      { key: 'id', label: 'Código' },
      { key: 'company', label: 'Empresa' },
      { key: 'contact', label: 'Contacto' },
      { key: 'email', label: 'Correo' },
      { key: 'city', label: 'Ciudad' },
      { key: 'orders', label: 'Pedidos', type: 'integer' },
      { key: 'spent', label: 'Gasto', type: 'currency' },
      { key: 'last', label: 'Última compra', type: 'date' },
    ],
    pick: ['company', 'contact', 'city', 'orders', 'spent'],
  },
  inventario: {
    title: 'Inventario',
    desc: `${STOCK.length} productos con stock y valor`,
    icon: 'package',
    rows: STOCK,
    cols: [
      { key: 'sku', label: 'SKU' },
      { key: 'name', label: 'Producto' },
      { key: 'cat', label: 'Categoría' },
      { key: 'stock', label: 'Stock', type: 'integer' },
      { key: 'price', label: 'Precio', type: 'currency' },
      { key: 'value', label: 'Valor del stock', type: 'currency' },
      { key: 'state', label: 'Estado' },
    ],
    pick: ['sku', 'name', 'stock', 'value', 'state'],
  },
};
const FORMATS = [
  { id: 'xlsx', label: 'Excel', description: 'Hoja con formatos de número, filtros y fila de totales con fórmulas', icon: 'file-spreadsheet' },
  { id: 'csv', label: 'CSV', description: 'Texto separado por comas o punto y coma', icon: 'file-text' },
  { id: 'pdf', label: 'PDF', description: 'Tabla paginada lista para imprimir o enviar', icon: 'file-down' },
  { id: 'docx', label: 'Word', description: 'Documento editable con la tabla', icon: 'file' },
  { id: 'json', label: 'JSON', description: 'Datos con tipos para integraciones', icon: 'file-json' },
  { id: 'html', label: 'HTML', description: 'Página que se abre en cualquier navegador', icon: 'globe' },
  { id: 'md', label: 'Markdown', description: 'Tabla para documentación o repositorios', icon: 'code' },
];
/** Tipo de columna de sami-data-table a partir del de exportación. */
const tableType = t => ({ integer: 'number', number: 'number', currency: 'currency', percent: 'percent', date: 'date' }[t] || 'text');
const kb = n => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(n < 10240 ? 1 : 0).replace('.', ',')} KB`);
const time = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Descarga con window.sami y devuelve el tamaño. */
async function download(blob, base, format) {
  const name = await window.sami.fileName(base, format);
  await window.sami.downloadBlob(blob, name);
  return name;
}

/* =============================================================== centro */
function centro() {
  return {
    html:
      header(
        'Centro de exportación',
        'Elige los datos, las columnas y el formato. Los archivos se generan en tu navegador: nada sale de tu equipo.',
        `<sami-button icon="file-spreadsheet" href="#/exportar/excel" label="Hoja de cálculo"></sami-button><sami-button icon="file" href="#/exportar/word" label="Documento"></sami-button><sami-button icon="file-down" href="#/exportar/pdf" label="Informe PDF"></sami-button>`,
      ) +
      cols(
        [5, 7],
        panel('1. Datos', null, `<sami-list-group id="ex-ds" mode="single" label="Conjunto de datos" value="ventas" items="${j(Object.keys(DATASETS).map(k => ({ id: k, label: DATASETS[k].title, description: DATASETS[k].desc, icon: DATASETS[k].icon })))}"></sami-list-group>`) +
          panel('2. Columnas', 'Pasa a la derecha las que quieras en el archivo.', `<sami-transfer id="ex-cols" label="Columnas" source-label="Disponibles" target-label="En el archivo" height="230px"></sami-transfer>`) +
          panel(
            '3. Formato',
            null,
            `<sami-list-group id="ex-fmt" mode="single" label="Formato" value="xlsx" dense items="${j(FORMATS)}"></sami-list-group>
            <div class="sami-grid-fit sami-mt-4" style="--sami-min: 200px">
              <sami-text-field id="ex-name" label="Nombre del archivo" value="ventas-diciembre"></sami-text-field>
              <sami-select id="ex-sep" label="Separador del CSV" value=";" options="${j([{ value: ';', label: 'Punto y coma (Excel en español)' }, { value: ',', label: 'Coma' }, { value: '\t', label: 'Tabulador' }])}" hidden></sami-select>
              <div id="ex-orient-wrap">${labeled('Orientación', `<sami-segmented id="ex-orient" size="sm" label="Orientación" value="auto" options="${j([{ value: 'auto', label: 'Automática' }, { value: 'portrait', label: 'Vertical' }, { value: 'landscape', label: 'Horizontal' }])}"></sami-segmented>`)}</div>
            </div>
            <sami-switch id="ex-totals" class="sami-d-block sami-mt-4" label="Añadir fila de totales" checked></sami-switch>
            <div class="sami-hstack sami-justify-end sami-mt-4"><sami-button id="ex-go" variant="primary" icon="download" label="Descargar Excel"></sami-button></div>`,
          ),
        panel(
          'Vista previa',
          'Las columnas elegidas, en su orden. Con el botón de la tabla exportas lo filtrado.',
          `<sami-data-table id="ex-prev" caption="Vista previa de la exportación" page-size="8" density="compact" search-placeholder="Filtrar antes de exportar"><sami-export-button slot="toolbar" id="ex-quick" target="#ex-prev" formats="xlsx,csv,pdf,docx,md" size="sm" icon-only></sami-export-button></sami-data-table>`,
        ) + panel('Historial', 'Archivos generados en esta sesión. Pulsa uno para descargarlo de nuevo.', `<sami-list-group id="ex-hist" mode="action" label="Archivos generados" hidden></sami-list-group><sami-empty-state id="ex-hist-empty" icon="download" heading="Aún no exportaste nada" description="Elige datos y formato, y pulsa Descargar."></sami-empty-state>`),
      ),
    init(root) {
      const $ = s => $in(root, s);
      const st = { ds: 'ventas', fmt: 'xlsx', cols: DATASETS.ventas.pick.slice() };
      const history = [];
      const chosen = () => {
        const d = DATASETS[st.ds];
        return st.cols.map(k => d.cols.find(c => c.key === k)).filter(Boolean);
      };
      const preview = () => {
        const d = DATASETS[st.ds];
        const t = $('#ex-prev');
        t.columns = chosen().map(c => ({ key: c.key, label: c.label, type: tableType(c.type) }));
        t.rows = d.rows.map((r, i) => ({ ...r, id: r.id || r.sku || String(i) }));
        t.currency = 'USD';
        const q = $('#ex-quick');
        q.heading = d.title;
        q.filename = $('#ex-name').value || d.title;
        q.totals = $('#ex-totals').checked;
      };
      const setDataset = k => {
        st.ds = k;
        const d = DATASETS[k];
        st.cols = d.pick.slice();
        const tr = $('#ex-cols');
        tr.options = d.cols.map(c => ({ value: c.key, label: c.label, description: { date: 'Fecha', integer: 'Número entero', currency: 'Importe', percent: 'Porcentaje' }[c.type] || 'Texto' }));
        tr.value = st.cols;
        $('#ex-name').value = { ventas: 'ventas-diciembre', clientes: 'clientes', inventario: 'inventario' }[k];
        preview();
      };
      const setFormat = f => {
        st.fmt = f;
        $('#ex-sep').hidden = f !== 'csv';
        $('#ex-orient-wrap').hidden = !(f === 'pdf' || f === 'docx');
        $('#ex-totals').disabled = f === 'json';
        $('#ex-go').label = `Descargar ${FORMATS.find(x => x.id === f).label}`;
      };
      setDataset('ventas');
      setFormat('xlsx');
      $('#ex-ds').addEventListener('samiChange', ev => setDataset(ev.detail));
      $('#ex-fmt').addEventListener('samiChange', ev => setFormat(ev.detail));
      $('#ex-cols').addEventListener('samiChange', ev => {
        st.cols = ev.detail;
        preview();
      });
      $('#ex-totals').addEventListener('samiChange', preview);
      $('#ex-name').addEventListener('samiInput', () => ($('#ex-quick').filename = $('#ex-name').value));
      const remember = (name, blob, rows, size) => {
        history.unshift({ name, blob, rows, size: size || (blob ? blob.size : 0), at: time() });
        const h = $('#ex-hist');
        h.items = history.map((x, i) => ({ id: String(i), label: x.name, description: `${x.rows} filas · ${kb(x.size)}${x.blob ? '' : ' · desde la tabla'}`, meta: x.at, icon: (FORMATS.find(f => x.name.endsWith(`.${f.id}`)) || {}).icon || 'file' }));
        h.hidden = false;
        $('#ex-hist-empty').hidden = true;
      };
      $('#ex-hist').addEventListener('samiSelect', ev => {
        const x = history[Number(ev.detail.id)];
        if (x && x.blob) window.sami.downloadBlob(x.blob, x.name);
        else if (x) info('Vuelve a exportarlo desde la tabla', 'Ese archivo se generó con el botón de la vista previa.');
      });
      $('#ex-go').addEventListener('click', async () => {
        const columns = chosen();
        if (!columns.length) return fail('Elige al menos una columna', 'Pásala a «En el archivo».');
        const d = DATASETS[st.ds];
        const btn = $('#ex-go');
        btn.loading = true;
        try {
          const orient = $('#ex-orient').value;
          const blob = await window.sami.exportTable(st.fmt, {
            title: d.title,
            subtitle: `Casa Norte · generado el ${new Date().toLocaleDateString('es')}`,
            columns,
            rows: d.rows,
            totals: $('#ex-totals').checked,
            separator: $('#ex-sep').value,
            orientation: orient === 'auto' ? undefined : orient,
            currency: 'USD',
            locale: 'es',
          });
          const name = await download(blob, $('#ex-name').value || d.title, st.fmt);
          remember(name, blob, d.rows.length);
          ok('Archivo descargado', `${name} · ${kb(blob.size)}`);
        } catch (e) {
          fail('No se pudo generar el archivo', String(e && e.message ? e.message : e));
        } finally {
          btn.loading = false;
        }
      });
      $('#ex-quick').addEventListener('samiExported', ev => {
        const { filename, size, rows } = ev.detail;
        remember(filename, null, rows, size);
        ok('Exportado desde la tabla', `${filename} · ${rows} filas`);
      });
    },
  };
}

/* =========================================================== hoja Excel */
function excel() {
  const LINES = [
    { concept: 'Licencia SAMI Business (12 meses, por usuario)', qty: 15, price: 960, discount: 10 },
    { concept: 'Implementación y configuración inicial', qty: 1, price: 1200, discount: 0 },
    { concept: 'Capacitación en línea (4 horas)', qty: 2, price: 300, discount: 0 },
    { concept: 'Soporte prioritario (anual)', qty: 1, price: 2000, discount: 15 },
    { concept: 'Créditos de análisis (paquete de 5.000)', qty: 3, price: 200, discount: 5 },
  ];
  return {
    html:
      header(
        'Hoja de cálculo: presupuesto',
        'Edita las celdas (Enter, F2 o doble clic) y descarga un Excel con fórmulas reales, formato de moneda y una hoja de resumen.',
        `<sami-button icon="file-text" id="xl-csv" label="CSV"></sami-button><sami-button variant="primary" icon="file-spreadsheet" id="xl-go" label="Descargar Excel"></sami-button>`,
      ) +
      cols(
        [8, 4],
        panel(
          'Conceptos',
          'Las columnas Cantidad, Precio y Descuento se pueden editar.',
          `<sami-data-table id="xl-t" caption="Conceptos del presupuesto" searchable="false" page-size="0" density="compact" bordered>
            <div slot="toolbar" class="sami-hstack sami-gap-2"><sami-button size="sm" icon="plus" id="xl-add" label="Añadir concepto"></sami-button><sami-button size="sm" variant="ghost" icon="undo" id="xl-reset" label="Restablecer"></sami-button></div>
          </sami-data-table>`,
        ),
        panel(
          'Libro de Excel',
          null,
          `<div class="sami-vstack sami-gap-4">
            <sami-text-field id="xl-client" label="Cliente" value="Casa Norte S.A.C."></sami-text-field>
            <sami-text-field id="xl-sheet" label="Nombre de la hoja" value="Presupuesto" maxlength="31" hint="Hasta 31 caracteres, sin / \\ ? * [ ]"></sami-text-field>
            <sami-switch id="xl-formulas" label="Usar fórmulas de Excel" checked hint="Subtotal = cantidad × precio × (1 − descuento). Si cambias una cifra en Excel, se recalcula."></sami-switch>
            <sami-switch id="xl-summary" label="Hoja «Resumen» con IGV y total" checked></sami-switch>
          </div>`,
        ) + panel('Totales', 'En soles, IGV del 18 %.', `<dl class="sami-dl sami-tabular-nums sami-m-0" id="xl-sum"></dl>`),
      ),
    init(root) {
      const $ = s => $in(root, s);
      const pen = v => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(v);
      let lines = LINES.map((l, i) => ({ ...l, id: `l${i}` }));
      const sub = l => r2((Number(l.qty) || 0) * (Number(l.price) || 0) * (1 - (Number(l.discount) || 0) / 100));
      const table = $('#xl-t');
      table.currency = 'PEN';
      table.columns = [
        { key: 'concept', label: 'Concepto', editable: 'text' },
        { key: 'qty', label: 'Cantidad', type: 'number', editable: 'number', width: '110px' },
        { key: 'price', label: 'Precio', type: 'currency', editable: 'number', width: '130px' },
        { key: 'discount', label: 'Descuento', type: 'percent', editable: 'number', width: '120px' },
        { key: 'subtotal', label: 'Subtotal', type: 'currency', width: '140px' },
      ];
      const totals = () => {
        const s = r2(lines.reduce((a, l) => a + sub(l), 0));
        const igv = r2(s * 0.18);
        return { s, igv, total: r2(s + igv) };
      };
      const draw = () => {
        table.rows = lines.map(l => ({ ...l, subtotal: sub(l) }));
        const t = totals();
        $('#xl-sum').innerHTML = `<dt>Subtotal</dt><dd>${pen(t.s)}</dd><dt>IGV (18 %)</dt><dd>${pen(t.igv)}</dd><dt class="sami-fw-semibold sami-text-ink sami-border-top sami-pt-2">Total</dt><dd class="sami-fw-semibold sami-fs-md sami-border-top sami-pt-2">${pen(t.total)}</dd>`;
      };
      draw();
      table.addEventListener('samiCellEdit', ev => {
        const { row, key, value } = ev.detail;
        const l = lines.find(x => x.id === row.id);
        if (!l) return;
        l[key] = key === 'concept' ? String(value) : Math.max(0, Number(value) || 0);
        if (key === 'discount') l.discount = Math.min(100, l.discount);
        draw();
      });
      $('#xl-add').addEventListener('click', () => {
        lines.push({ id: `l${Date.now()}`, concept: 'Nuevo concepto', qty: 1, price: 0, discount: 0 });
        draw();
        info('Concepto añadido', 'Edita su descripción, cantidad y precio en la tabla.');
      });
      $('#xl-reset').addEventListener('click', () => {
        lines = LINES.map((l, i) => ({ ...l, id: `l${i}` }));
        draw();
      });
      const COLS = [
        { key: 'concept', label: 'Concepto' },
        { key: 'qty', label: 'Cantidad', type: 'number' },
        { key: 'price', label: 'Precio unitario (S/)', type: 'currency' },
        { key: 'discount', label: 'Descuento', type: 'percent' },
        { key: 'subtotal', label: 'Subtotal (S/)', type: 'currency', total: 'sum' },
      ];
      $('#xl-go').addEventListener('click', async () => {
        const name = ($('#xl-sheet').value || 'Presupuesto').trim();
        const formulas = $('#xl-formulas').checked;
        // Con título, la cabecera va en la fila 3 y los datos empiezan en la 4
        const rows = lines.map((l, i) => ({ ...l, subtotal: formulas ? `=B${i + 4}*C${i + 4}*(1-D${i + 4})` : sub(l) }));
        const totalRow = 4 + lines.length;
        const t = totals();
        const sheets = [{ name, title: `Presupuesto para ${$('#xl-client').value || 'cliente'}`, columns: COLS, rows }];
        if ($('#xl-summary').checked) {
          const ref = `'${name.replace(/'/g, "''")}'!E${totalRow}`;
          sheets.push({
            name: 'Resumen',
            title: 'Resumen del presupuesto',
            columns: [
              { key: 'k', label: 'Concepto' },
              { key: 'v', label: 'Importe (S/)', type: 'currency' },
            ],
            rows: formulas
              ? [
                  { k: 'Subtotal', v: `=${ref}` },
                  { k: 'IGV (18 %)', v: '=ROUND(B4*0.18,2)' },
                  { k: 'Total', v: '=B4+B5' },
                ]
              : [
                  { k: 'Subtotal', v: t.s },
                  { k: 'IGV (18 %)', v: t.igv },
                  { k: 'Total', v: t.total },
                ],
          });
        }
        const bytes = await window.sami.toXlsx(sheets, { title: `Presupuesto ${$('#xl-client').value}`, author: 'Norte Labs' });
        const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const file = await download(blob, `presupuesto-${$('#xl-client').value || 'cliente'}`, 'xlsx');
        ok('Excel descargado', `${file} · ${sheets.length} hoja${sheets.length > 1 ? 's' : ''}${formulas ? ' con fórmulas' : ''} · ${kb(blob.size)}`);
      });
      $('#xl-csv').addEventListener('click', async () => {
        const csv = await window.sami.toCsv(COLS, lines.map(l => ({ ...l, subtotal: sub(l) })), { separator: ';' });
        const file = await download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `presupuesto-${$('#xl-client').value || 'cliente'}`, 'csv');
        ok('CSV descargado', `${file} · separado por punto y coma`);
      });
    },
  };
}

/* ============================================================ documento */
const MEMO = `<h2>Contexto</h2><p>En diciembre las ventas online crecieron un <strong>12,4 %</strong> frente a noviembre, impulsadas por la campaña de regalos y el envío gratis desde US$ 50.</p><h2>Decisiones</h2><ol><li>Mantener el envío gratis hasta el <strong>31 de enero</strong>.</li><li>Reponer audífonos y lámparas antes del 20 de diciembre.</li><li>Probar el pago en cuotas sin intereses en la tienda online.</li></ol><blockquote>«Lo que más valoran los clientes es la rapidez de la entrega.» — Encuesta de diciembre</blockquote><h2>Próximos pasos</h2><ul><li>Lucía Paredes prepara el plan de reposición.</li><li>Mateo Quispe revisa el costo del envío gratis.</li><li><em>Revisión de resultados:</em> 15 de enero.</li></ul>`;

function documento() {
  return {
    html:
      header(
        'Documento: Word, PDF y más',
        'Escribe con el editor de SAMI y descarga el mismo contenido como Word, PDF, HTML o Markdown. Títulos, listas, citas, negritas y tablas se conservan.',
      ) +
      cols(
        [7, 5],
        panel(
          'Contenido',
          null,
          `<div class="sami-grid-fit sami-mb-4" style="--sami-min: 220px">
            <sami-text-field id="wd-title" label="Título" value="Acta de la reunión comercial"></sami-text-field>
            <sami-text-field id="wd-sub" label="Subtítulo" value="Norte Labs · 12 de diciembre de 2026"></sami-text-field>
          </div>
          <sami-rich-text id="wd-body" label="Cuerpo del documento" rows="14" word-count value="${esc(MEMO)}"></sami-rich-text>`,
        ),
        panel(
          'Opciones',
          null,
          `<div class="sami-vstack sami-gap-4">
            <sami-text-field id="wd-author" label="Autoría" value="Valeria Soto"></sami-text-field>
            <sami-switch id="wd-table" label="Añadir la tabla de ventas por canal" checked></sami-switch>
            <sami-switch id="wd-bars" label="Añadir el gráfico de barras"></sami-switch>
            ${labeled('Orientación', `<sami-segmented id="wd-orient" size="sm" label="Orientación" value="portrait" options="${j([{ value: 'portrait', label: 'Vertical' }, { value: 'landscape', label: 'Horizontal' }])}"></sami-segmented>`)}
            <sami-text-field id="wd-footer" label="Pie de página" value="Uso interno · Norte Labs"></sami-text-field>
          </div>
          <sami-divider class="sami-my-4"></sami-divider>
          <div class="sami-hstack sami-flex-wrap sami-gap-2">
            <sami-button variant="primary" icon="file" data-fmt="docx" label="Word"></sami-button>
            <sami-button icon="file-down" data-fmt="pdf" label="PDF"></sami-button>
            <sami-button icon="globe" data-fmt="html" label="HTML"></sami-button>
            <sami-button icon="code" data-fmt="md" label="Markdown"></sami-button>
          </div>`,
        ) + panel('Vista previa', 'Así queda el HTML exportado.', `<sami-preview-frame label="Vista previa del documento" url="acta-reunion.html" min-height="460"><iframe id="wd-prev" title="Vista previa del documento" sandbox="" style="display: block; width: 100%; height: 460px; border: 0; background: #fff"></iframe></sami-preview-frame>`),
      ),
    init(root) {
      const $ = s => $in(root, s);
      const byChannel = CHANNELS.map(c => {
        const rows = SALES.filter(s => s.channel === c);
        return { channel: c, orders: rows.length, total: r2(rows.reduce((a, s) => a + s.total, 0)) };
      });
      const build = async () => {
        const blocks = await window.sami.htmlToBlocks($('#wd-body').value || '');
        if ($('#wd-table').checked)
          blocks.push(
            { type: 'heading', text: 'Ventas por canal', level: 2 },
            {
              type: 'table',
              caption: 'Diciembre de 2026',
              columns: [
                { key: 'channel', label: 'Canal' },
                { key: 'orders', label: 'Pedidos', type: 'integer', total: 'sum' },
                { key: 'total', label: 'Ventas', type: 'currency', total: 'sum' },
              ],
              rows: byChannel,
            },
          );
        if ($('#wd-bars').checked) blocks.push({ type: 'bars', title: 'Ventas por canal', format: 'currency', items: byChannel.map(c => ({ label: c.channel, value: c.total })) });
        return {
          title: $('#wd-title').value,
          subtitle: $('#wd-sub').value,
          author: $('#wd-author').value,
          orientation: $('#wd-orient').value,
          footer: $('#wd-footer').value,
          locale: 'es',
          currency: 'USD',
          blocks,
        };
      };
      let prevUrl;
      let timer;
      const preview = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const html = await window.sami.toHtml(await build());
          if (prevUrl) URL.revokeObjectURL(prevUrl);
          prevUrl = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
          $('#wd-prev').src = prevUrl;
        }, 350);
      };
      preview();
      ['#wd-title', '#wd-sub', '#wd-body'].forEach(s => $(s).addEventListener('samiInput', preview));
      ['#wd-table', '#wd-bars', '#wd-orient'].forEach(s => $(s).addEventListener('samiChange', preview));
      root.addEventListener('click', async ev => {
        const b = ev.target.closest && ev.target.closest('[data-fmt]');
        if (!b) return;
        const doc = await build();
        if (!(doc.title || '').trim()) {
          $('#wd-title').error = 'Escribe un título';
          return $('#wd-title').setFocus && $('#wd-title').setFocus();
        }
        $('#wd-title').error = undefined;
        const blob = await window.sami.exportDocument(b.dataset.fmt, doc);
        const name = await download(blob, doc.title, b.dataset.fmt);
        ok('Documento descargado', `${name} · ${kb(blob.size)}`);
      });
    },
  };
}

/* ========================================================== informe PDF */
const MONTHS = [
  ['Jul', 38200, 842],
  ['Ago', 41100, 901],
  ['Sep', 39800, 866],
  ['Oct', 44900, 975],
  ['Nov', 42900, 941],
  ['Dic', 48200, 1032],
];
const SECTIONS = [
  { id: 'resumen', label: 'Resumen ejecutivo', icon: 'file-text' },
  { id: 'kpis', label: 'Indicadores clave', icon: 'activity' },
  { id: 'mensual', label: 'Ventas por mes', icon: 'bar-chart' },
  { id: 'productos', label: 'Productos más vendidos', icon: 'package' },
  { id: 'canales', label: 'Ventas por canal', icon: 'pie-chart' },
  { id: 'notas', label: 'Notas y próximos pasos', icon: 'sticky-note' },
  { id: 'anexo', label: 'Anexo: detalle de pedidos', icon: 'table' },
];

function informe() {
  return {
    html:
      header('Informe PDF', 'Elige las secciones, ordénalas y revisa el PDF antes de descargarlo. Se genera en tu navegador, con paginación y numeración.', `<sami-button id="pd-docx" icon="file" label="Como Word"></sami-button><sami-button variant="primary" icon="download" id="pd-go" label="Descargar PDF"></sami-button>`) +
      cols(
        [5, 7],
        panel(
          'Informe',
          null,
          `<div class="sami-vstack sami-gap-4">
            <sami-text-field id="pd-title" label="Título" value="Informe de ventas"></sami-text-field>
            <sami-select id="pd-period" label="Periodo" value="dic" options="${j([{ value: 'dic', label: 'Diciembre de 2026' }, { value: 'q4', label: 'Cuarto trimestre de 2026' }, { value: 'h2', label: 'Segundo semestre de 2026' }])}"></sami-select>
            ${labeled('Orientación', `<sami-segmented id="pd-orient" size="sm" label="Orientación" value="portrait" options="${j([{ value: 'portrait', label: 'Vertical' }, { value: 'landscape', label: 'Horizontal' }])}"></sami-segmented>`)}
          </div>`,
        ) +
          panel(
            'Secciones',
            'Marca las que quieras y arrástralas para cambiar el orden.',
            `<sami-chip-group id="pd-pick" label="Secciones incluidas" multiple size="sm"></sami-chip-group>
            <sami-sortable id="pd-order" class="sami-d-block sami-mt-4" label="Orden de las secciones" empty-text="Elige al menos una sección"></sami-sortable>`,
          ),
        panel(
          'Vista previa',
          'El PDF real, tal como se descargará.',
          `<p class="sami-small sami-text-muted sami-mt-0" id="pd-meta" aria-live="polite"></p><sami-preview-frame label="Vista previa del PDF" url="informe-de-ventas.pdf" min-height="620"><iframe id="pd-prev" title="Vista previa del informe en PDF" style="display: block; width: 100%; height: 620px; border: 0; background: #525659"></iframe></sami-preview-frame>`,
        ),
      ),
    init(root) {
      const $ = s => $in(root, s);
      let order = ['resumen', 'kpis', 'mensual', 'productos', 'notas'];
      const pick = $('#pd-pick');
      pick.options = SECTIONS.map(s => ({ value: s.id, label: s.label }));
      pick.value = order.slice();
      const sortable = $('#pd-order');
      const drawOrder = () => (sortable.items = order.map(id => SECTIONS.find(s => s.id === id)).map(s => ({ id: s.id, label: s.label, icon: s.icon })));
      drawOrder();
      const top = (() => {
        const m = {};
        SALES.forEach(s => {
          m[s.product] = m[s.product] || { product: s.product, units: 0, total: 0 };
          m[s.product].units += s.qty;
          m[s.product].total = r2(m[s.product].total + s.total);
        });
        return Object.values(m)
          .sort((a, b) => b.total - a.total)
          .slice(0, 8);
      })();
      const build = () => {
        const period = { dic: 'Diciembre de 2026', q4: 'Cuarto trimestre de 2026', h2: 'Segundo semestre de 2026' }[$('#pd-period').value];
        const months = $('#pd-period').value === 'dic' ? MONTHS.slice(-2) : $('#pd-period').value === 'q4' ? MONTHS.slice(-3) : MONTHS;
        const last = MONTHS[5];
        const prev = MONTHS[4];
        const S = {
          resumen: [
            { type: 'heading', text: 'Resumen ejecutivo', level: 1 },
            { type: 'paragraph', text: [{ text: 'Las ventas de diciembre llegaron a ' }, { text: 'S/ 48.200', bold: true }, { text: `, un ${(((last[1] - prev[1]) / prev[1]) * 100).toFixed(1).replace('.', ',')} % más que en noviembre. El ticket medio subió a ` }, { text: 'S/ 46,71', bold: true }, { text: ' gracias a las compras de regalos.' }] },
            { type: 'paragraph', text: 'La tienda online aporta la mayor parte de los pedidos; el marketplace crece, pero con menor margen por las comisiones.' },
          ],
          kpis: [
            { type: 'heading', text: 'Indicadores clave', level: 1 },
            { type: 'keyValue', pairs: [['Ventas', 'S/ 48.200'], ['Pedidos', '1.032'], ['Ticket medio', 'S/ 46,71'], ['Clientes nuevos', '214'], ['Devoluciones', '1,8 %'], ['Satisfacción', '4,6 de 5']] },
          ],
          mensual: [
            { type: 'heading', text: 'Ventas por mes', level: 1 },
            { type: 'bars', title: `Ventas · ${period}`, format: 'currency', items: months.map(m => ({ label: m[0], value: m[1] })) },
            {
              type: 'table',
              columns: [
                { key: 'm', label: 'Mes' },
                { key: 'o', label: 'Pedidos', type: 'integer', total: 'sum' },
                { key: 'v', label: 'Ventas', type: 'currency', total: 'sum' },
                { key: 't', label: 'Ticket medio', type: 'currency' },
              ],
              rows: months.map(m => ({ m: m[0], o: m[2], v: m[1], t: r2(m[1] / m[2]) })),
            },
          ],
          productos: [
            { type: 'heading', text: 'Productos más vendidos', level: 1 },
            {
              type: 'table',
              caption: 'Ocho productos con más ventas en el periodo',
              columns: [
                { key: 'product', label: 'Producto' },
                { key: 'units', label: 'Unidades', type: 'integer', total: 'sum' },
                { key: 'total', label: 'Ventas', type: 'currency', total: 'sum' },
              ],
              rows: top,
            },
          ],
          canales: [
            { type: 'heading', text: 'Ventas por canal', level: 1 },
            { type: 'bars', format: 'percent', items: [{ label: 'Tienda online', value: 46 }, { label: 'Tienda física', value: 27 }, { label: 'Marketplace', value: 19 }, { label: 'Venta telefónica', value: 8 }] },
          ],
          notas: [
            { type: 'heading', text: 'Notas y próximos pasos', level: 1 },
            { type: 'list', ordered: true, items: ['Reponer audífonos y lámparas antes del 20 de diciembre.', [{ text: 'Mantener el ' }, { text: 'envío gratis', bold: true }, { text: ' hasta el 31 de enero.' }], 'Revisar la comisión del marketplace en la reunión de enero.'] },
            { type: 'quote', text: 'Lo que más valoran los clientes es la rapidez de la entrega.' },
          ],
          anexo: [
            { type: 'pageBreak' },
            { type: 'heading', text: 'Anexo: detalle de pedidos', level: 1 },
            {
              type: 'table',
              columns: [
                { key: 'id', label: 'Pedido' },
                { key: 'date', label: 'Fecha', type: 'date' },
                { key: 'customer', label: 'Cliente' },
                { key: 'qty', label: 'Unid.', type: 'integer', total: 'sum' },
                { key: 'total', label: 'Total', type: 'currency', total: 'sum' },
              ],
              rows: SALES,
            },
          ],
        };
        return {
          title: $('#pd-title').value || 'Informe',
          subtitle: `Casa Norte · ${period}`,
          author: 'Norte Labs',
          orientation: $('#pd-orient').value,
          footer: `${$('#pd-title').value || 'Informe'} · ${period}`,
          locale: 'es-PE',
          currency: 'PEN',
          blocks: order.flatMap(id => S[id]),
        };
      };
      let url;
      let timer;
      const preview = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const blob = await window.sami.exportDocument('pdf', build());
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(blob);
          $('#pd-prev').src = url;
          const pages = (new TextDecoder('latin1').decode(new Uint8Array(await blob.arrayBuffer())).match(/\/Type\s*\/Page[^s]/g) || []).length;
          $('#pd-meta').textContent = `${pages} página${pages === 1 ? '' : 's'} · ${kb(blob.size)} · ${order.length} secciones`;
        }, 300);
      };
      preview();
      pick.addEventListener('samiChange', ev => {
        const sel = ev.detail || [];
        order = [...order.filter(id => sel.includes(id)), ...sel.filter(id => !order.includes(id))];
        drawOrder();
        preview();
      });
      sortable.addEventListener('samiChange', ev => {
        order = ev.detail.items.map(x => x.id);
        preview();
      });
      $('#pd-title').addEventListener('samiInput', preview);
      ['#pd-period', '#pd-orient'].forEach(s => $(s).addEventListener('samiChange', preview));
      const save = async fmt => {
        if (!order.length) return fail('Elige al menos una sección');
        const doc = build();
        const blob = await window.sami.exportDocument(fmt, doc);
        const name = await download(blob, `${doc.title} ${doc.subtitle.split('· ')[1] || ''}`, fmt);
        ok(fmt === 'pdf' ? 'PDF descargado' : 'Word descargado', `${name} · ${kb(blob.size)}`);
      };
      $('#pd-go').addEventListener('click', () => save('pdf'));
      $('#pd-docx').addEventListener('click', () => save('docx'));
    },
  };
}

export const EXPORT_PAGES = {
  '#/exportar': centro,
  '#/exportar/excel': excel,
  '#/exportar/word': documento,
  '#/exportar/pdf': informe,
};
