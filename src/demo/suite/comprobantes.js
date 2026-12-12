/*
  Comprobantes electrónicos: boletas de venta y facturas.
  Lista (#/comprobantes), vista del documento (#/comprobantes/F001-00004821) en formato A4
  o ticket de 80 mm, y emisión (#/comprobantes/emitir) con vista previa en vivo.
  Datos ficticios: empresa, RUC, DNI y clientes no existen.
*/
import { esc, j, ok, info, fail, header, stats, panel, labeled, $in, cols, summaryRows, qr } from '../kit.js';

/* ------------------------------------------------------------------ datos */
const COMPANY = {
  name: 'NORTE LABS S.A.C.',
  trade: 'Norte Labs',
  ruc: '20999000123',
  address: 'Jr. Los Cedros 450, oficina 302, Lima',
  phone: '(01) 555 0123',
  email: 'facturacion@nortelabs.example',
  web: 'nortelabs.example/comprobantes',
};

const IGV = 0.18;

/** Padrón ficticio para el botón «Buscar» de la emisión. */
const CLIENTS = [
  { docType: 'RUC', doc: '20999000456', name: 'CASA NORTE S.A.C.', address: 'Av. Las Palmeras 1180, Santiago de Surco, Lima', email: 'pagos@casanorte.example' },
  { docType: 'RUC', doc: '20999000781', name: 'ALTIPLANO FOODS S.A.', address: 'Calle Los Molinos 233, Arequipa', email: 'cuentas@altiplano.example' },
  { docType: 'RUC', doc: '20999000315', name: 'RUMBO LOGÍSTICA E.I.R.L.', address: 'Av. Industrial 742, Callao', email: 'facturas@rumbo.example' },
  { docType: 'RUC', doc: '20999000640', name: 'ANDES STUDIO S.A.C.', address: 'Jr. Ayacucho 155, Cusco', email: 'admin@andesstudio.example' },
  { docType: 'DNI', doc: '70000123', name: 'Lucía Paredes Ríos', address: '', email: 'lucia.paredes@correo.example' },
  { docType: 'DNI', doc: '70000456', name: 'Mateo Quispe Huamán', address: '', email: 'mateo.quispe@correo.example' },
  { docType: 'DNI', doc: '70000789', name: 'Valeria Soto Medina', address: '', email: 'valeria.soto@correo.example' },
];
const VARIOS = { docType: '-', doc: '', name: 'CLIENTE VARIOS', address: '', email: '' };
const client = doc => CLIENTS.find(c => c.doc === doc) || VARIOS;

/** Catálogo: precio unitario con IGV incluido. */
const CATALOG = [
  { code: 'LIC-BUS', desc: 'Licencia SAMI Business (mensual, por usuario)', unit: 'UND', price: 94.4 },
  { code: 'IMP-STD', desc: 'Implementación y configuración inicial', unit: 'SERV', price: 1416 },
  { code: 'CAP-4H', desc: 'Capacitación en línea (4 horas)', unit: 'SERV', price: 354 },
  { code: 'SOP-PRI', desc: 'Soporte prioritario (trimestral)', unit: 'SERV', price: 590 },
  { code: 'CRD-5K', desc: 'Créditos de análisis (paquete de 5.000)', unit: 'PAQ', price: 236 },
  { code: 'PER-ANU', desc: 'Plan Personal (anual)', unit: 'UND', price: 299 },
  { code: 'CRD-1K', desc: 'Créditos de análisis (paquete de 1.000)', unit: 'PAQ', price: 49.9 },
  { code: 'TAL-01', desc: 'Taller en línea «Paneles que se entienden»', unit: 'UND', price: 120 },
];
const item = (code, qty) => ({ ...CATALOG.find(c => c.code === code), qty });

const mk = (id, doc, date, items, o = {}) => ({
  id,
  type: id[0] === 'F' ? 'factura' : 'boleta',
  client: client(doc),
  date,
  items,
  pay: o.pay || 'Contado',
  due: o.due || '',
  state: o.state || 'Aceptada',
  note: o.note || '',
});

/** Comprobantes emitidos (se añaden los que emitas en la demo). */
const DOCS = [
  mk('F001-00004821', '20999000456', '2026-12-10', [item('LIC-BUS', 10), item('IMP-STD', 1), item('CAP-4H', 2)], { pay: 'Crédito', due: '2027-01-09', note: 'Orden de compra OC-2026-0418.' }),
  mk('B001-00012345', '70000123', '2026-12-11', [item('PER-ANU', 1), item('CRD-1K', 2)]),
  mk('F001-00004822', '20999000781', '2026-12-11', [item('LIC-BUS', 25), item('SOP-PRI', 1)], { pay: 'Crédito', due: '2027-01-10' }),
  mk('B001-00012346', '', '2026-12-11', [item('TAL-01', 1)]),
  mk('B001-00012347', '70000456', '2026-12-12', [item('PER-ANU', 1), item('TAL-01', 1)], { state: 'Pendiente de envío' }),
  mk('F001-00004823', '20999000315', '2026-12-12', [item('CRD-5K', 4), item('CAP-4H', 1)], { state: 'Pendiente de envío' }),
  mk('F001-00004818', '20999000640', '2026-12-05', [item('LIC-BUS', 6)], { state: 'Anulada', note: 'Anulada por error en la cantidad; se emitió la F001-00004819.' }),
  mk('F001-00004819', '20999000640', '2026-12-05', [item('LIC-BUS', 8)]),
  mk('F001-00004820', '20999000456', '2026-12-08', [item('SOP-PRI', 1)], { state: 'Observada', note: 'La dirección del cliente no coincide con su registro: revisa y vuelve a enviar.' }),
  mk('B001-00012340', '70000789', '2026-12-02', [item('CRD-1K', 3)]),
  mk('B001-00012341', '', '2026-12-03', [item('TAL-01', 2)]),
  mk('B001-00012342', '70000123', '2026-12-06', [item('CRD-1K', 1)]),
  mk('B001-00012343', '', '2026-12-09', [item('TAL-01', 1)], { state: 'Anulada', note: 'Anulada a pedido del cliente.' }),
  mk('B001-00012344', '70000456', '2026-12-10', [item('PER-ANU', 1)]),
  mk('F001-00004815', '20999000781', '2026-11-28', [item('IMP-STD', 1), item('CAP-4H', 3)]),
  mk('F001-00004816', '20999000315', '2026-11-30', [item('LIC-BUS', 12), item('CRD-5K', 2)], { pay: 'Crédito', due: '2026-12-30' }),
];

const TYPE = { factura: 'Factura electrónica', boleta: 'Boleta de venta electrónica' };
const STATE_TONE = { Aceptada: 'success', 'Pendiente de envío': 'info', Observada: 'warning', Anulada: 'danger' };

/* ------------------------------------------------------------- cálculos */
const r2 = v => Math.round(v * 100) / 100;
const pen = v => `S/ ${new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)}`;
const qtyFmt = v => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(v);
const dateFmt = iso => (iso ? iso.split('-').reverse().join('/') : '—');

/** Totales: los precios llevan el IGV dentro; la base se obtiene dividiendo entre 1,18. */
function totals(doc) {
  const total = r2(doc.items.reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0));
  const base = r2(total / (1 + IGV));
  return { base, igv: r2(total - base), total };
}

/* Importe en letras (para «SON: …») */
const UNITS = ['CERO', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIUNO', 'VEINTIDÓS', 'VEINTITRÉS', 'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
const TENS = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
const HUNDREDS = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
const under100 = n => (n < 30 ? UNITS[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ` Y ${UNITS[n % 10]}` : ''));
const under1000 = n => {
  if (n === 100) return 'CIEN';
  const h = Math.floor(n / 100);
  const r = n % 100;
  return [h ? HUNDREDS[h] : '', r ? under100(r) : ''].filter(Boolean).join(' ');
};
const apocope = s => s.replace(/VEINTIUNO$/, 'VEINTIÚN').replace(/UNO$/, 'UN');
export function inWords(n) {
  if (n === 0) return 'CERO';
  const m = Math.floor(n / 1e6);
  const th = Math.floor((n % 1e6) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (m) parts.push(m === 1 ? 'UN MILLÓN' : `${apocope(under1000(m))} MILLONES`);
  if (th) parts.push(th === 1 ? 'MIL' : `${apocope(under1000(th))} MIL`);
  if (rest) parts.push(under1000(rest));
  return parts.join(' ');
}
const son = total => {
  let ent = Math.floor(total);
  let cts = Math.round((total - ent) * 100);
  if (cts === 100) (ent += 1), (cts = 0);
  return `SON: ${inWords(ent)} CON ${String(cts).padStart(2, '0')}/100 SOLES`;
};

/** Resumen del documento firmado (ficticio, determinista). */
const hashOf = id => {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let h = 2166136261;
  let out = '';
  for (let i = 0; i < 28; i += 1) {
    h ^= id.charCodeAt(i % id.length) + i * 31;
    h = Math.imul(h, 16777619) >>> 0;
    out += abc[h % 64];
  }
  return `${out}=`;
};

/* --------------------------------------------------------- documentos */
const LOGO = `<svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true" style="flex: none"><rect width="32" height="32" rx="9" fill="#2f6bea" /><rect x="8" y="8" width="7" height="7" rx="2" fill="#fff" /><rect x="17" y="8" width="7" height="7" rx="3.5" fill="#fff" opacity=".7" /><rect x="8" y="17" width="7" height="7" rx="2" fill="#fff" opacity=".7" /><rect x="17" y="17" width="7" height="7" rx="2" fill="#fff" opacity=".45" /></svg>`;

const docLabel = d => (d.client.docType === 'RUC' ? 'RUC' : d.client.docType === 'DNI' ? 'DNI' : 'Documento');

/** Comprobante en formato A4: cabecera con el recuadro del RUC, cliente, detalle y totales. */
function a4(d) {
  const t = totals(d);
  const isF = d.type === 'factura';
  const rows = d.items
    .map(
      (l, i) =>
        `<tr><td class="sami-text-end">${i + 1}</td><td class="sami-text-end">${qtyFmt(l.qty)}</td><td>${esc(l.unit || 'UND')}</td><td class="sami-text-wrap">${esc(l.desc || '—')}</td><td class="sami-text-end">${isF ? (l.price / (1 + IGV)).toFixed(2) : Number(l.price).toFixed(2)}</td><td class="sami-text-end">${
          isF ? ((l.qty * l.price) / (1 + IGV)).toFixed(2) : (l.qty * l.price).toFixed(2)
        }</td></tr>`,
    )
    .join('');
  const client = [
    [isF ? 'Señor(es)' : 'Cliente', esc(d.client.name)],
    [docLabel(d), d.client.doc ? esc(d.client.doc) : '—'],
    ...(d.client.address ? [['Dirección', esc(d.client.address)]] : []),
  ];
  const meta = [
    ['Fecha de emisión', dateFmt(d.date)],
    ...(d.pay === 'Crédito' ? [['Fecha de vencimiento', dateFmt(d.due)]] : []),
    ['Moneda', 'Soles'],
    ['Forma de pago', esc(d.pay)],
  ];
  const dlOf = pairs => `<dl class="sami-dl sami-m-0 sami-small">${pairs.map(([k, v]) => `<dt>${k}</dt><dd class="sami-text-break sami-min-w-0">${v}</dd>`).join('')}</dl>`;
  return `<div class="sami-vstack sami-gap-5 sami-tabular-nums" data-doc="a4">
    <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-start sami-gap-4">
      <div class="sami-hstack sami-items-start sami-gap-3 sami-min-w-0">${LOGO}<div class="sami-min-w-0">
        <p class="sami-m-0 sami-fw-bold">${COMPANY.name}</p>
        <p class="sami-m-0 sami-small sami-text-muted">${COMPANY.address}</p>
        <p class="sami-m-0 sami-small sami-text-muted">${COMPANY.phone} · ${COMPANY.email}</p>
      </div></div>
      <div class="sami-border sami-rounded-md sami-px-5 sami-py-3 sami-text-center sami-vstack sami-gap-1" style="border-width: 2px; min-inline-size: 220px">
        <span class="sami-fw-semibold">R.U.C. ${COMPANY.ruc}</span>
        <span class="sami-fw-bold sami-text-uppercase sami-small">${TYPE[d.type]}</span>
        <span class="sami-fw-semibold sami-font-mono">${esc(d.id)}</span>
      </div>
    </div>
    <div class="sami-grid-fit sami-border sami-rounded-md sami-p-4" style="--sami-min: 260px"><div class="sami-min-w-0">${dlOf(client)}</div><div class="sami-min-w-0">${dlOf(meta)}</div></div>
    <div class="sami-tbl-wrap"><table class="sami-tbl sami-tbl--bordered sami-small">
      <caption class="sami-visually-hidden">Detalle del comprobante ${esc(d.id)}</caption>
      <thead><tr><th scope="col" class="sami-text-end">N.º</th><th scope="col" class="sami-text-end">Cant.</th><th scope="col">Unidad</th><th scope="col">Descripción</th><th scope="col" class="sami-text-end">${isF ? 'V. unitario' : 'P. unitario'}</th><th scope="col" class="sami-text-end">${isF ? 'Valor de venta' : 'Importe'}</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" class="sami-text-center sami-text-muted">Sin conceptos</td></tr>'}</tbody>
    </table></div>
    <div class="sami-grid-fit sami-items-start" style="--sami-min: 300px">
      <div class="sami-vstack sami-gap-3 sami-min-w-0">
        <p class="sami-m-0 sami-fw-semibold sami-small">${son(t.total)}</p>
        ${d.note ? `<p class="sami-m-0 sami-small"><span class="sami-text-muted">Observaciones: </span>${esc(d.note)}</p>` : ''}
        ${
          d.pay === 'Crédito'
            ? `<p class="sami-m-0 sami-small"><span class="sami-text-muted">Cuota 1 de 1: </span>${pen(t.total)} con vencimiento el ${dateFmt(d.due)}</p>`
            : ''
        }
        <div class="sami-hstack sami-items-center sami-gap-3">${qr(`Código QR del comprobante ${d.id}`, 96)}<div class="sami-vstack sami-gap-1 sami-min-w-0 sami-small sami-text-muted">
          <span>Resumen: <span class="sami-font-mono sami-text-break">${hashOf(d.id)}</span></span>
          <span>Representación impresa de la ${TYPE[d.type].toLowerCase()}. Consúltala en ${COMPANY.web}.</span>
        </div></div>
      </div>
      <div class="sami-min-w-0">
        <dl class="sami-dl sami-tabular-nums sami-m-0">${summaryRows([
          ['Op. gravada', pen(t.base)],
          ['Op. exonerada', pen(0)],
          ['IGV (18 %)', pen(t.igv)],
          ['Importe total', pen(t.total)],
        ])}</dl>
      </div>
    </div>
  </div>`;
}

/** Ticket de 80 mm (boletas en punto de venta): una sola columna, centrado. */
function ticket(d) {
  const t = totals(d);
  const line = '<hr class="sami-my-2" style="border: 0; border-top: 1px dashed var(--sami-line-strong, var(--sami-line))" />';
  return `<div class="sami-font-mono sami-small sami-tabular-nums sami-mx-auto sami-w-100 sami-border sami-rounded-md sami-p-4 sami-bg-surface" style="max-inline-size: 80mm; line-height: 1.45" data-doc="ticket">
    <div class="sami-text-center"><p class="sami-m-0 sami-fw-bold">${COMPANY.name}</p><p class="sami-m-0">RUC ${COMPANY.ruc}</p><p class="sami-m-0">${COMPANY.address}</p><p class="sami-m-0">${COMPANY.phone}</p></div>
    ${line}
    <div class="sami-text-center"><p class="sami-m-0 sami-fw-bold sami-text-uppercase">${TYPE[d.type]}</p><p class="sami-m-0 sami-fw-bold">${esc(d.id)}</p></div>
    ${line}
    <p class="sami-m-0">Fecha: ${dateFmt(d.date)}</p>
    <p class="sami-m-0">Cliente: ${esc(d.client.name)}</p>
    ${d.client.doc ? `<p class="sami-m-0">${docLabel(d)}: ${esc(d.client.doc)}</p>` : ''}
    ${line}
    ${d.items
      .map(
        l => `<p class="sami-m-0 sami-text-break">${esc(l.desc || '—')}</p><div class="sami-hstack sami-justify-between sami-gap-2"><span>${qtyFmt(l.qty)} x ${Number(l.price).toFixed(2)}</span><span>${(l.qty * l.price).toFixed(2)}</span></div>`,
      )
      .join('')}
    ${line}
    <div class="sami-hstack sami-justify-between"><span>Op. gravada</span><span>${pen(t.base)}</span></div>
    <div class="sami-hstack sami-justify-between"><span>IGV 18 %</span><span>${pen(t.igv)}</span></div>
    <div class="sami-hstack sami-justify-between sami-fw-bold"><span>TOTAL</span><span>${pen(t.total)}</span></div>
    <p class="sami-mt-2 sami-mb-0">${son(t.total)}</p>
    <p class="sami-m-0">Pago: ${esc(d.pay)}</p>
    ${line}
    <div class="sami-vstack sami-items-center sami-gap-2 sami-text-center">${qr(`Código QR del comprobante ${d.id}`, 112)}<span class="sami-text-break">${hashOf(d.id)}</span><span>Representación impresa de la boleta de venta electrónica. Consúltala en ${COMPANY.web}</span><span class="sami-fw-semibold">¡Gracias por tu compra!</span></div>
  </div>`;
}

/* ---------------------------------------------------------------- lista */
function lista(param) {
  if (param && param !== 'emitir') return vista(param);
  const month = DOCS.filter(d => d.date.slice(0, 7) === '2026-12');
  const valid = month.filter(d => d.state !== 'Anulada');
  const sum = k => valid.reduce((a, d) => a + totals(d)[k], 0);
  const count = f => DOCS.filter(f).length;
  const tabs = [
    { value: 'all', label: 'Todos', badge: String(DOCS.length) },
    { value: 'factura', label: 'Facturas', badge: String(count(d => d.type === 'factura')) },
    { value: 'boleta', label: 'Boletas', badge: String(count(d => d.type === 'boleta')) },
    { value: 'issues', label: 'Por revisar', badge: String(count(d => d.state === 'Observada' || d.state === 'Pendiente de envío')) },
    { value: 'void', label: 'Anulados', badge: String(count(d => d.state === 'Anulada')) },
  ];
  return {
    html:
      header(
        'Boletas y facturas',
        'Comprobantes electrónicos de Norte Labs. Abre uno para verlo, imprimirlo, enviarlo o anularlo.',
        `<sami-button icon="download" id="cp-export" label="Exportar"></sami-button><sami-button variant="primary" icon="plus" href="#/comprobantes/emitir" label="Emitir comprobante"></sami-button>`,
      ) +
      stats([
        { label: 'Emitidos en diciembre', value: String(month.length), period: 'este mes', hint: `${valid.length} válidos` },
        { label: 'Total vendido', value: pen(sum('total')), delta: 12.4, trend: [21, 24, 22, 27, 29, 31], period: 'vs. noviembre' },
        { label: 'IGV del mes', value: pen(sum('igv')), period: 'por declarar' },
        { label: 'Por revisar', value: String(count(d => d.state === 'Observada' || d.state === 'Pendiente de envío')), period: 'pendientes u observados' },
      ]) +
      `<sami-alert tone="info" heading="Envío automático activado">Los comprobantes se envían a la administración tributaria al emitirlos. Los pendientes se reintentan cada 30 minutos.</sami-alert>` +
      `<div class="sami-panel sami-vstack sami-gap-4"><sami-tabs id="cp-tabs" label="Filtrar comprobantes" value="all" items="${j(tabs)}"></sami-tabs>
        <sami-data-table id="cp-t" caption="Comprobantes emitidos" page-size="10" row-clickable search-placeholder="Buscar por número, cliente o documento" empty-heading="No hay comprobantes en esta vista"></sami-data-table></div>`,
    init(root) {
      const table = $in(root, '#cp-t');
      table.columns = [
        { key: 'id', label: 'Número' },
        { key: 'type', label: 'Tipo', type: 'badge', tones: { Factura: 'accent', Boleta: 'info' } },
        { key: 'client', label: 'Cliente' },
        { key: 'doc', label: 'RUC / DNI', hideBelow: 1100 },
        { key: 'date', label: 'Emisión', hideBelow: 700 },
        { key: 'total', label: 'Total', align: 'end', sortable: false },
        { key: 'state', label: 'Estado', type: 'badge', tones: STATE_TONE },
      ];
      const show = f => {
        table.rows = DOCS.filter(
          d => f === 'all' || d.type === f || (f === 'void' && d.state === 'Anulada') || (f === 'issues' && (d.state === 'Observada' || d.state === 'Pendiente de envío')),
        )
          .slice()
          .sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)))
          .map(d => ({ id: d.id, type: d.type === 'factura' ? 'Factura' : 'Boleta', client: d.client.name, doc: d.client.doc || '—', date: dateFmt(d.date), total: pen(totals(d).total), state: d.state }));
      };
      show('all');
      $in(root, '#cp-tabs').addEventListener('samiChange', ev => show(ev.detail));
      table.addEventListener('samiRowClick', ev => (location.hash = `#/comprobantes/${ev.detail.id}`));
      $in(root, '#cp-export').addEventListener('click', () => ok('Exportación lista', `${DOCS.length} comprobantes en CSV, con base, IGV y total`));
    },
  };
}

/* ---------------------------------------------------------------- vista */
function vista(id) {
  const d = DOCS.find(x => x.id === id);
  if (!d) {
    return {
      html:
        header('Comprobante no encontrado', `No hay ningún comprobante con el número ${id}.`) +
        `<sami-empty-state icon="file-text" heading="No encontramos ese comprobante" description="Revisa la serie y el número, o vuelve a la lista."><sami-button slot="actions" variant="primary" href="#/comprobantes" label="Ver comprobantes"></sami-button></sami-empty-state>`,
      init() {},
    };
  }
  const isB = d.type === 'boleta';
  const t = totals(d);
  const stateAlert = () =>
    d.state === 'Anulada'
      ? `<sami-alert tone="danger" heading="Comprobante anulado">${esc(d.note || 'Se comunicó la baja a la administración tributaria.')}</sami-alert>`
      : d.state === 'Observada'
        ? `<sami-alert tone="warning" heading="Observado">${esc(d.note)}</sami-alert>`
        : d.state === 'Pendiente de envío'
          ? `<sami-alert tone="info" heading="Pendiente de envío">Se enviará en el próximo intento automático. También puedes reenviarlo ahora.</sami-alert>`
          : '';
  return {
    html:
      `<div class="sami-d-print-none sami-vstack sami-gap-4">` +
      `<sami-breadcrumbs label="Ruta" items="${j([{ label: 'Facturación', href: '#/comprobantes' }, { label: 'Boletas y facturas', href: '#/comprobantes' }, { label: d.id }])}"></sami-breadcrumbs>` +
      header(
        `${TYPE[d.type]} ${d.id}`,
        `${d.client.name} · ${dateFmt(d.date)} · ${pen(t.total)}`,
        `${isB ? labeled('Formato', `<sami-segmented id="cv-format" size="sm" label="Formato de impresión" value="a4" options="${j([{ value: 'a4', label: 'A4' }, { value: 'ticket', label: 'Ticket 80 mm' }])}"></sami-segmented>`) : ''}
         <sami-button icon="printer" id="cv-print" label="Imprimir"></sami-button>
         <sami-button icon="download" id="cv-pdf" label="Descargar PDF"></sami-button>
         <sami-button variant="primary" icon="send" id="cv-send" label="Enviar"></sami-button>
         <sami-button variant="ghost" icon="x-circle" id="cv-void" label="Anular"${d.state === 'Anulada' ? ' disabled' : ''}></sami-button>`,
        `<sami-badge tone="${STATE_TONE[d.state]}" dot id="cv-state"><span>${esc(d.state)}</span></sami-badge>`,
      ) +
      `<div id="cv-alert">${stateAlert()}</div></div>` +
      `<article class="sami-panel sami-p-6" id="cv-doc" aria-label="${esc(`${TYPE[d.type]} ${d.id}`)}">${a4(d)}</article>` +
      `<sami-modal id="cv-modal" heading="Enviar ${esc(d.id)}" description="El cliente recibe el PDF y el XML firmado." size="sm">
        <div class="sami-vstack sami-gap-4"><sami-text-field id="cv-mail" label="Correo del cliente" type="email" value="${esc(d.client.email)}" required></sami-text-field><sami-text-field label="Copia a" type="email" placeholder="opcional"></sami-text-field><sami-checkbox id="cv-xml" label="Adjuntar el XML" checked></sami-checkbox><sami-checkbox label="Adjuntar la constancia de recepción"></sami-checkbox></div>
        <div slot="footer" style="display:contents"><sami-button id="cv-cancel" label="Cancelar"></sami-button><sami-button id="cv-go" variant="primary" icon="send" label="Enviar"></sami-button></div>
      </sami-modal>`,
    init(root) {
      const docEl = $in(root, '#cv-doc');
      const fmt = $in(root, '#cv-format');
      if (fmt) {
        fmt.addEventListener('samiChange', ev => {
          docEl.innerHTML = ev.detail === 'ticket' ? ticket(d) : a4(d);
          docEl.classList.toggle('sami-p-6', ev.detail !== 'ticket');
          docEl.classList.toggle('sami-p-4', ev.detail === 'ticket');
        });
      }
      $in(root, '#cv-print').addEventListener('click', () => window.print());
      $in(root, '#cv-pdf').addEventListener('click', () => ok('PDF listo', `${d.id}.pdf · ${isB && fmt && fmt.value === 'ticket' ? 'ticket de 80 mm' : 'A4'}`));
      const modal = $in(root, '#cv-modal');
      $in(root, '#cv-send').addEventListener('click', () => modal.show());
      $in(root, '#cv-cancel').addEventListener('click', () => modal.close());
      $in(root, '#cv-go').addEventListener('click', () => {
        const m = $in(root, '#cv-mail');
        m.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value || '') ? undefined : 'Escribe un correo válido';
        if (m.error) return m.setFocus && m.setFocus();
        modal.close();
        ok('Comprobante enviado', `${d.id} a ${m.value}${$in(root, '#cv-xml').checked ? ', con el XML' : ''}`);
      });
      $in(root, '#cv-void').addEventListener('click', async () => {
        const yes = await window.sami.confirm({
          title: `¿Anular ${d.id}?`,
          message: `Se comunicará la baja a la administración tributaria y el importe de ${pen(t.total)} dejará de contar en las ventas. No se puede deshacer.`,
          confirmLabel: 'Anular comprobante',
          tone: 'danger',
        });
        if (!yes) return;
        d.state = 'Anulada';
        d.note = 'Anulada desde la demo: se comunicó la baja a la administración tributaria.';
        $in(root, '#cv-alert').innerHTML = stateAlert();
        const badge = $in(root, '#cv-state');
        badge.tone = 'danger';
        badge.querySelector('span').textContent = 'Anulada';
        $in(root, '#cv-void').disabled = true;
        fail('Comprobante anulado', d.id);
      });
    },
  };
}

/* --------------------------------------------------------------- emisión */
function emitir() {
  const next = type => {
    const serie = type === 'factura' ? 'F001' : 'B001';
    const max = Math.max(...DOCS.filter(d => d.id.startsWith(serie)).map(d => Number(d.id.slice(5))));
    return `${serie}-${String(max + 1).padStart(8, '0')}`;
  };
  return {
    html:
      `<sami-breadcrumbs label="Ruta" items="${j([{ label: 'Facturación', href: '#/comprobantes' }, { label: 'Boletas y facturas', href: '#/comprobantes' }, { label: 'Emitir' }])}"></sami-breadcrumbs>` +
      header('Emitir boleta o factura', 'Elige el tipo, identifica al cliente y añade los conceptos. La vista previa se actualiza mientras escribes.', `<sami-button id="ce-reset" icon="refresh" label="Empezar de nuevo"></sami-button><sami-button variant="primary" icon="send" id="ce-emit" label="Emitir boleta"></sami-button>`) +
      cols(
        [7, 5],
        panel(
          'Comprobante',
          null,
          `<div class="sami-grid-fit">
            ${labeled('Tipo', `<sami-segmented id="ce-type" label="Tipo de comprobante" value="boleta" options="${j([{ value: 'boleta', label: 'Boleta' }, { value: 'factura', label: 'Factura' }])}"></sami-segmented>`)}
            ${labeled('Forma de pago', `<sami-segmented id="ce-pay" label="Forma de pago" value="Contado" options="${j([{ value: 'Contado', label: 'Contado' }, { value: 'Crédito', label: 'Crédito' }])}"></sami-segmented>`)}
            <sami-text-field id="ce-num" label="Serie y número" readonly hint="Se asigna al emitir"></sami-text-field>
            <sami-date-picker id="ce-date" label="Fecha de emisión"></sami-date-picker>
            <sami-date-picker id="ce-due" label="Vencimiento" hidden></sami-date-picker>
          </div>`,
        ) +
          panel(
            'Cliente',
            'Con RUC para factura; con DNI para boletas desde S/ 700,00.',
            `<div class="sami-grid-fit">
              <sami-select id="ce-doctype" label="Documento" value="DNI"></sami-select>
              <div class="sami-hstack sami-items-end sami-gap-2 sami-min-w-0"><sami-text-field id="ce-doc" class="sami-flex-grow-1 sami-min-w-0" label="Número" placeholder="70000123"></sami-text-field><sami-button id="ce-find" icon="search" icon-only label="Buscar cliente por documento"></sami-button></div>
              <sami-text-field id="ce-name" label="Nombre" placeholder="Nombre y apellidos"></sami-text-field>
              <sami-text-field id="ce-email" label="Correo" type="email" placeholder="para enviar el comprobante"></sami-text-field>
            </div>
            <sami-text-field id="ce-addr" class="sami-mt-4" label="Dirección fiscal" hidden></sami-text-field>
            <p class="sami-small sami-text-muted sami-mt-3 sami-mb-0">Prueba con el RUC 20999000456 o el DNI 70000123 (datos ficticios).</p>`,
          ) +
          panel('Conceptos', 'Precios con IGV incluido.', `<div id="ce-lines" class="sami-vstack sami-gap-2"></div><div class="sami-hstack sami-flex-wrap sami-gap-2 sami-mt-4"><sami-button size="sm" icon="plus" id="ce-add" label="Añadir concepto"></sami-button><sami-select id="ce-cat" size="sm" label="Añadir del catálogo" hide-label placeholder="Añadir del catálogo…"></sami-select></div>`) +
          panel('Observaciones', null, '<sami-textarea id="ce-note" label="Observaciones" hide-label rows="2" placeholder="Orden de compra, condiciones, etc."></sami-textarea>'),
        `<div class="sami-vstack sami-gap-4 sami-position-sticky" style="top: calc(var(--sami-topbar-h, 64px) + 16px)">
          ${panel('Totales', null, `<dl class="sami-dl sami-tabular-nums sami-m-0" id="ce-sum"></dl><p class="sami-small sami-fw-semibold sami-mt-3 sami-mb-0" id="ce-words"></p>`)}
          ${panel('Vista previa', 'Así lo recibirá el cliente.', '<div id="ce-preview" class="sami-small"></div>')}
        </div>`,
      ),
    init(root) {
      const $ = sel => $in(root, sel);
      const today = '2026-12-12';
      const state = { type: 'boleta', pay: 'Contado', lines: [{ desc: CATALOG[5].desc, unit: 'UND', qty: 1, price: CATALOG[5].price }] };
      const draft = () => ({
        id: next(state.type),
        type: state.type,
        client: {
          docType: $('#ce-doctype').value || 'DNI',
          doc: ($('#ce-doc').value || '').trim(),
          name: ($('#ce-name').value || '').trim() || (state.type === 'boleta' ? VARIOS.name : '—'),
          address: state.type === 'factura' ? ($('#ce-addr').value || '').trim() : '',
          email: ($('#ce-email').value || '').trim(),
        },
        date: $('#ce-date').value || today,
        due: $('#ce-due').value || '',
        pay: state.pay,
        items: state.lines.filter(l => l.desc || l.price),
        state: 'Aceptada',
        note: ($('#ce-note').value || '').trim(),
      });
      const docTypes = () =>
        state.type === 'factura'
          ? [{ value: 'RUC', label: 'RUC' }]
          : [
              { value: 'DNI', label: 'DNI' },
              { value: 'CE', label: 'Carné de extranjería' },
              { value: '-', label: 'Sin documento' },
            ];
      const refresh = () => {
        const d = draft();
        const t = totals(d);
        $('#ce-num').value = d.id;
        $('#ce-sum').innerHTML = summaryRows([['Op. gravada', pen(t.base)], ['IGV (18 %)', pen(t.igv)], ['Importe total', pen(t.total)]]);
        $('#ce-words').textContent = son(t.total);
        $('#ce-preview').innerHTML = state.type === 'boleta' ? ticket(d) : a4(d);
      };
      const drawLines = () => {
        $('#ce-lines').innerHTML = state.lines
          .map(
            (l, i) =>
              `<div class="sami-grid sami-items-end sami-gap-2" style="grid-template-columns: minmax(0, 3fr) minmax(0, 1fr) minmax(0, 1.4fr) auto" data-i="${i}"><sami-text-field label="Descripción" ${i ? 'hide-label' : ''} value="${esc(l.desc)}" data-k="desc"></sami-text-field><sami-number-field label="Cant." ${
                i ? 'hide-label' : ''
              } min="1" value="${l.qty}" data-k="qty"></sami-number-field><sami-number-field label="Precio" ${i ? 'hide-label' : ''} min="0" step="0.01" prefix-text="S/" value="${l.price}" data-k="price"></sami-number-field><sami-button icon="trash" icon-only variant="ghost" label="Quitar concepto ${i + 1}" data-del="${i}"${state.lines.length < 2 ? ' disabled' : ''}></sami-button></div>`,
          )
          .join('');
        refresh();
      };
      const setType = type => {
        state.type = type;
        const f = type === 'factura';
        const dt = $('#ce-doctype');
        dt.options = docTypes();
        dt.value = f ? 'RUC' : 'DNI';
        $('#ce-doc').placeholder = f ? '20999000456' : '70000123';
        $('#ce-doc').error = undefined;
        $('#ce-name').label = f ? 'Razón social' : 'Nombre';
        $('#ce-name').placeholder = f ? 'Razón social del cliente' : 'Nombre y apellidos';
        $('#ce-addr').hidden = !f;
        $('#ce-emit').label = f ? 'Emitir factura' : 'Emitir boleta';
        if (!f && state.pay === 'Crédito') ($('#ce-pay').value = 'Contado'), setPay('Contado');
        refresh();
      };
      const setPay = pay => {
        state.pay = pay;
        $('#ce-due').hidden = pay !== 'Crédito';
        refresh();
      };
      const validDoc = () => {
        const dt = $('#ce-doctype').value;
        const v = ($('#ce-doc').value || '').trim();
        const total = totals(draft()).total;
        if (state.type === 'factura') return /^(10|20)\d{9}$/.test(v) ? '' : 'El RUC tiene 11 dígitos y empieza por 10 o 20';
        if (dt === 'DNI') return /^\d{8}$/.test(v) ? '' : total >= 700 || v ? 'El DNI tiene 8 dígitos' : '';
        if (dt === 'CE') return /^[A-Za-z0-9]{9,12}$/.test(v) ? '' : 'Entre 9 y 12 letras o números';
        return total >= 700 ? 'Desde S/ 700,00 la boleta necesita el documento del cliente' : '';
      };

      $('#ce-date').value = today;
      $('#ce-due').value = '2027-01-11';
      $('#ce-cat').options = CATALOG.map(c => ({ value: c.code, label: `${c.desc} · ${pen(c.price)}` }));
      setType('boleta');
      drawLines();

      root.addEventListener('samiChange', ev => {
        const el = ev.target;
        if (el.id === 'ce-type') return setType(ev.detail);
        if (el.id === 'ce-pay') {
          if (state.type === 'boleta' && ev.detail === 'Crédito') {
            el.value = 'Contado';
            return info('Las boletas se emiten al contado', 'Para ventas al crédito, emite una factura.');
          }
          return setPay(ev.detail);
        }
        if (el.id === 'ce-cat' && ev.detail) {
          const c = CATALOG.find(x => x.code === ev.detail);
          const blank = state.lines.findIndex(l => !l.desc && !Number(l.price));
          const ln = { desc: c.desc, unit: c.unit, qty: 1, price: c.price };
          if (blank >= 0) state.lines[blank] = ln;
          else state.lines.push(ln);
          el.value = '';
          return drawLines();
        }
        if (el.id === 'ce-doctype') return ($('#ce-doc').error = undefined), refresh();
        const k = el.dataset && el.dataset.k;
        const row = el.closest && el.closest('[data-i]');
        if (k && row) (state.lines[row.dataset.i][k] = k === 'desc' ? ev.detail : Number(ev.detail) || 0), refresh();
        else if (el.id && el.id.indexOf('ce-') === 0) refresh();
      });
      root.addEventListener('samiInput', ev => {
        const el = ev.target;
        const k = el.dataset && el.dataset.k;
        const row = el.closest && el.closest('[data-i]');
        if (k && row) (state.lines[row.dataset.i][k] = k === 'desc' ? ev.detail : Number(ev.detail) || 0), refresh();
        else if (el.id && el.id.indexOf('ce-') === 0) {
          if (el.id === 'ce-doc' && el.error) el.error = validDoc() || undefined;
          if ((el.id === 'ce-name' || el.id === 'ce-addr') && el.error && String(ev.detail || '').trim()) el.error = undefined;
          refresh();
        }
      });
      root.addEventListener('click', ev => {
        const del = ev.target.closest && ev.target.closest('[data-del]');
        if (del && state.lines.length > 1) state.lines.splice(Number(del.dataset.del), 1), drawLines();
      });
      $('#ce-add').addEventListener('click', () => (state.lines.push({ desc: '', unit: 'UND', qty: 1, price: 0 }), drawLines()));
      $('#ce-find').addEventListener('click', () => {
        const v = ($('#ce-doc').value || '').trim();
        const c = CLIENTS.find(x => x.doc === v);
        if (!c) return info('No está en el padrón de la demo', 'Escribe los datos del cliente a mano.');
        if ((c.docType === 'RUC') !== (state.type === 'factura')) {
          $('#ce-type').value = c.docType === 'RUC' ? 'factura' : 'boleta';
          setType($('#ce-type').value);
          $('#ce-doc').value = v;
        }
        $('#ce-name').value = c.name;
        $('#ce-email').value = c.email;
        if (c.address) $('#ce-addr').value = c.address;
        ['#ce-doc', '#ce-name', '#ce-addr'].forEach(sel => ($(sel).error = undefined));
        refresh();
        ok('Cliente encontrado', c.name);
      });
      $('#ce-reset').addEventListener('click', () => {
        ['#ce-doc', '#ce-name', '#ce-email', '#ce-addr', '#ce-note'].forEach(s => (($(s).value = ''), ($(s).error = undefined)));
        state.lines = [{ desc: '', unit: 'UND', qty: 1, price: 0 }];
        drawLines();
      });
      $('#ce-emit').addEventListener('click', () => {
        const docErr = validDoc();
        const docEl = $('#ce-doc');
        docEl.error = docErr || undefined;
        const nameEl = $('#ce-name');
        const needName = state.type === 'factura' || !!($('#ce-doc').value || '').trim();
        nameEl.error = needName && !(nameEl.value || '').trim() ? (state.type === 'factura' ? 'Escribe la razón social' : 'Escribe el nombre del cliente') : undefined;
        const addrEl = $('#ce-addr');
        addrEl.error = state.type === 'factura' && !(addrEl.value || '').trim() ? 'La factura necesita la dirección fiscal' : undefined;
        const lines = state.lines.filter(l => l.desc && l.qty > 0 && l.price > 0);
        const firstBad = [docEl, nameEl, addrEl].find(e => e.error);
        if (firstBad) return firstBad.setFocus && firstBad.setFocus();
        if (!lines.length) return fail('Añade al menos un concepto', 'Con descripción, cantidad y precio.');
        const d = draft();
        d.items = lines.map(l => ({ ...l }));
        if (!d.client.doc) d.client = { ...VARIOS };
        DOCS.unshift(d);
        window.sami.toast.success(`${d.type === 'factura' ? 'Factura' : 'Boleta'} ${d.id} emitida`, {
          description: `${pen(totals(d).total)} · ${d.client.name}`,
          action: { label: 'Ver todos', onClick: () => (location.hash = '#/comprobantes') },
        });
        location.hash = `#/comprobantes/${d.id}`;
      });
    },
  };
}

export const COMPROBANTE_PAGES = {
  '#/comprobantes': lista,
  '#/comprobantes/emitir': emitir,
  '#/comprobantes/F001-00004821': () => vista('F001-00004821'),
  '#/comprobantes/B001-00012345': () => vista('B001-00012345'),
};
