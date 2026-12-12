/*
  Paneles temáticos: IA, inteligencia de negocio, tiempo real, viajes, CRM,
  inversiones, personas y médico. Todo con componentes SAMI y datos ficticios.
*/
import { esc, j, ok, header, stats, panel, grid, chart, table, MONTHS, wave, ago, $in } from '../kit.js';
import { usd, nf, PEOPLE, CITIES } from './data.js';
import { rowsOf, detailHref } from './crud.js';

const act = (extra = '') => `<sami-select id="db-range" label="Periodo" hide-label size="sm" value="30" data-opts='[["7","Últimos 7 días"],["30","Últimos 30 días"],["90","Últimos 90 días"]]'></sami-select>${extra}`;
const wireRange = root => {
  const s = $in(root, '#db-range');
  if (!s) return;
  s.options = JSON.parse(s.dataset.opts).map(([value, label]) => ({ value, label }));
  s.addEventListener('samiChange', ev => ok('Periodo actualizado', s.options.find(o => o.value === ev.detail).label));
};
const listLinks = (label, items) => `<sami-list-group label="${esc(label)}" mode="action" items="${j(items)}"></sami-list-group>`;
const L6 = MONTHS.slice(6);

/* ------------------------------------------------------------------- IA */
function iaDash() {
  return {
    html:
      header('Panel de IA', 'Uso de agentes y modelos, coste, calidad de las respuestas y lo que espera revisión.', act(`<sami-button variant="primary" icon="bot" href="#/ia/agentes" label="Ver agentes"></sami-button>`)) +
      stats([
        { label: 'Peticiones (30 d)', value: '184.210', delta: 12.4, trend: [120, 132, 140, 151, 166, 184] },
        { label: 'Tareas resueltas solas', value: '71 %', delta: 4.1, suffix: ' pts', trend: [58, 61, 63, 66, 69, 71] },
        { label: 'Coste del mes', value: usd(1284), delta: 6.2, invert: true, trend: [900, 980, 1040, 1100, 1190, 1284] },
        { label: 'Esperan revisión', value: '10', delta: -3, invert: true, trend: [16, 15, 13, 12, 13, 10] },
      ]) +
      grid(
        panel('Peticiones por modelo', 'Por día, últimas 2 semanas.', chart({ type: 'area', stacked: true, label: 'Peticiones por modelo', height: 260, data: { labels: Array.from({ length: 14 }, (_, i) => `${i + 1}`), series: [{ name: 'SAMI Rápido', values: wave(4200, 120, 14, 600, 1) }, { name: 'SAMI Preciso', values: wave(1800, 60, 14, 300, 2) }, { name: 'SAMI Visión', values: wave(500, 20, 14, 120, 3) }] } }), 8),
        panel('Calidad de respuestas', 'Valoración de las personas que las revisan.', chart({ type: 'gauge', label: 'Respuestas aprobadas sin cambios', format: 'percent', max: 100, target: 80, targetLabel: 'Meta', data: { labels: ['Aprobadas'], series: [{ name: 'Aprobadas', values: [83] }] } }), 4),
        panel('Coste por agente', 'Mes en curso.', chart({ type: 'bar', horizontal: true, values: true, format: 'currency', label: 'Coste por agente', height: 220, data: { labels: ['Asistente de soporte', 'Redactor comercial', 'Clasificador de correo', 'Conciliador', 'Recepcionista'], series: [{ name: 'Coste', values: [512, 288, 196, 170, 118] }] } }), 6),
        panel('Esperando revisión', 'Lo más antiguo primero.', listLinks('Revisiones pendientes', rowsOf('aiReviews').filter(r => r.state === 'Pendiente').slice(0, 5).map(r => ({ id: r.id, label: r.name, description: `${r.agent} · confianza ${r.confidence} %`, href: detailHref('aiReviews', r.id), icon: 'check-circle' }))), 6, `<sami-button size="sm" variant="ghost" href="#/ia/revisiones" label="Ver todo"></sami-button>`),
      ),
    init: root => wireRange(root),
  };
}

/* ------------------------------------------------------------------- BI */
function biDash() {
  const regions = ['Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Piura'];
  return {
    html:
      header('Inteligencia de negocio', 'Ventas, margen y cohortes cruzando todas las fuentes de datos.', act(`<sami-button icon="download" id="bi-export" label="Exportar"></sami-button>`)) +
      stats([
        { label: 'Ventas netas', value: usd(1284000), delta: 8.3, trend: [980, 1020, 1100, 1150, 1210, 1284] },
        { label: 'Margen bruto', value: '42,6 %', delta: 1.2, suffix: ' pts', trend: [39, 40, 41, 41, 42, 42.6] },
        { label: 'Ticket medio', value: usd(86.4), delta: -1.8, trend: [90, 89, 88, 88, 87, 86] },
        { label: 'Clientes que repiten', value: '38 %', delta: 2.4, suffix: ' pts', trend: [31, 33, 34, 35, 36, 38] },
      ]) +
      grid(
        panel('Ventas y margen', 'Barras: ventas. Línea: margen en dinero.', chart({ type: 'bar', format: 'currency', label: 'Ventas y margen por mes', height: 280, data: { labels: MONTHS, series: [{ name: 'Ventas', values: wave(82000, 4200, 12, 6000) }, { name: 'Margen', type: 'line', values: wave(34000, 1900, 12, 2400) }] } }), 8),
        panel('Ventas por canal', null, chart({ type: 'pie', label: 'Ventas por canal', height: 240, data: { labels: ['Web', 'App', 'Tiendas', 'Mayorista'], series: [{ name: 'Ventas', values: [46, 22, 24, 8] }] } }), 4),
        panel('Pedidos por día y hora', 'Cuándo compra la gente.', chart({ type: 'heatmap', values: true, label: 'Pedidos por día de la semana y franja horaria', height: 220, data: { labels: ['8–10', '10–12', '12–14', '14–16', '16–18', '18–20', '20–22'], series: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d, k) => ({ name: d, values: [4, 9, 14, 10, 12, 18, 11].map((v, h) => Math.round(v * (k > 4 ? 1.4 : 1) + ((k + h) % 3))) })) } }), 7),
        panel('Ventas por región', 'Comparado con el objetivo anual.', chart({ type: 'bar', horizontal: true, values: true, format: 'currency', label: 'Ventas por región', height: 220, data: { labels: regions, series: [{ name: 'Ventas', values: [620000, 214000, 160000, 148000, 142000] }] } }), 5),
        panel('Retención por cohorte', '% de clientes que vuelven a comprar, por mes de alta.', chart({ type: 'heatmap', values: true, format: 'percent', label: 'Retención por cohorte mensual', height: 220, data: { labels: ['Mes 1', 'Mes 2', 'Mes 3', 'Mes 4', 'Mes 5', 'Mes 6'], series: L6.map((m, k) => ({ name: m, values: [100, 46, 38, 33, 30, 28].map((v, c) => (c >= 6 - k ? null : v - k)) })) } }), 12),
      ),
    init(root) {
      wireRange(root);
      $in(root, '#bi-export').addEventListener('click', () => ok('Exportación lista', '5 gráficos en un PDF'));
    },
  };
}

/* ------------------------------------------------------------ tiempo real */
function liveDash() {
  const seed = Array.from({ length: 30 }, (_, i) => 40 + Math.round(10 * Math.sin(i / 3)));
  return {
    html:
      header('Tiempo real', 'Lo que pasa ahora mismo. Se actualiza cada 2 segundos.', `<sami-switch id="lv-on" label="Actualizar en vivo" checked></sami-switch>`) +
      `<div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2 sami-grid-cols-xl-4" id="lv-stats"></div>` +
      grid(
        panel('Personas conectadas', 'Últimos 60 segundos.', chart({ id: 'lv-chart', type: 'line', label: 'Personas conectadas, últimos 60 segundos', height: 240, data: { labels: seed.map((_, i) => `${i * 2 - 58}s`), series: [{ name: 'Conectadas', values: seed }] } }), 8),
        panel('Carga del servidor', null, chart({ id: 'lv-gauge', type: 'gauge', label: 'Uso de CPU', format: 'percent', max: 100, target: 85, targetLabel: 'Alerta', data: { labels: ['CPU'], series: [{ name: 'CPU', values: [46] }] } }), 4),
        panel('Eventos', 'Lo último primero.', `<ul class="sami-list-unstyled sami-divide-y" id="lv-feed" aria-live="polite"></ul>`, 12),
      ),
    init(root) {
      const ch = $in(root, '#lv-chart');
      const g = $in(root, '#lv-gauge');
      const feed = $in(root, '#lv-feed');
      const sw = $in(root, '#lv-on');
      let data = seed.slice();
      let orders = 128;
      let rev = 10240;
      let first = true;
      const events = ['Nuevo pedido en Lima', 'Pago aprobado', 'Alguien se registró', 'Ticket resuelto', 'Producto agotado: Taza Norte', 'Reseña de 5 estrellas'];
      const tick = () => {
        if (!root.isConnected) return clearInterval(timer);
        if (!sw.checked) return;
        const next = Math.max(10, data[data.length - 1] + Math.round((Math.random() - 0.45) * 8));
        data = data.slice(1).concat(next);
        ch.data = { labels: data.map((_, i) => `${i * 2 - 58}s`), series: [{ name: 'Conectadas', values: data }] };
        g.data = { labels: ['CPU'], series: [{ name: 'CPU', values: [Math.round(35 + Math.random() * 45)] }] };
        if (first || Math.random() < 0.6) {
          first = false;
          orders += 1;
          rev += Math.round(20 + Math.random() * 140);
          feed.insertAdjacentHTML('afterbegin', `<li class="sami-hstack sami-gap-2 sami-py-2"><sami-icon class="sami-text-accent" name="zap" size="16"></sami-icon><span class="sami-flex-grow-1 sami-min-w-0">${esc(events[Math.floor(Math.random() * events.length)])}</span><time class="sami-text-muted sami-small sami-tabular-nums">${new Date().toLocaleTimeString('es')}</time></li>`);
          while (feed.children.length > 8) feed.lastElementChild.remove();
        }
        drawStats(next);
      };
      const drawStats = now => {
        $in(root, '#lv-stats').innerHTML = [
          { label: 'Conectadas ahora', value: nf(now), period: 'en vivo' },
          { label: 'Pedidos de hoy', value: nf(orders), period: 'desde las 00:00' },
          { label: 'Ingresos de hoy', value: usd(rev), period: 'desde las 00:00' },
          { label: 'Tiempo de respuesta', value: `${Math.round(80 + Math.random() * 40)} ms`, period: 'media 1 min' },
        ].map(s => `<sami-stat label="${esc(s.label)}" value="${esc(s.value)}" period="${esc(s.period)}"></sami-stat>`).join('');
      };
      drawStats(data[data.length - 1]);
      const timer = setInterval(tick, 2000);
    },
  };
}

/* ------------------------------------------------------------------ viajes */
function travelDash() {
  const trips = [
    { id: 'V-201', who: PEOPLE[0], route: 'Lima → Cusco', dates: '14–16 dic', cost: 640, state: 'Aprobado' },
    { id: 'V-202', who: PEOPLE[3], route: 'Lima → Bogotá', dates: '18–21 dic', cost: 1280, state: 'Pendiente' },
    { id: 'V-203', who: PEOPLE[5], route: 'Arequipa → Lima', dates: '12 dic', cost: 180, state: 'En viaje' },
    { id: 'V-204', who: PEOPLE[2], route: 'Lima → Santiago', dates: '9–12 ene', cost: 990, state: 'Aprobado' },
    { id: 'V-205', who: PEOPLE[6], route: 'Trujillo → Lima', dates: '20 dic', cost: 210, state: 'Rechazado' },
  ];
  return {
    html:
      header('Viajes del equipo', 'Quién viaja, a dónde, cuánto cuesta y qué falta aprobar.', act(`<sami-button variant="primary" icon="plane" id="tv-new" label="Nuevo viaje"></sami-button>`)) +
      stats([
        { label: 'Viajes este mes', value: '23', delta: 9.5, trend: [14, 16, 18, 17, 21, 23] },
        { label: 'Gasto en viajes', value: usd(18420), delta: 4.2, invert: true, trend: [12, 14, 15, 15, 17, 18] },
        { label: 'Personas de viaje hoy', value: '3', period: 'ahora' },
        { label: 'Ahorro por reservar antes', value: usd(2140), delta: 12, trend: [1, 1.2, 1.5, 1.7, 1.9, 2.1] },
      ]) +
      grid(
        panel('Dónde está el equipo', 'Viajes en curso y próximos.', `<sami-map label="Mapa de viajes" height="300px" fit-markers markers="${j([
          { id: 'lim', lat: -12.05, lng: -77.04, label: 'Lima · sede', tone: 'accent' },
          { id: 'cuz', lat: -13.53, lng: -71.97, label: 'Cusco · Lucía Paredes' },
          { id: 'bog', lat: 4.71, lng: -74.07, label: 'Bogotá · Diego Ramos' },
          { id: 'scl', lat: -33.45, lng: -70.66, label: 'Santiago · Valeria Soto' },
        ])}"></sami-map>`, 7),
        panel('Gasto por tipo', null, chart({ type: 'donut', format: 'currency', label: 'Gasto de viajes por tipo', height: 240, data: { labels: ['Vuelos', 'Hoteles', 'Transporte', 'Comidas'], series: [{ name: 'Gasto', values: [9800, 5200, 1900, 1520] }] } }), 5),
        panel('Viajes', null, table({ id: 'tv-table', caption: 'Viajes', pageSize: 5, columns: [{ key: 'who', label: 'Persona' }, { key: 'route', label: 'Ruta' }, { key: 'dates', label: 'Fechas', hideBelow: 700 }, { key: 'cost', label: 'Coste', type: 'currency' }, { key: 'state', label: 'Estado', type: 'badge', tones: { Aprobado: 'success', Pendiente: 'warning', 'En viaje': 'info', Rechazado: 'danger' } }], rows: trips }), 12),
      ),
    init(root) {
      wireRange(root);
      $in(root, '#tv-new').addEventListener('click', () => ok('Solicitud de viaje creada', 'Pasa a aprobación de tu jefe directo'));
    },
  };
}

/* --------------------------------------------------------------------- CRM */
function crmDash() {
  const deals = rowsOf('deals');
  const stages = ['Descubrimiento', 'Propuesta', 'Negociación', 'Ganado'];
  return {
    html:
      header('Panel de CRM', 'Embudo comercial, actividad del equipo y tratos que cierran pronto.', act(`<sami-button variant="primary" icon="plus" href="#/crm/leads" label="Ver leads"></sami-button>`)) +
      stats([
        { label: 'Pipeline abierto', value: usd(deals.filter(d => d.stage !== 'Ganado' && d.stage !== 'Perdido').reduce((a, d) => a + d.amount, 0)), delta: 6.1, trend: [8, 9, 9, 10, 11, 12] },
        { label: 'Ganado este mes', value: usd(deals.filter(d => d.stage === 'Ganado').reduce((a, d) => a + d.amount, 0)), delta: 14, trend: [3, 4, 4, 5, 6, 7] },
        { label: 'Tasa de cierre', value: '27 %', delta: 2, suffix: ' pts', trend: [21, 22, 24, 25, 26, 27] },
        { label: 'Leads nuevos', value: nf(rowsOf('leads').length), delta: 11, trend: [18, 20, 22, 25, 28, 32] },
      ]) +
      grid(
        panel('Embudo', 'Tratos por etapa.', chart({ type: 'bar', horizontal: true, values: true, label: 'Tratos por etapa', height: 220, data: { labels: stages, series: [{ name: 'Tratos', values: stages.map(s => deals.filter(d => d.stage === s).length) }] } }), 6),
        panel('Ventas del equipo', 'Ganado por persona este trimestre.', chart({ type: 'bar', format: 'currency', label: 'Ventas por persona', height: 220, target: 60000, data: { labels: PEOPLE.slice(0, 6).map(p => p.split(' ')[0]), series: [{ name: 'Ganado', values: [72000, 54000, 61000, 38000, 66000, 49000] }] } }), 6),
        panel('Cierran pronto', 'Próximos 30 días.', `<sami-list-group label="Tratos que cierran pronto" mode="action" items="${j(deals.filter(d => d.stage !== 'Ganado' && d.stage !== 'Perdido').slice(0, 6).map(d => ({ id: d.id, label: d.name, description: `${d.stage} · ${d.prob} %`, meta: usd(d.amount), href: detailHref('deals', d.id), icon: 'briefcase' })))}"></sami-list-group>`, 6),
        panel('Actividad del equipo', null, `<sami-timeline items="${j(rowsOf('activities').slice(0, 5).map((a, i) => ({ title: a.name, description: `${a.owner} · con ${a.with}`, icon: { Llamada: 'phone', Correo: 'mail', Reunión: 'video', Tarea: 'check' }[a.kind], time: ago(i * 3 + 1) })))}"></sami-timeline>`, 6),
      ),
    init: root => wireRange(root),
  };
}

/* -------------------------------------------------------------- inversiones */
function investDash() {
  const hold = [
    { id: 'h1', name: 'Fondo Global Acciones', kind: 'Renta variable', value: 48200, change: 1.8 },
    { id: 'h2', name: 'Bonos Soberanos 2030', kind: 'Renta fija', value: 31500, change: 0.2 },
    { id: 'h3', name: 'ETF Tecnología', kind: 'Renta variable', value: 22800, change: -1.4 },
    { id: 'h4', name: 'Depósito a plazo', kind: 'Liquidez', value: 15000, change: 0 },
    { id: 'h5', name: 'Fondo Inmobiliario Andino', kind: 'Alternativos', value: 9600, change: 0.6 },
  ];
  const total = hold.reduce((a, h) => a + h.value, 0);
  return {
    html:
      header('Inversiones', 'Cartera de la empresa: valor, rentabilidad y distribución por tipo de activo. Datos de ejemplo.', act()) +
      stats([
        { label: 'Valor de la cartera', value: usd(total), delta: 3.4, trend: [112, 115, 117, 119, 124, 127] },
        { label: 'Rentabilidad del año', value: '7,9 %', delta: 1.1, suffix: ' pts', trend: [2, 3, 4, 5, 7, 7.9] },
        { label: 'Liquidez disponible', value: usd(15000), period: 'hoy' },
        { label: 'Riesgo (volatilidad)', value: 'Medio', period: '12 meses' },
      ]) +
      grid(
        panel('Evolución', 'Valor de la cartera frente a un índice de referencia.', chart({ type: 'line', format: 'currency', label: 'Valor de la cartera y referencia', height: 260, data: { labels: MONTHS, series: [{ name: 'Cartera', values: wave(104000, 2100, 12, 2500) }, { name: 'Referencia', comparison: true, values: wave(104000, 1500, 12, 1800, 4) }] } }), 8),
        panel('Distribución', null, chart({ type: 'donut', format: 'currency', label: 'Distribución por tipo de activo', height: 240, data: { labels: ['Renta variable', 'Renta fija', 'Liquidez', 'Alternativos'], series: [{ name: 'Valor', values: [71000, 31500, 15000, 9600] }] } }), 4),
        panel('Perfil de la cartera', 'Comparado con el perfil objetivo.', chart({ type: 'radar', label: 'Perfil de la cartera', height: 260, data: { labels: ['Rentabilidad', 'Liquidez', 'Diversificación', 'Estabilidad', 'Costes bajos'], series: [{ name: 'Actual', values: [78, 55, 70, 62, 80] }, { name: 'Objetivo', values: [70, 65, 80, 70, 75] }] } }), 5),
        panel('Posiciones', null, table({ caption: 'Posiciones', searchable: false, pageSize: 5, columns: [{ key: 'name', label: 'Activo' }, { key: 'kind', label: 'Tipo', hideBelow: 700 }, { key: 'value', label: 'Valor', type: 'currency' }, { key: 'change', label: 'Hoy', type: 'delta' }], rows: hold }), 7),
      ),
    init: root => wireRange(root),
  };
}

/* ------------------------------------------------------------------ RR. HH. */
function hrDash() {
  const emps = rowsOf('employees');
  const teams = ['Ventas', 'Producto', 'Soporte', 'Finanzas', 'Operaciones', 'Marketing', 'Ingeniería', 'Personas'];
  return {
    html:
      header('Panel de personas', 'Plantilla, rotación, ausencias y procesos de selección.', act(`<sami-button variant="primary" icon="user-plus" href="#/personas/candidatos" label="Ver candidatos"></sami-button>`)) +
      stats([
        { label: 'Personas', value: nf(emps.length), delta: 5, trend: [33, 34, 36, 37, 38, 40] },
        { label: 'Rotación anual', value: '8,2 %', delta: -1.1, suffix: ' pts', invert: true, trend: [11, 10, 9.6, 9, 8.7, 8.2] },
        { label: 'Ausentes hoy', value: '3', period: 'hoy' },
        { label: 'Vacantes abiertas', value: nf(rowsOf('positions').reduce((a, p) => a + p.openings, 0)), period: 'ahora' },
      ]) +
      grid(
        panel('Personas por área', null, chart({ type: 'bar', values: true, label: 'Personas por área', height: 240, data: { labels: teams, series: [{ name: 'Personas', values: teams.map(t => emps.filter(e => e.team === t).length) }] } }), 7),
        panel('Clima laboral', 'Última encuesta, de 0 a 100.', chart({ type: 'radar', label: 'Resultados de la encuesta de clima', height: 240, data: { labels: ['Liderazgo', 'Crecimiento', 'Equilibrio', 'Reconocimiento', 'Herramientas', 'Compañerismo'], series: [{ name: 'Este año', values: [74, 62, 70, 58, 81, 88] }, { name: 'Año pasado', comparison: true, values: [70, 55, 66, 52, 72, 85] }] } }), 5),
        panel('Altas y bajas', 'Por mes.', chart({ type: 'bar', label: 'Altas y bajas por mes', height: 220, data: { labels: L6, series: [{ name: 'Altas', values: [3, 2, 4, 1, 3, 2] }, { name: 'Bajas', values: [1, 1, 0, 2, 1, 0] }] } }), 6),
        panel('Cumpleaños y aniversarios', 'Esta semana.', `<sami-list-group label="Cumpleaños y aniversarios" items="${j(emps.slice(0, 4).map((e, i) => ({ id: e.id, label: e.name.name, description: i % 2 ? '3 años en la empresa' : 'Cumpleaños el jueves', avatar: e.name.name, icon: i % 2 ? 'star' : 'gift' })))}"></sami-list-group>`, 6),
      ),
    init: root => wireRange(root),
  };
}

/* ------------------------------------------------------------------ médico */
function medDash() {
  const appts = rowsOf('appointments');
  return {
    html:
      header('Panel médico', 'Pacientes de hoy, ocupación de camas, urgencias y resultados pendientes. Datos ficticios.', act(`<sami-button variant="primary" icon="calendar-plus" href="#/salud/citas" label="Ver citas"></sami-button>`)) +
      stats([
        { label: 'Citas de hoy', value: '86', delta: 4, trend: [70, 74, 78, 80, 82, 86] },
        { label: 'Espera media', value: '14 min', delta: -9, invert: true, trend: [22, 20, 18, 17, 15, 14] },
        { label: 'Ocupación de camas', value: '82 %', delta: 3, suffix: ' pts', trend: [74, 76, 79, 80, 81, 82] },
        { label: 'Resultados por revisar', value: '12', period: 'ahora' },
      ]) +
      grid(
        panel('Pacientes por hora', 'Hoy frente a la media.', chart({ type: 'bar', label: 'Pacientes atendidos por hora', height: 240, data: { labels: ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17'], series: [{ name: 'Hoy', values: [6, 9, 12, 11, 8, 5, 7, 10, 9, 6] }, { name: 'Media', type: 'line', values: [5, 8, 10, 10, 8, 6, 7, 9, 8, 6] }] } }), 8),
        panel('Camas', null, chart({ type: 'gauge', format: 'percent', max: 100, target: 90, targetLabel: 'Límite', label: 'Ocupación de camas', data: { labels: ['Camas'], series: [{ name: 'Camas', values: [82] }] } }), 4),
        panel('Próximas citas', null, `<sami-list-group label="Próximas citas" mode="action" items="${j(appts.slice(0, 6).map(a => ({ id: a.id, label: a.patient, description: `${a.type} · ${a.doctor}`, meta: new Date(a.when).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }), href: detailHref('appointments', a.id), icon: 'calendar' })))}"></sami-list-group>`, 6, `<sami-button size="sm" variant="ghost" href="#/salud/agenda" label="Agenda"></sami-button>`),
        panel('Consultas por especialidad', null, chart({ type: 'polar', label: 'Consultas por especialidad', height: 240, data: { labels: ['Medicina general', 'Pediatría', 'Cardiología', 'Ginecología', 'Traumatología'], series: [{ name: 'Consultas', values: [420, 210, 96, 150, 130] }] } }), 6),
      ),
    init: root => wireRange(root),
  };
}

export const DASHBOARD_PAGES = {
  '#/panel/ia': iaDash,
  '#/panel/bi': biDash,
  '#/panel/tiempo-real': liveDash,
  '#/panel/viajes': travelDash,
  '#/panel/crm': crmDash,
  '#/panel/inversiones': investDash,
  '#/panel/personas': hrDash,
  '#/panel/medico': medDash,
};
