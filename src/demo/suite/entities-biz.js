/*
  Entidades de negocio: CRM, clientes, catálogo, facturación, tienda, reservas,
  inventario y finanzas. Ver crud.js para el significado de cada campo.
*/
import { entity, rowsOf, detailHref, rowBy } from './crud.js';
import { person, mailOf, domainOf, phone, daysAgo, hoursAgo, isoDay, usd, nf, ALL_COMPANIES, PRODUCTS, PLANS, CITIES, BANKS, PEOPLE } from './data.js';

/** Columna: clave, etiqueta, tipo y extras. */
export const C = (k, l, t = 'text', x = {}) => ({ k, l, t, ...x });
const T = (...pairs) => Object.fromEntries(pairs.map(p => p.split(':')));
const u = (name, sub) => ({ name, sub });
const company = r => r.pick(ALL_COMPANIES);
const relCompany = row => {
  const c = rowBy('companies', 'name', row.company && row.company.name ? row.company.name : row.company);
  return c ? { label: 'Empresa', text: c.name.name, href: detailHref('companies', c.id), icon: 'briefcase' } : null;
};
const lineItems = (r, n, priceLo = 12, priceHi = 240) =>
  Array.from({ length: n }, (_, i) => {
    const qty = r.int(1, 4);
    const price = r.money(priceLo, priceHi);
    return { id: i + 1, item: r.pick(PRODUCTS), qty, price, total: Math.round(qty * price * 100) / 100 };
  });
const LINE_COLS = [
  { key: 'item', label: 'Concepto' },
  { key: 'qty', label: 'Cant.', type: 'number' },
  { key: 'price', label: 'Precio', type: 'currency' },
  { key: 'total', label: 'Importe', type: 'currency' },
];
const totals = (rows, tax = 0.18, shipping = 0) => {
  const sub = rows.reduce((a, x) => a + x.total, 0);
  const igv = Math.round(sub * tax * 100) / 100;
  return [
    ['Subtotal', usd(sub, 2)],
    [`Impuesto (${Math.round(tax * 100)} %)`, usd(igv, 2)],
    ...(shipping ? [['Envío', usd(shipping, 2)]] : []),
    ['Total', usd(sub + igv + shipping, 2), true],
  ];
};

/* ================================================================== CRM */
const LEAD = T('Nuevo:info', 'Contactado:accent', 'Calificado:success', 'No por ahora:neutral', 'Perdido:danger');
entity({
  id: 'leads', group: 'CRM', title: 'Leads', one: 'lead', oneCap: 'Lead', prefix: 'L', icon: 'user-plus',
  list: '#/crm/leads', detail: '#/crm/lead',
  desc: 'Personas interesadas que aún no son trato. Califícalas y conviértelas cuando haya presupuesto y fecha.',
  status: 'stage', search: 'Buscar nombre, empresa o fuente',
  cols: [
    C('name', 'Nombre', 'user', { req: true }), C('company', 'Empresa', 'text', { rel: 'companies' }), C('email', 'Correo', 'text', { form: 'email', hide: 1100 }),
    C('source', 'Fuente', 'text', { form: 'select', opts: ['Web', 'Referido', 'Evento', 'LinkedIn', 'Llamada en frío'], hide: 900 }), C('value', 'Valor estimado', 'currency'),
    C('stage', 'Etapa', 'badge', { tones: LEAD }), C('owner', 'Responsable', 'text', { form: 'select', opts: PEOPLE, hide: 1000 }), C('created', 'Creado', 'date', { form: false, hide: 1200 }),
  ],
  gen: (i, r) => {
    const n = person(r);
    const c = company(r);
    return { id: `L-${1040 + i}`, name: u(n, c), company: c, email: mailOf(n, domainOf(c)), source: r.pick(['Web', 'Referido', 'Evento', 'LinkedIn', 'Llamada en frío']), value: r.int(8, 140) * 100, stage: r.pick(Object.keys(LEAD)), owner: r.pick(PEOPLE), created: daysAgo(r.int(1, 60)) };
  },
  related: row => [relCompany(row), { label: 'Correo', text: row.email, href: `mailto:${row.email}`, icon: 'mail' }].filter(Boolean),
  primary: { label: 'Convertir en trato', icon: 'arrow-right', run: (row) => { row.stage = 'Calificado'; const d = rowsOf('deals')[0]; window.sami.toast.success('Trato creado', { description: `${row.name.name} · ${usd(row.value)}`, action: { label: 'Abrir trato', onClick: () => (location.hash = detailHref('deals', d.id)) } }); } },
  steps: ['Confirmar presupuesto', 'Agendar demo', 'Enviar propuesta'],
  charts: rows => [
    { title: 'Leads por fuente', type: 'bar', horizontal: true, label: 'Leads por fuente', height: 220, data: { labels: ['Web', 'Referido', 'Evento', 'LinkedIn', 'Llamada en frío'], series: [{ name: 'Leads', values: ['Web', 'Referido', 'Evento', 'LinkedIn', 'Llamada en frío'].map(s => rows.filter(x => x.source === s).length) }] } },
    { title: 'Nuevos por semana', type: 'area', label: 'Leads nuevos por semana', height: 220, data: { labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], series: [{ name: 'Leads', values: [9, 12, 10, 15, 14, 18, 17, 21] }] } },
  ],
});

const DEAL = T('Descubrimiento:info', 'Propuesta:accent', 'Negociación:warning', 'Ganado:success', 'Perdido:danger');
entity({
  id: 'deals', group: 'CRM', title: 'Tratos', one: 'trato', oneCap: 'Trato', prefix: 'D', icon: 'briefcase',
  list: '#/crm/tratos', detail: '#/crm/trato',
  desc: 'Oportunidades abiertas con importe, probabilidad y fecha de cierre esperada.',
  status: 'stage', search: 'Buscar trato o empresa',
  cols: [
    C('name', 'Trato', 'text', { req: true }), C('company', 'Empresa', 'text', { rel: 'companies' }), C('amount', 'Importe', 'currency'), C('prob', 'Probabilidad', 'percent', { hide: 900 }),
    C('stage', 'Etapa', 'badge', { tones: DEAL }), C('close', 'Cierre previsto', 'date', { hide: 1000 }), C('owner', 'Responsable', 'text', { form: 'select', opts: PEOPLE, hide: 1100 }),
  ],
  gen: (i, r) => {
    const c = company(r);
    const st = r.pick(Object.keys(DEAL));
    return { id: `D-${2200 + i}`, name: `${c} · ${r.pick(['Licencias anuales', 'Ampliación de plan', 'Implementación', 'Renovación', 'Piloto 3 meses'])}`, company: c, amount: r.int(20, 480) * 100, prob: { Descubrimiento: 20, Propuesta: 40, Negociación: 70, Ganado: 100, Perdido: 0 }[st], stage: st, close: daysAgo(-r.int(3, 80)), owner: r.pick(PEOPLE) };
  },
  related: row => [relCompany(row), { label: 'Cotización', text: rowsOf('quotes')[0].id, href: detailHref('quotes', rowsOf('quotes')[0].id), icon: 'file-text' }, { label: 'Pipeline', text: 'Ver en el tablero', href: '#/pipeline', icon: 'columns' }].filter(Boolean),
  primary: { label: 'Marcar como ganado', icon: 'check', run: row => { row.stage = 'Ganado'; row.prob = 100; window.sami.toast.success('¡Trato ganado!', { description: `${row.name} · ${usd(row.amount)}` }); } },
  charts: rows => [{ title: 'Importe por etapa', type: 'bar', label: 'Importe por etapa', format: 'currency', height: 220, span: 12, data: { labels: Object.keys(DEAL), series: [{ name: 'Importe', values: Object.keys(DEAL).map(s => rows.filter(x => x.stage === s).reduce((a, x) => a + x.amount, 0)) }] } }],
});

const QUOTE = T('Borrador:neutral', 'Enviada:info', 'Aceptada:success', 'Rechazada:danger', 'Vencida:warning');
entity({
  id: 'quotes', group: 'CRM', title: 'Cotizaciones', one: 'cotización', oneCap: 'Cotización', prefix: 'COT', icon: 'file-text',
  list: '#/crm/cotizaciones', detail: '#/crm/cotizacion', newLabel: 'Nueva cotización',
  desc: 'Propuestas económicas enviadas a clientes, con su vigencia y estado.',
  status: 'state',
  cols: [C('id', 'Número', 'text', { form: false }), C('client', 'Cliente', 'text', { rel: 'companies', req: true }), C('amount', 'Importe', 'currency'), C('state', 'Estado', 'badge', { tones: QUOTE }), C('valid', 'Válida hasta', 'date'), C('owner', 'Preparada por', 'text', { form: 'select', opts: PEOPLE, hide: 1000 })],
  titleOf: row => `Cotización ${row.id}`,
  gen: (i, r) => ({ id: `COT-${3100 + i}`, client: company(r), amount: r.int(9, 260) * 100, state: r.pick(Object.keys(QUOTE)), valid: daysAgo(-r.int(-10, 40)), owner: r.pick(PEOPLE) }),
  subtitle: row => `Para ${row.client}`,
  lines: row => {
    const rows = lineItems({ ...require0(row) }, 4, 300, 2400);
    return { title: 'Conceptos', columns: LINE_COLS, rows, total: totals(rows) };
  },
  related: row => [relCompany({ company: row.client }), { label: 'Trato', text: rowsOf('deals')[1].name, href: detailHref('deals', rowsOf('deals')[1].id), icon: 'briefcase' }].filter(Boolean),
  primary: { label: 'Enviar al cliente', icon: 'send', run: row => { row.state = 'Enviada'; window.sami.toast.success('Cotización enviada', { description: `${row.id} → ${row.client}` }); } },
});
/** rng determinista a partir de un registro (para sus líneas). */
function require0(row) {
  let a = [...String(row.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 3);
  const next = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
  return { int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: arr => arr[Math.floor(next() * arr.length)], money: (lo, hi) => Math.round((lo + next() * (hi - lo)) * 100) / 100 };
}
export { require0 as rowRng, lineItems, LINE_COLS, totals };

const ACT = T('Pendiente:warning', 'Hecha:success', 'Vencida:danger');
entity({
  id: 'activities', group: 'CRM', title: 'Actividades', one: 'actividad', oneCap: 'Actividad', prefix: 'A', icon: 'activity',
  list: '#/crm/actividades', detail: '#/crm/actividad', newLabel: 'Nueva actividad',
  desc: 'Llamadas, correos, reuniones y tareas del equipo comercial.',
  status: 'state',
  cols: [C('name', 'Asunto', 'text', { req: true }), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Llamada', 'Correo', 'Reunión', 'Tarea'] }), C('with', 'Con', 'text', { rel: 'leads', hide: 900 }), C('due', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: ACT }), C('owner', 'Responsable', 'text', { form: 'select', opts: PEOPLE, hide: 1000 })],
  gen: (i, r) => {
    const kind = r.pick(['Llamada', 'Correo', 'Reunión', 'Tarea']);
    return { id: `A-${500 + i}`, name: `${kind} · ${r.pick(['seguimiento de propuesta', 'presentar novedades', 'resolver dudas de precio', 'confirmar implementación', 'renovación'])}`, kind, with: person(r), due: daysAgo(r.int(-10, 15)), state: r.pick(Object.keys(ACT)), owner: r.pick(PEOPLE) };
  },
});

const TRIAL = T('Activa:success', 'Por vencer:warning', 'Convertida:accent', 'Vencida:neutral');
entity({
  id: 'trials', group: 'CRM', title: 'Pruebas gratuitas', one: 'prueba', oneCap: 'Prueba', prefix: 'TR', icon: 'sparkles',
  list: '#/crm/pruebas', detail: '#/crm/prueba', newLabel: 'Nueva prueba',
  desc: 'Cuentas en periodo de prueba: uso, días restantes y probabilidad de conversión.',
  status: 'state',
  cols: [C('name', 'Cuenta', 'text', { rel: 'companies', req: true }), C('plan', 'Plan', 'text', { form: 'select', opts: PLANS }), C('usage', 'Uso', 'percent'), C('days', 'Días restantes', 'number'), C('state', 'Estado', 'badge', { tones: TRIAL }), C('started', 'Inicio', 'date', { hide: 1000 })],
  gen: (i, r) => ({ id: `TR-${80 + i}`, name: company(r), plan: r.pick(PLANS), usage: r.int(5, 98), days: r.int(0, 14), state: r.pick(Object.keys(TRIAL)), started: daysAgo(r.int(2, 30)) }),
  side: row => `<article class="sami-panel"><h3 class="sami-panel__title">Uso de la prueba</h3><sami-progress label="Funciones probadas" value="${row.usage}" max="100" show-value tone="${row.usage > 60 ? 'success' : 'accent'}"></sami-progress><p class="sami-text-muted sami-mt-4">${row.days} días restantes</p></article>`,
  primary: { label: 'Extender 7 días', icon: 'calendar-plus', run: row => { row.days += 7; window.sami.toast.success('Prueba extendida', { description: `${row.name}: ${row.days} días` }); } },
});

/* ============================================================= CLIENTES */
const COMP = T('Cliente:success', 'Prueba:info', 'Prospecto:accent', 'Baja:neutral');
entity({
  id: 'companies', group: 'Clientes', title: 'Empresas', one: 'empresa', oneCap: 'Empresa', prefix: 'E', icon: 'briefcase', n: ALL_COMPANIES.length,
  list: '#/clientes/empresas', detail: '#/clientes/empresa', newLabel: 'Nueva empresa',
  desc: 'Cuentas B2B: sector, ingresos y salud de la relación.',
  status: 'stage', search: 'Buscar empresa, sector o ciudad',
  cols: [C('name', 'Empresa', 'user', { req: true }), C('sector', 'Sector', 'text', { form: 'select', opts: ['Retail', 'Salud', 'Logística', 'Software', 'Alimentos', 'Energía', 'Servicios'] }), C('city', 'Ciudad', 'text', { form: 'select', opts: CITIES, hide: 900 }), C('mrr', 'MRR', 'currency'), C('seats', 'Usuarios', 'number', { hide: 1000 }), C('stage', 'Relación', 'badge', { tones: COMP }), C('owner', 'Gestor', 'text', { form: 'select', opts: PEOPLE, hide: 1100 })],
  gen: (i, r) => {
    const c = ALL_COMPANIES[i % ALL_COMPANIES.length];
    const city = r.pick(CITIES);
    return { id: `E-${100 + i}`, name: u(c, city), sector: r.pick(['Retail', 'Salud', 'Logística', 'Software', 'Alimentos', 'Energía', 'Servicios']), city, mrr: r.int(2, 90) * 50, seats: r.int(3, 240), stage: r.pick(Object.keys(COMP)), owner: r.pick(PEOPLE) };
  },
  tabs: row => [
    { value: 'people', label: 'Personas', html: `<sami-list-group label="Personas de ${row.name.name}" mode="action" items='${JSON.stringify(rowsOf('people').filter(p => p.company === row.name.name).concat(rowsOf('people').slice(0, 2)).slice(0, 5).map(p => ({ id: p.id, label: p.name.name, description: p.role, avatar: p.name.name, href: detailHref('people', p.id) }))).replace(/'/g, '&#39;')}'></sami-list-group>` },
    { value: 'billing', label: 'Facturación', html: `<sami-chart type="bar" label="Facturado por mes" value-format="currency" height="220" data='${JSON.stringify({ labels: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], series: [{ name: 'Facturado', values: [0.8, 0.9, 1, 1.05, 1.1, 1.2].map(f => Math.round(row.mrr * f)) }] })}'></sami-chart>` },
  ],
  related: row => [{ label: 'Sitio', text: domainOf(row.name.name), icon: 'globe' }, { label: 'Facturas', text: 'Ver facturas', href: '#/facturacion/facturas', icon: 'receipt' }, { label: 'Tickets', text: 'Ver tickets', href: '#/tickets', icon: 'life-buoy' }],
});

entity({
  id: 'people', group: 'Clientes', title: 'Personas de contacto', one: 'contacto', oneCap: 'Contacto', prefix: 'P', icon: 'users',
  list: '#/clientes/personas', detail: '#/clientes/persona', newLabel: 'Nuevo contacto',
  desc: 'Personas en las empresas cliente: rol, cómo contactarlas y su última interacción.',
  cols: [C('name', 'Persona', 'user', { req: true }), C('company', 'Empresa', 'text', { rel: 'companies' }), C('role', 'Cargo', 'text', { hide: 900 }), C('email', 'Correo', 'text', { form: 'email', hide: 1100 }), C('phone', 'Teléfono', 'text', { hide: 1200 }), C('last', 'Último contacto', 'date', { form: false })],
  gen: (i, r) => {
    const n = person(r);
    const c = company(r);
    const role = r.pick(['Gerente de compras', 'Directora de TI', 'Jefe de operaciones', 'Analista de finanzas', 'CEO', 'Coordinadora de marketing']);
    return { id: `P-${300 + i}`, name: u(n, role), company: c, role, email: mailOf(n, domainOf(c)), phone: phone(r), last: daysAgo(r.int(0, 40)) };
  },
  related: row => [relCompany(row), { label: 'Correo', text: row.email, href: `mailto:${row.email}`, icon: 'mail' }, { label: 'Teléfono', text: row.phone, href: `tel:${row.phone.replace(/\s/g, '')}`, icon: 'phone' }].filter(Boolean),
});

entity({
  id: 'segments', group: 'Clientes', title: 'Segmentos', one: 'segmento', oneCap: 'Segmento', prefix: 'SEG', icon: 'filter', n: 10,
  list: '#/clientes/segmentos', detail: '#/clientes/segmento', newLabel: 'Nuevo segmento',
  desc: 'Grupos dinámicos de clientes por reglas (plan, uso, ciudad…), para campañas y análisis.',
  cols: [C('name', 'Segmento', 'text', { req: true }), C('rule', 'Regla', 'text', { form: 'textarea' }), C('size', 'Clientes', 'number'), C('revenue', 'Ingresos', 'currency'), C('updated', 'Actualizado', 'date', { form: false, hide: 900 })],
  gen: (i, r) => {
    const segs = [['Alto valor', 'MRR > 2.000 US$'], ['En riesgo', 'Sin acceso en 21 días'], ['Nuevos este mes', 'Alta < 30 días'], ['Lima metropolitana', 'Ciudad = Lima'], ['Plan Growth', 'Plan = Growth'], ['Compradores frecuentes', '≥ 4 pedidos en 90 días'], ['Carrito abandonado', 'Carrito sin pagar > 24 h'], ['Promotores', 'NPS ≥ 9'], ['Morosos', 'Factura vencida > 15 días'], ['Empresas grandes', 'Usuarios ≥ 100']][i % 10];
    return { id: `SEG-${10 + i}`, name: segs[0], rule: segs[1], size: r.int(40, 2600), revenue: r.int(20, 900) * 100, updated: hoursAgo(r.int(1, 90)) };
  },
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Evolución del segmento</h3><sami-chart type="line" label="Clientes en el segmento" height="200" data='${JSON.stringify({ labels: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], series: [{ name: row.name, values: [0.7, 0.76, 0.81, 0.88, 0.95, 1].map(f => Math.round(row.size * f)) }] })}'></sami-chart></article>`,
  primary: { label: 'Crear campaña', icon: 'send', run: row => window.sami.toast.success('Borrador de campaña creado', { description: `Para «${row.name}»`, action: { label: 'Ver boletines', onClick: () => (location.hash = '#/marketing/boletines') } }) },
});

const SHOP = T('Activo:success', 'Nuevo:info', 'Inactivo:neutral', 'VIP:accent');
entity({
  id: 'shoppers', group: 'Clientes', title: 'Compradores', one: 'comprador', oneCap: 'Comprador', prefix: 'C', icon: 'shopping-cart',
  list: '#/clientes/compradores', detail: '#/clientes/comprador', newLabel: 'Nuevo comprador',
  desc: 'Clientes de la tienda online (B2C): pedidos, gasto total y fidelidad.',
  status: 'tier',
  cols: [C('name', 'Comprador', 'user', { req: true }), C('email', 'Correo', 'text', { form: 'email', hide: 1000 }), C('orders', 'Pedidos', 'number'), C('spent', 'Gasto total', 'currency'), C('tier', 'Estado', 'badge', { tones: SHOP }), C('last', 'Última compra', 'date', { form: false, hide: 900 })],
  gen: (i, r) => {
    const n = person(r);
    return { id: `C-${7000 + i}`, name: u(n, r.pick(CITIES)), email: mailOf(n, 'correo.example'), orders: r.int(1, 24), spent: r.money(20, 2400), tier: r.pick(Object.keys(SHOP)), last: daysAgo(r.int(0, 120)) };
  },
  tabs: () => [{ value: 'orders', label: 'Pedidos', html: `<sami-list-group label="Pedidos" mode="action" items='${JSON.stringify(rowsOf('orders').slice(0, 4).map(o => ({ id: o.id, label: `Pedido ${o.id}`, description: o.state, meta: usd(o.total), href: detailHref('orders', o.id), icon: 'package' })))}'></sami-list-group>` }],
  related: row => [{ label: 'Correo', text: row.email, href: `mailto:${row.email}`, icon: 'mail' }, { label: 'Último pedido', text: rowsOf('orders')[0].id, href: detailHref('orders', rowsOf('orders')[0].id), icon: 'package' }],
});

const FB = T('Nueva:info', 'En revisión:warning', 'Planificada:accent', 'Hecha:success', 'Descartada:neutral');
entity({
  id: 'feedback', group: 'Clientes', title: 'Opiniones', one: 'opinión', oneCap: 'Opinión', prefix: 'OP', icon: 'message-square',
  list: '#/clientes/opiniones', detail: '#/clientes/opinion', newLabel: 'Registrar opinión',
  desc: 'Sugerencias y quejas de clientes, con votos y estado en la hoja de ruta.',
  status: 'state',
  cols: [C('name', 'Opinión', 'text', { req: true }), C('from', 'De', 'text', { rel: 'companies' }), C('votes', 'Votos', 'number'), C('area', 'Área', 'text', { form: 'select', opts: ['Informes', 'Facturación', 'App móvil', 'Integraciones', 'Permisos'], hide: 900 }), C('state', 'Estado', 'badge', { tones: FB }), C('created', 'Fecha', 'date', { form: false, hide: 1000 })],
  gen: (i, r) => ({ id: `OP-${200 + i}`, name: r.pick(['Exportar informes a Excel', 'Modo oscuro en la app', 'Firmar facturas en lote', 'Integración con WhatsApp', 'Permisos por sede', 'Recordatorios por SMS', 'Panel en tiempo real', 'Atajos de teclado']), from: company(r), votes: r.int(1, 140), area: r.pick(['Informes', 'Facturación', 'App móvil', 'Integraciones', 'Permisos']), state: r.pick(Object.keys(FB)), created: daysAgo(r.int(1, 90)) }),
});

/* ============================================================= CATÁLOGO */
const PLAN_ST = T('Público:success', 'Oculto:neutral', 'Retirado:warning');
entity({
  id: 'plans', group: 'Catálogo', title: 'Planes de suscripción', one: 'plan', oneCap: 'Plan', prefix: 'PL', icon: 'layers', n: 6,
  list: '#/catalogo/planes', detail: '#/catalogo/plan', newLabel: 'Nuevo plan',
  desc: 'Planes que se venden por suscripción: precio, límites y clientes activos.',
  status: 'state',
  cols: [C('name', 'Plan', 'text', { req: true }), C('price', 'Precio mensual', 'currency'), C('yearly', 'Precio anual', 'currency', { hide: 900 }), C('seats', 'Usuarios incluidos', 'number'), C('subs', 'Suscriptores', 'number', { form: false }), C('state', 'Estado', 'badge', { tones: PLAN_ST })],
  gen: (i, r) => {
    const p = [['Starter', 19, 5], ['Growth', 49, 20], ['Business', 99, 50], ['Enterprise', 249, 200], ['Growth 2023', 39, 15], ['Educación', 9, 30]][i];
    return { id: `PL-${i + 1}`, name: p[0], price: p[1], yearly: Math.round(p[1] * 12 * 0.8), seats: p[2], subs: r.int(12, 900), state: i === 4 ? 'Retirado' : i === 5 ? 'Oculto' : 'Público' };
  },
  card: row => `<p class="sami-eyebrow">${row.state}</p><h3 class="sami-panel__title">${row.name}</h3><p class="sami-m-0 sami-hstack sami-items-baseline sami-gap-1"><span class="sami-heading-3 sami-tabular-nums">${usd(row.price, 0)}</span><span class="sami-text-muted sami-small">/mes</span></p><p class="sami-text-muted">${row.seats} usuarios · ${nf(row.subs)} suscriptores</p></article>`,
  side: row => `<article class="sami-panel"><h3 class="sami-panel__title">Incluye</h3><ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-my-3"><li>${row.seats} usuarios</li><li>Informes ${row.price > 40 ? 'avanzados' : 'básicos'}</li><li>Soporte ${row.price > 90 ? 'prioritario 24/7' : 'por correo'}</li><li>${row.price > 90 ? 'SSO y auditoría' : 'Exportación CSV'}</li></ul></article>`,
});

entity({
  id: 'categories', group: 'Catálogo', title: 'Categorías', one: 'categoría', oneCap: 'Categoría', prefix: 'CAT', icon: 'folder', n: 8,
  list: '#/catalogo/categorias', detail: '#/catalogo/categoria', newLabel: 'Nueva categoría',
  desc: 'Cómo se agrupan los productos en la tienda y en los informes.',
  cols: [C('name', 'Categoría', 'text', { req: true }), C('parent', 'Depende de', 'text', { form: 'select', opts: ['—', 'Hogar', 'Tecnología', 'Moda'] }), C('products', 'Productos', 'number', { form: false }), C('sales', 'Ventas del mes', 'currency', { form: false }), C('visible', 'Visible en tienda', 'text', { form: 'select', opts: ['Sí', 'No'] })],
  gen: (i, r) => ({ id: `CAT-${i + 1}`, name: ['Hogar', 'Accesorios', 'Tecnología', 'Oficina', 'Moda', 'Cocina', 'Plantas', 'Regalos'][i], parent: ['—', '—', '—', '—', '—', 'Hogar', 'Hogar', '—'][i], products: r.int(4, 80), sales: r.int(10, 300) * 100, visible: i === 7 ? 'No' : 'Sí' }),
});

entity({
  id: 'brands', group: 'Catálogo', title: 'Marcas', one: 'marca', oneCap: 'Marca', prefix: 'M', icon: 'tag', n: 9,
  list: '#/catalogo/marcas', detail: '#/catalogo/marca', newLabel: 'Nueva marca',
  desc: 'Fabricantes y marcas propias del catálogo.',
  cols: [C('name', 'Marca', 'user', { req: true }), C('country', 'Origen', 'text', { form: 'select', opts: ['Perú', 'Chile', 'Colombia', 'México', 'España'] }), C('products', 'Productos', 'number', { form: false }), C('margin', 'Margen', 'percent'), C('sales', 'Ventas del mes', 'currency', { form: false })],
  gen: (i, r) => {
    const b = ['Norte Home', 'Lumen', 'Ruta', 'Aire Audio', 'Andino Té', 'Pulso', 'Verde Vivo', 'Papelería Inca', 'Kuro'][i];
    return { id: `M-${i + 1}`, name: u(b, r.pick(['Marca propia', 'Distribuidor', 'Fabricante'])), country: r.pick(['Perú', 'Chile', 'Colombia', 'México', 'España']), products: r.int(2, 40), margin: r.int(18, 62), sales: r.int(5, 200) * 100 };
  },
  card: row => `<sami-avatar name="${row.name.name}" size="48" shape="square"></sami-avatar><h3 class="sami-panel__title">${row.name.name}</h3><p class="sami-text-muted">${row.products} productos · margen ${row.margin} %</p></article>`,
});

/* ======================================================= PEDIDOS Y COBROS */
const ORDER = T('Pagado:info', 'Preparando:warning', 'Enviado:accent', 'Entregado:success', 'Cancelado:neutral');
entity({
  id: 'orders', group: 'Pedidos y facturación', title: 'Pedidos', one: 'pedido', oneCap: 'Pedido', prefix: '#', icon: 'package', n: 40,
  list: '#/facturacion/pedidos', detail: '#/facturacion/pedido', newLabel: 'Nuevo pedido',
  desc: 'Pedidos de la tienda y de ventas directas, de la compra a la entrega.',
  status: 'state', search: 'Buscar pedido o cliente',
  cols: [C('id', 'Pedido', 'text', { form: false }), C('customer', 'Cliente', 'user', { req: true, rel: 'shoppers' }), C('items', 'Artículos', 'number', { hide: 900 }), C('total', 'Total', 'currency'), C('pay', 'Pago', 'text', { form: 'select', opts: ['Tarjeta', 'Billetera móvil', 'Transferencia', 'Efectivo'], hide: 1000 }), C('state', 'Estado', 'badge', { tones: ORDER }), C('date', 'Fecha', 'date', { form: false })],
  titleOf: row => `Pedido ${row.id}`,
  gen: (i, r) => ({ id: `#${4870 - i}`, customer: u(person(r), r.pick(CITIES)), items: r.int(1, 6), total: r.money(18, 640), pay: r.pick(['Tarjeta', 'Billetera móvil', 'Transferencia', 'Efectivo']), state: r.pick(Object.keys(ORDER)), date: hoursAgo(r.int(1, 400)) }),
  subtitle: row => `${row.customer.name} · ${row.pay}`,
  lines: row => {
    const rows = lineItems(require0(row), Math.min(4, row.items), 12, 160);
    return { title: 'Artículos', columns: LINE_COLS, rows, total: totals(rows, 0.18, 6) };
  },
  timeline: row => [
    { title: 'Pedido recibido', description: `${row.items} artículos · ${row.pay}`, icon: 'shopping-cart', time: row.date },
    { title: 'Pago confirmado', description: 'Banco Andino · aprobado', icon: 'credit-card', tone: 'success', time: row.date },
    { title: 'Preparado en almacén', description: 'Almacén Lima Norte', icon: 'package' },
    { title: row.state === 'Entregado' ? 'Entregado' : 'En camino', description: 'Courier Rumbo · seguimiento RB-88213', icon: 'truck', tone: row.state === 'Entregado' ? 'success' : 'accent' },
  ],
  related: row => [{ label: 'Cliente', text: row.customer.name, href: detailHref('shoppers', rowsOf('shoppers')[0].id), icon: 'user' }, { label: 'Envío', text: rowsOf('shipments')[0].id, href: detailHref('shipments', rowsOf('shipments')[0].id), icon: 'truck' }, { label: 'Recibo', text: rowsOf('receipts')[0].id, href: detailHref('receipts', rowsOf('receipts')[0].id), icon: 'receipt' }],
  primary: { label: 'Marcar como enviado', icon: 'truck', run: row => { row.state = 'Enviado'; window.sami.toast.success('Pedido enviado', { description: `${row.id} · se avisó a ${row.customer.name}` }); } },
  steps: ['Imprimir etiqueta', 'Avisar al cliente', 'Pedir reseña tras la entrega'],
});

const SUB = T('Activa:success', 'En prueba:info', 'Impaga:danger', 'Cancelada:neutral', 'Pausada:warning');
entity({
  id: 'subscriptions', group: 'Pedidos y facturación', title: 'Suscripciones', one: 'suscripción', oneCap: 'Suscripción', prefix: 'SUB', icon: 'repeat',
  list: '#/facturacion/suscripciones', detail: '#/facturacion/suscripcion', newLabel: 'Nueva suscripción',
  desc: 'Cobros recurrentes por cliente: plan, ciclo, próxima factura y estado.',
  status: 'state',
  cols: [C('name', 'Cliente', 'user', { req: true, rel: 'companies' }), C('plan', 'Plan', 'text', { form: 'select', opts: PLANS }), C('cycle', 'Ciclo', 'text', { form: 'select', opts: ['Mensual', 'Anual'], hide: 900 }), C('amount', 'Importe', 'currency'), C('next', 'Próximo cobro', 'date'), C('state', 'Estado', 'badge', { tones: SUB })],
  gen: (i, r) => ({ id: `SUB-${900 + i}`, name: u(company(r), `${r.int(3, 120)} usuarios`), plan: r.pick(PLANS), cycle: r.pick(['Mensual', 'Anual']), amount: r.pick([19, 49, 99, 249, 588, 1188]), next: daysAgo(-r.int(1, 30)), state: r.pick(Object.keys(SUB)) }),
  related: row => [{ label: 'Plan', text: row.plan, href: detailHref('plans', (rowsOf('plans').find(p => p.name === row.plan) || rowsOf('plans')[0]).id), icon: 'layers' }, { label: 'Facturas', text: rowsOf('invoices')[2].id, href: detailHref('invoices', rowsOf('invoices')[2].id), icon: 'file-text' }],
  primary: { label: 'Cambiar de plan', icon: 'refresh', run: row => window.sami.toast(`Cambiar el plan de ${row.name.name}`, { description: 'El cambio se prorratea en la próxima factura.' }) },
});

const INV = T('Borrador:neutral', 'Enviada:info', 'Pagada:success', 'Vencida:danger', 'Anulada:neutral');
entity({
  id: 'invoices', group: 'Pedidos y facturación', title: 'Facturas', one: 'factura', oneCap: 'Factura', prefix: 'F', icon: 'file-text', n: 36,
  list: '#/facturacion/facturas', detail: '#/facturacion/factura', newLabel: 'Nueva factura', noCreate: true,
  desc: 'Facturas emitidas: importe, vencimiento y cobro. Crea una nueva desde «Nueva factura».',
  status: 'state', search: 'Buscar número o cliente',
  cols: [C('id', 'Número', 'text', { form: false }), C('client', 'Cliente', 'user', { rel: 'companies' }), C('amount', 'Importe', 'currency'), C('issued', 'Emitida', 'date', { hide: 900 }), C('due', 'Vence', 'date'), C('state', 'Estado', 'badge', { tones: INV })],
  titleOf: row => `Factura ${row.id}`,
  gen: (i, r) => ({ id: `F001-${String(2480 - i).padStart(6, '0')}`, client: u(company(r), r.pick(['RUC 20512345678', 'RUC 20601234561', 'RUC 20487654321'])), amount: r.money(120, 9800), issued: daysAgo(r.int(1, 60)), due: daysAgo(r.int(-20, 20)), state: r.pick(Object.keys(INV)) }),
  subtitle: row => row.client.name,
  lines: row => {
    const rows = lineItems(require0(row), 3, 40, 1200);
    return { title: 'Conceptos', columns: LINE_COLS, rows, total: totals(rows) };
  },
  primary: { label: 'Registrar cobro', icon: 'wallet', run: row => { row.state = 'Pagada'; window.sami.toast.success('Cobro registrado', { description: `${row.id} · ${usd(row.amount)}` }); } },
  onList: root => {
    const tb = root.querySelector('#cx-new') || null;
    void tb;
    const actions = root.querySelector('sami-page-header [slot="actions"]');
    if (actions) actions.insertAdjacentHTML('beforeend', '<sami-button variant="primary" icon="plus" href="#/facturacion/nueva-factura" label="Nueva factura"></sami-button>');
  },
});

entity({
  id: 'receipts', group: 'Pedidos y facturación', title: 'Recibos', one: 'recibo', oneCap: 'Recibo', prefix: 'R', icon: 'receipt', noCreate: true,
  list: '#/facturacion/recibos', detail: '#/facturacion/recibo',
  desc: 'Comprobantes de cada cobro recibido.',
  cols: [C('id', 'Recibo', 'text', { form: false }), C('client', 'Cliente', 'text'), C('method', 'Medio', 'text', { form: 'select', opts: ['Visa ···· 4242', 'Mastercard ···· 5454', 'Transferencia', 'Billetera móvil'] }), C('amount', 'Importe', 'currency'), C('date', 'Fecha', 'date')],
  titleOf: row => `Recibo ${row.id}`,
  gen: (i, r) => ({ id: `RC-${15020 - i}`, client: company(r), method: r.pick(['Visa ···· 4242', 'Mastercard ···· 5454', 'Transferencia', 'Billetera móvil']), amount: r.money(19, 2400), date: hoursAgo(r.int(1, 600)) }),
  primary: { label: 'Descargar PDF', icon: 'download', run: row => window.sami.toast.success('Recibo descargado', { description: `${row.id}.pdf` }) },
});

const REF = T('Solicitado:warning', 'Aprobado:info', 'Pagado:success', 'Rechazado:danger');
entity({
  id: 'refunds', group: 'Pedidos y facturación', title: 'Reembolsos', one: 'reembolso', oneCap: 'Reembolso', prefix: 'RF', icon: 'undo',
  list: '#/facturacion/reembolsos', detail: '#/facturacion/reembolso', newLabel: 'Nuevo reembolso',
  desc: 'Devoluciones de dinero: motivo, importe y estado del pago.',
  status: 'state',
  cols: [C('id', 'Reembolso', 'text', { form: false }), C('order', 'Pedido', 'text', { rel: 'orders' }), C('reason', 'Motivo', 'text', { form: 'select', opts: ['Producto dañado', 'No llegó', 'Talla equivocada', 'Cobro duplicado', 'Arrepentimiento'] }), C('amount', 'Importe', 'currency'), C('state', 'Estado', 'badge', { tones: REF }), C('date', 'Fecha', 'date', { form: false, hide: 900 })],
  titleOf: row => `Reembolso ${row.id}`,
  gen: (i, r) => ({ id: `RF-${700 + i}`, order: rowsOf('orders')[i % 40].id, reason: r.pick(['Producto dañado', 'No llegó', 'Talla equivocada', 'Cobro duplicado', 'Arrepentimiento']), amount: r.money(10, 300), state: r.pick(Object.keys(REF)), date: daysAgo(r.int(0, 40)) }),
  related: row => [{ label: 'Pedido', text: row.order, href: detailHref('orders', row.order), icon: 'package' }],
  primary: { label: 'Aprobar', icon: 'check', run: row => { row.state = 'Aprobado'; window.sami.toast.success('Reembolso aprobado', { description: `${usd(row.amount)} · llega en 5 a 10 días` }); } },
});

const RET = T('Solicitada:warning', 'En tránsito:info', 'Recibida:accent', 'Cerrada:success', 'Rechazada:danger');
entity({
  id: 'returns', group: 'Pedidos y facturación', title: 'Devoluciones', one: 'devolución', oneCap: 'Devolución', prefix: 'DV', icon: 'package',
  list: '#/facturacion/devoluciones', detail: '#/facturacion/devolucion', newLabel: 'Nueva devolución',
  desc: 'Productos que vuelven al almacén: recogida, inspección y reembolso o cambio.',
  status: 'state',
  cols: [C('id', 'Devolución', 'text', { form: false }), C('order', 'Pedido', 'text', { rel: 'orders' }), C('product', 'Producto', 'text', { form: 'select', opts: PRODUCTS }), C('resolution', 'Resolución', 'text', { form: 'select', opts: ['Reembolso', 'Cambio', 'Crédito en tienda'] }), C('state', 'Estado', 'badge', { tones: RET }), C('date', 'Fecha', 'date', { form: false, hide: 900 })],
  titleOf: row => `Devolución ${row.id}`,
  gen: (i, r) => ({ id: `DV-${310 + i}`, order: rowsOf('orders')[(i * 3) % 40].id, product: r.pick(PRODUCTS), resolution: r.pick(['Reembolso', 'Cambio', 'Crédito en tienda']), state: r.pick(Object.keys(RET)), date: daysAgo(r.int(0, 30)) }),
  related: row => [{ label: 'Pedido', text: row.order, href: detailHref('orders', row.order), icon: 'package' }, { label: 'Reembolso', text: rowsOf('refunds')[0].id, href: detailHref('refunds', rowsOf('refunds')[0].id), icon: 'undo' }],
});

/* ============================================================ TIENDA */
const CART = T('Sin contactar:warning', 'Recordatorio enviado:info', 'Recuperado:success', 'Perdido:neutral');
entity({
  id: 'carts', group: 'Tienda online', title: 'Carritos abandonados', one: 'carrito', oneCap: 'Carrito', prefix: 'K', icon: 'shopping-cart', noCreate: true,
  list: '#/tienda/carritos', detail: '#/tienda/carrito',
  desc: 'Compras que se quedaron a medias. Envía un recordatorio con cupón para recuperarlas.',
  status: 'state',
  cols: [C('customer', 'Cliente', 'user'), C('items', 'Artículos', 'number'), C('value', 'Valor', 'currency'), C('state', 'Estado', 'badge', { tones: CART }), C('left', 'Abandonado', 'date')],
  titleOf: row => `Carrito de ${row.customer.name}`,
  gen: (i, r) => ({ id: `K-${i + 1}`, customer: u(person(r), mailOf(person(r), 'correo.example')), items: r.int(1, 5), value: r.money(15, 480), state: r.pick(Object.keys(CART)), left: hoursAgo(r.int(1, 200)) }),
  lines: row => ({ title: 'Artículos en el carrito', columns: LINE_COLS, rows: lineItems(require0(row), row.items, 12, 120) }),
  primary: { label: 'Enviar recordatorio', icon: 'send', run: row => { row.state = 'Recordatorio enviado'; window.sami.toast.success('Recordatorio enviado', { description: `${row.customer.name} · cupón VUELVE10` }); } },
});

const SHIP = T('Etiqueta creada:neutral', 'Recogido:info', 'En tránsito:accent', 'En reparto:warning', 'Entregado:success', 'Incidencia:danger');
entity({
  id: 'shipments', group: 'Tienda online', title: 'Envíos', one: 'envío', oneCap: 'Envío', prefix: 'EN', icon: 'truck',
  list: '#/tienda/envios', detail: '#/tienda/envio', newLabel: 'Nuevo envío',
  desc: 'Seguimiento de paquetes por transportista, con incidencias y plazos.',
  status: 'state', search: 'Buscar guía, pedido o ciudad',
  cols: [C('id', 'Guía', 'text', { form: false }), C('order', 'Pedido', 'text', { rel: 'orders' }), C('carrier', 'Transportista', 'text', { form: 'select', opts: ['Rumbo Express', 'Courier Andes', 'Moto Flash', 'Recojo en tienda'] }), C('city', 'Destino', 'text', { form: 'select', opts: CITIES }), C('state', 'Estado', 'badge', { tones: SHIP }), C('eta', 'Entrega estimada', 'date')],
  titleOf: row => `Envío ${row.id}`,
  gen: (i, r) => ({ id: `RB-${88213 - i * 7}`, order: rowsOf('orders')[i % 40].id, carrier: r.pick(['Rumbo Express', 'Courier Andes', 'Moto Flash', 'Recojo en tienda']), city: r.pick(CITIES.slice(0, 6)), state: r.pick(Object.keys(SHIP)), eta: daysAgo(-r.int(0, 5)) }),
  timeline: row => [
    { title: 'Etiqueta creada', description: row.carrier, icon: 'barcode' },
    { title: 'Recogido en almacén', description: 'Lima Norte', icon: 'package', tone: 'accent' },
    { title: 'En tránsito', description: `Hacia ${row.city}`, icon: 'truck', tone: 'accent' },
    row.state === 'Incidencia' ? { title: 'Incidencia', description: 'Dirección incompleta: se contactó al cliente', icon: 'alert-triangle', tone: 'danger' } : { title: row.state, description: 'Último evento del transportista', icon: 'map-pin', tone: 'success' },
  ],
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Ruta</h3><sami-progress label="Avance del envío" value="${Object.keys(SHIP).indexOf(row.state) + 1}" max="${Object.keys(SHIP).length - 1}" value-text="${row.state}"></sami-progress></article>`,
  related: row => [{ label: 'Pedido', text: row.order, href: detailHref('orders', row.order), icon: 'package' }],
});

const PAYOUT = T('Programada:info', 'En camino:accent', 'Pagada:success', 'Fallida:danger');
entity({
  id: 'payouts', group: 'Tienda online', title: 'Liquidaciones', one: 'liquidación', oneCap: 'Liquidación', prefix: 'LQ', icon: 'wallet', noCreate: true,
  list: '#/tienda/liquidaciones', detail: '#/tienda/liquidacion',
  desc: 'Transferencias de la pasarela a tu cuenta bancaria, con comisiones descontadas.',
  status: 'state',
  cols: [C('id', 'Liquidación', 'text'), C('bank', 'Cuenta', 'text'), C('gross', 'Bruto', 'currency'), C('fees', 'Comisiones', 'currency', { hide: 900 }), C('net', 'Neto', 'currency'), C('state', 'Estado', 'badge', { tones: PAYOUT }), C('date', 'Fecha', 'date')],
  titleOf: row => `Liquidación ${row.id}`,
  gen: (i, r) => {
    const g = r.money(800, 9000);
    return { id: `LQ-${640 - i}`, bank: `${r.pick(BANKS)} ···· ${r.int(1000, 9999)}`, gross: g, fees: Math.round(g * 0.034 * 100) / 100, net: Math.round(g * 0.966 * 100) / 100, state: i < 2 ? 'Programada' : r.pick(Object.keys(PAYOUT)), date: daysAgo(i * 3 - 4) };
  },
  related: () => [{ label: 'Pasarela', text: 'Ver pagos', href: '#/pagos', icon: 'credit-card' }],
});

/* ============================================================ RESERVAS */
const BOOK = T('Confirmada:success', 'Pendiente:warning', 'Completada:accent', 'Cancelada:neutral', 'No asistió:danger');
entity({
  id: 'bookings', group: 'Reservas', title: 'Reservas', one: 'reserva', oneCap: 'Reserva', prefix: 'RS', icon: 'calendar',
  list: '#/reservas/lista', detail: '#/reservas/reserva', newLabel: 'Nueva reserva',
  desc: 'Citas y reservas de servicios con día, hora, profesional y pago.',
  status: 'state',
  cols: [C('customer', 'Cliente', 'user', { req: true }), C('service', 'Servicio', 'text', { rel: 'services', form: 'select', opts: ['Corte y peinado', 'Masaje 60 min', 'Clase de cerámica', 'Asesoría de imagen', 'Demo de producto'] }), C('when', 'Fecha y hora', 'date'), C('staff', 'Profesional', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('price', 'Precio', 'currency', { hide: 1000 }), C('state', 'Estado', 'badge', { tones: BOOK })],
  titleOf: row => `Reserva de ${row.customer.name}`,
  gen: (i, r) => ({ id: `RS-${1200 + i}`, customer: u(person(r), phone(r)), service: r.pick(['Corte y peinado', 'Masaje 60 min', 'Clase de cerámica', 'Asesoría de imagen', 'Demo de producto']), when: hoursAgo(-r.int(-48, 240)), staff: r.pick(PEOPLE), price: r.pick([25, 40, 45, 60, 0]), state: r.pick(Object.keys(BOOK)) }),
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Reprogramar</h3><sami-time-slots id="bk-slots" label="Elige otro día y hora" days="6" from="09:00" to="18:00" interval="30" taken='["10:00","15:30"]' hint="Las horas tachadas ya están ocupadas."></sami-time-slots><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4"><sami-button id="bk-move" variant="primary" label="Mover la reserva" disabled></sami-button></div></article>`,
  onDetail: (root, row) => {
    const s = root.querySelector('#bk-slots');
    const b = root.querySelector('#bk-move');
    s.addEventListener('samiChange', () => (b.disabled = false));
    b.addEventListener('click', () => {
      row.when = new Date(s.value).toISOString();
      window.sami.toast.success('Reserva movida', { description: new Date(s.value).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) });
    });
  },
  related: row => [{ label: 'Servicio', text: row.service, href: detailHref('services', (rowsOf('services').find(s => s.name === row.service) || rowsOf('services')[0]).id), icon: 'sparkles' }],
});

entity({
  id: 'services', group: 'Reservas', title: 'Servicios', one: 'servicio', oneCap: 'Servicio', prefix: 'SV', icon: 'sparkles', n: 5,
  list: '#/reservas/servicios', detail: '#/reservas/servicio', newLabel: 'Nuevo servicio',
  desc: 'Lo que se puede reservar: duración, precio, profesionales y horario.',
  cols: [C('name', 'Servicio', 'text', { req: true }), C('duration', 'Duración (min)', 'number'), C('price', 'Precio', 'currency'), C('staff', 'Profesionales', 'number', { form: false }), C('booked', 'Reservas del mes', 'number', { form: false })],
  gen: (i, r) => ({ id: `SV-${i + 1}`, name: ['Corte y peinado', 'Masaje 60 min', 'Clase de cerámica', 'Asesoría de imagen', 'Demo de producto'][i], duration: [45, 60, 120, 90, 30][i], price: [25, 40, 45, 60, 0][i], staff: r.int(1, 5), booked: r.int(10, 140) }),
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Horario en que se puede reservar</h3><sami-weekly-hours id="sv-hours" label="Horario de ${row.name}" hide-label value='{"mon":[["09:00","13:00"],["14:00","19:00"]],"tue":[["09:00","19:00"]],"wed":[["09:00","19:00"]],"thu":[["09:00","19:00"]],"fri":[["09:00","17:00"]],"sat":[["10:00","14:00"]],"sun":[]}'></sami-weekly-hours></article>`,
  onDetail: root => root.querySelector('#sv-hours').addEventListener('samiChange', () => window.sami.toast.success('Horario guardado')),
  primary: { label: 'Ver página de reserva', icon: 'external-link', run: () => (location.hash = '#/reservas/reservar') },
});

/* ============================================================ INVENTARIO */
const PO = T('Borrador:neutral', 'Enviada:info', 'Parcial:warning', 'Recibida:success', 'Cancelada:neutral');
entity({
  id: 'pos', group: 'Inventario', title: 'Órdenes de compra', one: 'orden de compra', oneCap: 'Orden de compra', prefix: 'OC', icon: 'file-text',
  list: '#/inventario/compras', detail: '#/inventario/compra', newLabel: 'Nueva orden',
  desc: 'Compras a proveedores para reponer stock, con recepción parcial o total.',
  status: 'state',
  cols: [C('id', 'Orden', 'text', { form: false }), C('supplier', 'Proveedor', 'text', { rel: 'suppliers', form: 'select', opts: ['Andes Textil', 'Pacífico Pack', 'Selva Viva', 'Puerto Claro', 'Kuntur Import'] }), C('items', 'Líneas', 'number', { form: false, hide: 900 }), C('total', 'Total', 'currency'), C('eta', 'Llega', 'date'), C('state', 'Estado', 'badge', { tones: PO })],
  titleOf: row => `Orden ${row.id}`,
  gen: (i, r) => ({ id: `OC-${560 + i}`, supplier: r.pick(['Andes Textil', 'Pacífico Pack', 'Selva Viva', 'Puerto Claro', 'Kuntur Import']), items: r.int(2, 9), total: r.money(400, 12000), eta: daysAgo(-r.int(-5, 20)), state: r.pick(Object.keys(PO)) }),
  lines: row => {
    const rows = lineItems(require0(row), Math.min(5, row.items), 4, 60).map(x => ({ ...x, qty: x.qty * 20, total: Math.round(x.qty * 20 * x.price * 100) / 100 }));
    return { title: 'Productos', columns: LINE_COLS, rows, total: totals(rows) };
  },
  related: row => [{ label: 'Proveedor', text: row.supplier, href: detailHref('suppliers', (rowsOf('suppliers').find(s => s.name.name === row.supplier) || rowsOf('suppliers')[0]).id), icon: 'truck' }],
  primary: { label: 'Registrar recepción', icon: 'check', run: row => { row.state = 'Recibida'; window.sami.toast.success('Mercadería recibida', { description: `${row.id} · stock actualizado` }); } },
});

const TRF = T('Pendiente:warning', 'En tránsito:info', 'Recibida:success');
entity({
  id: 'transfers', group: 'Inventario', title: 'Transferencias de stock', one: 'transferencia', oneCap: 'Transferencia', prefix: 'TS', icon: 'repeat',
  list: '#/inventario/transferencias', detail: '#/inventario/transferencia', newLabel: 'Nueva transferencia',
  desc: 'Movimientos de mercadería entre almacenes y tiendas.',
  status: 'state',
  cols: [C('id', 'Transferencia', 'text', { form: false }), C('from', 'Desde', 'text', { form: 'select', opts: ['Lima Norte', 'Lima Sur', 'Arequipa', 'Tienda Miraflores'] }), C('to', 'Hacia', 'text', { form: 'select', opts: ['Lima Norte', 'Lima Sur', 'Arequipa', 'Tienda Miraflores'] }), C('units', 'Unidades', 'number'), C('state', 'Estado', 'badge', { tones: TRF }), C('date', 'Fecha', 'date', { form: false })],
  titleOf: row => `Transferencia ${row.id}`,
  gen: (i, r) => ({ id: `TS-${140 + i}`, from: r.pick(['Lima Norte', 'Lima Sur']), to: r.pick(['Arequipa', 'Tienda Miraflores']), units: r.int(10, 400), state: r.pick(Object.keys(TRF)), date: daysAgo(r.int(0, 20)) }),
});

entity({
  id: 'suppliers', group: 'Inventario', title: 'Proveedores', one: 'proveedor', oneCap: 'Proveedor', prefix: 'PV', icon: 'truck', n: 8,
  list: '#/inventario/proveedores', detail: '#/inventario/proveedor', newLabel: 'Nuevo proveedor',
  desc: 'Quién te vende: plazos, valoración y compras del año.',
  cols: [C('name', 'Proveedor', 'user', { req: true }), C('category', 'Rubro', 'text', { form: 'select', opts: ['Textil', 'Empaque', 'Plantas', 'Importación', 'Electrónica'] }), C('lead', 'Plazo (días)', 'number'), C('rating', 'Valoración', 'number', { hide: 900 }), C('spend', 'Compras del año', 'currency')],
  gen: (i, r) => {
    const n = ['Andes Textil', 'Pacífico Pack', 'Selva Viva', 'Puerto Claro', 'Kuntur Import', 'Lumen Fábrica', 'Cerámica Chulucanas', 'Electro Sur'][i];
    return { id: `PV-${i + 1}`, name: u(n, person(r)), category: r.pick(['Textil', 'Empaque', 'Plantas', 'Importación', 'Electrónica']), lead: r.int(2, 30), rating: r.int(3, 5), spend: r.int(30, 900) * 100 };
  },
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Valoración</h3><sami-rating readonly value="${row.rating}" show-value label="Valoración del proveedor" caption="(12 entregas)"></sami-rating></article>`,
  tabs: row => [{ value: 'po', label: 'Órdenes', html: `<sami-list-group label="Órdenes de compra" mode="action" items='${JSON.stringify(rowsOf('pos').filter(p => p.supplier === row.name.name).slice(0, 6).map(p => ({ id: p.id, label: p.id, description: p.state, meta: usd(p.total), href: detailHref('pos', p.id), icon: 'file-text' })))}'></sami-list-group>` }],
});

/* ============================================================== FINANZAS */
entity({
  id: 'journal', group: 'Finanzas', title: 'Libro diario', one: 'asiento', oneCap: 'Asiento', prefix: 'AS', icon: 'file-text',
  list: '#/finanzas/diario', detail: '#/finanzas/asiento', newLabel: 'Nuevo asiento',
  desc: 'Asientos contables con su debe y haber. Cada asiento cuadra a cero.',
  cols: [C('id', 'Asiento', 'text', { form: false }), C('name', 'Glosa', 'text', { req: true }), C('debit', 'Debe', 'currency'), C('credit', 'Haber', 'currency', { form: false }), C('date', 'Fecha', 'date'), C('by', 'Registró', 'text', { form: 'select', opts: PEOPLE, hide: 900 })],
  gen: (i, r) => {
    const v = r.money(100, 20000);
    return { id: `AS-${8800 - i}`, name: r.pick(['Venta del día', 'Pago a proveedor', 'Planilla de noviembre', 'Depreciación mensual', 'Cobro de factura', 'Alquiler de oficina', 'Comisiones de pasarela']), debit: v, credit: v, date: daysAgo(i), by: r.pick(PEOPLE) };
  },
  lines: row => ({
    title: 'Partidas',
    columns: [{ key: 'account', label: 'Cuenta' }, { key: 'debit', label: 'Debe', type: 'currency' }, { key: 'credit', label: 'Haber', type: 'currency' }],
    rows: [{ id: 1, account: '1041 Cuentas corrientes', debit: row.debit, credit: null }, { id: 2, account: '7011 Ventas de mercadería', debit: null, credit: Math.round((row.debit / 1.18) * 100) / 100 }, { id: 3, account: '4011 IGV por pagar', debit: null, credit: Math.round((row.debit - row.debit / 1.18) * 100) / 100 }],
    total: [['Diferencia', usd(0), true]],
  }),
});

const EXP = T('Pendiente:warning', 'Aprobado:info', 'Reembolsado:success', 'Rechazado:danger');
entity({
  id: 'expenses', group: 'Finanzas', title: 'Gastos', one: 'gasto', oneCap: 'Gasto', prefix: 'G', icon: 'receipt',
  list: '#/finanzas/gastos', detail: '#/finanzas/gasto', newLabel: 'Registrar gasto',
  desc: 'Gastos del equipo con su comprobante, categoría y aprobación.',
  status: 'state',
  cols: [C('name', 'Concepto', 'text', { req: true }), C('category', 'Categoría', 'text', { form: 'select', opts: ['Viajes', 'Software', 'Comidas', 'Oficina', 'Publicidad'] }), C('amount', 'Importe', 'currency'), C('by', 'Persona', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('state', 'Estado', 'badge', { tones: EXP }), C('date', 'Fecha', 'date')],
  gen: (i, r) => ({ id: `G-${4400 + i}`, name: r.pick(['Pasaje Lima–Cusco', 'Licencia de diseño', 'Almuerzo con cliente', 'Útiles de oficina', 'Anuncios en redes', 'Taxi al aeropuerto', 'Hotel 2 noches']), category: r.pick(['Viajes', 'Software', 'Comidas', 'Oficina', 'Publicidad']), amount: r.money(8, 900), by: r.pick(PEOPLE), state: r.pick(Object.keys(EXP)), date: daysAgo(r.int(0, 45)) }),
  charts: rows => [{ title: 'Gasto por categoría', type: 'donut', label: 'Gasto por categoría', format: 'currency', height: 220, span: 12, data: { labels: ['Viajes', 'Software', 'Comidas', 'Oficina', 'Publicidad'], series: [{ name: 'Gasto', values: ['Viajes', 'Software', 'Comidas', 'Oficina', 'Publicidad'].map(c => Math.round(rows.filter(x => x.category === c).reduce((a, x) => a + x.amount, 0))) }] } }],
  primary: { label: 'Aprobar', icon: 'check', run: row => { row.state = 'Aprobado'; window.sami.toast.success('Gasto aprobado', { description: `${row.name} · ${usd(row.amount)}` }); } },
});

entity({
  id: 'income', group: 'Finanzas', title: 'Ingresos', one: 'ingreso', oneCap: 'Ingreso', prefix: 'I', icon: 'trending-up',
  list: '#/finanzas/ingresos', detail: '#/finanzas/ingreso', newLabel: 'Registrar ingreso',
  desc: 'Entradas de dinero por fuente: ventas, suscripciones, servicios y otros.',
  cols: [C('name', 'Concepto', 'text', { req: true }), C('source', 'Fuente', 'text', { form: 'select', opts: ['Tienda online', 'Suscripciones', 'Servicios', 'Intereses', 'Otros'] }), C('amount', 'Importe', 'currency'), C('account', 'Cuenta', 'text', { form: 'select', opts: BANKS, hide: 900 }), C('date', 'Fecha', 'date')],
  gen: (i, r) => ({ id: `I-${900 + i}`, name: r.pick(['Liquidación de pasarela', 'Cobro de suscripciones', 'Proyecto de implementación', 'Intereses bancarios', 'Venta mayorista']), source: r.pick(['Tienda online', 'Suscripciones', 'Servicios', 'Intereses', 'Otros']), amount: r.money(80, 18000), account: r.pick(BANKS), date: daysAgo(r.int(0, 60)) }),
  charts: () => [{ title: 'Ingresos por mes', type: 'bar', stacked: true, label: 'Ingresos por mes y fuente', format: 'currency', height: 240, span: 12, data: { labels: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], series: [{ name: 'Tienda online', values: [21, 23, 22, 26, 29, 34].map(x => x * 1000) }, { name: 'Suscripciones', values: [18, 19, 20, 21, 22, 23].map(x => x * 1000) }, { name: 'Servicios', values: [6, 4, 7, 5, 8, 6].map(x => x * 1000) }] } }],
});

const TX = T('Conciliado:success', 'Pendiente:warning', 'Observado:danger');
entity({
  id: 'transactions', group: 'Finanzas', title: 'Movimientos bancarios', one: 'movimiento', oneCap: 'Movimiento', prefix: 'MV', icon: 'activity', n: 40, noCreate: true,
  list: '#/finanzas/movimientos', detail: '#/finanzas/movimiento',
  desc: 'Cargos y abonos de las cuentas bancarias, listos para conciliar.',
  status: 'state', search: 'Buscar descripción o importe',
  cols: [C('name', 'Descripción', 'text'), C('account', 'Cuenta', 'text', { hide: 900 }), C('amount', 'Importe', 'currency'), C('state', 'Conciliación', 'badge', { tones: TX }), C('date', 'Fecha', 'date')],
  gen: (i, r) => {
    const income = r.chance(0.45);
    return { id: `MV-${30200 - i}`, name: income ? r.pick(['Abono pasarela', 'Transferencia de cliente', 'Depósito en efectivo']) : r.pick(['Pago a proveedor', 'Planilla', 'Comisión bancaria', 'Alquiler', 'Impuestos']), account: r.pick(BANKS), amount: (income ? 1 : -1) * r.money(20, 9000), state: r.pick(Object.keys(TX)), date: daysAgo(Math.floor(i / 2)) };
  },
  primary: { label: 'Conciliar', icon: 'check-check', run: row => { row.state = 'Conciliado'; window.sami.toast.success('Movimiento conciliado', { description: `${row.name} · ${usd(row.amount)}`, action: { label: 'Ir a conciliación', onClick: () => (location.hash = '#/finanzas/conciliacion') } }); } },
});

const BUD = T('En curso:info', 'En riesgo:warning', 'Excedido:danger', 'Cerrado:neutral');
entity({
  id: 'budgets', group: 'Finanzas', title: 'Presupuestos', one: 'presupuesto', oneCap: 'Presupuesto', prefix: 'PR', icon: 'target', n: 9,
  list: '#/finanzas/presupuestos', detail: '#/finanzas/presupuesto', newLabel: 'Nuevo presupuesto',
  desc: 'Cuánto puede gastar cada área este año y cuánto lleva.',
  status: 'state',
  cols: [C('name', 'Área', 'text', { req: true }), C('owner', 'Responsable', 'text', { form: 'select', opts: PEOPLE }), C('planned', 'Presupuesto', 'currency'), C('spent', 'Gastado', 'currency', { form: false }), C('used', 'Ejecución', 'percent', { form: false }), C('state', 'Estado', 'badge', { tones: BUD })],
  gen: (i, r) => {
    const p = r.int(40, 600) * 1000;
    const used = r.int(30, 112);
    return { id: `PR-${i + 1}`, name: ['Marketing', 'Ventas', 'Producto', 'Soporte', 'Operaciones', 'Personas', 'Finanzas', 'Ingeniería', 'Eventos'][i], owner: r.pick(PEOPLE), planned: p, spent: Math.round((p * used) / 100), used, state: used > 100 ? 'Excedido' : used > 85 ? 'En riesgo' : 'En curso' };
  },
  extra: row => `<article class="sami-panel"><h3 class="sami-panel__title">Ejecución mensual</h3><sami-chart type="bar" label="Gasto frente a presupuesto" value-format="currency" height="220" target="${Math.round(row.planned / 12)}" data='${JSON.stringify({ labels: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'], series: [{ name: 'Gastado', values: [0.9, 1.05, 0.8, 1.1, 0.95, 1.2].map(f => Math.round((row.spent / 12) * f)) }] })}'></sami-chart></article>`,
  side: row => `<article class="sami-panel"><h3 class="sami-panel__title">Ejecución</h3><sami-progress label="Gastado del presupuesto" value="${Math.min(row.used, 100)}" max="100" show-value tone="${row.used > 100 ? 'danger' : row.used > 85 ? 'warning' : 'accent'}" value-text="${row.used} %"></sami-progress></article>`,
});
