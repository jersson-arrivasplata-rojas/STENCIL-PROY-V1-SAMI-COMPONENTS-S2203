/*
  Demo "Informes" — composición de SAMI Components.
  Datos ficticios y deterministas: cada combinación de filtros produce siempre los mismos números.
*/
import { renderPage, EXTRA_TITLES } from './pages.js';
import { NAV, ACTIVE_ALIAS } from './suite/registry.js';
import { autoTranslate, tr, translateDom } from './i18n.js';
import { applySeo } from './seo.js';
import { DOC_COMPONENTS } from './docs-map.js';
import { SITE } from './site.js';
import { paintTopnav } from './site-nav.js';
import { setupPageView } from './view-toggle.js';

const $ = sel => document.querySelector(sel);
const LOCALE = document.documentElement.lang || 'es';
const nf = (v, o = {}) => new Intl.NumberFormat(LOCALE, o).format(v);
const money = v =>
  new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: 'USD',
    notation: v >= 100000 ? 'compact' : 'standard',
    maximumFractionDigits: v >= 100000 ? 1 : v < 100 ? 2 : 0,
  }).format(v);
const pct = v => nf(v / 100, { style: 'percent', maximumFractionDigits: 1 });
const toast = Object.assign((...a) => window.samiToast(...a), {
  success: (...a) => window.samiToast.success(...a),
  error: (...a) => window.samiToast.error(...a),
  warning: (...a) => window.samiToast.warning(...a),
  info: (...a) => window.samiToast.info(...a),
});

/* ------------------------------------------------------------------ datos */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

const LAST_MONTH = new Date(2026, 10, 1); // noviembre 2026: último mes cerrado
const FIRST_MONTH = new Date(2025, 9, 1); // octubre 2025
const monthLabel = d => new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(d).replace('.', '');
const monthLong = d => new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' }).format(d);

const PLAN_W = { '': 1, starter: 0.16, growth: 0.34, scale: 0.3, enterprise: 0.2 };
const REGION_W = { '': 1, andina: 0.38, cono: 0.27, mexico: 0.22, iberia: 0.13 };
const SEGMENT_W = { '': 1, smb: 0.42, mid: 0.35, ent: 0.23 };

const state = {
  range: '12M',
  compare: 'previous',
  plan: '',
  region: '',
  segment: '',
  custom: { from: '2026-01', to: '2026-11' },
  reportQuery: '',
  reportFilter: 'all',
  reportSort: 'recent',
  reportView: 'card',
};

function months() {
  let from;
  let to = new Date(LAST_MONTH);
  if (state.range === 'custom') {
    const [fy, fm] = state.custom.from.split('-').map(Number);
    const [ty, tm] = state.custom.to.split('-').map(Number);
    from = new Date(fy, fm - 1, 1);
    to = new Date(ty, tm - 1, 1);
  } else if (state.range === 'YTD') {
    from = new Date(LAST_MONTH.getFullYear(), 0, 1);
  } else {
    const n = { '3M': 3, '6M': 6, '12M': 12 }[state.range];
    from = new Date(LAST_MONTH.getFullYear(), LAST_MONTH.getMonth() - n + 1, 1);
  }
  const out = [];
  for (let d = new Date(from); d <= to; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push(new Date(d));
  return out;
}

function dataset() {
  const ms = months();
  const scale = PLAN_W[state.plan] * REGION_W[state.region] * SEGMENT_W[state.segment];
  const r = rng(hash(`${state.plan}|${state.region}|${state.segment}`));
  // índice de mes absoluto, para que el mismo mes tenga el mismo valor en cualquier rango
  const idx = d => (d.getFullYear() - 2024) * 12 + d.getMonth();
  const base = d => 128000 * Math.pow(1.031, idx(d) - 10) * (1 + 0.025 * Math.sin(idx(d) * 1.3));
  const noise = d => 1 + (rng(idx(d) * 97 + hash(state.plan + state.region + state.segment))() - 0.5) * 0.04;
  const mrr = ms.map(d => Math.round(base(d) * noise(d) * scale));
  const prevShift = state.compare === 'year' ? 12 : ms.length;
  const prev =
    state.compare === 'none'
      ? null
      : ms.map(d => {
          const p = new Date(d.getFullYear(), d.getMonth() - prevShift, 1);
          return Math.round(base(p) * noise(p) * scale * 0.985);
        });
  const customers = ms.map((d, i) => Math.round((mrr[i] / 75.5) * (1 + (r() - 0.5) * 0.01)));
  const newAcc = ms.map(() => Math.round((160 + r() * 90) * Math.max(scale, 0.05)));
  const lost = ms.map(() => Math.round((48 + r() * 38) * Math.max(scale, 0.05)));
  const sources = {
    nuevos: ms.map(() => Math.round((9000 + r() * 4200) * scale)),
    expansion: ms.map(() => Math.round((4200 + r() * 2600) * scale)),
    react: ms.map(() => Math.round((800 + r() * 900) * scale)),
  };
  const churn = ms.map(() => 2.1 + r() * 0.9);
  return { ms, labels: ms.map(monthLabel), mrr, prev, customers, newAcc, lost, sources, churn, scale };
}

/* ------------------------------------------------------------ filtros UI */
const RANGE_OPTS = [
  { value: '3M', label: '3M', title: 'Últimos 3 meses' },
  { value: '6M', label: '6M', title: 'Últimos 6 meses' },
  { value: '12M', label: '12M', title: 'Últimos 12 meses' },
  { value: 'YTD', label: 'Año', title: 'En lo que va del año' },
  { value: 'custom', label: 'Personalizado', title: 'Rango personalizado' },
];
const COMPARE_OPTS = [
  { value: 'previous', label: 'Periodo anterior' },
  { value: 'year', label: 'Mismo periodo del año pasado' },
  { value: 'none', label: 'Sin comparación' },
];
const PLAN_OPTS = [
  { value: 'starter', label: 'Starter' },
  { value: 'growth', label: 'Growth' },
  { value: 'scale', label: 'Scale' },
  { value: 'enterprise', label: 'Enterprise' },
];
const REGION_OPTS = [
  { value: 'andina', label: 'Región andina' },
  { value: 'cono', label: 'Cono sur' },
  { value: 'mexico', label: 'México y Centroamérica' },
  { value: 'iberia', label: 'Iberia' },
];
const SEGMENT_OPTS = [
  { value: 'smb', label: 'Pymes' },
  { value: 'mid', label: 'Mediana empresa' },
  { value: 'ent', label: 'Gran empresa' },
];

function label(opts, v, fallback) {
  return (opts.find(o => o.value === v) || {}).label || fallback;
}

function summary(d) {
  const first = d.ms[0];
  const last = d.ms[d.ms.length - 1];
  const parts = [
    `${monthLong(first)} – ${monthLong(last)}`,
    state.plan ? `${tr('plan')} ${label(PLAN_OPTS, state.plan)}` : tr('todos los planes'),
    state.region ? tr(label(REGION_OPTS, state.region)) : tr('todas las regiones'),
    state.segment ? tr(label(SEGMENT_OPTS, state.segment)) : tr('todos los segmentos'),
    tr(state.compare === 'none' ? 'sin comparación' : state.compare === 'year' ? 'comparado con el mismo periodo del año pasado' : 'comparado con el periodo anterior'),
  ];
  return `${tr('Mostrando')} ${parts.join(' · ')}.`;
}

/* --------------------------------------------------------------- render */
let refreshTimer;
function refresh({ simulateLoad = true } = {}) {
  const charts = ['#chart-mrr', '#chart-plan', '#chart-flow', '#chart-sources'].map($);
  if (simulateLoad) charts.forEach(c => (c.loading = true));
  $('#reset').disabled = !(state.plan || state.region || state.segment || state.range !== '12M' || state.compare !== 'previous');
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(
    () => {
      const d = dataset();
      $('#filters-summary').textContent = summary(d);
      renderStats(d);
      renderCharts(d);
      charts.forEach(c => (c.loading = false));
      renderReports(d);
    },
    simulateLoad ? 380 : 0,
  );
}

function sumLast(arr) {
  return arr[arr.length - 1];
}

function renderStats(d) {
  const n = d.ms.length;
  const mrr = sumLast(d.mrr);
  const prevMrr = d.prev ? sumLast(d.prev) : null;
  const cust = sumLast(d.customers);
  const prevCust = d.prev ? Math.round(prevMrr / 76.2) : null;
  const churn = d.churn.reduce((a, b) => a + b, 0) / n;
  const arpa = mrr / cust;
  const delta = (a, b) => (b ? ((a - b) / b) * 100 : undefined);
  const tail = arr => arr.slice(-12);

  Object.assign($('#stat-mrr'), {
    loading: false,
    value: money(mrr),
    delta: prevMrr ? delta(mrr, prevMrr) : undefined,
    period: periodLabel(),
    trend: tail(d.mrr),
  });
  Object.assign($('#stat-customers'), {
    loading: false,
    value: nf(cust),
    delta: prevCust ? delta(cust, prevCust) : undefined,
    period: periodLabel(),
    trend: tail(d.customers),
  });
  Object.assign($('#stat-churn'), {
    loading: false,
    value: pct(churn),
    delta: state.compare === 'none' ? undefined : -0.3 + ((d.scale * 10) % 0.4) - 0.1,
    period: periodLabel(),
    trend: tail(d.churn),
  });
  Object.assign($('#stat-arpa'), {
    loading: false,
    value: money(arpa),
    delta: prevMrr ? delta(arpa, prevMrr / prevCust) : undefined,
    period: periodLabel(),
    hint: state.compare === 'none' ? 'Activa una comparación para ver la variación.' : undefined,
  });
}

function periodLabel() {
  return tr(state.compare === 'year' ? 'vs. año anterior' : 'vs. periodo anterior');
}

function renderCharts(d) {
  const mrrSeries = [{ name: 'MRR', values: d.mrr, slot: 1 }];
  if (d.prev) mrrSeries.push({ name: tr(state.compare === 'year' ? 'Año anterior' : 'Periodo anterior'), values: d.prev, comparison: true });
  Object.assign($('#chart-mrr'), {
    data: { labels: d.labels, series: mrrSeries },
    target: Math.round(sumLast(d.mrr) * 1.06 / 1000) * 1000,
  });

  const last = sumLast(d.mrr);
  const shares = state.plan ? { [state.plan]: 1 } : { starter: 0.16, growth: 0.34, scale: 0.3, enterprise: 0.2 };
  const planKeys = Object.keys(shares);
  $('#chart-plan').data = {
    labels: planKeys.map(k => label(PLAN_OPTS, k)),
    series: [{ name: 'Plan', values: planKeys.map(k => Math.round(last * shares[k])) }],
  };

  $('#chart-flow').data = {
    labels: d.labels,
    series: [
      { name: 'Altas', values: d.newAcc, slot: 1 },
      { name: 'Bajas', values: d.lost, slot: 2 },
    ],
  };

  $('#chart-sources').data = {
    labels: d.labels,
    series: [
      { name: 'Ventas nuevas', values: d.sources.nuevos, slot: 1 },
      { name: 'Expansión', values: d.sources.expansion, slot: 3 },
      { name: 'Reactivación', values: d.sources.react, slot: 7 },
    ],
  };
}

/* --------------------------------------------------------------- informes */
const now = Date.now();
const H = 3600e3;
let reports = [
  { id: 'r1', heading: 'Ingresos recurrentes mensuales', description: 'MRR al cierre de mes, todos los planes.', chartType: 'area', metric: 'mrr', format: 'currency', schedule: 'Lunes 8:00', recipients: ['direccion@nortelabs.example', 'finanzas@nortelabs.example'], starred: true, opens: 182, updated: now - 2 * H },
  { id: 'r2', heading: 'Altas y bajas por mes', description: 'Cuentas nuevas frente a cancelaciones.', chartType: 'bar', metric: 'flow', format: 'number', opens: 96, updated: now - 26 * H },
  { id: 'r3', heading: 'MRR por plan', description: 'Reparto del ingreso recurrente entre planes.', chartType: 'donut', metric: 'plan', format: 'currency', opens: 71, updated: now - 50 * H },
  { id: 'r4', heading: 'Churn de clientes', description: 'Porcentaje mensual de cuentas que cancelan.', chartType: 'line', metric: 'churn', format: 'percent', schedule: 'Día 1, 9:00', recipients: ['exito@nortelabs.example'], starred: true, opens: 154, updated: now - 5 * H },
  { id: 'r5', heading: 'Nuevo MRR por origen', description: 'Ventas nuevas, expansión y reactivación.', chartType: 'bar', stacked: true, metric: 'sources', format: 'currency', opens: 48, updated: now - 4 * 24 * H },
  { id: 'r6', heading: 'Ingreso medio por cuenta (ARPA)', description: 'MRR dividido entre clientes activos.', chartType: 'line', metric: 'arpa', format: 'currency', opens: 39, updated: now - 9 * 24 * H },
  { id: 'r7', heading: 'Clientes activos', description: 'Cuentas con suscripción vigente al cierre.', chartType: 'area', metric: 'customers', format: 'number', schedule: 'Diario 7:00', recipients: ['ventas@nortelabs.example'], opens: 120, updated: now - 30 * 60e3 },
  { id: 'r8', heading: 'Conversión de prueba a pago', description: 'Pruebas que pasan a plan de pago en 30 días.', chartType: 'line', metric: 'trial', format: 'percent', opens: 27, updated: now - 15 * 24 * H },
];

function reportData(rep, d) {
  const L = d.labels;
  switch (rep.metric) {
    case 'flow':
      return { labels: L, series: [{ name: 'Altas', values: d.newAcc, slot: 1 }, { name: 'Bajas', values: d.lost, slot: 2 }] };
    case 'plan':
      return { labels: PLAN_OPTS.map(o => o.label), series: [{ name: 'Plan', values: [0.16, 0.34, 0.3, 0.2].map(s => Math.round(sumLast(d.mrr) * s)) }] };
    case 'churn':
      return { labels: L, series: [{ name: 'Churn', values: d.churn, slot: 1 }] };
    case 'sources':
      return { labels: L, series: [{ name: 'Ventas nuevas', values: d.sources.nuevos, slot: 1 }, { name: 'Expansión', values: d.sources.expansion, slot: 3 }, { name: 'Reactivación', values: d.sources.react, slot: 7 }] };
    case 'arpa':
      return { labels: L, series: [{ name: 'ARPA', values: d.mrr.map((v, i) => v / d.customers[i]), slot: 1 }] };
    case 'customers':
      return { labels: L, series: [{ name: 'Clientes', values: d.customers, slot: 1 }] };
    case 'trial':
      return { labels: L, series: [{ name: 'Conversión', values: d.churn.map(c => 14 + c * 1.9), slot: 1 }] };
    default:
      return { labels: L, series: [{ name: 'MRR', values: d.mrr, slot: 1 }] };
  }
}

function headline(rep, data) {
  const s = data.series[0].values;
  if (rep.chartType === 'donut') return { value: money(s.reduce((a, b) => a + b, 0)) };
  const last = s[s.length - 1];
  const first = s[0];
  const ch = first ? ((last - first) / first) * 100 : 0;
  const value = rep.format === 'currency' ? money(last) : rep.format === 'percent' ? pct(last) : nf(last);
  const invert = rep.metric === 'churn';
  const tone = Math.abs(ch) < 0.05 ? 'neutral' : (ch > 0) !== invert ? 'success' : 'danger';
  const sign = ch > 0 ? '+' : ch < 0 ? '−' : '';
  return { value, change: `${sign}${nf(Math.abs(ch), { maximumFractionDigits: 1 })} %`, changeTone: tone };
}

function relative(ts) {
  const diff = (ts - Date.now()) / 1000;
  const a = Math.abs(diff);
  // Safari < 14 no tiene RelativeTimeFormat: fecha absoluta
  if (typeof Intl.RelativeTimeFormat !== 'function') return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(new Date(ts));
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });
  if (a < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (a < 7 * 86400) return rtf.format(Math.round(diff / 86400), 'day');
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(new Date(ts));
}

const pluralOpens = n => {
  const one = typeof Intl.PluralRules === 'function' ? new Intl.PluralRules(LOCALE).select(n) === 'one' : n === 1;
  return `${nf(n)} ${one ? 'apertura' : 'aperturas'}`;
};

function visibleReports() {
  const q = state.reportQuery.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let list = reports.filter(r => (state.reportFilter === 'starred' ? r.starred : state.reportFilter === 'scheduled' ? !!r.schedule : true));
  if (q) list = list.filter(r => `${r.heading} ${r.description}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
  const sorters = {
    recent: (a, b) => b.updated - a.updated,
    opened: (a, b) => b.opens - a.opens,
    name: (a, b) => a.heading.localeCompare(b.heading, LOCALE),
  };
  return list.sort(sorters[state.reportSort]);
}

let lastDataset = null;
function renderReports(d = lastDataset) {
  if (!d) return; // aún no hay datos: el primer refresh() lo pinta
  lastDataset = d;
  const host = $('#reports');
  const list = visibleReports();
  host.style.setProperty('--sami-min', state.reportView === 'list' ? '100%' : '300px');
  host.style.setProperty('--sami-gap', state.reportView === 'list' ? 'var(--sami-space-2)' : 'var(--sami-space-4)');
  host.replaceChildren();

  const scheduled = reports.filter(r => r.schedule).length;
  const upcoming = scheduled * 2 - 1 > 0 ? scheduled * 2 - 1 : 0;
  $('#counters').items = [
    { value: nf(reports.length), label: reports.length === 1 ? 'informe guardado' : 'informes guardados', icon: 'file-text' },
    { value: nf(scheduled), label: 'con envío programado', icon: 'calendar' },
    { value: nf(upcoming), label: 'envíos en los próximos 7 días', icon: 'send' },
  ];

  if (!list.length) {
    const empty = document.createElement('sami-empty-state');
    empty.className = 'sami-d-block sami-border sami-rounded-lg';
    if (state.reportQuery.trim()) {
      empty.icon = 'search';
      empty.heading = `Ningún informe coincide con “${state.reportQuery.trim()}”`;
      empty.description = 'Prueba con otra palabra o crea un informe nuevo con esa métrica.';
      const clear = document.createElement('sami-button');
      clear.textContent = 'Limpiar búsqueda';
      clear.addEventListener('click', () => {
        state.reportQuery = '';
        $('#report-search').value = '';
        renderReports();
      });
      empty.append(clear);
    } else {
      empty.icon = state.reportFilter === 'starred' ? 'star' : 'clock';
      empty.heading = state.reportFilter === 'starred' ? 'Aún no has destacado informes' : 'Ningún informe tiene envíos programados';
      empty.description =
        state.reportFilter === 'starred'
          ? 'Pulsa la estrella de un informe para tenerlo siempre a mano aquí.'
          : 'Abre el menú de un informe y elige «Programar envío» para recibirlo por correo.';
    }
    host.append(empty);
    return;
  }

  list.forEach(rep => {
    const card = document.createElement('sami-report-card');
    const data = reportData(rep, d);
    const head = headline(rep, data);
    Object.assign(card, {
      reportId: rep.id,
      heading: rep.heading,
      description: rep.description,
      href: '#informe-' + rep.id,
      chartType: rep.chartType,
      stacked: !!rep.stacked,
      valueFormat: rep.format,
      data,
      value: head.value,
      change: head.change,
      changeTone: head.changeTone || 'neutral',
      schedule: rep.schedule,
      starred: !!rep.starred,
      view: state.reportView,
      meta: `Actualizado ${relative(rep.updated)} · ${pluralOpens(rep.opens)}`,
    });
    host.append(card);
  });
}

$('#reports').addEventListener('samiAction', ev => {
  const { action, id, heading } = ev.detail;
  const rep = reports.find(r => r.id === id);
  if (!rep) return;
  switch (action) {
    case 'star':
      rep.starred = !rep.starred;
      toast(rep.starred ? 'Añadido a destacados' : 'Quitado de destacados', { description: heading });
      if (state.reportFilter === 'starred') renderReports();
      break;
    case 'duplicate': {
      const copy = { ...rep, id: 'r' + Date.now(), heading: `${rep.heading} (copia)`, starred: false, schedule: undefined, recipients: [], opens: 0, updated: Date.now() };
      reports = [copy, ...reports];
      renderReports();
      toast.success('Informe duplicado', {
        description: copy.heading,
        action: {
          label: 'Deshacer',
          onClick: () => {
            reports = reports.filter(r => r.id !== copy.id);
            renderReports();
          },
        },
      });
      break;
    }
    case 'schedule':
      openSchedule(rep);
      break;
    case 'share':
      openShare(rep);
      break;
    case 'edit':
      openNewReport(rep);
      break;
    case 'export':
      toast.success('Exportación lista', { description: `${heading}.csv se descargó con todas las filas.` });
      break;
    case 'open':
      break;
  }
});

/* ---------------------------------------------------------- nuevo informe */
const METRIC_OPTS = [
  { value: 'mrr', label: 'Ingresos recurrentes (MRR)' },
  { value: 'customers', label: 'Clientes activos' },
  { value: 'churn', label: 'Churn mensual' },
  { value: 'arpa', label: 'Ingreso medio por cuenta' },
  { value: 'flow', label: 'Altas y bajas' },
];
const SPLIT_OPTS = [
  { value: 'none', label: 'Sin dividir' },
  { value: 'plan', label: 'Plan' },
  { value: 'region', label: 'Región' },
];
const CHART_OPTS = [
  { value: 'line', label: 'Línea', icon: 'line-chart' },
  { value: 'area', label: 'Área', icon: 'area-chart' },
  { value: 'bar', label: 'Barras', icon: 'bar-chart' },
  { value: 'donut', label: 'Anillo', icon: 'pie-chart' },
];
const RANGE_REPORT_OPTS = [
  { value: 'page', label: 'Seguir el rango de la página' },
  { value: '3', label: 'Siempre los últimos 3 meses' },
  { value: '6', label: 'Siempre los últimos 6 meses' },
  { value: '12', label: 'Siempre los últimos 12 meses' },
];
let editing = null;

function previewData() {
  const d = lastDataset || dataset();
  const metric = $('#nr-metric').value;
  const split = $('#nr-split').value;
  const type = $('#nr-chart').value;
  const range = $('#nr-range').value;
  const n = range === 'page' ? d.labels.length : Number(range);
  const cut = arr => arr.slice(-n);
  const base = reportData({ metric }, d);
  if (type === 'donut') {
    const keys = split === 'region' ? REGION_OPTS : PLAN_OPTS;
    const total = base.series[0].values.slice(-1)[0];
    const w = split === 'region' ? [0.38, 0.27, 0.22, 0.13] : [0.16, 0.34, 0.3, 0.2];
    return { labels: keys.map(k => k.label), series: [{ name: label(METRIC_OPTS, metric), values: w.map(x => Math.round(total * x)) }] };
  }
  if (split !== 'none' && metric !== 'flow') {
    const keys = split === 'region' ? REGION_OPTS : PLAN_OPTS;
    const w = split === 'region' ? [0.38, 0.27, 0.22, 0.13] : [0.16, 0.34, 0.3, 0.2];
    return {
      labels: cut(base.labels),
      series: keys.map((k, i) => ({ name: k.label, values: cut(base.series[0].values).map(v => (metric === 'churn' ? v * (0.8 + i * 0.12) : v * w[i])), slot: i + 1 })),
    };
  }
  return { labels: cut(base.labels), series: base.series.map(s => ({ ...s, values: cut(s.values) })) };
}

function updatePreview() {
  const type = $('#nr-chart').value;
  const metric = $('#nr-metric').value;
  const prev = $('#nr-preview');
  prev.type = type;
  prev.stacked = type === 'bar' && $('#nr-split').value !== 'none';
  prev.valueFormat = metric === 'churn' ? 'percent' : metric === 'customers' || metric === 'flow' ? 'number' : 'currency';
  prev.data = previewData();
}

function openNewReport(rep) {
  editing = rep || null;
  const m = $('#modal-new');
  m.heading = rep ? 'Editar informe' : 'Nuevo informe';
  $('#nr-name').value = rep ? rep.heading : '';
  const form = $('#new-form');
  if (form.resetValidation) form.resetValidation();
  $('#nr-metric').value = rep ? (METRIC_OPTS.some(o => o.value === rep.metric) ? rep.metric : 'mrr') : 'mrr';
  $('#nr-split').value = 'none';
  $('#nr-chart').value = rep ? rep.chartType : 'area';
  $('#nr-range').value = 'page';
  $('#nr-save').label = rep ? 'Guardar cambios' : 'Guardar en mis informes';
  updatePreview();
  m.open = true;
}

['#nr-metric', '#nr-split', '#nr-chart', '#nr-range'].forEach(sel => $(sel).addEventListener('samiChange', updatePreview));
// Proactiva o reactiva: el formulario lo pasa a sus campos
const VALIDATION_HINT = {
  proactive: 'Proactiva: tras pulsar «Guardar», el rojo desaparece en cuanto el nombre es correcto.',
  reactive: 'Reactiva: el rojo se queda aunque corrijas el nombre, hasta volver a pulsar «Guardar».',
};
$('#nr-validation').addEventListener('samiChange', e => {
  const mode = e.detail === 'reactive' ? 'reactive' : 'proactive';
  $('#new-form').validation = mode;
  $('#nr-validation-hint').textContent = tr(VALIDATION_HINT[mode]);
});
$('#new-report').addEventListener('click', () => openNewReport());
$('#nr-cancel').addEventListener('click', () => ($('#modal-new').open = false));
// Enter en el formulario: sami-form valida y emite samiSubmit
$('#new-form').addEventListener('samiSubmit', e => {
  if (e.detail.valid) saveReport();
});
// «Guardar»: valida todos los campos (marca en rojo y enfoca el primero con error)
$('#nr-save').addEventListener('click', async () => {
  if (await $('#new-form').validate()) saveReport();
});
async function saveReport() {
  const name = ($('#nr-name').value || '').trim();
  const btn = $('#nr-save');
  btn.loading = true;
  await new Promise(r => setTimeout(r, 450));
  btn.loading = false;
  const metric = $('#nr-metric').value;
  const chartType = $('#nr-chart').value;
  const format = metric === 'churn' ? 'percent' : metric === 'customers' || metric === 'flow' ? 'number' : 'currency';
  if (editing) {
    Object.assign(editing, { heading: name, metric, chartType, format, updated: Date.now() });
    toast.success('Cambios guardados', { description: name });
  } else {
    reports = [{ id: 'r' + Date.now(), heading: name, description: `${label(METRIC_OPTS, metric)} · ${label(SPLIT_OPTS, $('#nr-split').value)}`, chartType, metric, format, stacked: chartType === 'bar' && $('#nr-split').value !== 'none', opens: 0, updated: Date.now() }, ...reports];
    toast.success('Informe guardado', { description: `«${name}» ya está en tus informes.` });
  }
  $('#modal-new').open = false;
  renderReports();
}

/* ------------------------------------------------------------- programar */
const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const TIME_OPTS = ['07:00', '08:00', '09:00', '12:00', '17:00'].map(v => ({ value: v, label: v }));
let scheduling = null;

function dayOptions(freq) {
  if (freq === 'weekly') return WEEKDAYS.map((d, i) => ({ value: String(i + 1), label: d }));
  if (freq === 'monthly') return Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `Día ${i + 1}` }));
  return [{ value: '0', label: 'Todos los días' }];
}

function nextSends() {
  const freq = $('#sc-freq').value;
  const day = Number($('#sc-day').value);
  const [hh, mm] = $('#sc-time').value.split(':').map(Number);
  const out = [];
  let d = new Date();
  d.setSeconds(0, 0);
  for (let guard = 0; out.length < 3 && guard < 400; guard++) {
    const c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + guard, hh, mm);
    if (c <= new Date()) continue;
    const wd = ((c.getDay() + 6) % 7) + 1;
    if (freq === 'daily' || (freq === 'weekly' && wd === day) || (freq === 'monthly' && c.getDate() === day)) out.push(c);
  }
  return out;
}

function renderNext() {
  const ul = $('#sc-next');
  ul.replaceChildren();
  const fmt = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  nextSends().forEach(d => {
    const li = document.createElement('li');
    li.className = 'sami-hstack sami-gap-2';
    const icon = document.createElement('sami-icon');
    icon.className = 'sami-text-muted';
    icon.name = 'calendar';
    icon.size = 14;
    const span = document.createElement('span');
    span.textContent = fmt.format(d);
    li.append(icon, span);
    ul.append(li);
  });
}

function syncDays() {
  const freq = $('#sc-freq').value;
  const day = $('#sc-day');
  day.options = dayOptions(freq);
  day.disabled = freq === 'daily';
  if (!day.options.some(o => o.value === day.value)) day.value = day.options[0].value;
  renderNext();
}

function openSchedule(rep) {
  scheduling = rep;
  const m = $('#modal-schedule');
  m.description = `Envía «${rep.heading}» por correo de forma periódica.`;
  $('#sc-to').value = rep.recipients ? [...rep.recipients] : [];
  $('#sc-to').error = undefined;
  $('#sc-stop').hidden = !rep.schedule;
  syncDays();
  m.open = true;
}

$('#sc-freq').addEventListener('samiChange', syncDays);
['#sc-day', '#sc-time'].forEach(s => $(s).addEventListener('samiChange', renderNext));
$('#sc-cancel').addEventListener('click', () => ($('#modal-schedule').open = false));
$('#sc-stop').addEventListener('click', () => {
  if (!scheduling) return;
  const rep = scheduling;
  const prev = { schedule: rep.schedule, recipients: rep.recipients };
  rep.schedule = undefined;
  rep.recipients = [];
  $('#modal-schedule').open = false;
  renderReports();
  toast('Envíos detenidos', {
    description: rep.heading,
    action: {
      label: 'Deshacer',
      onClick: () => {
        Object.assign(rep, prev);
        renderReports();
      },
    },
  });
});
$('#sc-save').addEventListener('click', async () => {
  const to = await $('#sc-to').getValues();
  if (!to.length) {
    $('#sc-to').error = 'Añade al menos una persona para enviarle el informe.';
    return;
  }
  const freq = $('#sc-freq').value;
  const day = $('#sc-day');
  const time = $('#sc-time').value;
  const dayLabel = (day.options.find(o => o.value === day.value) || {}).label;
  scheduling.schedule = freq === 'daily' ? `Diario ${time}` : `${dayLabel}, ${time}`;
  scheduling.recipients = to;
  $('#modal-schedule').open = false;
  renderReports();
  toast.success('Programación guardada', { description: `${to.length === 1 ? '1 persona' : `${to.length} personas`} recibirán «${scheduling.heading}».` });
});

/* --------------------------------------------------------------- compartir */
let sharing = null;
function openShare(rep) {
  sharing = rep;
  $('#modal-share').heading = `Compartir «${rep.heading}»`;
  $('#sh-link').value = `https://sami.example/informes/${rep.id}?ref=compartido`;
  $('#modal-share').open = true;
}
$('#sh-copy').addEventListener('click', async () => {
  const link = $('#sh-link').value;
  try {
    await navigator.clipboard.writeText(link);
    toast.success('Enlace copiado', { description: 'Pégalo en un correo o en el chat del equipo.' });
  } catch (e) {
    $('#sh-link').selectAll();
    toast.warning('No se pudo copiar automáticamente', { description: 'El enlace está seleccionado: cópialo con Ctrl+C.' });
  }
});
$('#sh-cancel').addEventListener('click', () => ($('#modal-share').open = false));
$('#sh-save').addEventListener('click', () => {
  $('#modal-share').open = false;
  toast.success('Acceso actualizado', { description: `${label([{ value: 'view', label: 'Pueden ver y exportar' }, { value: 'edit', label: 'Pueden editar y programar' }], $('#sh-perm').value)} · ${sharing.heading}` });
});

/* --------------------------------------------------------------- tabla */
const ACCOUNTS = [
  ['Rumbo Logística', 'Lucía Paredes', 'Enterprise', 18400, 12.4, 'Activa', 2],
  ['Altiplano Foods', 'Mateo Quispe', 'Scale', 9620, -3.1, 'Pago pendiente', 30],
  ['Clínica Austral', 'Valeria Soto', 'Enterprise', 15250, 4.8, 'Activa', 5],
  ['Kuntur Energía', 'Diego Ramos', 'Scale', 8740, 0, 'En riesgo', 60],
  ['Mareas Retail', 'Camila Ortiz', 'Growth', 4310, 8.9, 'Activa', 9],
  ['Puerto Claro', 'Joaquín Vega', 'Growth', 3980, -6.2, 'En riesgo', 3],
  ['Tierra Fértil Agro', 'Renata Flores', 'Scale', 7120, 2.3, 'Activa', 14],
  ['Andes Seguros', 'Tomás Herrera', 'Enterprise', 21900, 5.6, 'Activa', 1],
  ['Brisa Hoteles', 'Martina Cruz', 'Growth', 2890, 15.2, 'Prueba', 40],
  ['Faro Educación', 'Sebastián Rojas', 'Starter', 640, 0, 'Activa', 75],
  ['Ola Fintech', 'Isabella Núñez', 'Scale', 10430, 9.4, 'Activa', 7],
  ['Cumbre Minería', 'Gabriel Torres', 'Enterprise', 26700, -1.2, 'Activa', 12],
].map(([company, owner, plan, mrr, change, status, daysAgo], i) => ({
  id: 'a' + i,
  account: { name: company, sub: owner },
  plan,
  mrr,
  change,
  status,
  renewal: new Date(Date.now() - daysAgo * 86400e3).toISOString(),
}));

function setupTable() {
  const t = $('#accounts');
  t.columns = [
    { key: 'account', label: 'Cuenta', type: 'user', sortable: true },
    { key: 'plan', label: 'Plan', sortable: true, hideBelow: 700 },
    { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
    { key: 'change', label: 'Variación', type: 'delta', sortable: true, hideBelow: 560 },
    { key: 'status', label: 'Estado', type: 'badge', sortable: true, tones: { Activa: 'success', 'En riesgo': 'warning', 'Pago pendiente': 'danger', Prueba: 'info' } },
    { key: 'renewal', label: 'Última actividad', type: 'date', sortable: true, hideBelow: 900 },
  ];
  setTimeout(() => {
    t.rows = ACCOUNTS;
    t.loading = false;
  }, 600);
  t.addEventListener('samiRowClick', ev => toast(`Abrir ${ev.detail.account.name}`, { description: 'En una app real, esto navega al detalle de la cuenta.' }));
}

/* ------------------------------------------------------------ navegación */
// El menú completo vive en demo/suite/registry.js

/* ---------------------------------------------------------------- rutas */
// Informes vive en demo/ejemplos.html; el resto de páginas las dibuja demo/pages.js.
// Sin ruta, la suite abre su portada (#/inicio): la portada de Ejemplos.
const REPORTS_ROUTE = '#/informes';
const DEFAULT_ROUTE = '#/inicio';

function findRoute(href) {
  for (const g of NAV) {
    for (const it of g.items) {
      if (it.href === href) return { item: it };
      for (const c of it.children || []) if (c.href === href) return { item: c, parent: it };
    }
  }
  if (EXTRA_TITLES[href]) return { item: { label: EXTRA_TITLES[href], href } };
  return null;
}

/** Resuelve "#/mensajes/lucia" a la ruta "#/mensajes" con el parámetro "lucia". */
function resolve(hash) {
  // La consulta (?cat=tours) la leen las páginas; no forma parte de la ruta.
  const parts = hash.split('?')[0].split('/');
  for (let n = parts.length; n > 1; n--) {
    const base = parts.slice(0, n).join('/');
    const found = findRoute(base);
    if (found) return { found, param: parts.slice(n).join('/') };
  }
  return { found: findRoute(DEFAULT_ROUTE), param: '' };
}

/** Ruta marcada en el menú (para volver a dibujarlo al cambiar el ancho de la ventana). */
let navHref = DEFAULT_ROUTE;
/** Por debajo de 900px la barra superior del sitio se oculta (site.css): sus secciones pasan al menú. */
const NARROW = typeof matchMedia === 'function' ? matchMedia('(max-width: 899.98px)') : null;

/** Secciones del sitio (site.js) como primer grupo del menú, igual que en la documentación. */
function siteGroup() {
  return {
    heading: tr('Secciones'),
    collapsible: true,
    collapsed: true,
    items: SITE.filter(s => s.id !== 'ejemplos').map(s => ({ label: tr(s.label), href: s.href, icon: s.icon })),
  };
}

function navWithActive(href) {
  const groups = NAV.map(g => ({
    ...g,
    heading: tr(g.heading),
    // Todos los grupos abiertos: cada ejemplo ya se despliega en su ítem (Norte Viajes ▾…);
    // plegar también el grupo dejaba dos niveles de clic y títulos que parecían vacíos
    items: g.items.map(it => ({
      ...it,
      label: tr(it.label),
      active: it.href === href,
      children: it.children && it.children.map(c => ({ ...c, label: tr(c.label), active: c.href === href })),
    })),
  }));
  return NARROW && NARROW.matches ? [siteGroup()].concat(groups) : groups;
}

/** Páginas de referencia que pasaron a la galería: los enlaces antiguos siguen llevando a su sitio. */
const MOVED_TO_GALLERY = {
  '#/iconos': 'iconos.html',
  '#/funciones': 'components-personalizar.html#sami-docs-functions',
  '#/tema': 'components-marca.html#sami-docs-uitheme',
};

function route(moveFocus) {
  const hash = location.hash.indexOf('#/') === 0 ? location.hash : DEFAULT_ROUTE;
  if (MOVED_TO_GALLERY[hash]) {
    location.replace(MOVED_TO_GALLERY[hash]);
    return;
  }
  const { found, param } = resolve(hash);
  const href = found.item.href;
  const isReports = href === REPORTS_ROUTE;
  const title = found.parent && found.parent.label !== 'Análisis' ? `${tr(found.parent.label)} · ${tr(found.item.label)}` : tr(found.item.label);

  navHref = ACTIVE_ALIAS[href] || href;
  $('#nav').data = navWithActive(navHref);
  document.querySelectorAll('[data-view]').forEach(el => {
    el.hidden = (el.getAttribute('data-view') === 'informes') !== isReports;
  });
  if (!isReports) {
    renderPage(href, $('#page-root'), param);
    translateDom($('#page-root'));
  }
  listScreenComponents(isReports);
  document.title = `${title} · SAMI`;
  applySeo({ title, href: hash, description: isReports ? null : pageDescription() });
  const shell = document.querySelector('sami-app-shell');
  if (shell && shell.toggleSidebar) shell.toggleSidebar(false);
  window.scrollTo(0, 0);
  if (moveFocus) {
    // Lleva el foco al título para que lectores de pantalla y teclado empiecen en la página nueva
    const scope = isReports ? document.querySelector('sami-page-header[data-view="informes"]') : $('#page-root');
    const target = scope && scope.querySelector('sami-page-header, h1');
    const focusHeading = () => {
      const h1 = target && (target.tagName === 'H1' ? target : target.querySelector('h1'));
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    };
    if (target && target.componentOnReady) target.componentOnReady().then(focusHeading);
    else requestAnimationFrame(focusHeading);
  }
}

/* ------------------------------------------- componentes de esta pantalla */
const DOC_BY_TAG = {};
DOC_COMPONENTS.forEach(c => (DOC_BY_TAG[c.tag] = c));

/**
 * «Componentes de esta pantalla» (barra superior): las etiquetas sami-* que usa la página
 * actual, con enlace a su ficha en la documentación. Une el dashboard con la documentación.
 */
function listScreenComponents(isReports) {
  const box = $('#screen-components-list');
  if (!box) return;
  const scope = isReports ? Array.prototype.slice.call(document.querySelectorAll('[data-view="informes"]')) : [$('#page-root')];
  const count = {};
  scope.forEach(root =>
    [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))).forEach(el => {
      const tag = el.tagName.toLowerCase();
      // El cuadro «Cómo implementar esta página» es de la demo, no de la pantalla
      if (tag.indexOf('sami-') !== 0 || !DOC_BY_TAG[tag] || el.closest('.sami-demo-code')) return;
      count[tag] = (count[tag] || 0) + 1;
    }),
  );
  const tags = Object.keys(count).sort((a, b) => tr(DOC_BY_TAG[a].name).localeCompare(tr(DOC_BY_TAG[b].name)));
  box.textContent = '';
  tags.forEach(tag => {
    const item = document.createElement('sami-menu-item');
    item.setAttribute('href', DOC_BY_TAG[tag].file);
    // La etiqueta y cuántas veces aparece, en una sola línea
    item.setAttribute('description', count[tag] > 1 ? tag + ' · × ' + count[tag] : tag);
    item.textContent = tr(DOC_BY_TAG[tag].name);
    box.appendChild(item);
  });
  const n = $('#screen-components-count');
  if (n) n.textContent = tr('{n} componentes').replace('{n}', tags.length);
}

/** Descripción de la página para buscadores: la de su cabecera. */
function pageDescription() {
  const header = $('#page-root sami-page-header');
  return header ? header.getAttribute('description') : null;
}

function commandItems() {
  const pages = [];
  NAV.forEach(g =>
    g.items.forEach(it => {
      if (it.children) it.children.forEach(c => pages.push({ label: `${tr(it.label)} › ${tr(c.label)}`, group: tr('Páginas'), icon: it.icon, href: c.href }));
      else pages.push({ label: tr(it.label), group: tr('Páginas'), icon: it.icon, href: it.href });
    }),
  );
  Object.keys(EXTRA_TITLES).forEach(href => pages.push({ label: tr(EXTRA_TITLES[href]), group: tr('Páginas'), icon: 'file-text', href }));
  return [
    { id: 'new', label: tr('Crear un informe'), group: tr('Acciones'), icon: 'plus', keywords: 'nuevo informe report' },
    { id: 'theme', label: tr('Cambiar tema claro / oscuro'), group: tr('Acciones'), icon: 'moon', keywords: 'dark light modo' },
    { id: 'export', label: tr('Exportar cifras fijadas'), group: tr('Acciones'), icon: 'download' },
    ...reports.map(r => ({ id: 'rep:' + r.id, label: r.heading, group: tr('Informes'), icon: 'file-text', keywords: r.description })),
    ...pages,
    // Secciones del sitio (site.js): la documentación también se busca desde aquí
    ...SITE.filter(s => s.id !== 'ejemplos').map(s => ({ id: 'site-' + s.id, label: tr(s.label), group: tr('Secciones'), icon: s.icon, href: s.href })),
  ];
}

function setupCommand() {
  $('#cmd').items = commandItems();
  $('#cmd').addEventListener('samiSelect', ev => {
    const it = ev.detail;
    if (it.id === 'new') openNewReport();
    else if (it.id === 'theme') {
      const tb = document.querySelector('sami-theme-toggle sami-button button');
      if (tb) tb.click();
    } else if (it.id === 'export') $('#export-figures').click();
    else if (it.id && it.id.startsWith('rep:')) {
      ev.preventDefault();
      toast(`Abrir «${it.label}»`, { description: 'En una app real, esto abre la página del informe.' });
    }
  });
}

/* ------------------------------------------------------------------ init */
async function init() {
  const tags = ['sami-app-shell', 'sami-page-header', 'sami-empty-state', 'sami-segmented', 'sami-select', 'sami-chart', 'sami-stat', 'sami-report-card', 'sami-nav', 'sami-data-table', 'sami-modal', 'sami-command-palette', 'sami-toaster', 'sami-chips-input', 'sami-text-field', 'sami-date-picker'];
  await Promise.all(tags.map(t => customElements.whenDefined(t)));

  // Secciones del sitio en la barra: las que caben y el resto en «Más» (sami-nav-overflow)
  paintTopnav('ejemplos');
  // «Escritorio | Móvil»: con Móvil, la ruta actual dentro de un teléfono (view-toggle.js)
  setupPageView(document.querySelector('sami-topbar [slot="actions"]'), { prepend: true });
  autoTranslate(document.body);
  route(false);
  // Idioma (es / en / pt): los componentes se traducen solos; aquí, el armazón de la demo
  $('#lang').addEventListener('samiChange', () => {
    paintTopnav('ejemplos');
    translateDom(document.body);
    route(false);
    $('#cmd').items = commandItems();
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '' || location.hash.indexOf('#/') === 0) route(true);
  });
  // Al cruzar los 900px, las secciones del sitio entran o salen del menú lateral
  if (NARROW) {
    const redraw = () => ($('#nav').data = navWithActive(navHref));
    if (NARROW.addEventListener) NARROW.addEventListener('change', redraw);
    else if (NARROW.addListener) NARROW.addListener(redraw);
  }
  // Opciones de filtros y formularios: se asignan por JavaScript, así que se traducen
  // aquí (al iniciar y al cambiar de idioma)
  const opt = (sel, list) => {
    $(sel).options = list.map(o => Object.assign({}, o, { label: tr(o.label), title: o.title ? tr(o.title) : o.title }));
  };
  const applyOptions = () => {
    opt('#range', RANGE_OPTS);
    opt('#compare', COMPARE_OPTS);
    opt('#f-plan', PLAN_OPTS);
    opt('#f-region', REGION_OPTS);
    opt('#f-segment', SEGMENT_OPTS);
    opt('#report-filter', [
      { value: 'all', label: 'Todos' },
      { value: 'starred', label: 'Destacados' },
      { value: 'scheduled', label: 'Programados' },
    ]);
    opt('#report-sort', [
      { value: 'recent', label: 'Más recientes' },
      { value: 'opened', label: 'Más abiertos' },
      { value: 'name', label: 'Nombre, A–Z' },
    ]);
    opt('#report-view', [
      { value: 'card', label: 'Tarjetas', title: 'Vista de tarjetas', icon: 'layout-grid' },
      { value: 'list', label: 'Lista', title: 'Vista de lista', icon: 'list' },
    ]);
    opt('#nr-metric', METRIC_OPTS);
    opt('#nr-split', SPLIT_OPTS);
    opt('#nr-chart', CHART_OPTS);
    opt('#nr-range', RANGE_REPORT_OPTS);
    opt('#sc-freq', [
      { value: 'daily', label: 'Diario' },
      { value: 'weekly', label: 'Semanal' },
      { value: 'monthly', label: 'Mensual' },
    ]);
    opt('#sc-time', TIME_OPTS);
    opt('#sc-format', [
      { value: 'pdf', label: 'PDF' },
      { value: 'csv', label: 'CSV' },
      { value: 'link', label: 'Solo enlace' },
    ]);
    opt('#sh-perm', [
      { value: 'view', label: 'Pueden ver y exportar' },
      { value: 'edit', label: 'Pueden editar y programar' },
    ]);
  };
  applyOptions();
  $('#lang').addEventListener('samiChange', applyOptions);

  // filtros
  $('#range').addEventListener('samiChange', ev => {
    const custom = ev.detail === 'custom';
    $('#custom-range').hidden = !custom;
    if (custom) {
      $('#from').setFocus();
      return; // espera a "Aplicar rango"
    }
    state.range = ev.detail;
    refresh();
  });
  $('#apply-range').addEventListener('click', () => {
    const from = $('#from').value;
    const to = $('#to').value;
    const [fy, fm] = from.split('-').map(Number);
    const [ty, tm] = to.split('-').map(Number);
    const span = (ty - fy) * 12 + (tm - fm) + 1;
    $('#from').error = undefined;
    $('#to').error = undefined;
    if (!from || !to) {
      ($('#from').value ? $('#to') : $('#from')).error = 'Elige un mes.';
      return;
    }
    if (span < 1) {
      $('#to').error = '«Hasta» debe ser igual o posterior a «Desde».';
      return;
    }
    if (span > 12) {
      $('#to').error = `Son ${span} meses; el máximo es 12. Acerca las fechas.`;
      return;
    }
    if (new Date(fy, fm - 1) < FIRST_MONTH || new Date(ty, tm - 1) > LAST_MONTH) {
      $('#from').error = 'Solo hay datos entre octubre de 2025 y noviembre de 2026.';
      return;
    }
    state.range = 'custom';
    state.custom = { from, to };
    refresh();
  });
  $('#compare').addEventListener('samiChange', ev => {
    state.compare = ev.detail;
    refresh();
  });
  $('#f-plan').addEventListener('samiChange', ev => {
    state.plan = ev.detail;
    refresh();
  });
  $('#f-region').addEventListener('samiChange', ev => {
    state.region = ev.detail;
    refresh();
  });
  $('#f-segment').addEventListener('samiChange', ev => {
    state.segment = ev.detail;
    refresh();
  });
  $('#reset').addEventListener('click', () => {
    Object.assign(state, { range: '12M', compare: 'previous', plan: '', region: '', segment: '' });
    $('#range').value = '12M';
    $('#compare').value = 'previous';
    $('#f-plan').value = '';
    $('#f-region').value = '';
    $('#f-segment').value = '';
    $('#custom-range').hidden = true;
    refresh();
    toast('Filtros restablecidos');
  });

  // informes
  $('#report-search').addEventListener('samiInput', ev => {
    state.reportQuery = ev.detail;
    renderReports();
  });
  $('#report-filter').addEventListener('samiChange', ev => {
    state.reportFilter = ev.detail;
    renderReports();
  });
  $('#report-sort').addEventListener('samiChange', ev => {
    state.reportSort = ev.detail;
    renderReports();
  });
  $('#report-view').addEventListener('samiChange', ev => {
    state.reportView = ev.detail;
    renderReports();
  });

  // acciones de la cabecera
  $('#export-all').addEventListener('click', () => toast.success('Exportación en curso', { description: 'Te enviaremos un ZIP con todos los informes cuando esté listo.' }));
  $('#export-figures').addEventListener('click', () => toast.success('Cifras exportadas', { description: 'cifras-fijadas.csv se descargó.' }));
  $('#export-accounts').addEventListener('click', () => toast.success('CSV de cuentas descargado'));
  $('#mark-read').addEventListener('click', () => {
    document.querySelectorAll('sami-menu-item[unread]').forEach(el => (el.unread = false));
    document.querySelectorAll('[data-count]').forEach(el => el.remove());
    document.querySelectorAll('[data-count-wrap] sami-button').forEach(b => (b.label = b.label.split(',')[0]));
    toast('Todo marcado como leído');
  });
  $('#menu-shortcuts').addEventListener('samiSelect', () => $('#cmd').show());
  // Barra lateral (<sami-app-sidebar>): menú del pie y selector de espacio de trabajo
  const SPACES = {
    'norte-labs': ['Norte Labs', 'Plan Growth'],
    'norte-retail': ['Norte Retail', 'Plan Pro'],
    'norte-educacion': ['Norte Educación', 'Plan Starter'],
  };
  const side = $('#app-sidebar');
  side.addEventListener('samiMenuSelect', ev => {
    const v = ev.detail && ev.detail.value;
    if (v === 'atajos') $('#cmd').show();
    if (v === 'nuevo') toast('Crear espacios está desactivado en la demo');
  });
  side.addEventListener('samiWorkspaceChange', ev => {
    const s = SPACES[ev.detail.value];
    if (!s) return;
    side.subheading = `${s[0]} · ${s[1]}`;
    toast.success(`Ahora trabajas en ${s[0]}`);
  });

  setupTable();
  setupCommand();
  refresh();
}

init();
