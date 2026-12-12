/*
  Páginas de la demo (todas menos Informes, que vive en index.html).
  Cada página es HTML con componentes SAMI + un init() que conecta su comportamiento.
  Las listas se pasan como JSON en atributos. Datos ficticios y deterministas.
*/

/* ------------------------------------------------------------ utilidades */
const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const j = v => esc(JSON.stringify(v));
const H = 3600 * 1000;
const NOW = Date.now();
const ago = h => new Date(NOW - h * H).toISOString();
const inH = h => new Date(NOW + h * H).toISOString();
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const wave = (base, step, n, amp = 0, seed = 1) => Array.from({ length: n }, (_, i) => Math.round(base + step * i + amp * Math.sin((i + seed) * 1.3)));
const pick = (arr, i) => arr[i % arr.length];
const money = v =>
  new Intl.NumberFormat('es', {
    style: 'currency',
    currency: 'USD',
    notation: Math.abs(v) >= 100000 ? 'compact' : 'standard',
    maximumFractionDigits: Math.abs(v) >= 100000 ? 1 : 0,
  }).format(v);
const num = v => new Intl.NumberFormat('es').format(v);
const dateLong = iso => new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
const ok = (msg, description) => window.samiToast && window.samiToast.success(msg, description ? { description } : undefined);
const info = (msg, description) => window.samiToast && window.samiToast(msg, description ? { description } : undefined);
const fail = (msg, description) => window.samiToast && window.samiToast.error(msg, description ? { description } : undefined);

const COMPANIES = [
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
const PEOPLE = ['Lucía Paredes', 'Mateo Quispe', 'Valeria Soto', 'Diego Ramos', 'Camila Rojas', 'Andrés Villca', 'Sofía Medina', 'Tomás Huamán'];
const mail = name =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '.') + '@nortelabs.example';

/* ------------------------------------------------------- piezas de layout */
const header = (title, desc, actions = '', extra = '') =>
  `<sami-page-header heading="${esc(title)}"${desc ? ` description="${esc(desc)}"` : ''}>${extra}${
    actions ? `<div slot="actions" style="display: contents">${actions}</div>` : ''
  }</sami-page-header>`;

const stat = s =>
  `<sami-stat label="${esc(s.label)}" value="${esc(s.value)}"${s.delta !== undefined ? ` delta="${s.delta}"` : ''}${
    s.suffix !== undefined ? ` delta-suffix="${esc(s.suffix)}"` : ''
  }${s.invert ? ' invert' : ''}${s.trend ? ` trend="${j(s.trend)}"` : ''}${s.hint ? ` hint="${esc(s.hint)}"` : ''} period="${esc(
    s.period || 'vs. mes anterior',
  )}"></sami-stat>`;
const stats = list => `<div class="demo-stats">${list.map(stat).join('')}</div>`;

const panel = (title, sub, body, span = 12, extra = '') =>
  `<article class="sami-panel demo-span-${span}"><header class="sami-panel__head"><div><h3 class="sami-panel__title">${esc(title)}</h3>${
    sub ? `<p class="sami-panel__sub">${esc(sub)}</p>` : ''
  }</div>${extra}</header>${body}</article>`;
const grid = (...panels) => `<div class="demo-charts">${panels.join('')}</div>`;

const chart = o =>
  `<sami-chart type="${o.type}" label="${esc(o.label)}" data="${j(o.data)}" height="${o.height || 260}"${o.format ? ` value-format="${o.format}"` : ''}${
    o.stacked ? ' stacked' : ''
  }${o.target ? ` target="${o.target}" target-label="Objetivo"` : ''}></sami-chart>`;

const table = o =>
  `<sami-data-table${o.id ? ` id="${o.id}"` : ''} caption="${esc(o.caption)}" columns="${j(o.columns)}" rows="${j(o.rows)}" page-size="${
    o.pageSize || 8
  }"${o.clickable ? ' row-clickable' : ''}${o.searchable === false ? ' searchable="false"' : ''}${
    o.placeholder ? ` search-placeholder="${esc(o.placeholder)}"` : ''
  }${o.empty ? ` empty-heading="${esc(o.empty)}"` : ''}>${o.toolbar || ''}</sami-data-table>`;

const drawer = (id, heading, body, footer = '', size = 'md') =>
  `<sami-drawer id="${id}" heading="${esc(heading)}" size="${size}"><div class="js-body">${body}</div>${footer}</sami-drawer>`;

const dl = pairs => `<dl class="demo-dl">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
/** sami-segmented no pinta etiqueta visible: se añade encima (el control ya tiene su aria-label). */
const labeled = (label, control) => `<div class="demo-labeled"><span class="sami-field__label" aria-hidden="true">${esc(label)}</span>${control}</div>`;
const badge = (text, tone) => `<sami-badge tone="${tone}" dot>${esc(text)}</sami-badge>`;

const $in = (root, sel) => root.querySelector(sel);
const valueOf = el => (el ? el.value : '');

/* =============================================================== GENERAL */

function panelGeneral() {
  const mrr = wave(198000, 6200, 12, 3500);
  return {
    html:
      header(
        'Panel general',
        'Lo más importante del negocio hoy: ingresos, clientes, soporte y lo que requiere tu atención.',
        `<sami-button icon="download" id="pg-export">Exportar</sami-button><sami-button variant="primary" icon="plus" href="#/analisis/constructor">Nuevo informe</sami-button>`,
      ) +
      `<sami-alert tone="warning" heading="2 aprobaciones esperan tu respuesta">Un descuento comercial y un reembolso superan tu límite de firma.<sami-button slot="actions" size="sm" href="#/aprobaciones" label="Revisar aprobaciones"></sami-button></sami-alert>` +
      stats([
        { label: 'MRR', value: '268,4 mil US$', delta: 4.2, trend: mrr.slice(-6) },
        { label: 'Clientes activos', value: '1.284', delta: 2.1, trend: [1190, 1214, 1230, 1251, 1262, 1284] },
        { label: 'Tickets abiertos', value: '16', delta: -12.5, invert: true, trend: [24, 22, 21, 19, 18, 16] },
        { label: 'NPS', value: '47', delta: 3, suffix: ' pts', trend: [39, 41, 42, 44, 44, 47] },
      ]) +
      grid(
        panel(
          'Ingresos recurrentes',
          'MRR al cierre de cada mes, últimos 12 meses.',
          chart({ type: 'area', label: 'MRR por mes', format: 'currency', height: 280, target: 270000, data: { labels: MONTHS, series: [{ name: 'MRR', values: mrr }] } }),
          8,
        ),
        panel(
          'Clientes por plan',
          'Cuentas activas al cierre del mes.',
          chart({ type: 'donut', label: 'Clientes por plan', height: 230, data: { labels: ['Starter', 'Growth', 'Scale', 'Enterprise'], series: [{ name: 'Clientes', values: [612, 418, 186, 68] }] } }),
          4,
        ),
        panel(
          'Actividad reciente',
          'Lo último que pasó en tu cuenta.',
          `<sami-timeline items="${j([
            { title: 'Pago recibido de Rumbo Logística', description: 'Factura F-0193 · 18.400 US$', tone: 'success', icon: 'check', time: ago(0.6) },
            { title: 'Nuevo ticket urgente', description: 'Kuntur Energía no puede exportar informes', tone: 'danger', icon: 'alert-triangle', time: ago(2) },
            { title: 'Mateo Quispe compartió «Churn de clientes»', user: 'Mateo Quispe', time: ago(5) },
            { title: 'Andes Software amplió a 55 licencias', tone: 'accent', icon: 'trending-up', time: ago(26) },
          ])}"></sami-timeline>`,
          6,
          `<sami-button size="sm" variant="ghost" href="#/notificaciones" label="Ver todo"></sami-button>`,
        ),
        panel(
          'Tareas de hoy',
          'Tu lista, ordenada por vencimiento.',
          `<div class="demo-stack" id="pg-tasks">
            <sami-progress id="pg-progress" label="Completadas" value="1" max="4" value-text="1 de 4"></sami-progress>
            <sami-checkbox label="Revisar el cierre de noviembre" hint="Vence hoy, 12:00" checked></sami-checkbox>
            <sami-checkbox label="Aprobar el descuento de Andes Software" hint="Vence hoy, 17:00"></sami-checkbox>
            <sami-checkbox label="Preparar la revisión trimestral" hint="Mañana"></sami-checkbox>
            <sami-checkbox label="Responder a Clínica Austral sobre la renovación" hint="Viernes"></sami-checkbox>
          </div>`,
          6,
          `<sami-button size="sm" variant="ghost" href="#/mi-dia" label="Mi día"></sami-button>`,
        ),
      ),
    init(root) {
      $in(root, '#pg-export').addEventListener('click', () => ok('Panel exportado', 'panel-general.pdf se descargó.'));
      const box = $in(root, '#pg-tasks');
      box.addEventListener('samiChange', () => {
        const done = box.querySelectorAll('sami-checkbox[checked]').length;
        const p = $in(root, '#pg-progress');
        p.value = done;
        p.valueText = `${done} de 4`;
      });
    },
  };
}

function panelVentas() {
  const stages = ['Calificación', 'Demo', 'Propuesta', 'Negociación', 'Ganada'];
  const tones = { Calificación: 'neutral', Demo: 'info', Propuesta: 'accent', Negociación: 'warning', Ganada: 'success', Perdida: 'danger' };
  const rows = Array.from({ length: 16 }, (_, i) => ({
    id: i + 1,
    account: pick(COMPANIES, i * 5 + 1),
    stage: i % 9 === 8 ? 'Perdida' : pick(stages, i),
    value: 4200 + ((i * 3170) % 38000),
    owner: { name: pick(PEOPLE, i), sub: 'Ventas' },
    close: inH(24 * (3 + ((i * 11) % 40))),
  }));
  return {
    html:
      header('Ventas', 'Pipeline comercial, ventas cerradas y oportunidades por cerrar este trimestre.', `<sami-button variant="primary" icon="plus" id="pv-new">Nueva oportunidad</sami-button>`) +
      stats([
        { label: 'Ventas nuevas del mes', value: '42.800 US$', delta: 8.5, trend: [31, 34, 33, 38, 39, 42.8] },
        { label: 'Pipeline abierto', value: '386 mil US$', delta: 5.2, trend: [320, 331, 340, 352, 371, 386] },
        { label: 'Tasa de cierre', value: '24 %', delta: 1.8, suffix: ' pp', trend: [20, 21, 22, 22, 23, 24] },
        { label: 'Ciclo medio de venta', value: '38 días', delta: -4, suffix: ' días', invert: true, trend: [46, 44, 43, 41, 42, 38] },
      ]) +
      grid(
        panel(
          'Ventas por mes',
          'Nuevas cuentas y expansión de cuentas existentes.',
          chart({
            type: 'bar',
            stacked: true,
            format: 'currency',
            label: 'Ventas por mes',
            data: { labels: MONTHS.slice(6), series: [{ name: 'Nuevas', values: wave(24000, 2100, 6, 2500) }, { name: 'Expansión', values: wave(9000, 900, 6, 1500, 3) }] },
          }),
          8,
        ),
        panel(
          'Pipeline por etapa',
          'Valor de las oportunidades abiertas.',
          chart({ type: 'donut', format: 'currency', label: 'Pipeline por etapa', height: 230, data: { labels: stages.slice(0, 4), series: [{ name: 'Valor', values: [142000, 98000, 87000, 59000] }] } }),
          4,
        ),
      ) +
      table({
        id: 'pv-table',
        caption: 'Oportunidades abiertas',
        clickable: true,
        placeholder: 'Buscar cuenta o responsable',
        columns: [
          { key: 'account', label: 'Cuenta', sortable: true },
          { key: 'stage', label: 'Etapa', type: 'badge', tones },
          { key: 'value', label: 'Valor', type: 'currency', sortable: true },
          { key: 'owner', label: 'Responsable', type: 'user', hideBelow: 720 },
          { key: 'close', label: 'Cierre previsto', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows,
      }) +
      drawer(
        'pv-drawer',
        'Oportunidad',
        '',
        `<sami-button slot="footer" variant="danger-ghost" id="pv-lost" label="Marcar como perdida"></sami-button><sami-button slot="footer" variant="primary" id="pv-won" label="Marcar como ganada"></sami-button>`,
      ) +
      drawer(
        'pv-new-drawer',
        'Nueva oportunidad',
        `<div class="demo-stack">
          <sami-select id="pv-n-account" label="Cuenta" placeholder="Elige una cuenta" options="${j(COMPANIES)}"></sami-select>
          <sami-text-field id="pv-n-value" label="Valor estimado" type="number" hint="En US$, sin impuestos"></sami-text-field>
          <sami-select id="pv-n-stage" label="Etapa" value="Calificación" options="${j(stages.slice(0, 4))}"></sami-select>
          <sami-text-field id="pv-n-close" label="Cierre previsto" type="date"></sami-text-field>
        </div>`,
        `<sami-button slot="footer" id="pv-n-cancel" label="Cancelar"></sami-button><sami-button slot="footer" variant="primary" id="pv-n-save" label="Crear oportunidad"></sami-button>`,
      ),
    init(root) {
      const t = $in(root, '#pv-table');
      const d = $in(root, '#pv-drawer');
      let current = null;
      t.addEventListener('samiRowClick', ev => {
        current = ev.detail;
        d.setAttribute('heading', current.account);
        $in(d, '.js-body').innerHTML = dl([
          ['Etapa', badge(current.stage, tones[current.stage])],
          ['Valor', money(current.value)],
          ['Responsable', esc(current.owner.name)],
          ['Cierre previsto', dateLong(current.close)],
        ]);
        d.show();
      });
      const close = (stage, msg) => {
        t.rows = t.rows.map(r => (r.id === current.id ? { ...r, stage } : r));
        d.close();
        ok(msg, current.account);
      };
      $in(root, '#pv-won').addEventListener('click', () => close('Ganada', 'Oportunidad ganada'));
      $in(root, '#pv-lost').addEventListener('click', () => close('Perdida', 'Oportunidad marcada como perdida'));
      const nd = $in(root, '#pv-new-drawer');
      $in(root, '#pv-new').addEventListener('click', () => nd.show());
      $in(root, '#pv-n-cancel').addEventListener('click', () => nd.close());
      $in(root, '#pv-n-save').addEventListener('click', () => {
        const acc = $in(root, '#pv-n-account');
        const val = $in(root, '#pv-n-value');
        acc.error = acc.value ? undefined : 'Elige la cuenta';
        val.error = Number(val.value) > 0 ? undefined : 'Escribe un valor mayor que 0';
        if (acc.error || val.error) return;
        const closeDate = valueOf($in(root, '#pv-n-close'));
        t.rows = [
          {
            id: Date.now(),
            account: acc.value,
            stage: $in(root, '#pv-n-stage').value,
            value: Number(val.value),
            owner: { name: 'Ana Torres', sub: 'Ventas' },
            close: closeDate ? new Date(closeDate).toISOString() : inH(24 * 30),
          },
          ...t.rows,
        ];
        nd.close();
        ok('Oportunidad creada', acc.value);
      });
    },
  };
}

function panelFinanzas() {
  const cats = { Ingreso: 'success', Nómina: 'info', Infraestructura: 'accent', Marketing: 'warning', Impuestos: 'neutral' };
  const concepts = [
    ['Cobro Rumbo Logística', 'Ingreso', 18400],
    ['Nómina de noviembre', 'Nómina', -96500],
    ['Servidores y almacenamiento', 'Infraestructura', -14200],
    ['Cobro Clínica Austral', 'Ingreso', 15250],
    ['Campaña de búsqueda', 'Marketing', -6800],
    ['Pago a cuenta del IGV', 'Impuestos', -21300],
    ['Cobro Kuntur Energía', 'Ingreso', 8740],
    ['Licencias de software', 'Infraestructura', -3900],
    ['Cobro Pacífico Retail', 'Ingreso', 7120],
    ['Evento de clientes', 'Marketing', -4500],
  ];
  return {
    html:
      header('Finanzas', 'Ingresos, gastos, margen y caja del último semestre.', `<sami-button icon="download" id="pf-export">Exportar a CSV</sami-button>`) +
      stats([
        { label: 'Ingresos del mes', value: '312 mil US$', delta: 6.1, trend: [262, 271, 280, 291, 298, 312] },
        { label: 'Gastos del mes', value: '198 mil US$', delta: 2.4, invert: true, trend: [181, 186, 190, 192, 193, 198] },
        { label: 'Margen operativo', value: '36,5 %', delta: 2.1, suffix: ' pp', trend: [31, 31.4, 32.1, 34, 35.2, 36.5] },
        { label: 'Caja disponible', value: '1,2 M US$', delta: 3.3, trend: [1.02, 1.06, 1.08, 1.12, 1.16, 1.2] },
      ]) +
      grid(
        panel(
          'Ingresos y gastos',
          'Por mes, en US$.',
          chart({
            type: 'bar',
            format: 'currency',
            label: 'Ingresos y gastos por mes',
            data: { labels: MONTHS.slice(6), series: [{ name: 'Ingresos', values: [262000, 271000, 280000, 291000, 298000, 312000] }, { name: 'Gastos', values: [181000, 186000, 190000, 192000, 193000, 198000] }] },
          }),
          8,
        ),
        panel(
          'Gastos por categoría',
          'Mes en curso.',
          chart({ type: 'donut', format: 'currency', label: 'Gastos por categoría', height: 230, data: { labels: ['Nómina', 'Infraestructura', 'Marketing', 'Impuestos'], series: [{ name: 'Gasto', values: [126000, 28000, 19000, 25000] }] } }),
          4,
        ),
      ) +
      table({
        caption: 'Últimos movimientos',
        placeholder: 'Buscar concepto',
        columns: [
          { key: 'date', label: 'Fecha', type: 'date', sortable: true },
          { key: 'concept', label: 'Concepto', sortable: true },
          { key: 'cat', label: 'Categoría', type: 'badge', tones: cats, hideBelow: 640 },
          { key: 'amount', label: 'Importe', type: 'currency', sortable: true },
        ],
        rows: concepts.map((c, i) => ({ id: i, date: ago(10 + i * 30), concept: c[0], cat: c[1], amount: c[2] })),
      }),
    init(root) {
      $in(root, '#pf-export').addEventListener('click', () => ok('Movimientos exportados', 'movimientos-noviembre.csv se descargó.'));
    },
  };
}

function miDia() {
  const today = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  return {
    html:
      header('Mi día', `Hoy es ${today}. Tu agenda, tus tareas y lo que cambió desde ayer.`) +
      `<sami-alert tone="info" heading="Revisión trimestral movida">Lucía Paredes propone pasarla al jueves a las 16:00.<sami-button slot="actions" size="sm" id="md-accept" label="Aceptar el cambio"></sami-button><sami-button slot="actions" size="sm" variant="ghost" href="#/mensajes/lucia" label="Responder"></sami-button></sami-alert>` +
      grid(
        panel(
          'Agenda',
          'Reuniones y entregas de hoy.',
          `<sami-timeline items="${j([
            { title: 'Reunión con Clínica Austral', description: 'Renovación anual · Videollamada', icon: 'users', tone: 'accent', time: inH(1) },
            { title: 'Entrega del informe de churn', description: 'Para el comité de dirección', icon: 'file-text', tone: 'warning', time: inH(3) },
            { title: '1:1 con Mateo Quispe', icon: 'calendar', time: inH(5) },
            { title: 'Cierre contable de noviembre', description: 'Revisión con el equipo de Finanzas', icon: 'credit-card', time: inH(7) },
          ])}"></sami-timeline>`,
          8,
        ),
        panel(
          'Tareas',
          'Marca lo que vayas terminando.',
          `<div class="demo-stack" id="md-tasks">
            <sami-progress id="md-progress" label="Completadas" value="2" max="5" value-text="2 de 5"></sami-progress>
            <sami-checkbox label="Revisar el cierre de noviembre" checked></sami-checkbox>
            <sami-checkbox label="Enviar la previsión de caja" checked></sami-checkbox>
            <sami-checkbox label="Aprobar el descuento de Andes Software"></sami-checkbox>
            <sami-checkbox label="Preparar la revisión trimestral"></sami-checkbox>
            <sami-checkbox label="Responder a Clínica Austral"></sami-checkbox>
          </div>`,
          4,
        ),
        panel(
          'Desde ayer',
          'Cambios en tus cuentas y equipos.',
          `<sami-timeline compact items="${j([
            { title: 'Pago rechazado de Altiplano Foods', tone: 'danger', icon: 'x-circle', time: ago(3) },
            { title: 'Rumbo Logística pasó a 55 licencias', tone: 'success', icon: 'trending-up', time: ago(9) },
            { title: 'Valeria Soto actualizó los objetivos 2027', user: 'Valeria Soto', time: ago(20) },
          ])}"></sami-timeline>`,
          12,
        ),
      ),
    init(root) {
      const box = $in(root, '#md-tasks');
      box.addEventListener('samiChange', () => {
        const done = box.querySelectorAll('sami-checkbox[checked]').length;
        const p = $in(root, '#md-progress');
        p.value = done;
        p.valueText = `${done} de 5`;
        if (done === 5) ok('¡Todo listo por hoy!');
      });
      $in(root, '#md-accept').addEventListener('click', ev => {
        ev.target.closest('sami-alert').remove();
        ok('Revisión trimestral movida al jueves, 16:00', 'Avisamos a Lucía Paredes.');
      });
    },
  };
}

/* ============================================================= ANALÍTICA */

function analisisDetalle() {
  const values = [41200, 43100, 44800, 46200, 47900, 49100, 51800, 52600, 54900, 56300, 58800, 61200];
  const prev = values.map(v => Math.round(v * 0.86));
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Análisis', href: '#/informes', icon: 'bar-chart' }, { label: 'Informes', href: '#/informes' }, { label: 'MRR Enterprise' }])}"></sami-breadcrumbs>` +
      header(
        'MRR Enterprise',
        'Ingresos recurrentes de las cuentas Enterprise, mes a mes, frente al año anterior.',
        `<sami-button icon="share" id="ad-share">Compartir</sami-button><sami-button icon="download" id="ad-export">Exportar</sami-button>`,
        `<ul class="demo-counters"><li><strong>68</strong> cuentas</li><li>Actualizado <strong>hace 2 horas</strong></li><li>Creado por <strong>Ana Torres</strong></li></ul>`,
      ) +
      stats([
        { label: 'MRR actual', value: '61.200 US$', delta: 4.1, trend: values.slice(-6) },
        { label: 'Crecimiento anual', value: '48,5 %', delta: 6.2, suffix: ' pp', period: 'vs. año anterior' },
        { label: 'Ingreso medio por cuenta', value: '900 US$', delta: 1.7 },
        { label: 'Cuentas en riesgo', value: '3', delta: -2, suffix: '', invert: true },
      ]) +
      `<sami-tabs id="ad-tabs" label="Vistas del informe" items="${j([
        { value: 'chart', label: 'Gráfico', icon: 'line-chart' },
        { value: 'data', label: 'Datos', icon: 'table' },
        { value: 'schedule', label: 'Programación', icon: 'clock' },
      ])}">
        <div data-tab="chart">${panel(
          'MRR por mes',
          'Línea continua: este año. Discontinua: año anterior.',
          chart({
            type: 'line',
            format: 'currency',
            height: 300,
            target: 60000,
            label: 'MRR Enterprise por mes',
            data: { labels: MONTHS, series: [{ name: '2026', values }, { name: '2025', values: prev, comparison: true }] },
          }),
        )}</div>
        <div data-tab="data">${table({
          caption: 'MRR Enterprise por mes',
          searchable: false,
          pageSize: 12,
          columns: [
            { key: 'month', label: 'Mes' },
            { key: 'mrr', label: 'MRR', type: 'currency' },
            { key: 'prev', label: 'Año anterior', type: 'currency' },
            { key: 'delta', label: 'Variación', type: 'delta' },
          ],
          rows: MONTHS.map((m, i) => ({ id: i, month: m, mrr: values[i], prev: prev[i], delta: Math.round(((values[i] - prev[i]) / prev[i]) * 1000) / 10 })),
        })}</div>
        <div data-tab="schedule">${panel(
          'Envío programado',
          'Recibe este informe por correo.',
          `<div class="demo-form">
            <sami-switch id="ad-s-on" label="Enviar automáticamente" checked></sami-switch>
            <sami-radio-group id="ad-s-freq" label="Frecuencia" value="weekly" orientation="horizontal" options="${j([
              { value: 'daily', label: 'Diaria' },
              { value: 'weekly', label: 'Semanal' },
              { value: 'monthly', label: 'Mensual' },
            ])}"></sami-radio-group>
            <sami-select id="ad-s-day" label="Día de envío" value="lunes" options="${j(['lunes', 'martes', 'miércoles', 'jueves', 'viernes'])}"></sami-select>
            <sami-chips-input id="ad-s-to" label="Destinatarios" hint="Escribe un correo y pulsa Enter" value="${j(['direccion@nortelabs.example', 'finanzas@nortelabs.example'])}"></sami-chips-input>
          </div>
          <div class="demo-row demo-row--end"><sami-button variant="primary" id="ad-s-save" label="Guardar programación"></sami-button></div>`,
        )}</div>
      </sami-tabs>`,
    init(root) {
      $in(root, '#ad-share').addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(location.href).catch(() => {});
        ok('Enlace copiado', 'Cualquiera de Norte Labs con el enlace puede verlo.');
      });
      $in(root, '#ad-export').addEventListener('click', () => ok('Informe exportado', 'mrr-enterprise.pdf se descargó.'));
      $in(root, '#ad-s-save').addEventListener('click', () => {
        const on = $in(root, '#ad-s-on').checked;
        const freq = { daily: 'cada día', weekly: 'cada semana', monthly: 'cada mes' }[$in(root, '#ad-s-freq').value];
        ok(on ? 'Programación guardada' : 'Envío automático desactivado', on ? `Se enviará ${freq}.` : undefined);
      });
    },
  };
}

function analisisConstructor() {
  const steps = [
    { label: 'Datos', description: 'Fuente y periodo' },
    { label: 'Métrica', description: 'Qué medir' },
    { label: 'Diseño', description: 'Cómo verlo' },
    { label: 'Guardar', description: 'Nombre y envío' },
  ];
  return {
    html:
      header('Constructor de informes', 'Crea un informe en cuatro pasos. La vista previa se actualiza mientras eliges.') +
      `<article class="sami-panel">
        <sami-stepper id="ac-stepper" clickable current="0" steps="${j(steps)}"></sami-stepper>
        <div class="demo-builder">
          <div class="demo-builder__form">
            <div data-step="0" class="demo-stack">
              <sami-select id="ac-source" label="Fuente de datos" value="subs" options="${j([
                { value: 'subs', label: 'Suscripciones' },
                { value: 'billing', label: 'Facturación' },
                { value: 'product', label: 'Uso del producto' },
              ])}"></sami-select>
              ${labeled('Periodo', `<sami-segmented id="ac-range" label="Periodo" value="6" options="${j([
                { value: '3', label: '3 meses' },
                { value: '6', label: '6 meses' },
                { value: '12', label: '12 meses' },
              ])}"></sami-segmented>`)}
            </div>
            <div data-step="1" class="demo-stack" hidden>
              <sami-radio-group id="ac-metric" label="Métrica" value="mrr" options="${j([
                { value: 'mrr', label: 'MRR', hint: 'Ingresos recurrentes al cierre del mes' },
                { value: 'customers', label: 'Clientes activos' },
                { value: 'churn', label: 'Cancelaciones', hint: 'Cuentas que se fueron cada mes' },
              ])}"></sami-radio-group>
              <sami-checkbox id="ac-compare" label="Comparar con el periodo anterior" checked></sami-checkbox>
            </div>
            <div data-step="2" class="demo-stack" hidden>
              ${labeled('Tipo de gráfico', `<sami-segmented id="ac-type" label="Tipo de gráfico" value="area" options="${j([
                { value: 'line', label: 'Línea', icon: 'line-chart' },
                { value: 'area', label: 'Área', icon: 'area-chart' },
                { value: 'bar', label: 'Barras', icon: 'bar-chart' },
              ])}"></sami-segmented>`)}
            </div>
            <div data-step="3" class="demo-stack" hidden>
              <sami-text-field id="ac-name" label="Nombre del informe" required placeholder="Ej.: MRR por mes"></sami-text-field>
              <sami-textarea id="ac-desc" label="Descripción" hint="Opcional. Ayuda a otros a entender el informe." rows="3"></sami-textarea>
              <sami-switch id="ac-schedule" label="Enviarlo por correo cada lunes"></sami-switch>
            </div>
            <div class="demo-row demo-builder__nav">
              <sami-button id="ac-back" icon="chevron-left" label="Atrás" disabled></sami-button>
              <sami-button id="ac-next" variant="primary" label="Siguiente"></sami-button>
            </div>
          </div>
          <div class="demo-builder__preview">
            <p class="sami-panel__sub">Vista previa</p>
            <sami-chart id="ac-chart" type="area" label="Vista previa" height="260" value-format="currency"></sami-chart>
          </div>
        </div>
      </article>`,
    init(root) {
      const stepper = $in(root, '#ac-stepper');
      const chartEl = $in(root, '#ac-chart');
      const back = $in(root, '#ac-back');
      const next = $in(root, '#ac-next');
      let step = 0;
      const preview = () => {
        const n = Number($in(root, '#ac-range').value || 6);
        const metric = $in(root, '#ac-metric').value || 'mrr';
        const base = { mrr: [180000, 7000], customers: [1100, 30], churn: [32, -1] }[metric];
        const values = wave(base[0], base[1], n, base[0] * 0.02);
        const series = [{ name: 'Este periodo', values }];
        if ($in(root, '#ac-compare').checked) series.push({ name: 'Periodo anterior', values: values.map(v => Math.round(v * 0.9)), comparison: true });
        chartEl.type = $in(root, '#ac-type').value || 'area';
        chartEl.valueFormat = metric === 'mrr' ? 'currency' : 'number';
        chartEl.data = { labels: MONTHS.slice(12 - n), series };
      };
      const go = i => {
        step = Math.max(0, Math.min(3, i));
        stepper.current = step;
        root.querySelectorAll('[data-step]').forEach(el => (el.hidden = Number(el.getAttribute('data-step')) !== step));
        back.disabled = step === 0;
        next.label = step === 3 ? 'Guardar informe' : 'Siguiente';
      };
      // Escucha en el panel de la página (no en root, que se reutiliza entre páginas)
      $in(root, '.demo-builder').addEventListener('samiChange', preview);
      stepper.addEventListener('samiStepClick', ev => go(ev.detail));
      back.addEventListener('click', () => go(step - 1));
      next.addEventListener('click', () => {
        if (step < 3) return go(step + 1);
        const name = $in(root, '#ac-name');
        name.error = name.value.trim() ? undefined : 'Ponle un nombre al informe';
        if (name.error) return;
        ok('Informe guardado', `«${name.value.trim()}» ya está en Informes.`);
        location.hash = '#/informes';
      });
      preview();
    },
  };
}

function analisisIngresos() {
  const mrr = wave(198000, 6200, 12, 3500);
  return {
    html:
      header('Ingresos', 'Ingresos recurrentes y no recurrentes, por plan y por región.') +
      stats([
        { label: 'MRR', value: '268,4 mil US$', delta: 4.2, trend: mrr.slice(-6) },
        { label: 'ARR', value: '3,2 M US$', delta: 4.2 },
        { label: 'Expansión neta', value: '112 %', delta: 3, suffix: ' pp' },
        { label: 'Ingresos no recurrentes', value: '18,9 mil US$', delta: -7.4 },
      ]) +
      grid(
        panel('MRR', 'Al cierre de cada mes.', chart({ type: 'area', format: 'currency', target: 270000, label: 'MRR por mes', data: { labels: MONTHS, series: [{ name: 'MRR', values: mrr }] } }), 12),
        panel(
          'MRR por plan',
          'Apilado por mes.',
          chart({
            type: 'bar',
            stacked: true,
            format: 'currency',
            label: 'MRR por plan',
            data: {
              labels: MONTHS.slice(6),
              series: [
                { name: 'Starter', values: wave(28000, 600, 6, 400) },
                { name: 'Growth', values: wave(71000, 1500, 6, 800, 2) },
                { name: 'Scale', values: wave(86000, 2000, 6, 900, 3) },
                { name: 'Enterprise', values: wave(52000, 1800, 6, 700, 4) },
              ],
            },
          }),
          6,
        ),
        panel(
          'Por región',
          'MRR al cierre del mes y variación mensual.',
          table({
            caption: 'MRR por región',
            searchable: false,
            columns: [
              { key: 'region', label: 'Región' },
              { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
              { key: 'delta', label: 'Variación', type: 'delta', sortable: true },
            ],
            rows: [
              { id: 1, region: 'Lima', mrr: 112400, delta: 5.1 },
              { id: 2, region: 'Norte', mrr: 48200, delta: 3.4 },
              { id: 3, region: 'Sur', mrr: 39600, delta: -1.2 },
              { id: 4, region: 'Centro', mrr: 27100, delta: 2.2 },
              { id: 5, region: 'Internacional', mrr: 41100, delta: 9.8 },
            ],
          }),
          6,
        ),
      ),
    init() {},
  };
}

function analisisClientes() {
  return {
    html:
      header('Clientes', 'Altas, bajas, retención y cuentas que necesitan atención.') +
      stats([
        { label: 'Clientes activos', value: '1.284', delta: 2.1 },
        { label: 'Altas del mes', value: '64', delta: 12.3 },
        { label: 'Churn mensual', value: '1,9 %', delta: -0.3, suffix: ' pp', invert: true },
        { label: 'Retención neta de ingresos', value: '108 %', delta: 1, suffix: ' pp' },
      ]) +
      grid(
        panel('Clientes activos', 'Al cierre de cada mes.', chart({ type: 'line', label: 'Clientes activos', data: { labels: MONTHS, series: [{ name: 'Clientes', values: wave(1010, 25, 12, 8) }] } }), 6),
        panel(
          'Altas y bajas',
          'Cuentas nuevas y cancelaciones por mes.',
          chart({ type: 'bar', label: 'Altas y bajas', data: { labels: MONTHS.slice(6), series: [{ name: 'Altas', values: [51, 48, 57, 60, 58, 64] }, { name: 'Bajas', values: [27, 25, 24, 26, 22, 24] }] } }),
          6,
        ),
      ) +
      table({
        caption: 'Cuentas en riesgo',
        clickable: true,
        columns: [
          { key: 'account', label: 'Cuenta', sortable: true },
          { key: 'health', label: 'Salud', type: 'badge', tones: { Crítica: 'danger', Baja: 'warning', Media: 'info' } },
          { key: 'usage', label: 'Uso (30 días)', type: 'delta', sortable: true },
          { key: 'mrr', label: 'MRR', type: 'currency', sortable: true, hideBelow: 640 },
          { key: 'renewal', label: 'Renovación', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows: [
          { id: 1, account: 'Kuntur Energía', health: 'Crítica', usage: -42, mrr: 8740, renewal: inH(24 * 18) },
          { id: 2, account: 'Altiplano Foods', health: 'Baja', usage: -21, mrr: 9620, renewal: inH(24 * 41) },
          { id: 3, account: 'Mercado Sur', health: 'Baja', usage: -17, mrr: 4310, renewal: inH(24 * 9) },
          { id: 4, account: 'Vértice Legal', health: 'Media', usage: -8, mrr: 2980, renewal: inH(24 * 70) },
        ],
      }),
    init(root) {
      $in(root, 'sami-data-table').addEventListener('samiRowClick', () => (location.hash = '#/clientes'));
    },
  };
}

function analisisEmbudo() {
  const stages = ['Visitas', 'Registros', 'Activados', 'En prueba', 'Pagan'];
  const vals = [48200, 6120, 3480, 1720, 412];
  return {
    html:
      header('Embudo de conversión', 'De la primera visita al primer pago, últimos 30 días.') +
      stats([
        { label: 'Visita → registro', value: '12,7 %', delta: 0.8, suffix: ' pp' },
        { label: 'Registro → activación', value: '56,9 %', delta: 2.4, suffix: ' pp' },
        { label: 'Prueba → pago', value: '24 %', delta: -1.1, suffix: ' pp' },
        { label: 'Conversión total', value: '0,85 %', delta: 0.05, suffix: ' pp' },
      ]) +
      grid(panel('Personas por etapa', 'Cada barra es una etapa del embudo.', chart({ type: 'bar', height: 300, label: 'Personas por etapa', data: { labels: stages, series: [{ name: 'Personas', values: vals }] } }), 12)) +
      table({
        caption: 'Conversión entre etapas',
        searchable: false,
        columns: [
          { key: 'step', label: 'Paso' },
          { key: 'people', label: 'Personas', type: 'number' },
          { key: 'rate', label: 'Conversión', type: 'percent' },
          { key: 'delta', label: 'Vs. mes anterior', type: 'delta' },
        ],
        rows: stages.slice(1).map((s, i) => ({ id: i, step: `${stages[i]} → ${s}`, people: vals[i + 1], rate: Math.round((vals[i + 1] / vals[i]) * 1000) / 10, delta: [0.8, 2.4, -3.2, -1.1][i] })),
      }),
    init() {},
  };
}

function uso() {
  const days = Array.from({ length: 14 }, (_, i) => `${i + 1}`);
  return {
    html:
      header('Uso del producto', 'Quién usa SAMI Analytics, cuánto y qué funciones.') +
      stats([
        { label: 'Usuarios activos (día)', value: '3.912', delta: 3.6 },
        { label: 'Usuarios activos (semana)', value: '7.480', delta: 2.2 },
        { label: 'Sesiones por usuario', value: '4,3', delta: 0.4, suffix: '' },
        { label: 'Tiempo medio por sesión', value: '11 min', delta: -0.5, suffix: ' min' },
      ]) +
      grid(
        panel('Usuarios activos por día', 'Últimos 14 días.', chart({ type: 'line', label: 'Usuarios activos por día', data: { labels: days, series: [{ name: 'Usuarios', values: wave(3600, 22, 14, 260) }] } }), 8),
        panel(
          'Adopción de funciones',
          '% de cuentas que la usaron este mes.',
          `<div class="demo-stack">
            <sami-progress label="Informes programados" value="72"></sami-progress>
            <sami-progress label="Paneles compartidos" value="58"></sami-progress>
            <sami-progress label="Alertas de métricas" value="41"></sami-progress>
            <sami-progress label="Exportación a CSV" value="83"></sami-progress>
            <sami-progress label="API" value="19" tone="warning"></sami-progress>
          </div>`,
          4,
        ),
      ) +
      table({
        caption: 'Cuentas con más uso',
        columns: [
          { key: 'account', label: 'Cuenta', sortable: true },
          { key: 'users', label: 'Usuarios activos', type: 'number', sortable: true },
          { key: 'sessions', label: 'Sesiones', type: 'number', sortable: true },
          { key: 'delta', label: 'Variación', type: 'delta', sortable: true },
        ],
        rows: COMPANIES.slice(0, 8).map((c, i) => ({ id: i, account: c, users: 420 - i * 37, sessions: 6100 - i * 520, delta: [6.2, 3.1, -2.4, 8.8, 1.2, -0.6, 4.4, 2.9][i] })),
      }),
    init() {},
  };
}

/* ============================================================= OPERACIÓN */

const ORDER_STATES = ['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Entregado', 'Enviado', 'Cancelado'];
const ORDER_TONES = { Pendiente: 'warning', 'En preparación': 'info', Enviado: 'accent', Entregado: 'success', Cancelado: 'neutral' };

function pedidos() {
  const all = Array.from({ length: 26 }, (_, i) => ({
    id: `PED-${10480 - i}`,
    customer: pick(COMPANIES, i * 3),
    items: 1 + (i % 4),
    total: 120 + ((i * 1370) % 2400),
    state: pick(ORDER_STATES, i),
    date: ago(3 + i * 7),
  }));
  const count = s => all.filter(o => o.state === s).length;
  const tabs = [
    { value: 'all', label: 'Todos', badge: all.length },
    { value: 'Pendiente', label: 'Pendientes', badge: count('Pendiente') },
    { value: 'En preparación', label: 'En preparación', badge: count('En preparación') },
    { value: 'Enviado', label: 'Enviados' },
    { value: 'Entregado', label: 'Entregados' },
  ];
  const next = { Pendiente: 'En preparación', 'En preparación': 'Enviado', Enviado: 'Entregado' };
  const nextLabel = { Pendiente: 'Empezar a preparar', 'En preparación': 'Marcar como enviado', Enviado: 'Marcar como entregado' };
  return {
    html:
      header('Pedidos', 'Pedidos de tus clientes y su estado de entrega.', `<sami-button icon="download" id="pe-export">Exportar</sami-button>`) +
      `<sami-tabs id="pe-tabs" variant="pill" label="Filtrar por estado" items="${j(tabs)}"></sami-tabs>` +
      table({
        id: 'pe-table',
        caption: 'Pedidos',
        clickable: true,
        placeholder: 'Buscar pedido o cliente',
        empty: 'No hay pedidos en este estado',
        columns: [
          { key: 'id', label: 'Pedido', sortable: true },
          { key: 'customer', label: 'Cliente', sortable: true },
          { key: 'items', label: 'Artículos', type: 'number', hideBelow: 720 },
          { key: 'total', label: 'Total', type: 'currency', sortable: true },
          { key: 'state', label: 'Estado', type: 'badge', tones: ORDER_TONES },
          { key: 'date', label: 'Fecha', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows: all,
      }) +
      drawer('pe-drawer', 'Pedido', '', `<sami-button slot="footer" id="pe-cancel" variant="danger-ghost" label="Cancelar pedido"></sami-button><sami-button slot="footer" id="pe-advance" variant="primary" label="Avanzar"></sami-button>`),
    init(root) {
      const t = $in(root, '#pe-table');
      const d = $in(root, '#pe-drawer');
      let filter = 'all';
      let current = null;
      const refresh = () => (t.rows = filter === 'all' ? all : all.filter(o => o.state === filter));
      $in(root, '#pe-tabs').addEventListener('samiChange', ev => {
        filter = ev.detail;
        refresh();
      });
      const render = o => {
        d.setAttribute('heading', `Pedido ${o.id}`);
        const history = [{ title: 'Pedido recibido', time: o.date, icon: 'inbox' }];
        const steps = ['En preparación', 'Enviado', 'Entregado'];
        const reached = o.state === 'Cancelado' ? -1 : steps.indexOf(o.state);
        steps.slice(0, reached + 1).forEach((s, i) => history.unshift({ title: s, time: ago(2 + (reached - i) * 20), icon: 'check', tone: 'success' }));
        if (o.state === 'Cancelado') history.unshift({ title: 'Cancelado por el cliente', tone: 'danger', icon: 'x-circle', time: ago(1) });
        $in(d, '.js-body').innerHTML =
          dl([
            ['Cliente', esc(o.customer)],
            ['Estado', badge(o.state, ORDER_TONES[o.state])],
            ['Artículos', String(o.items)],
            ['Total', money(o.total)],
            ['Fecha', dateLong(o.date)],
          ]) + `<h3 class="demo-subtitle">Historial</h3><sami-timeline compact items="${j(history)}"></sami-timeline>`;
        const adv = $in(root, '#pe-advance');
        adv.hidden = !next[o.state];
        adv.label = nextLabel[o.state] || '';
        $in(root, '#pe-cancel').hidden = !['Pendiente', 'En preparación'].includes(o.state);
      };
      t.addEventListener('samiRowClick', ev => {
        current = all.find(o => o.id === ev.detail.id);
        render(current);
        d.show();
      });
      const setState = (state, msg) => {
        current.state = state;
        refresh();
        render(current);
        ok(msg, `Pedido ${current.id} · ${current.customer}`);
      };
      $in(root, '#pe-advance').addEventListener('click', () => setState(next[current.state], `Pedido: ${next[current.state].toLowerCase()}`));
      $in(root, '#pe-cancel').addEventListener('click', () => setState('Cancelado', 'Pedido cancelado'));
      $in(root, '#pe-export').addEventListener('click', () => ok('Pedidos exportados', 'pedidos.csv se descargó.'));
    },
  };
}

const INVOICE_TONES = { Pagada: 'success', Pendiente: 'warning', Vencida: 'danger', Borrador: 'neutral' };

function facturas() {
  const states = ['Pagada', 'Pagada', 'Pendiente', 'Vencida', 'Pagada', 'Pendiente', 'Borrador'];
  const all = Array.from({ length: 20 }, (_, i) => {
    const state = pick(states, i);
    return {
      id: `F-0${200 - i}`,
      customer: pick(COMPANIES, i * 7 + 2),
      issued: ago(24 * (2 + i * 4)),
      due: state === 'Vencida' ? ago(24 * (3 + i)) : inH(24 * (5 + i * 2)),
      amount: 980 + ((i * 2290) % 18000),
      state,
    };
  });
  const overdue = all.filter(f => f.state === 'Vencida');
  const overdueSum = overdue.reduce((a, f) => a + f.amount, 0);
  return {
    html:
      header('Facturas', 'Facturación emitida, cobros y vencimientos.', `<sami-button variant="primary" icon="plus" id="fa-new">Nueva factura</sami-button>`) +
      `<sami-alert tone="danger" heading="${overdue.length} facturas vencidas por ${esc(money(overdueSum))}">Envía un recordatorio o revisa el método de pago del cliente.<sami-button slot="actions" size="sm" id="fa-show-overdue" label="Ver vencidas"></sami-button></sami-alert>` +
      stats([
        { label: 'Emitido este mes', value: '146 mil US$', delta: 5.4 },
        { label: 'Cobrado', value: '118 mil US$', delta: 3.9 },
        { label: 'Pendiente de cobro', value: '19,6 mil US$', delta: -6.1, invert: true },
        { label: 'Vencido', value: money(overdueSum), delta: 12, invert: true },
      ]) +
      `<sami-tabs id="fa-tabs" variant="pill" label="Filtrar por estado" items="${j([
        { value: 'all', label: 'Todas' },
        { value: 'Pendiente', label: 'Pendientes' },
        { value: 'Vencida', label: 'Vencidas', badge: overdue.length },
        { value: 'Pagada', label: 'Pagadas' },
        { value: 'Borrador', label: 'Borradores' },
      ])}"></sami-tabs>` +
      table({
        id: 'fa-table',
        caption: 'Facturas',
        clickable: true,
        placeholder: 'Buscar factura o cliente',
        empty: 'No hay facturas en este estado',
        columns: [
          { key: 'id', label: 'Factura', sortable: true },
          { key: 'customer', label: 'Cliente', sortable: true },
          { key: 'issued', label: 'Emitida', type: 'date', sortable: true, hideBelow: 900 },
          { key: 'due', label: 'Vence', type: 'date', sortable: true, hideBelow: 720 },
          { key: 'amount', label: 'Importe', type: 'currency', sortable: true },
          { key: 'state', label: 'Estado', type: 'badge', tones: INVOICE_TONES },
        ],
        rows: all,
      }) +
      drawer('fa-drawer', 'Factura', '', `<sami-button slot="footer" id="fa-remind" label="Enviar recordatorio"></sami-button><sami-button slot="footer" id="fa-paid" variant="primary" label="Marcar como pagada"></sami-button>`) +
      drawer(
        'fa-new-drawer',
        'Nueva factura',
        `<div class="demo-stack">
          <sami-select id="fa-n-customer" label="Cliente" placeholder="Elige un cliente" options="${j(COMPANIES)}"></sami-select>
          <sami-text-field id="fa-n-amount" label="Importe" type="number" hint="En US$, impuestos incluidos"></sami-text-field>
          <sami-text-field id="fa-n-due" label="Vencimiento" type="date"></sami-text-field>
          <sami-textarea id="fa-n-notes" label="Notas para el cliente" rows="3" maxlength="300"></sami-textarea>
          <sami-file-upload label="Adjuntos" hint="Orden de compra u otros documentos. PDF, hasta 10 MB." accept=".pdf" multiple max-size-mb="10"></sami-file-upload>
        </div>`,
        `<sami-button slot="footer" id="fa-n-draft" label="Guardar borrador"></sami-button><sami-button slot="footer" id="fa-n-issue" variant="primary" label="Emitir factura"></sami-button>`,
        'lg',
      ),
    init(root) {
      const t = $in(root, '#fa-table');
      const tabs = $in(root, '#fa-tabs');
      const d = $in(root, '#fa-drawer');
      let filter = 'all';
      let current = null;
      const refresh = () => (t.rows = filter === 'all' ? all : all.filter(f => f.state === filter));
      tabs.addEventListener('samiChange', ev => {
        filter = ev.detail;
        refresh();
      });
      $in(root, '#fa-show-overdue').addEventListener('click', () => {
        tabs.value = 'Vencida';
        filter = 'Vencida';
        refresh();
      });
      t.addEventListener('samiRowClick', ev => {
        current = all.find(f => f.id === ev.detail.id);
        d.setAttribute('heading', `Factura ${current.id}`);
        $in(d, '.js-body').innerHTML = dl([
          ['Cliente', esc(current.customer)],
          ['Estado', badge(current.state, INVOICE_TONES[current.state])],
          ['Importe', money(current.amount)],
          ['Emitida', dateLong(current.issued)],
          ['Vence', dateLong(current.due)],
          ['Método de pago', 'Transferencia bancaria'],
        ]);
        $in(root, '#fa-paid').hidden = current.state === 'Pagada';
        $in(root, '#fa-remind').hidden = !['Pendiente', 'Vencida'].includes(current.state);
        d.show();
      });
      $in(root, '#fa-remind').addEventListener('click', () => {
        d.close();
        ok('Recordatorio enviado', `${current.customer} recibirá un correo con la factura ${current.id}.`);
      });
      $in(root, '#fa-paid').addEventListener('click', () => {
        current.state = 'Pagada';
        refresh();
        d.close();
        ok('Factura marcada como pagada', current.id);
      });
      const nd = $in(root, '#fa-new-drawer');
      $in(root, '#fa-new').addEventListener('click', () => nd.show());
      const create = state => {
        const c = $in(root, '#fa-n-customer');
        const a = $in(root, '#fa-n-amount');
        c.error = c.value ? undefined : 'Elige el cliente';
        a.error = Number(a.value) > 0 ? undefined : 'Escribe un importe mayor que 0';
        if (c.error || a.error) return;
        const due = valueOf($in(root, '#fa-n-due'));
        const id = `F-0${201 + all.length - 20}`;
        all.unshift({ id, customer: c.value, issued: new Date().toISOString(), due: due ? new Date(due).toISOString() : inH(24 * 30), amount: Number(a.value), state });
        refresh();
        nd.close();
        ok(state === 'Borrador' ? 'Borrador guardado' : 'Factura emitida', `${id} · ${c.value}`);
      };
      $in(root, '#fa-n-draft').addEventListener('click', () => create('Borrador'));
      $in(root, '#fa-n-issue').addEventListener('click', () => create('Pendiente'));
    },
  };
}

function suscripciones() {
  const plans = ['Starter', 'Growth', 'Scale', 'Enterprise'];
  const price = { Starter: 49, Growth: 290, Scale: 890, Enterprise: 2400 };
  const states = ['Activa', 'Activa', 'Activa', 'En prueba', 'Activa', 'Cancelada', 'Pago pendiente'];
  const tones = { Activa: 'success', 'En prueba': 'info', Cancelada: 'neutral', 'Pago pendiente': 'warning' };
  const rows = Array.from({ length: 18 }, (_, i) => {
    const plan = pick(plans, i * 3 + 1);
    return { id: i, customer: pick(COMPANIES, i * 5), plan, state: pick(states, i), mrr: price[plan] * (1 + (i % 5)), renewal: inH(24 * (4 + ((i * 13) % 300))) };
  });
  return {
    html:
      header('Suscripciones', 'Planes contratados por tus clientes, renovaciones y cancelaciones.') +
      stats([
        { label: 'Suscripciones activas', value: '1.284', delta: 2.1 },
        { label: 'En prueba', value: '86', delta: 9.4 },
        { label: 'Cancelaciones del mes', value: '24', delta: -7.7, invert: true },
        { label: 'Renuevan en 30 días', value: '112', hint: 'Por 41,3 mil US$ de MRR' },
      ]) +
      grid(
        panel('Por plan', 'Suscripciones activas.', chart({ type: 'donut', height: 230, label: 'Suscripciones por plan', data: { labels: plans, series: [{ name: 'Suscripciones', values: [612, 418, 186, 68] }] } }), 4),
        panel(
          'Nuevas suscripciones',
          'Por mes y plan.',
          chart({
            type: 'bar',
            stacked: true,
            label: 'Nuevas suscripciones',
            data: { labels: MONTHS.slice(6), series: plans.map((p, k) => ({ name: p, values: wave([30, 14, 6, 2][k], 1, 6, 3, k) })) },
          }),
          8,
        ),
      ) +
      table({
        caption: 'Suscripciones',
        placeholder: 'Buscar cliente o plan',
        clickable: true,
        columns: [
          { key: 'customer', label: 'Cliente', sortable: true },
          { key: 'plan', label: 'Plan', type: 'badge', tones: { Starter: 'neutral', Growth: 'info', Scale: 'accent', Enterprise: 'success' } },
          { key: 'state', label: 'Estado', type: 'badge', tones },
          { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
          { key: 'renewal', label: 'Renovación', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows,
      }),
    init(root) {
      $in(root, 'sami-data-table').addEventListener('samiRowClick', () => (location.hash = '#/clientes'));
    },
  };
}

function clientes() {
  const plans = ['Starter', 'Growth', 'Scale', 'Enterprise'];
  const tones = { Activa: 'success', 'En riesgo': 'warning', 'Pago pendiente': 'danger', 'En prueba': 'info' };
  const all = COMPANIES.map((c, i) => ({
    id: i + 1,
    customer: { name: c, sub: `${pick(PEOPLE, i + 3)} · ${pick(['Lima', 'Arequipa', 'Trujillo', 'Cusco', 'Piura'], i)}` },
    name: c,
    plan: pick(plans, i * 3 + 2),
    mrr: 1200 + ((i * 2710) % 17000),
    state: pick(['Activa', 'Activa', 'En riesgo', 'Activa', 'Pago pendiente', 'Activa', 'En prueba'], i),
    since: ago(24 * (40 + i * 61)),
  }));
  return {
    html:
      header('Clientes', `${all.length} cuentas. Pulsa una fila para ver su ficha.`, `<sami-button variant="primary" icon="plus" id="cl-new">Nuevo cliente</sami-button>`) +
      table({
        id: 'cl-table',
        caption: 'Clientes',
        clickable: true,
        placeholder: 'Buscar cliente, contacto o ciudad',
        columns: [
          { key: 'customer', label: 'Cliente', type: 'user', sortable: true },
          { key: 'plan', label: 'Plan', hideBelow: 640 },
          { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
          { key: 'state', label: 'Estado', type: 'badge', tones },
          { key: 'since', label: 'Cliente desde', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows: all,
      }) +
      drawer('cl-drawer', 'Cliente', '', `<sami-button slot="footer" id="cl-mail" icon="mail" label="Escribir"></sami-button><sami-button slot="footer" id="cl-invoices" variant="primary" label="Ver facturas"></sami-button>`, 'lg') +
      drawer(
        'cl-new-drawer',
        'Nuevo cliente',
        `<div class="demo-stack">
          <sami-text-field id="cl-n-name" label="Empresa" required></sami-text-field>
          <sami-text-field id="cl-n-contact" label="Persona de contacto"></sami-text-field>
          <sami-text-field id="cl-n-mail" label="Correo" type="email" autocomplete="email"></sami-text-field>
          <sami-radio-group id="cl-n-plan" label="Plan" value="Growth" orientation="horizontal" options="${j(plans.map(p => ({ value: p, label: p })))}"></sami-radio-group>
          <sami-switch id="cl-n-trial" label="Empezar con 14 días de prueba" checked></sami-switch>
        </div>`,
        `<sami-button slot="footer" id="cl-n-cancel" label="Cancelar"></sami-button><sami-button slot="footer" id="cl-n-save" variant="primary" label="Crear cliente"></sami-button>`,
      ),
    init(root) {
      const t = $in(root, '#cl-table');
      const d = $in(root, '#cl-drawer');
      let current = null;
      t.addEventListener('samiRowClick', ev => {
        current = all.find(c => c.id === ev.detail.id);
        d.setAttribute('heading', current.name);
        $in(d, '.js-body').innerHTML =
          `<sami-tabs label="Ficha del cliente" items="${j([
            { value: 'resumen', label: 'Resumen' },
            { value: 'actividad', label: 'Actividad' },
          ])}">
            <div data-tab="resumen">${dl([
              ['Contacto', esc(current.customer.sub)],
              ['Correo', esc(mail(current.customer.sub.split(' · ')[0]))],
              ['Plan', esc(current.plan)],
              ['MRR', money(current.mrr)],
              ['Estado', badge(current.state, tones[current.state])],
              ['Cliente desde', dateLong(current.since)],
            ])}</div>
            <div data-tab="actividad"><sami-timeline items="${j([
              { title: 'Pago recibido', description: money(current.mrr), tone: 'success', icon: 'check', time: ago(30) },
              { title: 'Ticket resuelto', description: 'Exportación de informes', icon: 'life-buoy', time: ago(24 * 6) },
              { title: 'Renovó el plan ' + current.plan, tone: 'accent', icon: 'repeat', time: ago(24 * 40) },
              { title: 'Cuenta creada', time: current.since },
            ])}"></sami-timeline></div>
          </sami-tabs>`;
        d.show();
      });
      $in(root, '#cl-mail').addEventListener('click', () => {
        d.close();
        location.hash = '#/mensajes';
      });
      $in(root, '#cl-invoices').addEventListener('click', () => {
        d.close();
        location.hash = '#/facturas';
      });
      const nd = $in(root, '#cl-new-drawer');
      $in(root, '#cl-new').addEventListener('click', () => nd.show());
      $in(root, '#cl-n-cancel').addEventListener('click', () => nd.close());
      $in(root, '#cl-n-save').addEventListener('click', () => {
        const n = $in(root, '#cl-n-name');
        const m = $in(root, '#cl-n-mail');
        n.error = n.value.trim() ? undefined : 'Escribe el nombre de la empresa';
        m.error = !m.value || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value) ? undefined : 'Escribe un correo válido, p. ej. nombre@empresa.com';
        if (n.error || m.error) return;
        const trial = $in(root, '#cl-n-trial').checked;
        const contact = $in(root, '#cl-n-contact').value || 'Sin contacto';
        all.unshift({ id: Date.now(), customer: { name: n.value.trim(), sub: `${contact} · Lima` }, name: n.value.trim(), plan: $in(root, '#cl-n-plan').value, mrr: 0, state: trial ? 'En prueba' : 'Activa', since: new Date().toISOString() });
        t.rows = all.slice();
        nd.close();
        ok('Cliente creado', n.value.trim());
      });
    },
  };
}

/* =============================================================== SOPORTE */

const TICKET_TONES = { Urgente: 'danger', Alta: 'warning', Media: 'info', Baja: 'neutral', Abierto: 'accent', Pendiente: 'warning', Resuelto: 'success' };

function tickets() {
  const subjects = [
    'No puedo exportar informes a PDF',
    'Error al conectar la fuente de facturación',
    'Solicitud de factura con otro RUC',
    'El panel tarda en cargar',
    'Cambiar el administrador de la cuenta',
    'Duda sobre el límite de usuarios',
    'Los correos programados no llegan',
    'Pedido de nueva integración',
  ];
  const all = Array.from({ length: 16 }, (_, i) => ({
    id: `#${3120 - i}`,
    subject: pick(subjects, i),
    customer: pick(COMPANIES, i * 5 + 3),
    priority: pick(['Urgente', 'Alta', 'Media', 'Baja', 'Media'], i),
    state: pick(['Abierto', 'Abierto', 'Pendiente', 'Resuelto'], i),
    agent: { name: pick(PEOPLE, i + 1), sub: 'Soporte' },
    updated: ago(0.5 + i * 5),
  }));
  const tabs = s => all.filter(x => x.state === s).length;
  const conv = {};
  return {
    html:
      header('Tickets', 'Solicitudes de soporte de tus clientes.', `<sami-button variant="primary" icon="plus" id="tk-new">Nuevo ticket</sami-button>`) +
      stats([
        { label: 'Abiertos', value: String(tabs('Abierto')), delta: -12.5, invert: true },
        { label: 'Primera respuesta', value: '1 h 12 min', delta: -8, invert: true },
        { label: 'Resueltos esta semana', value: '58', delta: 11 },
        { label: 'Satisfacción', value: '94 %', delta: 1, suffix: ' pp' },
      ]) +
      `<sami-tabs id="tk-tabs" variant="pill" label="Filtrar por estado" items="${j([
        { value: 'Abierto', label: 'Abiertos', badge: tabs('Abierto') },
        { value: 'Pendiente', label: 'Pendientes del cliente', badge: tabs('Pendiente') },
        { value: 'Resuelto', label: 'Resueltos' },
        { value: 'all', label: 'Todos' },
      ])}"></sami-tabs>` +
      table({
        id: 'tk-table',
        caption: 'Tickets',
        clickable: true,
        placeholder: 'Buscar asunto o cliente',
        empty: 'No hay tickets aquí',
        columns: [
          { key: 'id', label: 'Ticket', width: '90px' },
          { key: 'subject', label: 'Asunto', sortable: true },
          { key: 'customer', label: 'Cliente', sortable: true, hideBelow: 720 },
          { key: 'priority', label: 'Prioridad', type: 'badge', tones: TICKET_TONES },
          { key: 'agent', label: 'Asignado', type: 'user', hideBelow: 1100 },
          { key: 'updated', label: 'Actualizado', type: 'date', sortable: true, hideBelow: 900 },
        ],
        rows: all.filter(x => x.state === 'Abierto'),
      }) +
      drawer(
        'tk-drawer',
        'Ticket',
        '',
        `<sami-button slot="footer" id="tk-resolve" label="Marcar como resuelto"></sami-button><sami-button slot="footer" id="tk-reply" variant="primary" icon="send" label="Responder"></sami-button>`,
        'lg',
      ) +
      drawer(
        'tk-new-drawer',
        'Nuevo ticket',
        `<div class="demo-stack">
          <sami-select id="tk-n-customer" label="Cliente" placeholder="Elige un cliente" options="${j(COMPANIES)}"></sami-select>
          <sami-text-field id="tk-n-subject" label="Asunto" required></sami-text-field>
          ${labeled('Prioridad', `<sami-segmented id="tk-n-priority" label="Prioridad" value="Media" options="${j(['Baja', 'Media', 'Alta', 'Urgente'].map(p => ({ value: p, label: p })))}"></sami-segmented>`)}
          <sami-textarea id="tk-n-body" label="Descripción" rows="5" auto-resize></sami-textarea>
        </div>`,
        `<sami-button slot="footer" id="tk-n-cancel" label="Cancelar"></sami-button><sami-button slot="footer" id="tk-n-save" variant="primary" label="Crear ticket"></sami-button>`,
      ),
    init(root) {
      const t = $in(root, '#tk-table');
      const d = $in(root, '#tk-drawer');
      let filter = 'Abierto';
      let current = null;
      const refresh = () => (t.rows = filter === 'all' ? all : all.filter(x => x.state === filter));
      $in(root, '#tk-tabs').addEventListener('samiChange', ev => {
        filter = ev.detail;
        refresh();
      });
      const render = () => {
        const msgs = conv[current.id];
        d.setAttribute('heading', `${current.id} · ${current.subject}`);
        $in(d, '.js-body').innerHTML =
          dl([
            ['Cliente', esc(current.customer)],
            ['Prioridad', badge(current.priority, TICKET_TONES[current.priority])],
            ['Estado', badge(current.state, TICKET_TONES[current.state])],
            ['Asignado a', esc(current.agent.name)],
          ]) +
          `<h3 class="demo-subtitle">Conversación</h3><sami-timeline items="${j(msgs)}"></sami-timeline>
          <sami-textarea id="tk-answer" label="Tu respuesta" rows="3" auto-resize placeholder="Escribe al cliente…"></sami-textarea>`;
        $in(root, '#tk-resolve').hidden = current.state === 'Resuelto';
      };
      t.addEventListener('samiRowClick', ev => {
        current = all.find(x => x.id === ev.detail.id);
        if (!conv[current.id])
          conv[current.id] = [
            { title: `${current.agent.name}`, user: current.agent.name, description: 'Gracias por escribirnos. ¿Nos confirmas desde qué navegador lo intentas?', time: ago(1) },
            { title: `Cliente de ${current.customer}`, user: current.customer, description: `${current.subject}. Nos pasa desde ayer en todas las cuentas.`, time: current.updated },
          ];
        render();
        d.show();
      });
      $in(root, '#tk-reply').addEventListener('click', () => {
        const a = $in(root, '#tk-answer');
        a.error = a.value.trim() ? undefined : 'Escribe tu respuesta';
        if (a.error) return;
        conv[current.id].unshift({ title: 'Ana Torres', user: 'Ana Torres', description: a.value.trim(), time: new Date().toISOString() });
        current.state = 'Pendiente';
        current.updated = new Date().toISOString();
        refresh();
        render();
        ok('Respuesta enviada', `${current.customer} recibirá tu mensaje por correo.`);
      });
      $in(root, '#tk-resolve').addEventListener('click', () => {
        current.state = 'Resuelto';
        refresh();
        d.close();
        ok('Ticket resuelto', `${current.id} · ${current.subject}`);
      });
      const nd = $in(root, '#tk-new-drawer');
      $in(root, '#tk-new').addEventListener('click', () => nd.show());
      $in(root, '#tk-n-cancel').addEventListener('click', () => nd.close());
      $in(root, '#tk-n-save').addEventListener('click', () => {
        const c = $in(root, '#tk-n-customer');
        const s = $in(root, '#tk-n-subject');
        c.error = c.value ? undefined : 'Elige el cliente';
        s.error = s.value.trim() ? undefined : 'Escribe el asunto';
        if (c.error || s.error) return;
        const id = `#${3121 + all.length - 16}`;
        all.unshift({ id, subject: s.value.trim(), customer: c.value, priority: $in(root, '#tk-n-priority').value, state: 'Abierto', agent: { name: 'Ana Torres', sub: 'Soporte' }, updated: new Date().toISOString() });
        refresh();
        nd.close();
        ok('Ticket creado', `${id} · ${s.value.trim()}`);
      });
    },
  };
}

function aprobaciones() {
  const all = [
    ['Descuento del 20 % para Andes Software', 'Comercial', 'Lucía Paredes', 5760],
    ['Reembolso de la factura F-0187', 'Finanzas', 'Mateo Quispe', 1240],
    ['Ampliación a 55 licencias de Rumbo Logística', 'Licencias', 'Valeria Soto', 3300],
    ['Viaje a Lima para la feria de retail', 'Gastos', 'Diego Ramos', 860],
    ['Alta del proveedor Nazca Studio', 'Compras', 'Camila Rojas', 12000],
    ['Cambio de plan a Enterprise de Clínica Austral', 'Comercial', 'Lucía Paredes', 2400],
    ['Acceso de administrador para Tomás Huamán', 'Accesos', 'Sofía Medina', null],
    ['Presupuesto de campaña del primer trimestre', 'Marketing', 'Andrés Villca', 18500],
  ].map((a, i) => ({ id: i + 1, title: a[0], type: a[1], requester: { name: a[2] }, amount: a[3], date: ago(2 + i * 9) }));
  return {
    html:
      header('Aprobaciones', 'Solicitudes de tu equipo que necesitan tu firma.') +
      `<sami-alert tone="info">Tu límite de firma es de 20.000 US$. Lo que lo supere pasa al comité de dirección.</sami-alert>` +
      table({
        id: 'ap-table',
        caption: 'Aprobaciones pendientes',
        clickable: true,
        empty: 'No hay aprobaciones pendientes',
        placeholder: 'Buscar solicitud o persona',
        columns: [
          { key: 'title', label: 'Solicitud', sortable: true },
          { key: 'type', label: 'Tipo', type: 'badge', tones: { Comercial: 'accent', Finanzas: 'info', Licencias: 'success', Gastos: 'warning', Compras: 'neutral', Accesos: 'danger', Marketing: 'info' }, hideBelow: 720 },
          { key: 'requester', label: 'Solicita', type: 'user', hideBelow: 900 },
          { key: 'amount', label: 'Importe', type: 'currency', sortable: true },
          { key: 'date', label: 'Recibida', type: 'date', sortable: true, hideBelow: 1100 },
        ],
        rows: all,
      }) +
      drawer(
        'ap-drawer',
        'Solicitud',
        '',
        `<sami-button slot="footer" id="ap-reject" variant="danger-ghost" label="Rechazar"></sami-button><sami-button slot="footer" id="ap-approve" variant="primary" icon="check" label="Aprobar"></sami-button>`,
      ),
    init(root) {
      const t = $in(root, '#ap-table');
      const d = $in(root, '#ap-drawer');
      let rows = all.slice();
      let current = null;
      t.addEventListener('samiRowClick', ev => {
        current = rows.find(r => r.id === ev.detail.id);
        d.setAttribute('heading', current.title);
        $in(d, '.js-body').innerHTML =
          dl([
            ['Tipo', esc(current.type)],
            ['Solicita', esc(current.requester.name)],
            ['Importe', current.amount ? money(current.amount) : '—'],
            ['Recibida', dateLong(current.date)],
          ]) +
          `<p class="demo-muted">${esc(current.requester.name)} adjuntó la justificación y el visto bueno de su responsable.</p>
          <sami-textarea id="ap-comment" label="Comentario" hint="Obligatorio si rechazas" rows="3"></sami-textarea>`;
        d.show();
      });
      const resolve = approved => {
        const c = $in(root, '#ap-comment');
        if (!approved) {
          c.error = c.value.trim() ? undefined : 'Explica por qué la rechazas';
          if (c.error) return;
        }
        rows = rows.filter(r => r.id !== current.id);
        t.rows = rows;
        d.close();
        (approved ? ok : info)(approved ? 'Solicitud aprobada' : 'Solicitud rechazada', `${current.title}. Avisamos a ${current.requester.name}.`);
      };
      $in(root, '#ap-approve').addEventListener('click', () => resolve(true));
      $in(root, '#ap-reject').addEventListener('click', () => resolve(false));
    },
  };
}

function ayuda() {
  const faqs = [
    ['Primeros pasos', '¿Cómo conecto mi fuente de datos?', 'Ve a Ajustes › Integraciones, elige la fuente (facturación, CRM o base de datos) y sigue el asistente. La primera sincronización tarda unos minutos.'],
    ['Primeros pasos', '¿Cómo invito a mi equipo?', 'En Equipo y accesos pulsa «Invitar», escribe el correo y elige el rol. La persona recibe un enlace válido durante 7 días.'],
    ['Informes', '¿Cómo programo el envío de un informe?', 'Abre el informe, ve a la pestaña Programación, activa «Enviar automáticamente» y elige la frecuencia y los destinatarios.'],
    ['Informes', '¿Puedo exportar a Excel?', 'Sí: cualquier tabla y gráfico se exporta a CSV, que abre Excel. La exportación a PDF está disponible en todos los planes.'],
    ['Informes', '¿Por qué mis cifras no coinciden con la facturación?', 'Las cifras de MRR excluyen impuestos y pagos únicos. Revisa la definición de cada métrica en el detalle del informe.'],
    ['Facturación', '¿Cómo cambio de plan?', 'En Suscripción elige el nuevo plan. El cambio es inmediato y se prorratea en la siguiente factura.'],
    ['Facturación', '¿Dónde descargo mis facturas?', 'En Suscripción › Historial de facturas. También te llegan por correo cada mes.'],
    ['Cuenta y seguridad', '¿Cómo activo la verificación en dos pasos?', 'En Ajustes › Seguridad activa «Verificación en dos pasos» y escanea el código con tu app de autenticación.'],
    ['Cuenta y seguridad', '¿Cómo cierro sesión en otros dispositivos?', 'En Ajustes › Seguridad pulsa «Cerrar las demás sesiones».'],
  ];
  const cats = Array.from(new Set(faqs.map(f => f[0])));
  return {
    html:
      header('Centro de ayuda', 'Respuestas a las preguntas más frecuentes. Si no encuentras la tuya, abre un ticket.') +
      `<sami-text-field id="ay-search" label="Buscar en la ayuda" hide-label icon="search" placeholder="Buscar, p. ej. «exportar» o «plan»"></sami-text-field>` +
      `<div id="ay-groups">${cats
        .map(
          c =>
            `<section class="demo-help-group" data-cat="${esc(c)}"><h2 class="sami-section-title">${esc(c)}</h2><sami-accordion bordered>${faqs
              .filter(f => f[0] === c)
              .map(f => `<sami-accordion-item heading="${esc(f[1])}" data-text="${esc((f[1] + ' ' + f[2]).toLowerCase())}">${esc(f[2])}</sami-accordion-item>`)
              .join('')}</sami-accordion></section>`,
        )
        .join('')}</div>` +
      `<div id="ay-empty" hidden class="demo-reports-empty"><sami-empty-state icon="search" heading="No encontramos nada" description="Prueba con otras palabras o abre un ticket y te respondemos.">
        <sami-button href="#/tickets" variant="primary" label="Abrir un ticket"></sami-button></sami-empty-state></div>` +
      panel(
        '¿No encuentras lo que buscas?',
        'Nuestro equipo responde en menos de 2 horas en horario laboral.',
        `<div class="demo-row"><sami-button variant="primary" icon="life-buoy" href="#/tickets" label="Abrir un ticket"></sami-button><sami-button icon="mail" href="#/mensajes" label="Escribir al equipo"></sami-button></div>`,
      ),
    init(root) {
      const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      $in(root, '#ay-search').addEventListener('samiInput', ev => {
        const q = norm(ev.detail || '').trim();
        let any = 0;
        root.querySelectorAll('.demo-help-group').forEach(g => {
          let visible = 0;
          g.querySelectorAll('sami-accordion-item').forEach(it => {
            const show = !q || norm(it.getAttribute('data-text')).indexOf(q) >= 0;
            it.hidden = !show;
            if (show) visible++;
          });
          g.hidden = visible === 0;
          any += visible;
        });
        $in(root, '#ay-empty').hidden = any > 0;
      });
    },
  };
}

/* =============================================================== SISTEMA */

function equipo() {
  const roles = ['Administrador', 'Editor', 'Lector'];
  const tones = { Administrador: 'danger', Editor: 'accent', Lector: 'neutral', Invitado: 'warning' };
  const all = PEOPLE.map((p, i) => ({
    id: i + 1,
    member: { name: p, sub: mail(p) },
    role: i === 0 ? 'Administrador' : pick(roles, i),
    team: pick(['Finanzas', 'Ventas', 'Soporte', 'Producto'], i),
    twofa: i % 3 === 2 ? 'No' : 'Sí',
    last: ago(0.2 + i * 14),
  }));
  all.push({ id: 99, member: { name: 'Rocío Llanos', sub: 'rocio.llanos@nortelabs.example' }, role: 'Invitado', team: 'Marketing', twofa: '—', last: null });
  return {
    html:
      header('Equipo y accesos', 'Quién tiene acceso a SAMI Analytics y con qué permisos.', `<sami-button variant="primary" icon="plus" id="eq-invite">Invitar</sami-button>`) +
      stats([
        { label: 'Miembros', value: String(PEOPLE.length), hint: 'De 25 incluidos en tu plan' },
        { label: 'Invitaciones pendientes', value: '1' },
        { label: 'Administradores', value: String(all.filter(m => m.role === 'Administrador').length) },
        { label: 'Con verificación en dos pasos', value: '63 %', hint: '3 personas sin activarla' },
      ]) +
      table({
        id: 'eq-table',
        caption: 'Miembros del equipo',
        clickable: true,
        placeholder: 'Buscar persona o correo',
        columns: [
          { key: 'member', label: 'Persona', type: 'user', sortable: true },
          { key: 'role', label: 'Rol', type: 'badge', tones },
          { key: 'team', label: 'Equipo', hideBelow: 720 },
          { key: 'twofa', label: 'Dos pasos', type: 'badge', tones: { Sí: 'success', No: 'warning' }, hideBelow: 900 },
          { key: 'last', label: 'Último acceso', type: 'date', sortable: true, hideBelow: 1100 },
        ],
        rows: all,
      }) +
      drawer(
        'eq-drawer',
        'Invitar a una persona',
        `<div class="demo-stack">
          <sami-text-field id="eq-mail" label="Correo" type="email" required autocomplete="email" placeholder="nombre@nortelabs.example"></sami-text-field>
          <sami-radio-group id="eq-role" label="Rol" value="Editor" options="${j([
            { value: 'Administrador', label: 'Administrador', hint: 'Todo, incluida la facturación y los accesos' },
            { value: 'Editor', label: 'Editor', hint: 'Crea y edita informes y paneles' },
            { value: 'Lector', label: 'Lector', hint: 'Solo ve lo que se comparte con su equipo' },
          ])}"></sami-radio-group>
          <sami-select id="eq-team" label="Equipo" value="Finanzas" options="${j(['Finanzas', 'Ventas', 'Soporte', 'Producto', 'Marketing'])}"></sami-select>
          <sami-switch id="eq-2fa" label="Exigir verificación en dos pasos" checked></sami-switch>
        </div>`,
        `<sami-button slot="footer" id="eq-cancel" label="Cancelar"></sami-button><sami-button slot="footer" id="eq-send" variant="primary" icon="send" label="Enviar invitación"></sami-button>`,
      ) +
      drawer('eq-member', 'Persona', '', `<sami-button slot="footer" id="eq-remove" variant="danger-ghost" label="Quitar acceso"></sami-button><sami-button slot="footer" id="eq-save" variant="primary" label="Guardar"></sami-button>`),
    init(root) {
      const t = $in(root, '#eq-table');
      const d = $in(root, '#eq-drawer');
      $in(root, '#eq-invite').addEventListener('click', () => d.show());
      $in(root, '#eq-cancel').addEventListener('click', () => d.close());
      $in(root, '#eq-send').addEventListener('click', () => {
        const m = $in(root, '#eq-mail');
        m.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value || '') ? undefined : 'Escribe un correo válido, p. ej. nombre@nortelabs.example';
        if (m.error) return;
        const name = m.value.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        all.push({ id: Date.now(), member: { name, sub: m.value }, role: $in(root, '#eq-role').value, team: $in(root, '#eq-team').value, twofa: '—', last: null });
        t.rows = all.slice();
        d.close();
        ok('Invitación enviada', `${m.value} recibirá un enlace válido durante 7 días.`);
        m.value = '';
      });
      const md = $in(root, '#eq-member');
      let current = null;
      t.addEventListener('samiRowClick', ev => {
        current = all.find(x => x.id === ev.detail.id);
        md.setAttribute('heading', current.member.name);
        $in(md, '.js-body').innerHTML =
          dl([
            ['Correo', esc(current.member.sub)],
            ['Equipo', esc(current.team)],
            ['Último acceso', current.last ? dateLong(current.last) : 'Aún no aceptó la invitación'],
          ]) + `<sami-select id="eq-m-role" label="Rol" value="${esc(current.role === 'Invitado' ? 'Lector' : current.role)}" options="${j(roles)}"></sami-select>`;
        md.show();
      });
      $in(root, '#eq-save').addEventListener('click', () => {
        current.role = $in(root, '#eq-m-role').value;
        t.rows = all.slice();
        md.close();
        ok('Permisos actualizados', `${current.member.name} ahora es ${current.role.toLowerCase()}.`);
      });
      $in(root, '#eq-remove').addEventListener('click', () => {
        const i = all.indexOf(current);
        if (i >= 0) all.splice(i, 1);
        t.rows = all.slice();
        md.close();
        info('Acceso retirado', `${current.member.name} ya no puede entrar.`);
      });
    },
  };
}

function ajustes(param) {
  const tab = ['general', 'notificaciones', 'seguridad', 'integraciones'].indexOf(param) >= 0 ? param : 'general';
  const integrations = [
    ['Facturación', 'Sincroniza cobros, facturas y suscripciones.', true],
    ['CRM', 'Trae oportunidades y cuentas de tu CRM.', true],
    ['Almacén de datos', 'Conecta tu base de datos analítica.', false],
    ['Mensajería del equipo', 'Recibe alertas y envíos de informes en tus canales.', false],
  ];
  return {
    html:
      header('Ajustes', 'Configuración de la cuenta de Norte Labs.', `<sami-button variant="primary" id="aj-save" label="Guardar cambios"></sami-button>`) +
      `<sami-tabs id="aj-tabs" value="${tab}" label="Secciones de ajustes" items="${j([
        { value: 'general', label: 'General', icon: 'settings' },
        { value: 'notificaciones', label: 'Notificaciones', icon: 'bell' },
        { value: 'seguridad', label: 'Seguridad', icon: 'shield' },
        { value: 'integraciones', label: 'Integraciones', icon: 'link' },
      ])}">
        <div data-tab="general">${panel(
          'Empresa',
          'Se muestra en informes y facturas.',
          `<div class="demo-form">
            <sami-text-field label="Nombre de la empresa" value="Norte Labs S.A.C."></sami-text-field>
            <sami-text-field label="RUC" value="20601234567"></sami-text-field>
            <sami-select label="Zona horaria" value="America/Lima" options="${j([
              { value: 'America/Lima', label: '(GMT-5) Lima' },
              { value: 'America/Bogota', label: '(GMT-5) Bogotá' },
              { value: 'America/Mexico_City', label: '(GMT-6) Ciudad de México' },
              { value: 'Europe/Madrid', label: '(GMT+1) Madrid' },
            ])}"></sami-select>
            <sami-select label="Moneda de los informes" value="USD" options="${j([
              { value: 'USD', label: 'Dólar estadounidense (US$)' },
              { value: 'PEN', label: 'Sol peruano (S/)' },
              { value: 'EUR', label: 'Euro (€)' },
            ])}"></sami-select>
            <sami-select label="Idioma" value="es" options="${j([
              { value: 'es', label: 'Español' },
              { value: 'en', label: 'English' },
            ])}"></sami-select>
            ${labeled('Primer día de la semana', `<sami-segmented label="Primer día de la semana" value="lunes" options="${j([
              { value: 'lunes', label: 'Lunes' },
              { value: 'domingo', label: 'Domingo' },
            ])}"></sami-segmented>`)}
          </div>`,
        )}</div>
        <div data-tab="notificaciones">${panel(
          'Qué te avisamos',
          'Por correo y en la campana de notificaciones.',
          `<div class="demo-stack">
            <sami-switch label="Pagos rechazados" hint="En cuanto ocurren" checked></sami-switch>
            <sami-switch label="Tickets urgentes" hint="Cuando un cliente abre uno con prioridad urgente" checked></sami-switch>
            <sami-switch label="Aprobaciones pendientes" hint="Resumen diario a las 9:00" checked></sami-switch>
            <sami-switch label="Informes compartidos conmigo"></sami-switch>
            <sami-switch label="Novedades del producto"></sami-switch>
            <sami-radio-group label="Resumen por correo" value="weekly" orientation="horizontal" options="${j([
              { value: 'daily', label: 'Diario' },
              { value: 'weekly', label: 'Semanal' },
              { value: 'never', label: 'Nunca' },
            ])}"></sami-radio-group>
          </div>`,
        )}</div>
        <div data-tab="seguridad">${panel(
          'Acceso',
          'Protege la cuenta de tu empresa.',
          `<div class="demo-stack">
            <sami-switch label="Exigir verificación en dos pasos a todo el equipo" hint="3 personas tendrán que activarla en su próximo acceso"></sami-switch>
            <sami-radio-group label="Cerrar la sesión tras" value="8h" orientation="horizontal" options="${j([
              { value: '1h', label: '1 hora' },
              { value: '8h', label: '8 horas' },
              { value: '30d', label: '30 días' },
            ])}"></sami-radio-group>
            <sami-chips-input label="Dominios permitidos" hint="Solo correos de estos dominios pueden unirse" type="text" value="${j(['nortelabs.example'])}"></sami-chips-input>
            <sami-alert tone="warning" heading="Sesiones abiertas">Tienes 3 sesiones activas en otros dispositivos.<sami-button slot="actions" size="sm" id="aj-sessions" label="Cerrar las demás sesiones"></sami-button></sami-alert>
          </div>`,
        )}</div>
        <div data-tab="integraciones"><div class="demo-plans">${integrations
          .map(
            ([name, desc, on], i) => `<article class="sami-panel">
              <header class="sami-panel__head"><div><h3 class="sami-panel__title">${esc(name)}</h3><p class="sami-panel__sub">${esc(desc)}</p></div>
              ${on ? badge('Conectada', 'success') : badge('Sin conectar', 'neutral')}</header>
              <sami-button data-int="${i}" ${on ? '' : 'variant="primary"'} label="${on ? 'Configurar' : 'Conectar'}"></sami-button>
            </article>`,
          )
          .join('')}</div></div>
      </sami-tabs>`,
    init(root) {
      $in(root, '#aj-save').addEventListener('click', () => ok('Ajustes guardados'));
      $in(root, '#aj-sessions').addEventListener('click', ev => {
        ev.target.closest('sami-alert').remove();
        ok('Sesiones cerradas', 'Solo queda abierta esta sesión.');
      });
      root.querySelectorAll('[data-int]').forEach(b =>
        b.addEventListener('click', () => {
          const [name, , on] = integrations[Number(b.getAttribute('data-int'))];
          (on ? info : ok)(on ? `Configuración de ${name}` : `${name} conectada`, on ? 'La sincronización se ejecuta cada hora.' : 'La primera sincronización tarda unos minutos.');
        }),
      );
    },
  };
}

/* =============================================== CUENTA, MENSAJES Y LEGALES */

function perfil() {
  return {
    html:
      header('Mi perfil', 'Cómo te ve tu equipo en SAMI Analytics.', `<sami-button variant="primary" id="pr-save" label="Guardar cambios"></sami-button>`) +
      grid(
        panel(
          'Ana Torres',
          'Directora de Finanzas · Norte Labs',
          `<div class="demo-profile"><sami-avatar name="Ana Torres" size="72" status="online"></sami-avatar>
          <sami-file-upload label="Foto" hint="JPG o PNG, hasta 2 MB" accept="image/*" max-size-mb="2"></sami-file-upload></div>`,
          4,
        ),
        panel(
          'Datos personales',
          '',
          `<div class="demo-form">
            <sami-text-field id="pr-name" label="Nombre" value="Ana Torres" required autocomplete="name"></sami-text-field>
            <sami-text-field id="pr-mail" label="Correo" type="email" value="ana.torres@nortelabs.example" autocomplete="email"></sami-text-field>
            <sami-text-field label="Cargo" value="Directora de Finanzas"></sami-text-field>
            <sami-text-field label="Teléfono" type="tel" value="+51 1 555 0142" autocomplete="tel"></sami-text-field>
          </div>
          <sami-textarea label="Sobre mí" rows="3" maxlength="240" value="Llevo las finanzas y la planificación de Norte Labs. Pregúntame por presupuestos y previsiones."></sami-textarea>`,
          8,
        ),
      ),
    init(root) {
      $in(root, '#pr-save').addEventListener('click', () => {
        const n = $in(root, '#pr-name');
        const m = $in(root, '#pr-mail');
        n.error = n.value.trim() ? undefined : 'Escribe tu nombre';
        m.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value || '') ? undefined : 'Escribe un correo válido';
        if (!n.error && !m.error) ok('Perfil actualizado');
      });
    },
  };
}

function suscripcion() {
  const plans = [
    { id: 'growth', name: 'Growth', price: 1240, desc: 'Para equipos que empiezan a medir en serio.', features: ['25 usuarios', '10.000 créditos de análisis', '20 informes programados'] },
    { id: 'scale', name: 'Scale', price: 2890, desc: 'Más usuarios, API y soporte prioritario.', features: ['75 usuarios', '40.000 créditos de análisis', 'Informes programados ilimitados', 'API'] },
    { id: 'enterprise', name: 'Enterprise', price: null, desc: 'Inicio de sesión único, auditoría y acuerdo de nivel de servicio.', features: ['Usuarios ilimitados', 'Créditos a medida', 'SSO y auditoría', 'Gestor de cuenta'] },
  ];
  return {
    html:
      header('Suscripción', 'Tu plan, lo que llevas usado y tus facturas con SAMI.') +
      grid(
        panel(
          'Plan Growth',
          'Se renueva el 1 de enero de 2027 · 1.240 US$ al mes',
          `<div class="demo-stack">
            <sami-progress label="Créditos de análisis" value="6800" max="10000" tone="auto" value-text="6.800 de 10.000"></sami-progress>
            <sami-progress label="Usuarios" value="18" max="25" tone="auto" value-text="18 de 25"></sami-progress>
            <sami-progress label="Informes programados" value="17" max="20" tone="auto" value-text="17 de 20"></sami-progress>
          </div>`,
          8,
        ),
        panel('Método de pago', 'Tarjeta terminada en 4821 · vence 08/28', `<sami-button icon="credit-card" id="su-card" label="Cambiar tarjeta"></sami-button>`, 4),
      ) +
      `<h2 class="sami-section-title">Planes</h2><div class="demo-plans">${plans
        .map(
          p => `<article class="sami-panel demo-plan${p.id === 'growth' ? ' is-current' : ''}">
            <header class="sami-panel__head"><div><h3 class="sami-panel__title">${p.name}</h3><p class="sami-panel__sub">${esc(p.desc)}</p></div>${
            p.id === 'growth' ? badge('Tu plan', 'accent') : ''
          }</header>
            <p class="demo-plan__price">${p.price ? `${num(p.price)} US$ <span>/ mes</span>` : 'A medida'}</p>
            <ul class="demo-plan__list">${p.features.map(f => `<li><sami-icon name="check" size="14"></sami-icon>${esc(f)}</li>`).join('')}</ul>
            ${
              p.id === 'growth'
                ? `<sami-button disabled label="Plan actual"></sami-button>`
                : `<sami-button variant="${p.id === 'scale' ? 'primary' : 'secondary'}" data-plan="${p.id}" label="${p.price ? `Cambiar a ${p.name}` : 'Hablar con ventas'}"></sami-button>`
            }
          </article>`,
        )
        .join('')}</div>` +
      table({
        caption: 'Historial de facturas',
        searchable: false,
        columns: [
          { key: 'id', label: 'Factura' },
          { key: 'date', label: 'Fecha', type: 'date' },
          { key: 'amount', label: 'Importe', type: 'currency' },
          { key: 'state', label: 'Estado', type: 'badge', tones: { Pagada: 'success' } },
        ],
        rows: [0, 1, 2, 3, 4, 5].map(i => ({ id: `SAMI-2026-${String(12 - i).padStart(2, '0')}`, date: ago(24 * (10 + i * 30)), amount: 1240, state: 'Pagada' })),
      }) +
      `<sami-modal id="su-modal" heading="Cambiar al plan Scale" description="Pasas a 2.890 US$ al mes. Pagarás hoy la parte proporcional hasta el 1 de enero: 1.072 US$." size="sm">
        <sami-checkbox id="su-ok" label="Entiendo el nuevo precio"></sami-checkbox>
        <sami-button slot="footer" id="su-cancel" label="Cancelar"></sami-button>
        <sami-button slot="footer" id="su-confirm" variant="primary" label="Confirmar cambio"></sami-button>
      </sami-modal>`,
    init(root) {
      const modal = $in(root, '#su-modal');
      root.querySelectorAll('[data-plan]').forEach(b =>
        b.addEventListener('click', () => {
          if (b.getAttribute('data-plan') === 'enterprise') {
            ok('Solicitud enviada', 'Un gestor de cuenta te escribirá hoy.');
          } else modal.show();
        }),
      );
      $in(root, '#su-cancel').addEventListener('click', () => modal.close());
      $in(root, '#su-confirm').addEventListener('click', () => {
        const c = $in(root, '#su-ok');
        c.error = c.checked ? undefined : 'Confírmalo para continuar';
        if (c.error) return;
        modal.close();
        ok('Plan cambiado a Scale', 'Los nuevos límites ya están activos.');
      });
      $in(root, '#su-card').addEventListener('click', () => info('Cambiar tarjeta', 'En una app real se abre el formulario seguro del procesador de pagos.'));
    },
  };
}

const CONVERSATIONS = [
  {
    id: 'lucia',
    name: 'Lucía Paredes',
    unread: true,
    preview: '¿Podemos mover la revisión trimestral al jueves por la tarde?',
    time: ago(0.15),
    messages: [
      { title: 'Lucía Paredes', user: 'Lucía Paredes', description: '¿Podemos mover la revisión trimestral al jueves por la tarde? El miércoles tengo la visita a Clínica Austral.', time: ago(0.15) },
      { title: 'Ana Torres', user: 'Ana Torres', description: 'Te mando la agenda de la revisión en cuanto la cierre.', time: ago(26) },
    ],
  },
  {
    id: 'mateo',
    name: 'Mateo Quispe',
    unread: true,
    preview: 'Te dejé comentarios en el informe de churn por región.',
    time: ago(1),
    messages: [{ title: 'Mateo Quispe', user: 'Mateo Quispe', description: 'Te dejé comentarios en el informe de churn por región. El sur sube por dos cuentas grandes, no es tendencia.', time: ago(1) }],
  },
  {
    id: 'valeria',
    name: 'Valeria Soto',
    unread: false,
    preview: 'Listo, ya actualicé los objetivos de MRR para 2027.',
    time: ago(22),
    messages: [
      { title: 'Valeria Soto', user: 'Valeria Soto', description: 'Listo, ya actualicé los objetivos de MRR para 2027.', time: ago(22) },
      { title: 'Ana Torres', user: 'Ana Torres', description: '¿Puedes actualizar los objetivos de 2027 antes del viernes?', time: ago(50) },
    ],
  },
  {
    id: 'diego',
    name: 'Diego Ramos',
    unread: false,
    preview: 'Kuntur Energía pide una reunión por la renovación.',
    time: ago(70),
    messages: [{ title: 'Diego Ramos', user: 'Diego Ramos', description: 'Kuntur Energía pide una reunión por la renovación. Su uso bajó un 40 %.', time: ago(70) }],
  },
];

function mensajes(param) {
  let active = CONVERSATIONS.find(c => c.id === param) || CONVERSATIONS[0];
  return {
    html:
      header('Mensajes', 'Conversaciones con tu equipo.') +
      `<div class="demo-split">
        <article class="sami-panel demo-split__list" aria-label="Conversaciones">
          <div class="demo-row demo-split__head"><h2 class="sami-panel__title">Bandeja</h2><sami-button size="sm" variant="ghost" id="ms-read" label="Marcar todo como leído"></sami-button></div>
          <div id="ms-list"></div>
        </article>
        <article class="sami-panel demo-split__pane" id="ms-pane"></article>
      </div>`,
    init(root) {
      const list = $in(root, '#ms-list');
      const pane = $in(root, '#ms-pane');
      const relative = iso => {
        try {
          const diff = (new Date(iso).getTime() - Date.now()) / H;
          const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
          return Math.abs(diff) < 1 ? rtf.format(Math.round(diff * 60), 'minute') : Math.abs(diff) < 24 ? rtf.format(Math.round(diff), 'hour') : rtf.format(Math.round(diff / 24), 'day');
        } catch (e) {
          return dateLong(iso);
        }
      };
      const renderList = () => {
        list.innerHTML = CONVERSATIONS.map(
          c =>
            `<sami-menu-item value="${c.id}"${c.unread ? ' unread' : ''} description="${esc(c.preview)}" meta="${esc(relative(c.time))}" class="${
              c.id === active.id ? 'is-current' : ''
            }"><sami-avatar slot="start" name="${esc(c.name)}" size="32" decorative></sami-avatar>${esc(c.name)}</sami-menu-item>`,
        ).join('');
      };
      const renderPane = () => {
        // Hilo de más antiguo a más reciente (los datos de la demo vienen al revés)
        const thread = active.messages
          .slice()
          .reverse()
          .map((m, i) => ({ id: `${active.id}-${i}`, author: m.user || m.title, text: m.description, time: m.time, mine: (m.user || m.title) === 'Ana Torres', status: 'read' }));
        pane.innerHTML = `<sami-chat id="ms-chat" heading="${esc(active.name)}" subheading="${esc(mail(active.name))}" status="online" me="Ana Torres" height="420px" placeholder="Escribe a ${esc(
          active.name.split(' ')[0],
        )}…" messages="${j(thread)}"><sami-button slot="actions" variant="ghost" size="sm" icon-only icon="phone" label="Llamar"></sami-button><sami-button slot="actions" variant="ghost" size="sm" icon-only icon="video" label="Videollamada"></sami-button></sami-chat>`;
        $in(pane, '#ms-chat').addEventListener('samiSend', ev => {
          const now = new Date().toISOString();
          active.messages.unshift({ title: 'Ana Torres', user: 'Ana Torres', description: ev.detail, time: now });
          active.preview = `Tú: ${ev.detail}`;
          active.time = now;
          renderList();
        });
      };
      active.unread = false;
      renderList();
      renderPane();
      list.addEventListener('samiSelect', ev => {
        const id = ev.target.closest('sami-menu-item').getAttribute('value');
        active = CONVERSATIONS.find(c => c.id === id);
        active.unread = false;
        history.replaceState(null, '', `#/mensajes/${id}`);
        renderList();
        renderPane();
      });
      $in(root, '#ms-read').addEventListener('click', () => {
        CONVERSATIONS.forEach(c => (c.unread = false));
        renderList();
        ok('Todo marcado como leído');
      });
    },
  };
}

function notificaciones() {
  const items = [
    { title: 'Envío programado completado', description: 'El informe «Ingresos recurrentes mensuales» se envió a 6 personas.', icon: 'send', tone: 'success', time: ago(0.05), unread: true, href: '#/informes' },
    { title: 'Pago rechazado', description: 'El pago de Altiplano Foods fue rechazado. Se reintentará mañana a las 9:00.', icon: 'credit-card', tone: 'danger', time: ago(0.4), unread: true, href: '#/facturas' },
    { title: 'Expansión de cuenta', description: 'Rumbo Logística pasó de 40 a 55 licencias.', icon: 'trending-up', tone: 'accent', time: ago(2), unread: true, href: '#/clientes' },
    { title: 'Informe compartido', description: 'Mateo Quispe compartió «Churn de clientes» contigo.', icon: 'share', time: ago(31), unread: false, href: '#/analisis/detalle' },
    { title: 'Ticket urgente', description: 'Kuntur Energía no puede exportar informes a PDF.', icon: 'life-buoy', tone: 'warning', time: ago(52), unread: false, href: '#/tickets' },
    { title: 'Nueva aprobación', description: 'Lucía Paredes pide un descuento del 20 % para Andes Software.', icon: 'check-circle', tone: 'info', time: ago(75), unread: false, href: '#/aprobaciones' },
  ];
  return {
    html:
      header('Notificaciones', 'Todo lo que pasó en tu cuenta. Pulsa un aviso para ir a su página.', `<sami-button id="nt-read" label="Marcar todo como leído"></sami-button>`) +
      `<sami-tabs id="nt-tabs" variant="pill" label="Filtrar" items="${j([
        { value: 'all', label: 'Todas' },
        { value: 'unread', label: 'No leídas', badge: 3 },
      ])}"></sami-tabs>
      <article class="sami-panel"><div id="nt-list" class="demo-pop-list"></div></article>`,
    init(root) {
      let filter = 'all';
      const list = $in(root, '#nt-list');
      const tones = { success: 'is-success', danger: 'is-danger', accent: 'is-accent' };
      const render = () => {
        const shown = items.filter(i => filter === 'all' || i.unread);
        list.innerHTML = shown.length
          ? shown
              .map(
                i =>
                  `<sami-menu-item href="${i.href}"${i.unread ? ' unread' : ''} description="${esc(i.description)}" meta="${esc(dateLong(i.time))}"><span slot="start" class="demo-notif-icon ${
                    tones[i.tone] || ''
                  }"><sami-icon name="${i.icon}" size="15"></sami-icon></span>${esc(i.title)}</sami-menu-item>`,
              )
              .join('')
          : `<sami-empty-state icon="bell" heading="Estás al día" description="No tienes notificaciones sin leer."></sami-empty-state>`;
      };
      render();
      $in(root, '#nt-tabs').addEventListener('samiChange', ev => {
        filter = ev.detail;
        render();
      });
      $in(root, '#nt-read').addEventListener('click', () => {
        items.forEach(i => (i.unread = false));
        render();
        ok('Todo marcado como leído');
      });
    },
  };
}

function legal(kind) {
  const privacy = kind === 'privacidad';
  const updated = '1 de diciembre de 2026';
  const sections = privacy
    ? [
        ['Qué datos tratamos', 'Los datos de tu cuenta (nombre, correo, cargo), los datos de negocio que conectas para analizar y los registros técnicos necesarios para operar el servicio.'],
        ['Para qué los usamos', 'Para prestarte el servicio, mantenerlo seguro, darte soporte y enviarte los informes que programes. No vendemos tus datos ni los usamos para publicidad.'],
        ['Con quién los compartimos', 'Solo con proveedores que nos ayudan a operar el servicio (alojamiento, correo y cobros), bajo contrato y con las mismas garantías.'],
        ['Cuánto tiempo los guardamos', 'Mientras tu cuenta esté activa. Si la cierras, borramos tus datos en 30 días, salvo lo que la ley nos obligue a conservar.'],
        ['Tus derechos', 'Puedes acceder a tus datos, corregirlos, exportarlos o pedir que los borremos desde Ajustes o escribiendo a privacidad@sami.example.'],
      ]
    : [
        ['El servicio', 'SAMI Analytics es una herramienta para analizar datos de negocio. Te damos acceso según el plan que contrates.'],
        ['Tu cuenta', 'Eres responsable de lo que ocurre en tu cuenta y de mantener seguras tus credenciales. Avísanos si detectas un acceso no autorizado.'],
        ['Pagos', 'Los planes se pagan por adelantado cada mes o cada año. Los cambios de plan se prorratean en la siguiente factura.'],
        ['Tus datos', 'Los datos que conectas son tuyos. Solo los usamos para prestarte el servicio, como explica la política de privacidad.'],
        ['Cancelación', 'Puedes cancelar cuando quieras desde Suscripción. Conservarás el acceso hasta el final del periodo pagado.'],
      ];
  return {
    html:
      header(privacy ? 'Política de privacidad' : 'Términos del servicio', `Última actualización: ${updated}.`, `<sami-button icon="download" id="lg-pdf" label="Descargar PDF"></sami-button>`) +
      `<article class="sami-panel demo-prose">
        <sami-alert tone="neutral" icon="info">Texto de ejemplo para la demo. No es un documento legal.</sami-alert>
        ${sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
        <p>¿Dudas? Escríbenos desde el <a href="#/ayuda">centro de ayuda</a>${privacy ? '' : ' o revisa la <a href="#/privacidad">política de privacidad</a>'}.</p>
      </article>`,
    init(root) {
      $in(root, '#lg-pdf').addEventListener('click', () => ok('Documento descargado', `${privacy ? 'privacidad' : 'terminos'}.pdf`));
    },
  };
}

function acceso() {
  return {
    html: `<div class="demo-auth">
      <article class="sami-panel">
        <div class="demo-auth__brand">
          <svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#2f6bea" /><rect x="8" y="16" width="4" height="8" rx="2" fill="#fff" opacity=".55" /><rect x="14" y="11" width="4" height="13" rx="2" fill="#fff" opacity=".8" /><rect x="20" y="7" width="4" height="17" rx="2" fill="#fff" /></svg>
          <h1 class="demo-auth__title">Cerraste sesión</h1>
          <p class="sami-panel__sub">Vuelve a entrar para seguir en SAMI Analytics.</p>
        </div>
        <form id="ac-form" class="demo-stack" novalidate>
          <sami-text-field id="ac-mail" label="Correo" type="email" autocomplete="email" value="ana.torres@nortelabs.example" required></sami-text-field>
          <sami-text-field id="ac-pass" label="Contraseña" type="password" autocomplete="current-password" required></sami-text-field>
          <div class="demo-row demo-auth__row"><sami-checkbox label="Mantener la sesión iniciada" checked></sami-checkbox><a href="#/acceso" id="ac-forgot">¿Olvidaste tu contraseña?</a></div>
          <sami-button variant="primary" class="demo-auth__submit" id="ac-submit" label="Entrar"></sami-button>
        </form>
      </article>
      <p class="demo-auth__foot"><a href="#/terminos">Términos</a> · <a href="#/privacidad">Privacidad</a></p>
    </div>`,
    init(root) {
      const submit = () => {
        const m = $in(root, '#ac-mail');
        const p = $in(root, '#ac-pass');
        m.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value || '') ? undefined : 'Escribe tu correo';
        p.error = (p.value || '').length >= 6 ? undefined : 'La contraseña tiene al menos 6 caracteres';
        if (m.error || p.error) return;
        ok('Bienvenida de nuevo, Ana');
        location.hash = '#/panel/general';
      };
      $in(root, '#ac-submit').addEventListener('click', submit);
      $in(root, '#ac-form').addEventListener('submit', ev => {
        ev.preventDefault();
        submit();
      });
      $in(root, '#ac-forgot').addEventListener('click', ev => {
        ev.preventDefault();
        info('Te enviamos un enlace', 'Revisa tu correo para crear una contraseña nueva.');
      });
    },
  };
}

/* ================================================================ registro */


/* ---------------------------------------------------------------- pipeline */
const STAGES = [
  { id: 'lead', title: 'Prospecto', tone: 'neutral' },
  { id: 'contact', title: 'Contactado', tone: 'info' },
  { id: 'proposal', title: 'Propuesta', tone: 'warning', limit: 4 },
  { id: 'negotiation', title: 'Negociación', tone: 'accent' },
  { id: 'won', title: 'Ganado', tone: 'success' },
];
const dueIn = d => new Date(NOW + d * 24 * H).toISOString().slice(0, 10);
const DEALS = [
  { id: 'd1', column: 'lead', title: 'Clínica Austral', description: 'Panel de ocupación para 3 sedes', value: 14200, tags: [{ label: 'Salud', tone: 'info' }], assignees: [PEOPLE[0]], due: dueIn(9) },
  { id: 'd2', column: 'lead', title: 'Café Altura', value: 2600, priority: 'low', assignees: [PEOPLE[3]] },
  { id: 'd3', column: 'contact', title: 'Minera Pacífico', description: 'Pide integración con su ERP', value: 48000, priority: 'high', comments: 6, assignees: [PEOPLE[1], PEOPLE[4]], due: dueIn(-2) },
  { id: 'd4', column: 'contact', title: 'Textil Andina', value: 7800, comments: 2, assignees: [PEOPLE[2]], due: dueIn(4) },
  { id: 'd5', column: 'proposal', title: 'Norte Labs', description: 'Ampliación a 120 licencias', value: 26400, priority: 'medium', tags: [{ label: 'Upsell', tone: 'accent' }], assignees: [PEOPLE[0], PEOPLE[5]], due: dueIn(2) },
  { id: 'd6', column: 'proposal', title: 'Agro Sur', value: 9900, assignees: [PEOPLE[6]], due: dueIn(6) },
  { id: 'd7', column: 'negotiation', title: 'Banco Horizonte', description: 'Revisión legal del contrato', value: 72000, priority: 'high', tags: ['Enterprise'], comments: 11, assignees: [PEOPLE[1], PEOPLE[2], PEOPLE[7], PEOPLE[3]], due: dueIn(1) },
  { id: 'd8', column: 'won', title: 'Delta Logística', value: 18800, tags: [{ label: 'Firmado', tone: 'success' }], assignees: [PEOPLE[4]] },
  { id: 'd9', column: 'won', title: 'Pampa Foods', value: 12100, assignees: [PEOPLE[0]] },
];

function pipeline() {
  const owners = PEOPLE.slice(0, 6);
  return {
    html:
      header(
        'Pipeline comercial',
        'Arrastra las oportunidades entre etapas. Con teclado: asa de la tarjeta, Espacio y flechas.',
        `<sami-button variant="primary" icon="plus" id="pl-new" label="Nueva oportunidad"></sami-button>`,
      ) +
      `<div class="demo-toolbar"><sami-chip-group id="pl-owner" label="Responsable" show-label size="sm"></sami-chip-group><sami-avatar-group id="pl-team" label="Equipo comercial" max="5" size="28"></sami-avatar-group></div>
      <div id="pl-stats"></div>
      <sami-kanban id="pl-board" label="Oportunidades por etapa" addable></sami-kanban>` +
      drawer('pl-detail', 'Oportunidad', '', `<sami-button slot="footer" variant="danger-ghost" id="pl-lost" label="Marcar perdida" data-align="start"></sami-button><sami-button slot="footer" variant="primary" id="pl-advance" label="Avanzar etapa"></sami-button>`) +
      drawer(
        'pl-create',
        'Nueva oportunidad',
        `<div class="demo-form">
          <sami-combobox id="pl-account" label="Cuenta" required placeholder="Busca o elige una cuenta" options="${j(COMPANIES.map(c => ({ value: c, label: c })))}"></sami-combobox>
          <sami-text-field id="pl-amount" label="Importe estimado (USD)" type="number" min="0" required></sami-text-field>
          <sami-select id="pl-stage" label="Etapa" value="lead" options="${j(STAGES.map(st => ({ value: st.id, label: st.title })))}"></sami-select>
          <sami-date-picker id="pl-close" label="Cierre previsto" min="${dueIn(0)}"></sami-date-picker>
          <sami-range id="pl-prob" label="Probabilidad" min="0" max="100" step="5" value="40" suffix=" %"></sami-range>
          <sami-combobox id="pl-people" label="Responsables" multiple options="${j(PEOPLE)}"></sami-combobox>
        </div>`,
        `<sami-button slot="footer" variant="secondary" id="pl-cancel" label="Cancelar"></sami-button><sami-button slot="footer" variant="primary" id="pl-save" label="Crear"></sami-button>`,
      ),
    init(root) {
      const board = $in(root, '#pl-board');
      const chips = $in(root, '#pl-owner');
      let deals = DEALS.map(d => ({ ...d }));
      let owner = '';
      let current = null;
      const visible = () => (owner ? deals.filter(d => (d.assignees || []).indexOf(owner) >= 0) : deals);
      const renderStats = () => {
        const open = deals.filter(d => d.column !== 'won');
        const won = deals.filter(d => d.column === 'won');
        $in(root, '#pl-stats').innerHTML = stats([
          { label: 'Pipeline abierto', value: money(open.reduce((a, d) => a + d.value, 0)), delta: 6.4 },
          { label: 'Oportunidades', value: String(open.length), delta: 2, suffix: '' },
          { label: 'Ganado este mes', value: money(won.reduce((a, d) => a + d.value, 0)), delta: 12.1 },
          { label: 'Ticket medio', value: money(Math.round(deals.reduce((a, d) => a + d.value, 0) / deals.length)), delta: -1.8 },
        ]);
      };
      const render = () => {
        board.cards = visible().slice(); // copia: Stencil solo re-renderiza si cambia la referencia
        renderStats();
      };
      board.columns = STAGES;
      chips.options = [{ value: 'all', label: 'Todos' }].concat(owners.map(n => ({ value: n, label: n.split(' ')[0] })));
      chips.value = 'all';
      $in(root, '#pl-team').items = owners.map((n, i) => ({ name: n, status: i < 2 ? 'online' : undefined }));
      render();
      chips.addEventListener('samiChange', ev => {
        owner = ev.detail && ev.detail !== 'all' ? ev.detail : '';
        if (!ev.detail) chips.value = 'all';
        render();
      });
      board.addEventListener('samiCardMove', ev => {
        const d = deals.find(x => x.id === ev.detail.card.id);
        if (d) d.column = ev.detail.to;
        // Reordena el array maestro según el orden del tablero
        const order = ev.detail.cards.map(c => c.id);
        deals.sort((a, b) => (order.indexOf(a.id) + 1 || 999) - (order.indexOf(b.id) + 1 || 999));
        renderStats();
        if (ev.detail.to === 'won' && ev.detail.from !== 'won') ok(`${d.title} ganada`, money(d.value));
      });
      const det = $in(root, '#pl-detail');
      board.addEventListener('samiCardClick', ev => {
        current = deals.find(x => x.id === ev.detail.id);
        const stage = STAGES.find(st => st.id === current.column);
        det.heading = current.title;
        det.querySelector('.js-body').innerHTML =
          dl([
            ['Etapa', badge(stage.title, stage.tone === 'neutral' ? 'neutral' : stage.tone)],
            ['Importe', money(current.value)],
            ['Cierre previsto', current.due ? dateLong(current.due + 'T12:00:00') : '—'],
            ['Responsables', `<sami-avatar-group max="4" size="28" items="${j((current.assignees || []).map(n => ({ name: n })))}"></sami-avatar-group>`],
          ]) + (current.description ? `<p class="demo-muted">${esc(current.description)}</p>` : '');
        $in(root, '#pl-advance').disabled = current.column === 'won';
        det.show();
      });
      $in(root, '#pl-advance').addEventListener('click', () => {
        const i = STAGES.findIndex(st => st.id === current.column);
        if (i < STAGES.length - 1) current.column = STAGES[i + 1].id;
        det.close();
        render();
        ok(`${current.title} pasó a ${STAGES[Math.min(i + 1, STAGES.length - 1)].title}`);
      });
      $in(root, '#pl-lost').addEventListener('click', () => {
        deals = deals.filter(d => d !== current);
        det.close();
        render();
        info(`${current.title} marcada como perdida`);
      });
      const create = $in(root, '#pl-create');
      const openCreate = stage => {
        $in(root, '#pl-stage').value = stage || 'lead';
        create.show();
      };
      $in(root, '#pl-new').addEventListener('click', () => openCreate('lead'));
      board.addEventListener('samiAddCard', ev => openCreate(ev.detail));
      $in(root, '#pl-cancel').addEventListener('click', () => create.close());
      $in(root, '#pl-save').addEventListener('click', () => {
        const acc = $in(root, '#pl-account');
        const amt = $in(root, '#pl-amount');
        acc.error = acc.value ? undefined : 'Elige una cuenta';
        amt.error = Number(amt.value) > 0 ? undefined : 'Indica un importe mayor que 0';
        if (acc.error || amt.error) return;
        const people = $in(root, '#pl-people').value;
        deals.unshift({
          id: `d${Date.now()}`,
          column: $in(root, '#pl-stage').value,
          title: acc.value,
          value: Number(amt.value),
          due: $in(root, '#pl-close').value || undefined,
          assignees: Array.isArray(people) && people.length ? people : ['Ana Torres'],
          tags: [{ label: `${$in(root, '#pl-prob').value} %`, tone: 'neutral' }],
        });
        create.close();
        render();
        ok('Oportunidad creada', acc.value);
      });
    },
  };
}

/* -------------------------------------------------------------- calendario */
function calendario() {
  const base = new Date(NOW);
  const ym = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}`;
  const day = (d, t) => `${ym}-${String(d).padStart(2, '0')}${t ? `T${t}` : ''}`;
  const td = base.getDate();
  const dd = n => Math.max(1, Math.min(28, td + n));
  const crew = ['Mateo Vargas', 'Ana Torres', 'Lucía Ramos', 'Diego Salas'];
  let events = [
    { id: 'c0', title: 'Daily de soporte', start: day(Math.max(1, td - 7), '09:00'), end: day(Math.max(1, td - 7), '09:15'), tone: 'neutral', recurrence: 'weekdays', joinUrl: 'https://example.com/reunion/daily', organizer: 'Mateo Vargas', attendees: crew },
    { id: 'c1', title: 'Revisión trimestral', start: day(td, '11:00'), end: day(td, '12:30'), tone: 'accent', location: 'Sala Pacífico', organizer: 'Ana Torres', attendees: crew.slice(0, 3), description: 'Resultados de Q3 y plan de Q4.' },
    { id: 'c2', title: 'Demo Banco Horizonte', start: day(td, '15:00'), end: day(td, '16:00'), tone: 'success', joinUrl: 'https://example.com/reunion/horizonte', showAs: 'tentative', organizer: 'Lucía Ramos', attendees: ['Lucía Ramos', 'Ana Torres'] },
    { id: 'c5', title: '1:1 con Mateo', start: day(dd(-6), '16:00'), end: day(dd(-6), '16:30'), tone: 'neutral', recurrence: 'weekly', private: true },
    { id: 'c7', title: 'Formación de soporte', start: day(dd(1), '11:00'), end: day(dd(1), '13:00'), tone: 'info', category: 'Formación', location: 'Aula 2' },
    { id: 'c6', title: 'Webinar de producto', start: day(dd(2), '17:00'), end: day(dd(2), '18:00'), tone: 'warning', joinUrl: 'https://example.com/webinar' },
    { id: 'c9', title: 'Comité de precios', start: day(dd(-1), '10:00'), end: day(dd(-1), '11:00'), tone: 'warning', cancelled: true },
    { id: 'c3', title: 'Visita Clínica Austral', start: day(dd(3)), end: day(dd(4)), tone: 'info', showAs: 'elsewhere', location: 'Arequipa' },
    { id: 'c4', title: 'Cierre contable', start: day(27), end: day(28), tone: 'danger' },
    { id: 'c8', title: 'Renovación Norte Labs', start: day(21, '12:00'), end: day(21, '13:00'), tone: 'success', locked: true },
  ];
  return {
    html:
      header('Calendario', 'Reuniones, visitas y vencimientos del equipo.', `<sami-button variant="primary" icon="plus" id="cl-new" label="Nuevo evento"></sami-button>`) +
      `<article class="sami-panel"><sami-calendar id="cl-cal" label="Calendario del equipo" view="workweek" peek editable start-hour="7" end-hour="21" show-timezone>
        <sami-button slot="actions" size="sm" variant="ghost" icon="video" id="cl-meet" label="Reunirse ahora"></sami-button>
      </sami-calendar></article>` +
      drawer('cl-detail', 'Evento', '', `<sami-button slot="footer" variant="danger-ghost" id="cl-del" label="Eliminar" data-align="start"></sami-button><sami-button slot="footer" variant="secondary" id="cl-close" label="Cerrar"></sami-button><sami-button slot="footer" variant="primary" icon="pencil" id="cl-edit" label="Editar"></sami-button>`, 'sm') +
      `<sami-modal id="cl-create" size="lg" fullscreen-below="sm" heading="Nuevo evento" icon="calendar-plus">
        <sami-event-form id="cl-form">
          <sami-alert slot="notice" tone="info">Con el plan Equipo, cada reunión dura hasta 60 minutos y admite hasta 100 participantes. <a href="#/suscripcion">Ver planes</a></sami-alert>
        </sami-event-form>
        <sami-button slot="footer" variant="secondary" id="cl-cancel" label="Cancelar"></sami-button>
        <sami-button slot="footer" variant="primary" icon="send" id="cl-save" label="Enviar invitación"></sami-button>
      </sami-modal>`,
    init(root) {
      const cal = $in(root, '#cl-cal');
      cal.month = ym;
      cal.events = events;
      const det = $in(root, '#cl-detail');
      let current = null;
      // Con «peek», el clic abre la ficha rápida; «Abrir» de la ficha muestra el detalle completo
      cal.addEventListener('samiEventOpen', ev => {
        current = ev.detail;
        det.heading = current.title;
        const when = current.start.length > 10 ? new Date(current.start).toLocaleString('es', { dateStyle: 'full', timeStyle: 'short' }) : dateLong(current.start + 'T12:00:00');
        const endTxt = current.end ? (current.end.length > 10 ? current.end.slice(11) : dateLong(current.end + 'T12:00:00')) : '';
        det.querySelector('.js-body').innerHTML = dl([
          ['Cuándo', esc(when) + (endTxt ? ` → ${esc(endTxt)}` : '')],
          ['Lugar', esc(current.location || (current.joinUrl ? 'Reunión en línea' : '—'))],
          ['Organiza', esc(current.organizer || '—')],
          ['Asistentes', esc((current.attendees || []).join(', ') || '—')],
          ['Repetición', esc(current.recurrence ? 'Sí, es parte de una serie' : 'No se repite')],
          ['Notas', esc(current.description || '—')],
        ]);
        det.show();
      });
      $in(root, '#cl-close').addEventListener('click', () => det.close());
      // Mover o estirar un evento: la página decide (aquí, nada fuera de 7:00–21:00 ni sobre eventos bloqueados)
      cal.addEventListener('samiEventChange', ev => {
        const h = Number(ev.detail.start.slice(11, 13));
        if (ev.detail.start.length > 10 && (h < 7 || h >= 21)) {
          ev.preventDefault();
          info('Fuera de horario', 'Las reuniones van de 7:00 a 21:00');
          return;
        }
        events = events.map(e => (e.id === ev.detail.event.id ? { ...e, start: ev.detail.start, end: ev.detail.end } : e));
      });
      $in(root, '#cl-meet').addEventListener('click', () => ok('Sala lista', 'Comparte el enlace con tu equipo'));
      $in(root, '#cl-del').addEventListener('click', () => {
        events = events.filter(e => e.id !== (current.seriesId || current.id));
        cal.events = events;
        det.close();
        info('Evento eliminado', current.title);
      });
      // Crear o editar con sami-event-form (asistentes, repetición, ubicación, opciones y descripción)
      const create = $in(root, '#cl-create');
      const form = $in(root, '#cl-form');
      form.people = [...new Set([...PEOPLE, ...crew])].map(n => ({ value: mail(n), label: n, sub: mail(n) }));
      let editing = null;
      const openForm = ev => {
        editing = ev.id || null;
        create.heading = editing ? 'Editar evento' : 'Nuevo evento';
        create.icon = editing ? 'pencil' : 'calendar-plus';
        $in(root, '#cl-save').label = editing ? 'Guardar cambios' : 'Enviar invitación';
        form.value = { ...ev };
        create.open = true;
      };
      const openCreate = (start, end) => openForm({ start, end, organizer: 'Ana Torres', attendees: ['Ana Torres'] });
      $in(root, '#cl-new').addEventListener('click', () => openCreate(''));
      cal.addEventListener('samiDateClick', ev => openCreate(ev.detail));
      // Arrastrar en la rejilla horaria (como en Teams) propone fecha, hora y fin
      cal.addEventListener('samiRangeSelect', ev => openCreate(ev.detail.start, ev.detail.end));
      $in(root, '#cl-edit').addEventListener('click', () => {
        det.close();
        openForm(events.find(e => e.id === (current.seriesId || current.id)) || current);
      });
      $in(root, '#cl-cancel').addEventListener('click', () => (create.open = false));
      $in(root, '#cl-save').addEventListener('click', () => form.submit());
      form.addEventListener('samiSubmit', ev => {
        const e = ev.detail;
        if (e.online && !e.joinUrl) e.joinUrl = `https://example.com/reunion/${e.id}`;
        events = editing ? events.map(x => (x.id === editing ? e : x)) : events.concat(e);
        cal.month = e.start.slice(0, 10);
        cal.events = events;
        create.open = false;
        ok(editing ? 'Cambios guardados' : 'Invitación enviada', e.title);
      });
    },
  };
}

/* ======================================================= SEDES Y REPARTO */

const SEDES = [
  { id: 'hq', lat: -12.0931, lng: -77.0465, label: 'Sede central', description: 'San Isidro · 120 personas', tone: 'accent', text: 'HQ', addr: 'Av. Rivera Navarrete 501, San Isidro', staff: 120 },
  { id: 'callao', lat: -12.0566, lng: -77.1181, label: 'Almacén Callao', description: 'Stock sincronizado cada 5 minutos', tone: 'info', addr: 'Av. Argentina 3250, Callao', staff: 38 },
  { id: 'barranco', lat: -12.1467, lng: -77.0213, label: 'Oficina Barranco', description: 'Soporte y éxito de clientes', tone: 'success', addr: 'Av. Grau 320, Barranco', staff: 24 },
  { id: 'ate', lat: -12.0717, lng: -76.952, label: 'Centro Ate', description: 'Capacidad al 92 %', tone: 'warning', addr: 'Av. Nicolás Ayllón 4770, Ate', staff: 56, full: true },
];

function sedes() {
  const sedeItems = list =>
    list.map(s => ({ id: s.id, label: s.label, description: s.addr, meta: `${s.staff} pers.`, icon: 'map-pin', badge: s.full ? 'Casi llena' : undefined, badgeTone: s.full ? 'warning' : undefined }));
  const via = [[-12.0566, -77.0337], [-12.0655, -77.0333], [-12.076, -77.0322], [-12.0858, -77.031], [-12.0951, -77.0296], [-12.1046, -77.0281], [-12.1132, -77.0268]];
  const tail = [[-12.1132, -77.0268], [-12.1226, -77.0252], [-12.133, -77.0236], [-12.144, -77.0214]];
  const stops = [
    { title: 'Almacén Centro', description: 'Salida · 46 paquetes', time: '8:00', icon: 'package', tone: 'neutral' },
    { title: 'Rumbo Logística', description: 'Entregado · firma de Lucía Paredes', time: '8:25', icon: 'check', tone: 'success' },
    { title: 'Clínica Austral', description: 'Entregado · 2 cajas', time: '8:50', icon: 'check', tone: 'success' },
    { title: 'Brisa Hoteles', description: 'En camino · llegada prevista', time: '9:15', icon: 'clock', tone: 'accent' },
  ];
  return {
    html:
      header(
        'Sedes y reparto',
        'Dónde trabajamos, por dónde pasa el reparto de hoy y qué zonas cubrimos.',
        `<sami-button variant="primary" icon="map-pin" id="sd-add" label="Nueva sede"></sami-button>`,
      ) +
      stats([
        { label: 'Sedes', value: String(SEDES.length), hint: 'Lima y Callao', period: 'activas' },
        { label: 'Entregas hoy', value: '46', delta: 8.2, trend: [31, 35, 38, 36, 42, 46] },
        { label: 'A tiempo', value: '92 %', delta: 1.4, suffix: ' pts', trend: [88, 90, 89, 91, 90, 92] },
        { label: 'Kilómetros hoy', value: '184 km', delta: -3.1, invert: true, trend: [201, 196, 190, 192, 188, 184] },
      ]) +
      grid(
        panel(
          'Mapa de sedes',
          'Elige una sede en la lista para centrarla en el mapa.',
          `<sami-map id="sd-map" label="Mapa de sedes" height="420px" fit-markers locate></sami-map>`,
          8,
          `<sami-segmented id="sd-style" size="sm" label="Estilo del mapa"></sami-segmented>`,
        ),
        panel('Sedes', `${SEDES.length} ubicaciones`, `<sami-list-group id="sd-list" mode="action" label="Sedes" flush></sami-list-group>`, 4),
        panel(
          'Ruta de hoy',
          'Reparto 07 · trazado aproximado; el último tramo es el previsto.',
          `<sami-map id="sd-route" label="Ruta de reparto de hoy" height="380px" fit-markers map-style="muted"></sami-map><div class="demo-subtitle">Paradas</div><sami-timeline id="sd-stops" compact></sami-timeline>`,
          6,
        ),
        panel(
          'Zonas de cobertura',
          'Pulsa una zona para ver su superficie.',
          `<sami-map id="sd-zones" label="Zonas de cobertura" height="380px" fit-markers map-style="gray"></sami-map>
          <ul class="demo-legend" aria-label="Leyenda">
            <li><span class="demo-legend__sw demo-legend__sw--success"></span>Entrega el mismo día</li>
            <li><span class="demo-legend__sw demo-legend__sw--warning"></span>Entrega en 24 h</li>
            <li><span class="demo-legend__sw demo-legend__sw--accent demo-legend__sw--ring"></span>Radio de 2,5 km de la tienda</li>
          </ul>`,
          6,
        ),
      ) +
      drawer(
        'sd-new',
        'Nueva sede',
        `<div class="demo-form demo-form--one">
          <sami-text-field id="sd-name" label="Nombre" required placeholder="Por ejemplo: Oficina Miraflores"></sami-text-field>
          <sami-text-field id="sd-addr" label="Dirección" placeholder="Calle, número y distrito"></sami-text-field>
          <div>
            <span class="demo-label" id="sd-pick-label">Ubicación</span>
            <sami-map id="sd-pick" label="Elige la ubicación de la sede" height="260px" center="-12.1211,-77.0297" zoom="13" pin-mode map-style="muted"></sami-map>
            <p class="demo-muted sami-small" id="sd-pick-help" style="margin: 6px 0 0">Pulsa en el mapa para poner el pin; arrástralo para ajustarlo.</p>
          </div>
          <div class="demo-form-row">
            <sami-text-field id="sd-lat" label="Latitud" readonly placeholder="—"></sami-text-field>
            <sami-text-field id="sd-lng" label="Longitud" readonly placeholder="—"></sami-text-field>
          </div>
        </div>`,
        `<sami-button slot="footer" variant="secondary" id="sd-cancel" label="Cancelar"></sami-button><sami-button slot="footer" variant="primary" id="sd-save" label="Guardar sede"></sami-button>`,
      ),
    init(root) {
      const map = $in(root, '#sd-map');
      const list = $in(root, '#sd-list');
      const refresh = () => {
        map.markers = SEDES.map(({ id, lat, lng, label, description, tone, text }) => ({ id, lat, lng, label, description, tone, text }));
        list.items = sedeItems(SEDES);
      };
      refresh();
      const style = $in(root, '#sd-style');
      style.options = [
        { value: 'standard', label: 'Estándar' },
        { value: 'gray', label: 'Gris' },
        { value: 'muted', label: 'Suave' },
      ];
      style.value = 'standard';
      style.addEventListener('samiChange', ev => (map.mapStyle = ev.detail));
      list.addEventListener('samiSelect', ev => {
        const s = SEDES.find(x => x.id === ev.detail.id);
        if (!s) return;
        list.value = s.id;
        map.flyTo(s.lat, s.lng, 15);
        map.selected = s.id;
      });
      map.addEventListener('samiMarkerClick', ev => (list.value = ev.detail.id));

      const route = $in(root, '#sd-route');
      route.shapes = [
        { id: 'r1', type: 'line', points: via, label: 'Recorrido hecho', description: 'Almacén Centro → Clínica Austral', tone: 'accent' },
        { id: 'r2', type: 'line', points: tail, label: 'Tramo previsto', description: 'Clínica Austral → Brisa Hoteles', tone: 'accent', dashed: true },
      ];
      route.markers = [
        { id: 'p1', lat: -12.0566, lng: -77.0337, label: 'Almacén Centro', description: 'Salida 8:00', text: '1', tone: 'neutral' },
        { id: 'p2', lat: -12.0858, lng: -77.031, label: 'Rumbo Logística', description: 'Entregado 8:25', text: '2', tone: 'success' },
        { id: 'p3', lat: -12.1132, lng: -77.0268, label: 'Clínica Austral', description: 'Entregado 8:50', text: '3', tone: 'success' },
        { id: 'p4', lat: -12.144, lng: -77.0214, label: 'Brisa Hoteles', description: 'Llegada prevista 9:15', text: '4' },
      ];
      $in(root, '#sd-stops').items = stops;

      const zones = $in(root, '#sd-zones');
      zones.shapes = [
        { id: 'z1', type: 'polygon', label: 'Mismo día', description: 'San Isidro y Miraflores', tone: 'success', points: [[-12.085, -77.056], [-12.087, -77.018], [-12.13, -77.015], [-12.133, -77.042], [-12.11, -77.06]] },
        { id: 'z2', type: 'polygon', label: 'En 24 h', description: 'Surco y San Borja', tone: 'warning', dashed: true, points: [[-12.087, -77.018], [-12.082, -76.98], [-12.135, -76.975], [-12.13, -77.015]] },
        { id: 'z3', type: 'circle', center: [-12.1211, -77.0297], radius: 2500, label: 'Tienda Miraflores', description: 'Recojo y devoluciones', tone: 'accent' },
      ];
      zones.markers = [{ id: 'tienda', lat: -12.1211, lng: -77.0297, label: 'Tienda Miraflores', description: 'Av. Larco 450', tone: 'accent' }];

      // Nueva sede: nombre, dirección y un pin en el mapa
      const dlg = $in(root, '#sd-new');
      const pick = $in(root, '#sd-pick');
      const name = $in(root, '#sd-name');
      let pin = null;
      const showPin = m => {
        pin = m;
        $in(root, '#sd-lat').value = m ? m.lat.toFixed(5) : '';
        $in(root, '#sd-lng').value = m ? m.lng.toFixed(5) : '';
      };
      pick.addEventListener('samiMapClick', ev => {
        const m = { id: 'nueva', lat: ev.detail.lat, lng: ev.detail.lng, label: 'Nueva sede', draggable: true, tone: 'danger' };
        pick.markers = [m];
        showPin(m);
      });
      pick.addEventListener('samiMarkerMove', ev => showPin(ev.detail));
      $in(root, '#sd-add').addEventListener('click', () => {
        name.value = '';
        name.error = undefined;
        $in(root, '#sd-addr').value = '';
        pick.markers = [];
        showPin(null);
        dlg.show();
      });
      $in(root, '#sd-cancel').addEventListener('click', () => dlg.close());
      $in(root, '#sd-save').addEventListener('click', () => {
        name.error = name.value.trim() ? undefined : 'Escribe un nombre';
        if (name.error) return;
        if (!pin) {
          fail('Falta la ubicación', 'Pulsa en el mapa para poner el pin de la sede');
          return;
        }
        const id = `s${Date.now()}`;
        SEDES.push({ id, lat: pin.lat, lng: pin.lng, label: name.value.trim(), description: 'Nueva sede', tone: 'accent', addr: $in(root, '#sd-addr').value.trim() || 'Sin dirección', staff: 0 });
        refresh();
        dlg.close();
        map.fitToMarkers();
        ok('Sede creada', name.value.trim());
      });
    },
  };
}

/* ================================================== BASE DE CONOCIMIENTO */

const ARTICLES = {
  conectar: {
    title: 'Conectar tu fuente de facturación',
    cat: 'Primeros pasos',
    updated: ago(30),
    author: 'Valeria Soto',
    tags: ['Integraciones', 'Facturación'],
    html: `<h2 id="kb-a1">Antes de empezar</h2><p>Necesitas permiso de administrador en tu sistema de facturación y en SAMI. La primera sincronización trae los últimos 24 meses.</p>
<h2 id="kb-a2">Pasos</h2><ol><li>Ve a <strong>Ajustes › Integraciones</strong>.</li><li>Elige tu proveedor y pulsa <strong>Conectar</strong>.</li><li>Autoriza el acceso de solo lectura.</li></ol><p>Atajo: pulsa <sami-kbd shortcut="Ctrl+K"></sami-kbd> y escribe «integraciones».</p>
<h2 id="kb-a3">Qué se importa</h2><p>Clientes, suscripciones, facturas y pagos. No se importan datos de tarjetas.</p>
<h2 id="kb-a4">Si algo falla</h2><p>Revisa que la clave no haya caducado y vuelve a conectar. Si el error sigue, abre un ticket con la hora del intento.</p>`,
  },
  invitar: {
    title: 'Invitar a tu equipo',
    cat: 'Primeros pasos',
    updated: ago(72),
    author: 'Mateo Quispe',
    tags: ['Equipo'],
    html: `<h2 id="kb-b1">Roles</h2><p><strong>Administrador</strong> gestiona todo; <strong>Editor</strong> crea informes; <strong>Lector</strong> solo consulta.</p>
<h2 id="kb-b2">Enviar la invitación</h2><p>En <strong>Equipo y accesos</strong> pulsa <strong>Invitar</strong>, escribe el correo y elige el rol. El enlace dura 7 días.</p>
<h2 id="kb-b3">Quitar el acceso</h2><p>Desde la misma pantalla, abre el menú de la persona y elige <strong>Quitar acceso</strong>. Sus informes pasan a tu nombre.</p>`,
  },
  programar: {
    title: 'Programar el envío de un informe',
    cat: 'Informes',
    updated: ago(6),
    author: 'Ana Torres',
    tags: ['Informes', 'Correo'],
    html: `<h2 id="kb-c1">Elegir la frecuencia</h2><p>Abre el informe y pulsa <strong>Programar</strong>. Puedes enviarlo cada día, cada semana o cada mes.</p>
<h2 id="kb-c2">Destinatarios</h2><p>Añade correos de tu equipo o de fuera. Quien no tenga cuenta recibe un PDF.</p>
<h2 id="kb-c3">Formato</h2><p>PDF para leer, CSV para seguir trabajando en una hoja de cálculo.</p>`,
  },
  exportar: {
    title: 'Exportar datos a CSV',
    cat: 'Informes',
    updated: ago(200),
    author: 'Diego Ramos',
    tags: ['Exportar'],
    html: `<h2 id="kb-d1">Desde una tabla</h2><p>Pulsa <strong>Exportar</strong> encima de la tabla; se descarga lo que ves con los filtros aplicados.</p>
<h2 id="kb-d2">Desde un gráfico</h2><p>Cambia el gráfico a vista de tabla y exporta desde ahí.</p>`,
  },
  dospasos: {
    title: 'Activar la verificación en dos pasos',
    cat: 'Seguridad',
    updated: ago(12),
    author: 'Camila Rojas',
    tags: ['Seguridad', 'Cuenta'],
    html: `<h2 id="kb-e1">Por qué activarla</h2><p>Aunque alguien conozca tu contraseña, no podrá entrar sin el código de tu teléfono.</p>
<h2 id="kb-e2">Cómo activarla</h2><p>Ve a <a href="#/seguridad">Seguridad</a>, escanea el código con tu app de autenticación y escribe los 6 dígitos.</p>
<h2 id="kb-e3">Si cambias de teléfono</h2><p>Usa uno de tus códigos de respaldo para entrar y vuelve a activarla en el teléfono nuevo.</p>`,
  },
};

function conocimiento(param) {
  const cats = Array.from(new Set(Object.values(ARTICLES).map(a => a.cat)));
  const tree = cats.map(c => ({
    id: `cat-${c}`,
    label: c,
    icon: 'folder',
    children: Object.keys(ARTICLES)
      .filter(k => ARTICLES[k].cat === c)
      .map(k => ({ id: k, label: ARTICLES[k].title, icon: 'file-text' })),
  }));
  return {
    html:
      header(
        'Base de conocimiento',
        'Guías para clientes y para el equipo de soporte. Edítalas sin salir de la página.',
        `<sami-button icon="plus" id="kb-new" label="Nuevo artículo"></sami-button>`,
      ) +
      `<div class="demo-split">
        <article class="sami-panel">
          <sami-tree id="kb-tree" label="Artículos" filterable filter-placeholder="Filtrar artículos" guides></sami-tree>
        </article>
        <article class="sami-panel" id="kb-article">
          <header class="demo-kb__head">
            <div>
              <p class="sami-eyebrow" id="kb-cat"></p>
              <h2 class="demo-kb__title" id="kb-title" tabindex="-1"></h2>
              <p class="demo-muted sami-small" id="kb-meta"></p>
              <div class="demo-row" id="kb-tags"></div>
            </div>
            <div class="demo-row">
              <sami-copy-button id="kb-link" size="sm" label="Copiar enlace" copied-label="Enlace copiado"></sami-copy-button>
              <sami-toggle-button id="kb-edit" size="sm" icon="pencil" label="Editar" label-pressed="Editando"></sami-toggle-button>
            </div>
          </header>
          <div class="demo-kb">
            <div>
              <div class="demo-prose" id="kb-body"></div>
              <div id="kb-editor-wrap" hidden>
                <sami-rich-text id="kb-editor" label="Contenido del artículo" hide-label rows="14" word-count></sami-rich-text>
                <div class="demo-row demo-row--end">
                  <sami-button variant="secondary" id="kb-discard" label="Descartar"></sami-button>
                  <sami-button variant="primary" id="kb-publish" icon="check" label="Publicar cambios"></sami-button>
                </div>
              </div>
            </div>
            <aside class="demo-kb__toc">
              <sami-scrollspy id="kb-toc" target="#kb-body" headings="h2[id]" label="En este artículo"></sami-scrollspy>
            </aside>
          </div>
          <footer class="demo-kb__foot">
            <sami-rating id="kb-rate" label="¿Te resultó útil este artículo?" clearable labels='["No me sirvió","Poco útil","Útil","Muy útil","Me resolvió todo"]'></sami-rating>
            <sami-collapse label="Historial de cambios" label-open="Ocultar historial">
              <sami-timeline id="kb-history" compact></sami-timeline>
            </sami-collapse>
          </footer>
        </article>
      </div>`,
    init(root) {
      const treeEl = $in(root, '#kb-tree');
      treeEl.items = tree;
      treeEl.expanded = tree.map(t => t.id);
      const body = $in(root, '#kb-body');
      const editor = $in(root, '#kb-editor');
      const edit = $in(root, '#kb-edit');
      let current = 'conectar';
      const setEditing = on => {
        edit.pressed = on;
        $in(root, '#kb-editor-wrap').hidden = !on;
        body.hidden = on;
        $in(root, '.demo-kb__toc').hidden = on;
        if (on) editor.value = ARTICLES[current].html;
      };
      const load = (id, focus) => {
        const a = ARTICLES[id];
        if (!a) return;
        current = id;
        setEditing(false);
        treeEl.selected = id;
        $in(root, '#kb-cat').textContent = a.cat;
        $in(root, '#kb-title').textContent = a.title;
        $in(root, '#kb-meta').textContent = `Actualizado el ${dateLong(a.updated)} por ${a.author}`;
        $in(root, '#kb-tags').innerHTML = a.tags.map(tg => `<sami-badge tone="neutral">${esc(tg)}</sami-badge>`).join('');
        body.innerHTML = a.html;
        $in(root, '#kb-link').text = `${location.origin}${location.pathname}#/conocimiento/${id}`;
        $in(root, '#kb-rate').value = 0;
        $in(root, '#kb-history').items = [
          { title: 'Revisado por soporte', user: a.author, time: a.updated },
          { title: 'Añadida la sección de errores', user: 'Lucía Paredes', time: ago(400) },
          { title: 'Artículo creado', user: 'Ana Torres', time: ago(900) },
        ];
        const toc = $in(root, '#kb-toc');
        toc.headings = 'h2[id]';
        toc.target = '#kb-body';
        if (focus) $in(root, '#kb-title').focus();
      };
      load(ARTICLES[param] ? param : 'conectar');
      treeEl.addEventListener('samiSelect', ev => {
        if (ARTICLES[ev.detail.id]) load(ev.detail.id, true);
      });
      edit.addEventListener('samiChange', ev => setEditing(ev.detail));
      $in(root, '#kb-discard').addEventListener('click', () => setEditing(false));
      $in(root, '#kb-publish').addEventListener('click', () => {
        ARTICLES[current].html = editor.value;
        ARTICLES[current].updated = new Date().toISOString();
        ARTICLES[current].author = 'Ana Torres';
        load(current);
        ok('Cambios publicados', ARTICLES[current].title);
      });
      $in(root, '#kb-rate').addEventListener('samiChange', ev => {
        if (ev.detail) ok('Gracias por tu opinión', ev.detail >= 4 ? 'Nos alegra que te haya servido.' : 'Lo revisaremos para mejorarlo.');
      });
      $in(root, '#kb-new').addEventListener('click', () => {
        const id = `nuevo${Date.now()}`;
        ARTICLES[id] = { title: 'Artículo sin título', cat: 'Primeros pasos', updated: new Date().toISOString(), author: 'Ana Torres', tags: ['Borrador'], html: '<h2 id="kb-n1">Introducción</h2><p>Escribe aquí el contenido.</p>' };
        tree[0].children.push({ id, label: ARTICLES[id].title, icon: 'file-text' });
        treeEl.items = tree.slice();
        load(id);
        setEditing(true);
      });
    },
  };
}

/* ================================================== BIBLIOTECA DE MEDIOS */

function medios() {
  const IMGS = [
    ['oficina', 'Oficinas', 'Sede central, piso 4'],
    ['equipo', 'Equipo', 'Equipo de producto'],
    ['evento', 'Eventos', 'Encuentro anual de clientes'],
    ['producto', 'Producto', 'Informes programados'],
    ['almacen', 'Oficinas', 'Almacén Callao'],
    ['tienda', 'Eventos', 'Feria de emprendedores'],
  ];
  const all = Array.from({ length: 24 }, (_, i) => {
    const [file, cat, cap] = IMGS[i % IMGS.length];
    return { src: `demo/img/${file}.svg`, alt: `${cap} (${Math.floor(i / IMGS.length) + 1})`, caption: `${cap} · ${2026 - Math.floor(i / 6)}`, cat };
  });
  const brand = [
    { value: '#2563eb', label: 'Azul SAMI' },
    { value: '#0f766e', label: 'Verde petróleo' },
    { value: '#b45309', label: 'Ámbar' },
    { value: '#be123c', label: 'Carmesí' },
    { value: '#1f2937', label: 'Grafito' },
  ];
  return {
    html:
      header(
        'Biblioteca de medios',
        'Imágenes y colores de marca para informes, presentaciones y correos.',
        `<sami-button-group label="Descargar todo"><sami-button icon="download" id="md-zip" label="ZIP"></sami-button><sami-button id="md-pdf" label="PDF"></sami-button></sami-button-group><sami-button variant="primary" icon="upload" id="md-up" label="Subir imágenes"></sami-button>`,
      ) +
      `<sami-carousel label="Campañas destacadas" per-view="3" per-view-mobile="1" peek="48" show-dots>${IMGS.slice(0, 5)
        .map(([f, , cap]) => `<figure class="demo-slide"><img src="demo/img/${f}.svg" alt="" /><figcaption><strong>${esc(cap)}</strong><span>Campaña de diciembre</span></figcaption></figure>`)
        .join('')}</sami-carousel>` +
      `<div class="demo-toolbar">
        <div class="demo-row">
          <sami-text-field id="md-q" label="Buscar imágenes" hide-label icon="search" placeholder="Buscar por nombre" size="sm"></sami-text-field>
          <sami-segmented id="md-cat" size="sm" label="Categoría"></sami-segmented>
        </div>
        <sami-toggle-button id="md-captions" size="sm" icon="eye" icon-pressed="eye-off" label="Mostrar pies de foto" label-pressed="Ocultar pies de foto" pressed></sami-toggle-button>
      </div>` +
      `<article class="sami-panel"><div id="md-loading" hidden><div class="demo-skel">${'<sami-skeleton height="120px" radius="12px"></sami-skeleton>'.repeat(4)}</div></div>
        <div id="md-lb-wrap"><sami-lightbox id="md-lb" label="Imágenes de la biblioteca" columns="4" ratio="landscape" captions></sami-lightbox></div>
        <div id="md-empty" hidden><sami-empty-state icon="image" heading="No hay imágenes" description="Prueba con otra búsqueda o categoría."></sami-empty-state></div>
        <div class="demo-row demo-row--end" id="md-pages-wrap"><sami-pagination id="md-pages" page-size="8" show-range></sami-pagination></div>
      </article>` +
      grid(
        panel(
          'Colores de marca',
          'Elige un color para ver su contraste; copia el código para usarlo.',
          `<sami-color-picker id="md-color" label="Color de marca" show-input show-contrast></sami-color-picker>
          <ul class="demo-swatches" id="md-swatches"></ul>`,
          6,
        ),
        panel('Subir imágenes', 'PNG, JPG o SVG de hasta 5 MB.', `<sami-file-upload id="md-file" label="Imágenes" hide-label accept="image/*" multiple max-size-mb="5"></sami-file-upload>`, 6),
      ),
    init(root) {
      const lb = $in(root, '#md-lb');
      const pages = $in(root, '#md-pages');
      const seg = $in(root, '#md-cat');
      const cats = ['Todas', ...Array.from(new Set(IMGS.map(i => i[1])))];
      seg.options = cats.map(c => ({ value: c, label: c }));
      seg.value = 'Todas';
      let page = 1;
      let timer;
      const filtered = () => {
        const q = ($in(root, '#md-q').value || '').toLowerCase().trim();
        return all.filter(i => (seg.value === 'Todas' || i.cat === seg.value) && (!q || i.caption.toLowerCase().indexOf(q) >= 0));
      };
      // Simula la carga desde el servidor: esqueleto y luego la página de imágenes
      const render = () => {
        const list = filtered();
        $in(root, '#md-loading').hidden = false;
        $in(root, '#md-lb-wrap').hidden = true;
        clearTimeout(timer);
        timer = setTimeout(() => {
          $in(root, '#md-loading').hidden = true;
          const pageCount = Math.max(1, Math.ceil(list.length / 8));
          if (page > pageCount) page = pageCount;
          lb.images = list.slice((page - 1) * 8, page * 8);
          $in(root, '#md-lb-wrap').hidden = !list.length;
          $in(root, '#md-empty').hidden = !!list.length;
          pages.total = list.length;
          pages.page = page;
          $in(root, '#md-pages-wrap').hidden = list.length <= 8;
        }, 350);
      };
      render();
      seg.addEventListener('samiChange', () => ((page = 1), render()));
      $in(root, '#md-q').addEventListener('samiInput', () => ((page = 1), render()));
      pages.addEventListener('samiPageChange', ev => ((page = ev.detail), render()));
      $in(root, '#md-captions').addEventListener('samiChange', ev => (lb.captions = ev.detail));

      const color = $in(root, '#md-color');
      color.swatches = brand;
      color.value = brand[0].value;
      $in(root, '#md-swatches').innerHTML = brand
        .map(
          b => `<li><span class="demo-swatch" style="background:${b.value}"></span><span><strong>${esc(b.label)}</strong><code>${b.value}</code></span>
            <sami-copy-button size="sm" variant="ghost" icon-only text="${b.value}" label="Copiar ${esc(b.label)}"></sami-copy-button></li>`,
        )
        .join('');
      color.addEventListener('samiChange', ev => info('Color elegido', ev.detail));
      $in(root, '#md-up').addEventListener('click', () => $in(root, '#md-file').scrollIntoView({ behavior: 'smooth', block: 'center' }));
      $in(root, '#md-file').addEventListener('samiChange', ev => ev.detail.length && ok(`${ev.detail.length} imagen${ev.detail.length === 1 ? '' : 'es'} lista${ev.detail.length === 1 ? '' : 's'} para subir`));
      $in(root, '#md-zip').addEventListener('click', () => info('Preparando el ZIP', 'Te avisaremos cuando esté listo'));
      $in(root, '#md-pdf').addEventListener('click', () => info('Preparando el PDF', 'Te avisaremos cuando esté listo'));
    },
  };
}

/* ============================================================ SEGURIDAD */

function seguridad() {
  const sessions = [
    { id: 's1', label: 'Chrome en Windows', description: 'Lima, Perú · esta sesión', meta: 'Ahora', icon: 'layout-dashboard', current: true },
    { id: 's2', label: 'Safari en iPhone', description: 'Lima, Perú', meta: 'Hace 2 h', icon: 'phone' },
    { id: 's3', label: 'Firefox en macOS', description: 'Arequipa, Perú', meta: 'Hace 3 días', icon: 'layout-dashboard' },
    { id: 's4', label: 'App de escritorio', description: 'Cusco, Perú', meta: 'Hace 2 semanas', icon: 'package' },
  ];
  const row = s => `<li class="demo-session" data-id="${s.id}">
      <span class="demo-session__icon"><sami-icon name="${s.icon}" size="18"></sami-icon></span>
      <span class="demo-session__text"><strong>${esc(s.label)}</strong><span>${esc(s.description)} · ${esc(s.meta)}</span></span>
      ${s.current ? '<sami-badge tone="success" dot>Esta sesión</sami-badge>' : `<sami-tooltip text="Cerrar esta sesión" placement="left"><sami-close-button size="sm" label="Cerrar la sesión de ${esc(s.label)}" data-close="${s.id}"></sami-close-button></sami-tooltip>`}
    </li>`;
  return {
    html:
      header('Seguridad', 'Tu contraseña, la verificación en dos pasos y los dispositivos con la sesión abierta.') +
      grid(
        panel(
          'Cambiar la contraseña',
          'Usa una frase larga que no uses en otros sitios.',
          `<form class="demo-form demo-form--one" id="se-pass" novalidate>
            <sami-password-field id="se-old" label="Contraseña actual" autocomplete="current-password" required></sami-password-field>
            <sami-password-field id="se-new" label="Contraseña nueva" show-strength min-length="10" required></sami-password-field>
            <sami-password-field id="se-rep" label="Repite la contraseña nueva" show-strength="false" rules="[]" required></sami-password-field>
            <div class="demo-row"><sami-button type="submit" variant="primary" label="Guardar contraseña"></sami-button></div>
          </form>`,
          6,
        ),
        panel(
          'Verificación en dos pasos',
          'Pide un código de tu teléfono además de la contraseña.',
          `<div class="demo-2fa">
            <div class="demo-qr" role="img" aria-label="Código QR para tu app de autenticación"></div>
            <div class="demo-form demo-form--one">
              <ol class="demo-steps">
                <li>Escanea el código con tu app de autenticación.</li>
                <li>¿No puedes escanearlo? Escribe esta clave: <code id="se-key">K7QF 2M4X PL9D 3RTA</code> <sami-copy-button size="sm" variant="ghost" icon-only target="#se-key" label="Copiar la clave"></sami-copy-button></li>
                <li>Escribe el código de 6 dígitos que muestra la app.</li>
              </ol>
              <sami-otp-input id="se-otp" label="Código de verificación" length="6" hint="Prueba con 123456"></sami-otp-input>
            </div>
          </div>
          <div class="demo-row" style="margin-top: var(--sami-space-4)"><sami-badge id="se-2fa-state" tone="warning" dot>Desactivada</sami-badge></div>`,
          6,
        ),
        panel(
          'Sesiones abiertas',
          'Si no reconoces un dispositivo, cierra su sesión y cambia la contraseña.',
          `<ul class="demo-sessions" id="se-sessions">${sessions.map(row).join('')}</ul>
          <div class="demo-row demo-row--end"><sami-button variant="danger-ghost" icon="log-out" id="se-all" label="Cerrar las demás sesiones"></sami-button></div>`,
          8,
        ),
        panel(
          'Avisos',
          'Te escribimos cuando pasa algo importante en tu cuenta.',
          `<div class="demo-form demo-form--one">
            <sami-switch label="Inicio de sesión desde un dispositivo nuevo" checked></sami-switch>
            <sami-switch label="Cambio de contraseña" checked></sami-switch>
            <sami-switch label="Exportación de datos" hint="Útil para detectar fugas de información"></sami-switch>
          </div>`,
          4,
        ),
      ),
    init(root) {
      const form = $in(root, '#se-pass');
      form.addEventListener('submit', ev => {
        ev.preventDefault();
        const old = $in(root, '#se-old');
        const nw = $in(root, '#se-new');
        const rep = $in(root, '#se-rep');
        old.error = old.value ? undefined : 'Escribe tu contraseña actual';
        nw.error = (nw.value || '').length >= 10 ? undefined : 'Usa al menos 10 caracteres';
        rep.error = rep.value && rep.value === nw.value ? undefined : 'Las contraseñas no coinciden';
        if (old.error || nw.error || rep.error) return;
        ok('Contraseña actualizada', 'Cerramos la sesión en los demás dispositivos');
        [old, nw, rep].forEach(f => (f.value = ''));
      });
      const otp = $in(root, '#se-otp');
      otp.addEventListener('samiComplete', ev => {
        if (ev.detail === '123456') {
          otp.error = undefined;
          const st = $in(root, '#se-2fa-state');
          st.tone = 'success';
          st.textContent = 'Activada';
          ok('Verificación en dos pasos activada');
        } else {
          otp.error = 'El código no es correcto. Revisa la hora de tu teléfono y vuelve a intentarlo.';
        }
      });
      const list = $in(root, '#se-sessions');
      list.addEventListener('click', ev => {
        const btn = ev.target.closest('[data-close]');
        if (!btn) return;
        const li = btn.closest('li');
        const label = li.querySelector('strong').textContent;
        li.remove();
        info('Sesión cerrada', label);
      });
      $in(root, '#se-all').addEventListener('click', () => {
        list.querySelectorAll('[data-close]').forEach(b => b.closest('li').remove());
        ok('Sesiones cerradas', 'Solo queda abierta esta sesión');
      });
    },
  };
}

/* ================================================================ TAREAS */

function tareas() {
  const today = [
    { id: 't1', label: 'Revisar la propuesta de Banco Horizonte', description: 'Pipeline · negociación', icon: 'briefcase', meta: '10:00' },
    { id: 't2', label: 'Responder el ticket de Kuntur Energía', description: 'Urgente · exportación a PDF', icon: 'life-buoy', meta: '11:30' },
    { id: 't3', label: 'Aprobar el descuento de Andes Software', description: 'Aprobaciones · 20 %', icon: 'check-circle', meta: '13:00' },
  ];
  const week = [
    { id: 't4', label: 'Preparar la revisión trimestral', description: 'Comité de dirección', icon: 'bar-chart', meta: 'Jue' },
    { id: 't5', label: 'Actualizar los objetivos de 2027', description: 'Con Valeria Soto', icon: 'target', meta: 'Vie' },
    { id: 't6', label: 'Llamar a Clínica Austral', description: 'Renovación anual', icon: 'phone', meta: 'Vie' },
  ];
  return {
    html:
      header('Tareas', 'Arrastra para ordenar por prioridad o para moverlas entre listas. Con el teclado: Espacio para tomar, flechas para mover.') +
      `<form class="sami-input-group demo-quick" id="tk-form" novalidate>
        <sami-text-field id="tk-new" class="sami-input-group__grow" label="Nueva tarea" hide-label icon="plus" placeholder="Añade una tarea para hoy y pulsa Enter"></sami-text-field>
        <sami-button type="submit" variant="primary" label="Añadir"></sami-button>
      </form>` +
      grid(
        panel('Hoy', '', `<sami-sortable id="tk-today" group="tareas" label="Tareas de hoy" handle empty-text="Nada pendiente para hoy"></sami-sortable>`, 6, `<sami-badge id="tk-today-n" tone="accent">${today.length}</sami-badge>`),
        panel('Esta semana', '', `<sami-sortable id="tk-week" group="tareas" label="Tareas de esta semana" handle empty-text="Arrastra aquí lo que puede esperar"></sami-sortable>`, 6, `<sami-badge id="tk-week-n" tone="neutral">${week.length}</sami-badge>`),
      ),
    init(root) {
      const a = $in(root, '#tk-today');
      const b = $in(root, '#tk-week');
      a.items = today;
      b.items = week;
      const counts = () => {
        $in(root, '#tk-today-n').textContent = String((a.items || []).length);
        $in(root, '#tk-week-n').textContent = String((b.items || []).length);
      };
      [a, b].forEach(l =>
        l.addEventListener('samiChange', ev => {
          counts();
          if (ev.detail.fromList) info('Tarea movida', ev.detail.item.label);
        }),
      );
      $in(root, '#tk-form').addEventListener('submit', ev => {
        ev.preventDefault();
        const f = $in(root, '#tk-new');
        const v = (f.value || '').trim();
        if (!v) {
          f.error = 'Escribe la tarea';
          return;
        }
        f.error = undefined;
        a.items = [{ id: `t${Date.now()}`, label: v, icon: 'check', meta: 'Hoy' }, ...(a.items || [])];
        f.value = '';
        counts();
        ok('Tarea añadida', v);
      });
    },
  };
}

export const PAGES = {
  '#/panel/general': panelGeneral,
  '#/panel/ventas': panelVentas,
  '#/panel/finanzas': panelFinanzas,
  '#/mi-dia': miDia,
  '#/analisis/detalle': analisisDetalle,
  '#/analisis/constructor': analisisConstructor,
  '#/analisis/ingresos': analisisIngresos,
  '#/analisis/clientes': analisisClientes,
  '#/analisis/embudo': analisisEmbudo,
  '#/uso': uso,
  '#/pedidos': pedidos,
  '#/facturas': facturas,
  '#/suscripciones': suscripciones,
  '#/clientes': clientes,
  '#/tickets': tickets,
  '#/aprobaciones': aprobaciones,
  '#/ayuda': ayuda,
  '#/equipo': equipo,
  '#/ajustes': ajustes,
  '#/perfil': perfil,
  '#/suscripcion': suscripcion,
  '#/mensajes': mensajes,
  '#/pipeline': pipeline,
  '#/calendario': calendario,
  '#/tareas': tareas,
  '#/medios': medios,
  '#/sedes': sedes,
  '#/conocimiento': conocimiento,
  '#/seguridad': seguridad,
  '#/notificaciones': notificaciones,
  '#/privacidad': () => legal('privacidad'),
  '#/terminos': () => legal('terminos'),
  '#/acceso': acceso,
};

/** Páginas que no están en el menú lateral (se llega desde la barra superior, el pie o enlaces). */
export const EXTRA_TITLES = {
  '#/perfil': 'Mi perfil',
  '#/suscripcion': 'Suscripción',
  '#/mensajes': 'Mensajes',
  '#/notificaciones': 'Notificaciones',
  '#/privacidad': 'Política de privacidad',
  '#/terminos': 'Términos del servicio',
  '#/acceso': 'Iniciar sesión',
};

/** Dibuja la página `route` dentro de `root`. `param` es el resto de la ruta (p. ej. la conversación). */
export function renderPage(route, root, param) {
  // Cierra paneles o diálogos que quedaran abiertos en la página anterior
  root.querySelectorAll('sami-drawer[open], sami-modal[open]').forEach(d => d.close && d.close());
  document.documentElement.classList.remove('sami-modal-open');
  const page = PAGES[route](param);
  root.innerHTML = `<div class="demo-page">${page.html}</div>`;
  page.init(root);
}
