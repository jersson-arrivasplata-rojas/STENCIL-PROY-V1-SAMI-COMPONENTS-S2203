/*
  Datos de ejemplo de las tarjetas de la galería (listas, fechas, eventos…).
  Lo cargan todas las páginas de la galería: cada página tiene solo algunas
  tarjetas, así que lo que no está en la página se ignora en silencio.
*/
(function () {
  // Navegadores sin Proxy (Internet Explorer y otros muy antiguos): el contenido y los
  // componentes se ven igual; solo se omiten los datos de ejemplo de las tarjetas
  if (typeof Proxy === 'undefined') return;
  // Elemento que no existe en esta página: acepta propiedades, métodos y eventos sin hacer nada
  var STUB = new Proxy(function () {}, {
    get: function (t, k) {
      // Promesas de métodos (getRoute(), componentOnReady()…): no se cumplen nunca, sin error
      if (k === 'then') return function () { return STUB; };
      if (k === Symbol.toPrimitive) return function () { return ''; };
      if (k === 'length') return 0;
      return STUB;
    },
    set: function () { return true; },
    apply: function () { return STUB; },
  });
  // Ids que el código comprueba a propósito (se crean más tarde)
  var MAY_BE_MISSING = { 'sami-gallery-consent': true };
  var real = window.document;
  // eslint-disable-next-line no-unused-vars
  var document = new Proxy(real, {
    get: function (t, k) {
      if (k === 'getElementById') return function (id) { return t.getElementById(id) || (MAY_BE_MISSING[id] ? null : STUB); };
      if (k === 'querySelector') return function (s) { return t.querySelector(s) || STUB; };
      var v = t[k];
      return typeof v === 'function' ? v.bind(t) : v;
    },
  });

  (function () {
    function $(s) { return document.querySelector(s); }
    var now = Date.now();
    var h = 3600 * 1000;

    $('#crumbs').items = [
      { label: 'Inicio', href: '#', icon: 'home' },
      { label: 'Clientes', href: '#' },
      { label: 'Empresas', href: '#' },
      { label: 'Perú', href: '#' },
      { label: 'Norte Labs' }
    ];
    $('#crumbs').addEventListener('samiNavigate', function (e) { e.preventDefault(); });

    $('#tabs').items = [
      { value: 'resumen', label: 'Resumen', icon: 'layout-grid' },
      { value: 'facturas', label: 'Facturas', badge: 3 },
      { value: 'actividad', label: 'Actividad' },
      { value: 'contratos', label: 'Contratos', disabled: true }
    ];
    $('#tabs-pill').items = [
      { value: '7d', label: '7 días' },
      { value: '30d', label: '30 días' },
      { value: '12m', label: '12 meses' }
    ];
    $('#stepper').steps = [
      { label: 'Datos', description: 'Fuente y periodo' },
      { label: 'Métricas', description: 'Qué medir' },
      { label: 'Diseño' },
      { label: 'Compartir' }
    ];
    $('#radios').options = [
      { value: 'diaria', label: 'Diaria' },
      { value: 'semanal', label: 'Semanal' },
      { value: 'mensual', label: 'Mensual' }
    ];
    $('#timeline').items = [
      { title: 'Informe exportado a PDF', user: 'Ana Torres', time: now - 0.3 * h },
      { title: 'Pago recibido', description: 'Factura F-0193 · 1.240,00 €', tone: 'success', icon: 'check', time: now - 5 * h },
      { title: 'Alerta de cuota', description: '92 % del límite mensual', tone: 'warning', icon: 'alert-triangle', time: now - 30 * h },
      { title: 'Cuenta creada', time: now - 24 * 9 * h }
    ];


    /* ---- Componentes añadidos ---- */
    var PEOPLE = ['Ana Torres', 'Luis Pérez', 'Marta Gil', 'Iván Ruiz', 'Eva Sol', 'Noa Lee', 'Raúl Díaz'];
    $('#cbx-country').options = [
      { value: 'ar', label: 'Argentina', group: 'América' }, { value: 'bo', label: 'Bolivia', group: 'América' },
      { value: 'cl', label: 'Chile', group: 'América' }, { value: 'co', label: 'Colombia', group: 'América' },
      { value: 'ec', label: 'Ecuador', group: 'América' }, { value: 'mx', label: 'México', group: 'América' },
      { value: 'pe', label: 'Perú', group: 'América', hint: 'Sede principal' }, { value: 'uy', label: 'Uruguay', group: 'América' },
      { value: 'de', label: 'Alemania', group: 'Europa' }, { value: 'es', label: 'España', group: 'Europa' },
      { value: 'fr', label: 'Francia', group: 'Europa' }, { value: 'pt', label: 'Portugal', group: 'Europa', disabled: true }
    ];
    $('#cbx-tags').options = ['Prioridad', 'Renovación', 'Upsell', 'Riesgo', 'Enterprise', 'Startup', 'Partner'];
    $('#cbx-tags').value = ['Prioridad', 'Upsell'];
    var iso = function (d) { return d.toISOString().slice(0, 10); };
    var today = new Date();
    $('#dp-single').value = iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3, 12));
    $('#dp-single').min = iso(today);
    $('#chips').options = [{ value: 'open', label: 'Abiertos', count: 42 }, { value: 'won', label: 'Ganados', count: 18 }, { value: 'lost', label: 'Perdidos', count: 7 }, { value: 'paused', label: 'En pausa', count: 3 }];
    $('#chips').value = ['open'];
    // Formulario de sugerencias: en la demo no abre ninguna incidencia, solo avisa
    $('#fb-demo').topics = ['Facturación', 'Inventario', 'Informes', 'Clientes', 'App móvil'];
    $('#fb-demo').addEventListener('samiSubmit', function (e) { if (window.samiToast) window.samiToast.success('Sugerencia recibida: «' + e.detail.title + '»'); });
    $('#otp').addEventListener('samiComplete', function (e) { if (window.samiToast) window.samiToast.success('Código ' + e.detail + ' verificado'); });

    $('#ag1').items = PEOPLE.map(function (n, i) { return { name: n, status: i === 0 ? 'online' : undefined }; });
    $('#ag2').items = PEOPLE.slice(0, 5).map(function (n) { return { name: n }; });

    // Validación en vivo: el error desaparece al aceptar y vuelve al desmarcar
    $('#terms').addEventListener('samiChange', function (e) {
      $('#terms').error = e.detail ? '' : 'Debes aceptar para continuar';
    });

    $('#storage').segments = [{ label: 'Documentos', value: 34 }, { label: 'Imágenes', value: 21 }, { label: 'Copias', value: 12 }];
    var crumbs = [{ label: 'Inicio', href: '#' }, { label: 'Informes', href: '#' }, { label: 'Ingresos Q1' }];
    $('#crumbs-slash').items = crumbs;
    $('#crumbs-dot').items = crumbs;
    ['#crumbs-slash', '#crumbs-dot'].forEach(function (id) { $(id).addEventListener('samiNavigate', function (e) { e.preventDefault(); }); });

    $('#tabs-v').items = [
      { value: 'perfil', label: 'Perfil', icon: 'user' },
      { value: 'seguridad', label: 'Seguridad', icon: 'shield' },
      { value: 'avisos', label: 'Notificaciones', icon: 'bell', badge: 2 },
      { value: 'facturacion', label: 'Facturación', icon: 'credit-card' }
    ];

    $('#sort-a').items = [
      { id: 't1', label: 'Revisar contrato de Norte Labs', description: 'Legal', meta: 'Hoy' },
      { id: 't2', label: 'Preparar demo para Río Café', meta: 'Mañana' },
      { id: 't3', label: 'Actualizar precios 2025', description: 'Finanzas', meta: 'Vie' }
    ];
    $('#sort-b').items = [{ id: 't4', label: 'Enviar factura F-0193', meta: 'Lun' }];

    $('#kanban').columns = [
      { id: 'lead', title: 'Prospecto', tone: 'neutral' },
      { id: 'contact', title: 'Contactado', tone: 'info' },
      { id: 'proposal', title: 'Propuesta', tone: 'warning', limit: 3 },
      { id: 'won', title: 'Ganado', tone: 'success' }
    ];
    var due = function (n) { return iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + n, 12)); };
    $('#kanban').cards = [
      { id: 'k1', column: 'lead', title: 'Norte Labs', description: 'Licencias para 40 usuarios', value: 18400, tags: [{ label: 'Enterprise', tone: 'accent' }], assignees: ['Ana Torres'], due: due(5) },
      { id: 'k2', column: 'lead', title: 'Río Café', value: 2400, priority: 'low', assignees: ['Luis Pérez'] },
      { id: 'k3', column: 'contact', title: 'Delta SAC', description: 'Pidió comparativa con su proveedor actual', value: 9600, priority: 'medium', comments: 4, assignees: ['Marta Gil', 'Iván Ruiz'], due: due(-1) },
      { id: 'k4', column: 'proposal', title: 'Grupo Andino', value: 32000, priority: 'high', tags: ['Renovación'], assignees: ['Ana Torres', 'Eva Sol', 'Noa Lee', 'Raúl Díaz'], due: due(2) },
      { id: 'k5', column: 'proposal', title: 'Vértice Studio', value: 5200, comments: 1, assignees: ['Noa Lee'] },
      { id: 'k6', column: 'won', title: 'Pampa Foods', value: 12800, tags: [{ label: 'Cerrado', tone: 'success' }], assignees: ['Luis Pérez'] }
    ];
    $('#kanban').addEventListener('samiCardMove', function (e) {
      if (window.samiToast) {
        var col = $('#kanban').columns.filter(function (c) { return c.id === e.detail.to; })[0];
        window.samiToast.info(e.detail.card.title + ' → ' + (col ? col.title : e.detail.to));
      }
    });
    $('#kanban').addEventListener('samiAddCard', function (e) { if (window.samiToast) window.samiToast.info('Nueva tarjeta en ' + e.detail); });

    $('#tree').items = [
      { id: 'inf', label: 'Informes', children: [
        { id: 'inf-2026', label: '2026', children: [
          { id: 'q1', label: 'Q1 · Ingresos.pdf', meta: '1,2 MB' },
          { id: 'q2', label: 'Q2 · Ingresos.pdf', meta: '1,4 MB' },
          { id: 'q3', label: 'Q3 · Ingresos.pdf', meta: '1,1 MB' }
        ] },
        { id: 'inf-2025', label: '2025', children: [{ id: 'anual', label: 'Cierre anual.xlsx', meta: '860 KB' }] }
      ] },
      { id: 'con', label: 'Contratos', badge: 3, children: [
        { id: 'c1', label: 'Norte Labs.pdf', meta: '320 KB' },
        { id: 'c2', label: 'Grupo Andino.pdf', meta: '410 KB' },
        { id: 'c3', label: 'Borrador · Delta SAC.docx', meta: '96 KB' }
      ] },
      { id: 'pres', label: 'Presentaciones', children: [] },
      { id: 'leeme', label: 'Léeme.txt', meta: '2 KB' }
    ];
    $('#tree').expanded = ['inf', 'inf-2026'];
    $('#tree').selected = 'q3';
    $('#tree').addEventListener('samiSelect', function (e) { if (window.samiToast && !e.detail.children) window.samiToast.info('Abrir ' + e.detail.label); });
    $('#rte').value = '<h2>Acuerdos</h2><p>Norte Labs <strong>renueva 40 licencias</strong> en enero.</p><ul><li>Enviar propuesta antes del viernes</li><li>Revisar la <a href="https://example.com/integracion">guía de integración</a></li></ul>';
    $('#rating').addEventListener('samiChange', function (e) { if (window.samiToast) window.samiToast.info(e.detail ? 'Valoración: ' + e.detail : 'Valoración quitada'); });

    var ym = iso(today).slice(0, 7);
    var dayIso = function (d, t) { return ym + '-' + (d < 10 ? '0' + d : d) + (t ? 'T' + t : ''); };
    $('#calendar').month = ym;
    var td = today.getDate();
    var dd = function (n) { return Math.max(1, Math.min(28, td + n)); };
    var team = ['Ana Torres', 'Luis Pérez', 'Marta Gil', 'Iván Ruiz'];
    $('#calendar').events = [
      { id: 'e8', title: 'Daily de ventas', start: dayIso(Math.max(1, td - 7), '09:00'), end: dayIso(Math.max(1, td - 7), '09:15'), tone: 'neutral', recurrence: 'weekdays', joinUrl: 'https://example.com/reunion/daily', organizer: 'Ana Torres', attendees: team },
      { id: 'e9', title: 'Revisión del pipeline', start: dayIso(td, '10:00'), end: dayIso(td, '11:30'), tone: 'accent', location: 'Sala 2 · Piso 4', organizer: 'Luis Pérez', attendees: team.slice(0, 3), description: 'Repasar oportunidades de Q4 y riesgos.' },
      { id: 'e10', title: 'Llamada con Delta SAC', start: dayIso(td, '10:30'), end: dayIso(td, '11:00'), tone: 'warning', showAs: 'tentative', joinUrl: 'https://example.com/reunion/delta' },
      { id: 'e12', title: 'Almuerzo', start: dayIso(td, '13:00'), end: dayIso(td, '14:00'), tone: 'neutral', showAs: 'free', private: true },
      { id: 'e13', title: 'Visita a Norte Labs', start: dayIso(td, '15:00'), end: dayIso(td, '17:00'), tone: 'info', showAs: 'elsewhere', location: 'Av. Primavera 1050, Lima' },
      { id: 'e11', title: 'Formación interna', start: dayIso(dd(-2), '14:00'), end: dayIso(dd(-2), '16:00'), tone: 'info', category: 'Formación' },
      { id: 'e1', title: 'Demo con Norte Labs', start: dayIso(dd(1), '10:00'), end: dayIso(dd(1), '11:00'), tone: 'accent', joinUrl: 'https://example.com/reunion/demo', organizer: 'Ana Torres', attendees: ['Ana Torres', 'Eva Sol'] },
      { id: 'e4', title: 'Revisión de precios', start: dayIso(dd(1), '15:30'), end: dayIso(dd(1), '16:30'), tone: 'warning', cancelled: true },
      { id: 'e5', title: '1:1 con Luis', start: dayIso(dd(-4), '11:30'), end: dayIso(dd(-4), '12:00'), tone: 'neutral', recurrence: 'weekly' },
      { id: 'e6', title: 'Webinar de producto', start: dayIso(dd(2), '17:00'), end: dayIso(dd(2), '18:00'), tone: 'success', joinUrl: 'https://example.com/webinar' },
      { id: 'e3', title: 'Vacaciones de Marta', start: dayIso(dd(3)), end: dayIso(dd(5)), tone: 'info', showAs: 'oof' },
      { id: 'e2', title: 'Cierre de mes', start: dayIso(28), tone: 'danger' },
      { id: 'e7', title: 'Renovación Pampa Foods', start: dayIso(20, '11:00'), end: dayIso(20, '12:00'), tone: 'success' }
    ];
    var cal = $('#calendar');
    var newId = 100;
    var createModal = $('#cal-create');
    var calForm = $('#cal-form');
    var editing = null;
    calForm.people = [
      { value: 'ana.torres@sami.example', label: 'Ana Torres', sub: 'Ventas · ana.torres@sami.example' },
      { value: 'luis.perez@sami.example', label: 'Luis Pérez', sub: 'Ventas · luis.perez@sami.example' },
      { value: 'marta.gil@sami.example', label: 'Marta Gil', sub: 'Producto · marta.gil@sami.example' },
      { value: 'ivan.ruiz@sami.example', label: 'Iván Ruiz', sub: 'Soporte · ivan.ruiz@sami.example' },
      { value: 'eva.sol@sami.example', label: 'Eva Sol', sub: 'Finanzas · eva.sol@sami.example' },
      { value: 'lucia.ramos@nortelabs.example', label: 'Lucía Ramos', sub: 'Norte Labs · lucia.ramos@nortelabs.example' }
    ];
    function openForm(ev) {
      editing = ev.id || null;
      createModal.heading = editing ? 'Editar reunión' : 'Nueva reunión';
      createModal.icon = editing ? 'pencil' : 'calendar-plus';
      $('#cal-create-ok').label = editing ? 'Guardar cambios' : 'Enviar invitación';
      calForm.value = Object.assign({}, ev);
      createModal.open = true;
    }
    function createAt(start, end) { openForm({ start: start, end: end, organizer: 'Ana Torres', attendees: ['Ana Torres'] }); }
    $('#cal-create-ok').addEventListener('click', function () { calForm.submit(); });
    calForm.addEventListener('samiSubmit', function (e) {
      var ev = e.detail;
      if (ev.online && !ev.joinUrl) ev.joinUrl = 'https://example.com/reunion/' + ev.id;
      if (editing) cal.events = cal.events.map(function (x) { return x.id === editing ? ev : x; });
      else cal.events = cal.events.concat([Object.assign({ id: 'n' + (newId++) }, ev)]);
      createModal.open = false;
      if (window.samiToast) window.samiToast.success(editing ? 'Cambios guardados en «' + ev.title + '»' : 'Invitación enviada: «' + ev.title + '»');
    });
    $('#cal-create-cancel').addEventListener('click', function () { createModal.open = false; });
    cal.addEventListener('samiRangeSelect', function (e) { createAt(e.detail.start, e.detail.end); });
    cal.addEventListener('samiEventOpen', function (e) {
      var id = e.detail.seriesId || e.detail.id;
      var orig = cal.events.filter(function (x) { return x.id === id; })[0];
      if (orig) openForm(orig);
    });
    cal.addEventListener('samiEventChange', function (e) {
      // Ejemplo de regla de negocio: nada antes de las 7:00
      if (e.detail.start.slice(11, 13) < '07' && e.detail.start.length > 10) {
        e.preventDefault();
        if (window.samiToast) window.samiToast.warning('No se pueden programar reuniones antes de las 7:00');
      }
    });
    $('#cal-new').addEventListener('click', function () {
      var d = new Date(); d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
      var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
      var s0 = iso(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      var e0 = new Date(d.getTime() + 30 * 60000);
      createAt(s0, iso(e0) + 'T' + pad(e0.getHours()) + ':' + pad(e0.getMinutes()));
    });

    var months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
    $('#ch-pie').data = { labels: ['Orgánico', 'Pago', 'Referidos', 'Correo', 'Redes'], series: [{ name: 'Visitas', values: [4200, 2600, 1500, 900, 700] }] };
    $('#ch-hbar').data = { labels: ['Lima Metropolitana', 'Arequipa', 'La Libertad', 'Piura', 'Cusco'], series: [{ name: 'Ingresos', values: [184000, 62000, 48000, 31000, 27000] }] };
    $('#ch-scatter').data = { labels: [], series: [
      { name: 'Plan Pro', points: [[12, 4], [25, 7], [31, 6], [44, 11], [52, 9], [60, 14]] },
      { name: 'Plan Empresa', points: [[80, 12], [96, 18], [120, 15], [140, 22], [165, 19]] }
    ] };
    $('#ch-gauge').data = { labels: ['Cuota'], series: [{ name: 'Cuota', values: [72] }] };
    $('#ch-radar').data = { labels: ['Precio', 'Calidad', 'Plazo', 'Soporte', 'Integración', 'Seguridad'], series: [
      { name: 'Proveedor A', values: [8, 6, 7, 9, 5, 8] },
      { name: 'Proveedor B', values: [6, 9, 5, 6, 8, 7] }
    ] };
    var hours = ['8h', '10h', '12h', '14h', '16h', '18h'];
    $('#ch-heat').data = { labels: hours, series: [
      { name: 'Lun', values: [12, 28, 35, 30, 22, 9] },
      { name: 'Mar', values: [10, 25, 31, 33, 20, 8] },
      { name: 'Mié', values: [14, 30, 38, 29, 24, 11] },
      { name: 'Jue', values: [9, 22, 27, 26, 18, 7] },
      { name: 'Vie', values: [8, 18, 24, 21, 15, null] }
    ] };
    $('#ch-polar').data = { labels: ['Web', 'App', 'Tienda física', 'Teléfono', 'Marketplace'], series: [{ name: 'Pedidos', values: [420, 310, 180, 60, 140] }] };
    $('#ch-combo').data = { labels: months, series: [
      { name: 'Ingresos', values: [42000, 46500, 44800, 51200, 55900, 61000] },
      { name: 'Gastos', values: [31000, 33800, 32100, 35400, 37900, 40200] },
      { name: 'Margen', values: [11000, 12700, 12700, 15800, 18000, 20800], type: 'line' }
    ] };
    $('#full-chart').data = { labels: months, series: [{ name: 'Ingresos', values: [42000, 46500, 44800, 51200, 55900, 61000] }, { name: 'Año anterior', values: [38000, 40100, 41500, 43900, 45200, 48800], comparison: true }] };

    $('#table').columns = [
      { key: 'name', label: 'Cliente', type: 'user', sortable: true },
      { key: 'plan', label: 'Plan', type: 'badge', tones: { Pro: 'accent', Empresa: 'success', Básico: 'neutral' } },
      { key: 'mrr', label: 'MRR', type: 'currency', sortable: true },
      { key: 'delta', label: 'Variación', type: 'delta' }
    ];
    $('#table').rows = [
      { id: 1, name: { name: 'Norte Labs', sub: 'Lima' }, plan: 'Empresa', mrr: 4200, delta: 8.2 },
      { id: 2, name: { name: 'Río Café', sub: 'Cusco' }, plan: 'Básico', mrr: 240, delta: -2.1 },
      { id: 3, name: { name: 'Delta SAC', sub: 'Arequipa' }, plan: 'Pro', mrr: 960, delta: 0 },
      { id: 4, name: { name: 'Grupo Andino', sub: 'Trujillo' }, plan: 'Empresa', mrr: 3200, delta: 12.4 },
      { id: 5, name: { name: 'Vértice Studio', sub: 'Piura' }, plan: 'Pro', mrr: 520, delta: 3.3 },
      { id: 6, name: { name: 'Pampa Foods', sub: 'Ica' }, plan: 'Pro', mrr: 1280, delta: -0.8 }
    ];

    $('#table-edit').columns = [
      { key: 'name', label: 'Proveedor', editable: 'text' },
      { key: 'cost', label: 'Costo', type: 'currency', editable: 'number' },
      { key: 'days', label: 'Plazo (días)', type: 'number', editable: 'number' },
      { key: 'state', label: 'Estado', type: 'badge', tones: { Activo: 'success', 'En revisión': 'warning', Pausado: 'neutral' }, editable: 'select', options: ['Activo', 'En revisión', 'Pausado'] }
    ];
    $('#table-edit').rows = [
      { id: 1, name: 'Andes Textil', cost: 12.4, days: 7, state: 'Activo' },
      { id: 2, name: 'Pacífico Pack', cost: 3.9, days: 3, state: 'En revisión' },
      { id: 3, name: 'Selva Viva', cost: 8, days: 12, state: 'Activo' },
      { id: 4, name: 'Puerto Claro', cost: 21.5, days: 15, state: 'Pausado' }
    ];
    $('#table-edit').addEventListener('samiCellEdit', function (ev) {
      if (window.samiToast) window.samiToast.success('Guardado', { description: ev.detail.row.name + ': ' + ev.detail.key + ' → ' + ev.detail.value });
    });
    var states = ['Entregado', 'En camino', 'Preparando', 'Entregado', 'Devuelto'];
    var orders = function (from, n) {
      return Array.from({ length: n }, function (_, i) {
        var k = from + i;
        return { id: k + 1, code: '#' + (4800 + k), total: 20 + ((k * 37) % 180), state: states[k % states.length] };
      });
    };
    var inf = $('#table-inf');
    inf.columns = [
      { key: 'code', label: 'Pedido' },
      { key: 'total', label: 'Total', type: 'currency', sortable: true },
      { key: 'state', label: 'Estado', type: 'badge', tones: { Entregado: 'success', 'En camino': 'info', Preparando: 'warning', Devuelto: 'neutral' } }
    ];
    var loaded = orders(0, 24);
    inf.rows = loaded;
    inf.hasMore = true;
    inf.addEventListener('samiLoadMore', function () {
      // simula el servidor: 3 páginas más y se acaba
      setTimeout(function () {
        loaded = loaded.concat(orders(loaded.length, 16));
        inf.hasMore = loaded.length < 72;
        inf.rows = loaded;
      }, 700);
    });

    // ---- Reproductor: el vídeo se carga como Blob (los servidores simples no admiten saltos por rangos)
    var gv = $('#sami-gallery-video');
    gv.chapters = [
      { time: 0, label: 'Introducción' },
      { time: 8, label: 'Elige el gráfico' },
      { time: 18, label: 'Color con intención' },
      { time: 28, label: 'Publica y comparte' },
      { time: 36, label: 'Resumen' }
    ];
    fetch('media/curso-paneles.webm')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { gv.src = URL.createObjectURL(b); })
      .catch(function () { gv.src = 'media/curso-paneles.webm'; });

    // Audio de 12 s sintetizado (WAV mono, 22 050 Hz)
    function galleryWav() {
      var SR = 22050, DUR = 12, n = SR * DUR, out = new Float32Array(n);
      var prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
      function tone(t0, d, m, amp, dec) {
        var s0 = Math.floor(t0 * SR), len = Math.floor(d * SR), w = (2 * Math.PI * 440 * Math.pow(2, (m - 69) / 12)) / SR;
        for (var i = 0; i < len && s0 + i < n; i++) out[s0 + i] += amp * Math.min(1, i / (0.01 * SR)) * Math.exp((-dec * i) / SR) * Math.sin(w * i);
      }
      for (var b = 0; b < 6; b++) {
        var ch = prog[b % 4], t0 = b * 2;
        for (var c = 0; c < 3; c++) tone(t0, 2.2, ch[c], 0.05, 0.6);
        for (var s = 0; s < 8; s++) tone(t0 + s * 0.25, 0.3, ch[s % 3] + 12, 0.08, 6);
        tone(t0, 1, ch[0] - 12, 0.16, 2);
        tone(t0 + 1, 1, ch[0] - 12, 0.12, 2);
      }
      var v = new DataView(new ArrayBuffer(44 + n * 2));
      function str(o, x) { for (var i = 0; i < x.length; i++) v.setUint8(o + i, x.charCodeAt(i)); }
      str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true);
      v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true);
      v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
      for (var k = 0; k < n; k++) {
        var fade = Math.min(1, k / SR, (n - k) / SR);
        v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, out[k] * fade)) * 32767, true);
      }
      return URL.createObjectURL(new Blob([v], { type: 'audio/wav' }));
    }
    $('#sami-gallery-audio').artwork = 'img/evento.svg';
    $('#sami-gallery-audio').src = galleryWav();

    // ---- Antes y después: la versión «retocada» se genera con filtros de canvas
    (function () {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas');
        c.width = 1200; c.height = 800;
        var g = c.getContext('2d');
        g.filter = 'saturate(1.5) contrast(1.12) brightness(1.06)';
        g.drawImage(img, 0, 0, 1200, 800);
        $('#sami-gallery-compare').afterSrc = c.toDataURL('image/jpeg', 0.86);
      };
      img.src = 'img/tienda.svg';
    })();

    // ---- Recorte → galería con zoom
    var zoomImgs = ['producto', 'tienda', 'almacen', 'oficina'].map(function (n, i) {
      return { src: 'img/' + n + '.svg', alt: ['Producto', 'Tienda', 'Almacén', 'Oficina'][i] };
    });
    $('#sami-gallery-zoom').images = zoomImgs;
    $('#sami-gallery-crop-use').addEventListener('click', function () {
      var crop = $('#sami-gallery-crop');
      crop.toDataURL('image/jpeg', 0.88).then(function (url) {
        if (!url) return;
        return crop.getCropArea().then(function (a) {
          zoomImgs = zoomImgs.concat([{ src: url, alt: 'Recorte ' + (zoomImgs.length - 3) }]);
          var z = $('#sami-gallery-zoom');
          z.images = zoomImgs;
          z.index = zoomImgs.length - 1;
          $('#sami-gallery-crop-info').textContent = 'Añadido: ' + Math.round(a.width) + ' × ' + Math.round(a.height) + ' px del original.';
        });
      });
    });

    // ---- Exportar
    var chRows = [
      { canal: 'Tienda online', pedidos: 412, ventas: 19240.5, margen: 31.2 },
      { canal: 'Tienda física', pedidos: 268, ventas: 14810, margen: 27.5 },
      { canal: 'Marketplace', pedidos: 133, ventas: 6420.9, margen: 18.4 },
      { canal: 'Mayoristas', pedidos: 21, ventas: 7728.6, margen: 12.9 }
    ];
    var chCols = [
      { key: 'canal', label: 'Canal' },
      { key: 'pedidos', label: 'Pedidos', type: 'integer', total: 'sum' },
      { key: 'ventas', label: 'Ventas', type: 'currency', total: 'sum' },
      { key: 'margen', label: 'Margen', type: 'percent', total: 'avg' }
    ];
    ['#sami-gallery-export', '#sami-gallery-export-icon'].forEach(function (s) { $(s).columns = chCols; $(s).rows = chRows; });

    // ---- Comprobante
    var inv = $('#sami-gallery-invoice');
    inv.issuer = { name: 'NORTE LABS S.A.C.', idType: 'RUC', id: '20999000123', address: 'Jr. Los Cedros 450, oficina 302, Lima', phone: '(01) 555 0123', email: 'facturacion@nortelabs.example' };
    inv.customer = { name: 'ALTIPLANO FOODS S.A.', idType: 'RUC', id: '20999000781', address: 'Av. Ejército 1020, Arequipa' };
    inv.items = [
      { code: 'LIC-BUS', description: 'Licencia SAMI Business (mensual, por usuario)', quantity: 5, unit: 'UND', price: 94.4 },
      { code: 'CAP-4H', description: 'Capacitación en línea (4 horas)', quantity: 1, unit: 'SERV', price: 354 }
    ];
    inv.issueDate = '2026-12-10';
    inv.paymentTerms = 'Contado';
    inv.qrValue = '20999000123|01|F001|128|125.10|826.00|2026-12-10|6|20999000781';
    inv.hash = 'Q2x1ZGUgZGUgZWplbXBsbw==';
    inv.legend = 'Representación impresa de la factura electrónica (datos de ejemplo).';
    var fmt = $('#sami-gallery-inv-format');
    fmt.options = [{ value: 'a4', label: 'A4' }, { value: 'ticket', label: 'Ticket 80 mm' }];
    fmt.value = 'a4';
    fmt.addEventListener('samiChange', function (e) { inv.format = e.detail; });
    $('#sami-gallery-inv-void').addEventListener('samiChange', function (e) { inv.status = e.detail ? 'void' : ''; });

    // ---- Área ordenable
    var arrs = ['#sami-gallery-arr-a', '#sami-gallery-arr-b'].map(function (x) { return $(x); });
    $('#sami-gallery-arr-edit').addEventListener('samiChange', function (e) { var on = e.target.checked; arrs.forEach(function (a) { a.editing = on; }); });
    $('#sami-gallery-arr-reset').addEventListener('click', function () { arrs.forEach(function (a) { a.reset(); }); });

    // ---- Alertas modales
    [['#sami-gallery-ad-ok', 'Éxito'], ['#sami-gallery-ad-ask', 'Pregunta'], ['#sami-gallery-ad-del', 'Eliminar']].forEach(function (x) {
      $(x[0]).addEventListener('click', function () {
        $(x[0] + '-d').show().then(function (ok) { $('#sami-gallery-ad-out').textContent = x[1] + ': ' + (ok ? 'confirmó' : 'canceló'); });
      });
    });

    // ---- Recorridos
    $('#sami-gallery-tour-a').steps = [{ target: '#sami-gallery-tour-new', title: 'Presentamos Mi viaje', text: 'Guarda lugares y servicios, ordénalos por día y paga como prefieras.', image: 'img/viajes/kayak.svg', imageAlt: '', actionLabel: 'Abrir' }];
    $('#sami-gallery-tour-b').steps = [
      { target: '#sami-gallery-title-banner', title: 'Banners', text: 'Avisos de página en seis tonos.' },
      { target: '#sami-gallery-title-adlg', title: 'Alertas modales', text: 'Para confirmar o avisar de algo importante.' },
      { title: 'Listo', text: 'Sin destino, el popover aparece centrado.' }
    ];
    $('#sami-gallery-tour-new').addEventListener('click', function () { $('#sami-gallery-tour-a').start(); });
    $('#sami-gallery-tour-steps').addEventListener('click', function () { $('#sami-gallery-tour-b').start(); });

    // ---- Viajes
    $('#sami-gallery-sbar-dest').suggestions = ['Cusco', 'Arequipa', 'Paracas', 'Puno', 'Iquitos'].map(function (d) { return { value: d, label: d, description: 'Perú', icon: 'map-pin' }; });
    $('#sami-gallery-sbar').addEventListener('samiSearch', function (e) { $('#sami-gallery-sbar-out').textContent = 'Buscar: ' + [e.detail.destinoText, e.detail.fechasText, e.detail.viajerosText].filter(Boolean).join(' · '); });
    var fares = {};
    var t0 = new Date();
    for (var k = 0; k < 70; k++) {
      var dd = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + k);
      var key = dd.getFullYear() + '-' + ('0' + (dd.getMonth() + 1)).slice(-2) + '-' + ('0' + dd.getDate()).slice(-2);
      fares[key] = Math.round(180 * (dd.getDay() === 5 || dd.getDay() === 6 ? 1.25 : 1) * (1 + 0.12 * Math.sin(k / 4)));
    }
    $('#sami-gallery-rcal').prices = fares;
    $('#sami-gallery-rcal').addEventListener('samiChange', function (e) { $('#sami-gallery-rcal-out').textContent = e.detail.end ? (e.detail.nights + ' noches: ' + e.detail.start + ' → ' + e.detail.end) : (e.detail.start ? 'Llegada: ' + e.detail.start : ''); });
    var facetOpts = [{ value: 'hotel', label: 'Hotel', count: 42 }, { value: 'hostal', label: 'Hostal', count: 31 }, { value: 'casa', label: 'Casa entera', count: 18 }, { value: 'lodge', label: 'Lodge', count: 9 }];
    $('#sami-gallery-facet-in').options = facetOpts;
    $('#sami-gallery-facet').options = [{ value: 'wifi', label: 'Wifi', count: 88 }, { value: 'desayuno', label: 'Desayuno', count: 61 }, { value: 'parking', label: 'Estacionamiento', count: 40 }, { value: 'piscina', label: 'Piscina', count: 12 }, { value: 'mascotas', label: 'Mascotas', count: 7 }, { value: 'gimnasio', label: 'Gimnasio', count: 3 }];
    $('#sami-gallery-fp-price').addEventListener('samiApply', function () {
      var v = $('#sami-gallery-fp-range').value; v = typeof v === 'string' ? JSON.parse(v) : v;
      var pill = $('#sami-gallery-fp-price'); pill.active = v[0] > 0 || v[1] < 500; pill.summary = pill.active ? 'S/ ' + v[0] + ' – S/ ' + v[1] : '';
    });
    $('#sami-gallery-fp-price').addEventListener('samiClear', function () { $('#sami-gallery-fp-range').value = [0, 500]; $('#sami-gallery-fp-price').active = false; $('#sami-gallery-fp-price').summary = ''; });
    $('#sami-gallery-fp-type').addEventListener('samiApply', function () { var n = [].concat($('#sami-gallery-facet-in').value || []).length; $('#sami-gallery-fp-type').count = n; $('#sami-gallery-fp-type').active = n > 0; });
    $('#sami-gallery-fp-type').addEventListener('samiClear', function () { $('#sami-gallery-facet-in').clear(); $('#sami-gallery-fp-type').count = 0; $('#sami-gallery-fp-type').active = false; });
    var lcImgs = { 'sami-gallery-lc-1': ['habitacion', 'ruinas', 'comida'], 'sami-gallery-lc-2': ['ruinas', 'montana'], 'sami-gallery-lc-3': ['lago'], 'sami-gallery-lc-4': ['playa', 'habitacion', 'desierto'] };
    Object.keys(lcImgs).forEach(function (id) { $('#' + id).images = lcImgs[id].map(function (n, i) { return { src: 'img/viajes/' + n + '.svg', alt: 'Foto ' + (i + 1) }; }); });
    $('#sami-gallery-lc-1').meta = [{ icon: 'users', label: '2 huéspedes' }, { icon: 'wifi', label: 'Wifi' }];
    $('#sami-gallery-lc-1').tags = ['Cancelación gratis'];
    $('#sami-gallery-rbd').categories = [{ label: 'Limpieza', value: 4.9, icon: 'sparkles' }, { label: 'Ubicación', value: 4.7, icon: 'map-pin' }, { label: 'Comunicación', value: 5, icon: 'message-square' }, { label: 'Calidad-precio', value: 4.6, icon: 'tag' }];
    $('#sami-gallery-pbd').lines = [
      { label: 'S/ 180 × 3 noches', amount: 540 },
      { label: 'Descuento por 3 noches o más', amount: -43, tone: 'discount', icon: 'tag' },
      { label: 'Tarifa de servicio', amount: 32, hint: 'Ayuda a operar la plataforma' }
    ];
    $('#sami-gallery-pbd').total = 529;
    $('#sami-gallery-guests').rows = [
      { key: 'adults', label: 'Adultos', description: '13 años o más', min: 1, max: 8, one: 'adulto', other: 'adultos' },
      { key: 'children', label: 'Niños', description: 'De 2 a 12 años', min: 0, max: 6, one: 'niño', other: 'niños' },
      { key: 'pets', label: 'Mascotas', description: '¿Traerás a un animal de servicio?', min: 0, max: 2, one: 'mascota', other: 'mascotas' }
    ];
    $('#sami-gallery-guests').value = { adults: 2 };
    var loc = { countries: [{ value: 'PE', label: 'Perú', hint: 'PE' }, { value: 'CL', label: 'Chile', hint: 'CL' }, { value: 'MX', label: 'México', hint: 'MX' }], languages: [{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }], currencies: [{ value: 'PEN', label: 'Sol peruano', hint: 'S/' }, { value: 'USD', label: 'Dólar', hint: 'US$' }] };
    ['#sami-gallery-locale', '#sami-gallery-locale-c'].forEach(function (x) { var el = $(x); el.countries = loc.countries; el.languages = loc.languages; el.currencies = loc.currencies; el.value = { country: 'PE', language: 'es', currency: 'PEN' }; });
    var cats = [{ value: 'alojamiento', label: 'Alojamiento', icon: 'bed' }, { value: 'tours', label: 'Tours', icon: 'compass' }, { value: 'gastronomia', label: 'Gastronomía', icon: 'utensils' }, { value: 'aventura', label: 'Aventura', icon: 'mountain' }, { value: 'playas', label: 'Playas', icon: 'waves' }, { value: 'cultura', label: 'Cultura', icon: 'landmark' }, { value: 'naturaleza', label: 'Naturaleza', icon: 'tree-pine' }, { value: 'transporte', label: 'Transporte', icon: 'bus' }];
    $('#sami-gallery-catnav').items = cats;
    $('#sami-gallery-catnav-tabs').items = cats;
    $('#sami-gallery-amen').items = [
      { label: 'Wifi', icon: 'wifi', group: 'Conectividad' }, { label: 'Desayuno incluido', icon: 'coffee', group: 'Comidas' }, { label: 'Cocina', icon: 'utensils', group: 'Comidas' },
      { label: 'Estacionamiento gratuito', icon: 'square-parking', group: 'Servicios' }, { label: 'Agua caliente', icon: 'bath', group: 'Baño' }, { label: 'Televisor', icon: 'tv', group: 'Entretenimiento' },
      { label: 'Calefacción', icon: 'flame', group: 'Clima' }, { label: 'Aire acondicionado', icon: 'snowflake', available: false }, { label: 'Se admiten mascotas', icon: 'paw-print', available: false }
    ];
    $('#sami-gallery-itin').days = [
      { title: 'Llegada a Cusco', date: '2027-01-14', items: [{ id: 'h', title: 'Hostal Sol de Piedra', image: 'img/viajes/habitacion.svg', time: '14:00', meta: '3 noches', kind: 'booking', status: 'confirmed' }] },
      { title: 'Valle y terrazas', date: '2027-01-15', items: [{ id: 't', title: 'Tour Valle Escondido', image: 'img/viajes/ruinas.svg', time: '07:30', kind: 'service', status: 'pending' }, { id: 'p', title: 'Terrazas de piedra', image: 'img/viajes/montana.svg', kind: 'place' }] },
      { title: 'Día libre', date: '2027-01-16', items: [] }
    ];

    $('#lightbox').images = [
      { src: 'img/oficina.svg', alt: 'Oficina', caption: 'Sede central, piso 4' },
      { src: 'img/equipo.svg', alt: 'Equipo', caption: 'Equipo de producto' },
      { src: 'img/evento.svg', alt: 'Evento', caption: 'Lanzamiento de la versión 3' },
      { src: 'img/producto.svg', alt: 'Producto' },
      { src: 'img/almacen.svg', alt: 'Almacén', caption: 'Centro de distribución' },
      { src: 'img/tienda.svg', alt: 'Tienda', caption: 'Tienda de Miraflores' }
    ];
    $('#lightbox-album').images = ['evento', 'equipo', 'producto', 'oficina', 'tienda', 'almacen'].map(function (n, i) {
      return { src: 'img/' + n + '.svg', alt: 'Foto ' + (i + 1) + ' del encuentro anual' };
    });
    $('#card-people').items = ['Ana Torres', 'Luis Pérez', 'Marta Gil', 'Iván Ruiz', 'Eva Sol'].map(function (n) { return { name: n }; });
    $('#card-invoices').items = [
      { id: 'i1', label: 'F-0193 · Norte Labs', meta: 'S/ 1.240', badge: 'Pagada', badgeTone: 'success' },
      { id: 'i2', label: 'F-0192 · Delta SAC', meta: 'S/ 960', badge: 'Pendiente', badgeTone: 'warning' },
      { id: 'i3', label: 'F-0191 · Río Café', meta: 'S/ 240', badge: 'Vencida', badgeTone: 'danger' }
    ];

    var t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0);
    var at = function (min) { return new Date(t0.getTime() + min * 60000).toISOString(); };
    $('#chat').messages = [
      { id: 'm1', author: 'Lucía Ramos', text: 'Hola Ana, ¿pudiste revisar la propuesta de Grupo Andino?', time: at(-1440) },
      { id: 'm2', author: 'Ana Torres', text: 'Sí, ajusté el descuento al 12 %.', time: at(-1430), mine: true, status: 'read' },
      { id: 'm3', author: 'Lucía Ramos', text: 'Perfecto. Hoy les envío la versión final.', time: at(0) },
      { id: 'm4', author: 'Lucía Ramos', text: '¿Agendamos la demo para el jueves?', time: at(1) }
    ];

    $('#bnav').items = [
      { label: 'Inicio', icon: 'home', href: '#/inicio' },
      { label: 'Informes', icon: 'bar-chart', href: '#/informes' },
      { label: 'Mensajes', icon: 'mail', href: '#/mensajes', badge: 4 },
      { label: 'Perfil', icon: 'user', href: '#/perfil' }
    ];
    $('#bnav').addEventListener('samiNavigate', function (e) { e.preventDefault(); $('#bnav').active = e.detail.href; });


    /* ---- Navegación, modales, listas, mapa ---- */
    $('#navbar').items = [
      { label: 'Producto', children: [
        { label: 'Paneles', href: '#', description: 'Métricas en tiempo real', icon: 'layout-grid' },
        { label: 'Informes', href: '#', description: 'PDF programados', icon: 'file-text' },
        { label: 'Alertas', href: '#', description: 'Avisos por umbral', icon: 'bell' }
      ] },
      { label: 'Precios', href: '#', current: true },
      { label: 'Clientes', href: '#' },
      { label: 'Ayuda', href: '#' }
    ];
    $('#navo').items = [
      { id: 'resumen', label: 'Resumen', icon: 'layout-grid' },
      { id: 'tareas', label: 'Tareas', count: 12 },
      { id: 'archivos', label: 'Archivos', count: 4 },
      { id: 'calendario', label: 'Calendario' },
      { id: 'informes', label: 'Informes' },
      { id: 'miembros', label: 'Miembros' },
      { id: 'integraciones', label: 'Integraciones' },
      { id: 'ajustes', label: 'Ajustes', keep: true }
    ];
    $('#navo-pill').items = ['Todos', 'Abiertos', 'Ganados', 'Perdidos', 'En pausa', 'Archivados', 'Con riesgo'].map(function (l) { return { id: l === 'Todos' ? 'todos' : l.toLowerCase(), label: l }; });
    ['#navo', '#navo-pill'].forEach(function (id) { $(id).addEventListener('samiSelect', function (e) { $(id).value = e.detail.id; }); });

    ['sm', 'lg', '2xl', 'persist'].forEach(function (k) {
      var m = $('#modal-' + k);
      $('#m-' + k).addEventListener('click', function () { m.open = true; });
      m.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { m.open = false; }); });
    });
    $('#modal-persist').addEventListener('samiRequestClose', function (e) {
      if (!window.confirm('Hay cambios sin guardar. ¿Cerrar igualmente?')) e.preventDefault();
    });
    $('#modal-chart').data = { labels: months, series: [{ name: 'MRR', values: [3600, 3700, 3900, 3950, 4100, 4200] }] };
    $('#modal-list').items = [
      { id: 'f1', label: 'F-0193', description: 'Pagada', meta: 'S/ 1.240,00', badge: 'Pagada', badgeTone: 'success' },
      { id: 'f2', label: 'F-0188', description: 'Vence en 5 días', meta: 'S/ 1.240,00', badge: 'Pendiente', badgeTone: 'warning' },
      { id: 'f3', label: 'F-0181', meta: 'S/ 1.100,00', badge: 'Pagada', badgeTone: 'success' }
    ];
    $('#m-confirm').addEventListener('click', function () {
      window.samiConfirm({ title: '¿Eliminar «Ingresos 2026»?', message: 'Se borrarán 14 informes y sus programaciones. No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' }).then(function (ok) {
        if (ok && window.samiToast) window.samiToast.success('Proyecto eliminado');
      });
    });
    $('#m-alert').addEventListener('click', function () {
      window.samiAlert({ title: 'Mantenimiento programado', message: 'El domingo de 02:00 a 03:00 los informes no se actualizarán.' });
    });

    $('#lg-action').items = [
      { id: 'l1', label: 'Lucía Ramos', description: '¿Agendamos la demo para el jueves?', avatar: 'Lucía Ramos', meta: '09:41', badge: '2', badgeTone: 'accent' },
      { id: 'l2', label: 'Equipo de facturación', description: 'Factura F-0193 enviada', icon: 'file-text', meta: 'Ayer' },
      { id: 'l3', label: 'Grupo Andino', description: 'Firma del contrato pendiente', avatar: 'Grupo Andino', meta: 'Lun' }
    ];
    $('#lg-single').items = [
      { id: 'basico', label: 'Básico', description: 'Hasta 3 usuarios', meta: 'S/ 0' },
      { id: 'pro', label: 'Pro', description: 'Hasta 20 usuarios', meta: 'S/ 89 / mes' },
      { id: 'empresa', label: 'Empresa', description: 'Usuarios ilimitados y SSO', meta: 'A medida' }
    ];

    $('#map').markers = [
      { id: 'hq', lat: -12.0931, lng: -77.0465, label: 'Sede central', description: 'San Isidro · 120 personas', tone: 'accent', text: 'HQ', href: '#' },
      { id: 'alm', lat: -12.0566, lng: -77.1181, label: 'Almacén Callao', description: 'Stock sincronizado cada 5 minutos', tone: 'info' },
      { id: 'sur', lat: -12.1467, lng: -77.0213, label: 'Oficina Barranco', description: 'Soporte y éxito de clientes', tone: 'success' },
      { id: 'este', lat: -12.0717, lng: -76.9520, label: 'Centro Ate', description: 'Capacidad al 92 %', tone: 'warning' }
    ];
    $('#map').addEventListener('samiMarkerClick', function (e) { if (window.samiToast) window.samiToast.info(e.detail.label); });
    $('#map-style').options = [{ value: 'standard', label: 'Estándar' }, { value: 'gray', label: 'Gris' }, { value: 'muted', label: 'Suave' }];
    $('#map-style').value = 'standard';
    $('#map-style').addEventListener('samiChange', function (e) { $('#map').mapStyle = e.detail; });

    // Ruta: Vía Expresa de norte a sur (trazado aproximado); el último tramo, previsto
    var via = [[-12.0566, -77.0337], [-12.0655, -77.0333], [-12.0760, -77.0322], [-12.0858, -77.0310], [-12.0951, -77.0296], [-12.1046, -77.0281], [-12.1132, -77.0268]];
    var tail = [[-12.1132, -77.0268], [-12.1226, -77.0252], [-12.1330, -77.0236], [-12.1440, -77.0214]];
    $('#map-route').shapes = [
      { id: 'r1', type: 'line', points: via, label: 'Ruta de hoy', description: 'Almacén Centro → Norte Labs', tone: 'accent' },
      { id: 'r2', type: 'line', points: tail, label: 'Tramo previsto', description: 'Norte Labs → Río Café', tone: 'accent', dashed: true }
    ];
    $('#map-route').markers = [
      { id: 's1', lat: -12.0566, lng: -77.0337, label: 'Almacén Centro', description: 'Salida 8:00', text: '1', tone: 'neutral' },
      { id: 's2', lat: -12.0858, lng: -77.0310, label: 'Delta SAC', description: 'Llegada 8:25 · 2 cajas', text: '2' },
      { id: 's3', lat: -12.1132, lng: -77.0268, label: 'Norte Labs', description: 'Llegada 8:50 · firma', text: '3' },
      { id: 's4', lat: -12.1440, lng: -77.0214, label: 'Río Café', description: 'Llegada prevista 9:15', text: '4', tone: 'success' }
    ];

    // Zonas: polígonos aproximados y un radio alrededor de la tienda
    $('#map-zones').shapes = [
      { id: 'z1', type: 'polygon', label: 'Mismo día', description: 'San Isidro y Miraflores', tone: 'success', points: [[-12.0850, -77.0560], [-12.0870, -77.0180], [-12.1300, -77.0150], [-12.1330, -77.0420], [-12.1100, -77.0600]] },
      { id: 'z2', type: 'polygon', label: '24 h', description: 'Surco y San Borja', tone: 'warning', dashed: true, points: [[-12.0870, -77.0180], [-12.0820, -76.9800], [-12.1350, -76.9750], [-12.1300, -77.0150]] },
      { id: 'z3', type: 'circle', center: [-12.1211, -77.0297], radius: 2500, label: 'Tienda Miraflores', description: 'Recojo y devoluciones', tone: 'accent' }
    ];
    $('#map-zones').markers = [{ id: 'tienda', lat: -12.1211, lng: -77.0297, label: 'Tienda Miraflores', description: 'Av. Larco 450', tone: 'accent' }];

    // Elegir ubicación: un clic pone el pin (arrastrable); los campos muestran las coordenadas
    var pick = $('#map-pick');
    function showPick(m) {
      $('#map-pick-lat').value = m ? m.lat.toFixed(5) : '';
      $('#map-pick-lng').value = m ? m.lng.toFixed(5) : '';
      $('#map-pick-clear').disabled = !m;
    }
    pick.addEventListener('samiMapClick', function (e) {
      var m = { id: 'pin', lat: e.detail.lat, lng: e.detail.lng, label: 'Punto de entrega', draggable: true, tone: 'danger' };
      pick.markers = [m];
      showPick(m);
    });
    pick.addEventListener('samiMarkerMove', function (e) { showPick(e.detail); });
    pick.addEventListener('samiMarkerDrag', function (e) { showPick(e.detail); });
    // Dirección aproximada sin servicios externos (el distrito más cercano). En tu app: tu API o Nominatim.
    var districts = [['Miraflores', -12.1211, -77.0297], ['Barranco', -12.1467, -77.0213], ['San Isidro', -12.0977, -77.0365], ['Surquillo', -12.1128, -77.0167], ['Lince', -12.0833, -77.0353], ['San Borja', -12.1070, -76.9990], ['Chorrillos', -12.1689, -77.0242]];
    pick.geocoder = function (lat, lng) {
      var best = districts.slice().sort(function (a, b) { return Math.hypot(a[1] - lat, a[2] - lng) - Math.hypot(b[1] - lat, b[2] - lng); })[0];
      return new Promise(function (resolve) { setTimeout(function () { resolve(best[0] + ', Lima'); }, 300); });
    };

    // Tramos de viaje: la ruta se edita en el mapa; aquí se listan los tramos con distancia y tiempo
    var trip = $('#map-trip');
    var speeds = { walk: 5, bike: 15, car: 30 };
    $('#map-trip-mode').options = [{ value: 'walk', label: 'A pie' }, { value: 'bike', label: 'Bicicleta' }, { value: 'car', label: 'Auto' }];
    $('#map-trip-mode').value = 'car';
    trip.route = [[-12.1211, -77.0297], [-12.1300, -77.0240], [-12.1467, -77.0213], [-12.1689, -77.0242]];
    function km(m) { return m >= 1000 ? (m / 1000).toFixed(m >= 10000 ? 0 : 1).replace('.', ',') + ' km' : Math.round(m / 10) * 10 + ' m'; }
    function mins(n) { return n < 60 ? Math.max(1, n) + ' min' : Math.floor(n / 60) + ' h ' + (n % 60) + ' min'; }
    function showTrip(r) {
      var list = $('#map-trip-legs');
      list.innerHTML = '';
      r.legs.forEach(function (leg) {
        var li = document.createElement('li');
        li.innerHTML = '<span class="sami-gallery-route__num"></span><span><strong class="sami-tabular-nums"></strong><span class="sami-gallery-route__meta sami-tabular-nums"></span></span>';
        li.querySelector('.sami-gallery-route__num').textContent = leg.to;
        li.querySelector('strong').textContent = (leg.from + 1) + ' → ' + (leg.to + 1);
        li.querySelector('.sami-gallery-route__meta').textContent = km(leg.distance) + (leg.duration !== undefined ? ' · ' + mins(leg.duration) : '');
        list.appendChild(li);
      });
      $('#map-trip-total').textContent = r.legs.length ? km(r.distance) + (r.duration !== undefined ? ' · ' + mins(r.duration) : '') : '—';
      $('#map-trip-undo').disabled = !r.points.length;
      $('#map-trip-clear').disabled = !r.points.length;
      $('#map-trip-geojson').disabled = r.points.length < 2;
    }
    trip.addEventListener('samiRouteChange', function (e) { showTrip(e.detail); });
    $('#map-trip-mode').addEventListener('samiChange', function (e) {
      trip.routeSpeed = speeds[e.detail];
      trip.getRoute().then(showTrip);
    });
    $('#map-trip-undo').addEventListener('click', function () { trip.undoRoute(); });
    $('#map-trip-clear').addEventListener('click', function () { trip.clearRoute(); });
    $('#map-trip-geojson').addEventListener('click', function () {
      trip.getRoute().then(function (r) {
        var geo = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { distance_m: r.distance, duration_min: r.duration }, geometry: { type: 'LineString', coordinates: r.points.map(function (p) { return [p[1], p[0]]; }) } }] };
        window.sami.downloadText(JSON.stringify(geo, null, 2), 'ruta.geojson', 'application/geo+json');
      });
    });
    customElements.whenDefined('sami-map').then(function () { trip.getRoute().then(showTrip); });
    $('#map-pick-clear').addEventListener('click', function () { pick.markers = []; showPick(null); });
    $('#map-card').markers = [{ id: 'bar', lat: -12.1467, lng: -77.0213, label: 'Oficina Barranco', tone: 'accent' }];

    var sheet = $('#sheet');
    $('#sheet-chips').options = [{ value: '7d', label: '7 días' }, { value: '30d', label: '30 días' }, { value: '12m', label: '12 meses' }];
    $('#sheet-chips').value = '30d';
    $('#open-sheet').addEventListener('click', function () { sheet.show(); });
    $('#sheet-done').addEventListener('click', function () { sheet.close(); });
    var full = $('#full');
    $('#open-full').addEventListener('click', function () { full.open = true; });
    $('#full-close').addEventListener('click', function () { full.open = false; });

    // Barras laterales y menús
    var sideNav = [
      { items: [
        { label: 'Inicio', icon: 'home', href: '#inicio', active: true },
        { label: 'Bandeja', icon: 'inbox', href: '#bandeja', badge: 12, badgeTone: 'accent' },
        { label: 'Calendario', icon: 'calendar', href: '#calendario' }
      ] },
      { heading: 'Trabajo', items: [
        { label: 'Clientes', icon: 'users', children: [
          { label: 'Empresas', href: '#empresas' },
          { label: 'Contactos', href: '#contactos' },
          { label: 'Oportunidades', href: '#oportunidades', badge: 4 }
        ] },
        { label: 'Informes', icon: 'bar-chart', children: [
          { label: 'Ventas', href: '#ventas' },
          { label: 'Uso del producto', href: '#uso' },
          { label: 'Programados', href: '#programados' }
        ] },
        { label: 'Proyectos', icon: 'folder', href: '#proyectos', badge: 3 }
      ] },
      { heading: 'Cuenta', items: [
        { label: 'Facturación', icon: 'credit-card', href: '#facturacion' },
        { label: 'Ajustes', icon: 'settings', href: '#ajustes' },
        { label: 'Centro de ayuda', icon: 'help-circle', href: 'https://example.com/ayuda', external: true }
      ] }
    ];
    function setActive(groups, href) {
      return groups.map(function (g) {
        return { heading: g.heading, items: g.items.map(function mark(it) {
          var copy = Object.assign({}, it, { active: it.href === href });
          if (it.children) copy.children = it.children.map(mark);
          return copy;
        }) };
      });
    }
    var navs = ['#nav-dark', '#nav-light', '#nav-drawer'];
    $('#nav-dark').data = sideNav;
    $('#nav-light').data = setActive(sideNav, '#ventas');
    $('#nav-drawer').data = sideNav;
    // Barra lateral: colores (la misma navegación en las siete variantes)
    var sbHref = '#sami-gallery-title-sbcolors';
    var sbNav = [
      { items: [
        { label: 'Inicio', icon: 'home', href: sbHref, active: true },
        { label: 'Proyectos', icon: 'folder', href: sbHref, badge: 3, badgeTone: 'accent' },
        { label: 'Clientes', icon: 'users', href: sbHref }
      ] },
      { heading: 'Cuenta', collapsible: true, items: [
        { label: 'Facturación', icon: 'credit-card', href: sbHref },
        { label: 'Ajustes', icon: 'settings', href: sbHref }
      ] }
    ];
    Array.prototype.forEach.call(document.querySelectorAll("[data-sbnav]"), function (n) { n.data = sbNav; });
    var menuOut = $('#menu-out');
    navs.forEach(function (id) {
      $(id).addEventListener('samiNavigate', function (e) {
        if (e.detail.item.external) return;
        e.detail.originalEvent.preventDefault();
        $(id).data = setActive(sideNav, e.detail.item.href);
        menuOut.textContent = 'Navegación: ' + e.detail.item.label;
        if (id === '#nav-drawer') $('#side-drawer').close();
      });
    });
    $('#side-width').addEventListener('samiChange', function (e) { e.stopPropagation(); $('#side-dark').width = e.detail; });
    var sideDrawer = $('#side-drawer');
    $('#open-side-drawer').addEventListener('click', function () { sideDrawer.show(); });
    $('#sami-gallery-title-side').parentNode.addEventListener('samiSelect', function (e) {
      var item = e.target.closest('sami-menu-item');
      if (!item) return;
      var text = item.textContent.trim();
      if (e.detail.type === 'checkbox') menuOut.textContent = text + (e.detail.checked ? ': visible' : ': oculta');
      else if (e.detail.type === 'radio') menuOut.textContent = 'Elegido: ' + text;
      else menuOut.textContent = 'Acción: ' + text;
    });

    var drawer = $('#drawer');
    $('#open-drawer').addEventListener('click', function () { drawer.show(); });
    $('#drawer-clear').addEventListener('click', function () { drawer.close(); });
    $('#drawer-apply').addEventListener('click', function () {
      drawer.close();
      if (window.samiToast) window.samiToast.success('Filtros aplicados');
    });
  })();

  /* Lista de transferencia */
  (function () {
    var people = ['Lucía Paredes', 'Mateo Quispe', 'Valeria Soto', 'Diego Ramos', 'Camila Rojas', 'Andrés Villca', 'Sofía Medina', 'Tomás Huamán'];
    var tr = document.getElementById('sami-gallery-transfer');
    var out = document.getElementById('sami-gallery-transfer-out');
    tr.options = people.map(function (n, i) { return { value: 'u' + (i + 1), label: n, description: n.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '@nortelabs.example', disabled: i === 7 }; });
    tr.value = ['u2'];
    out.textContent = JSON.stringify(tr.value);
    tr.addEventListener('samiChange', function (e) { out.textContent = JSON.stringify(e.detail); });
    var cols = document.getElementById('sami-gallery-transfer-err');
    cols.options = ['Cliente', 'País', 'Plan', 'MRR', 'Usuarios', 'Estado', 'Responsable'];
    cols.value = ['Cliente', 'MRR'];
    cols.addEventListener('samiChange', function (e) { cols.error = e.detail.length < 3 ? 'Elige al menos tres columnas' : undefined; });
  })();
  /* Pantallas y comercio */
  (function () {
    var auth = document.getElementById('sami-gallery-auth');
    var frame = document.getElementById('sami-gallery-frame');
    document.getElementById('sami-gallery-auth-variant').addEventListener('samiChange', function (e) { auth.variant = e.detail; });
    document.getElementById('sami-gallery-auth-device').addEventListener('samiChange', function (e) { frame.device = e.detail; });
    document.getElementById('sami-gallery-countdown').target = new Date(Date.now() + ((3 * 24 + 5) * 3600 + 42 * 60) * 1000).toISOString();
    document.getElementById('sami-gallery-countdown-sm').target = new Date(Date.now() + (5 * 3600 + 12 * 60) * 1000).toISOString();
    var pc = document.getElementById('sami-gallery-pcard');
    document.getElementById('sami-gallery-pcard-flip').addEventListener('click', function () { pc.flipped = !pc.flipped; });
    document.getElementById('sami-gallery-pcard-freeze').addEventListener('samiChange', function (e) { pc.frozen = !!e.detail; });
    document.getElementById('sami-gallery-pcard-theme').addEventListener('samiChange', function (e) { pc.theme = e.detail || 'blue'; });
    var usage = document.getElementById('sami-gallery-usage');
    document.getElementById('sami-gallery-usage-range').addEventListener('samiChange', function (e) {
      usage.value = e.detail;
      usage.valueText = new Intl.NumberFormat('es').format(e.detail) + ' de 10.000';
    });
  })();
  /* Pedidos, aprendizaje, eventos y herramientas */
  (function () {
    function $(x) { return document.getElementById(x); }
    var now = Date.now();
    var iso = function (ms) { return new Date(now + ms).toISOString(); };
    var day = function (d, hour) { var x = new Date(now + d * 24 * 3600e3); x.setHours(hour, 0, 0, 0); return x.toISOString(); };
    var promoCheck = function (code) {
      code = String(code || '').toUpperCase();
      if (code === 'NORTE20') return { ok: true, message: '20 % de descuento aplicado' };
      return { ok: false, message: 'El código no existe o ya venció.' };
    };
    $('sami-gallery-prod-deal').endsAt = iso(5 * 3600e3 + 12 * 60e3);
    $('sami-gallery-coupon').expires = iso(6 * 24 * 3600e3);
    $('sami-gallery-promo').validate = promoCheck;

    var popt = $('sami-gallery-popt');
    popt.groups = [
      { id: 'drink', label: 'Bebida', type: 'single', min: 1, max: 1, options: [{ id: 'chicha', label: 'Chicha morada 500 ml' }, { id: 'limonada', label: 'Limonada 500 ml' }, { id: 'agua', label: 'Agua sin gas' }] },
      { id: 'sides', label: 'Acompañamientos', description: 'Elige hasta 2', type: 'multi', min: 0, max: 2, options: [{ id: 'arroz', label: 'Arroz blanco' }, { id: 'papas', label: 'Papas fritas', price: 4 }, { id: 'yuca', label: 'Yucas fritas', price: 5, disabled: true, description: 'Agotado por hoy' }] },
      { id: 'sauces', label: 'Cremas', description: 'Hasta 3 en total', type: 'quantity', min: 0, max: 3, options: [{ id: 'aji', label: 'Ají de la casa' }, { id: 'rocoto', label: 'Rocoto', price: 1 }] }
    ];
    popt.addEventListener('samiSubmit', function (e) {
      $('sami-gallery-popt-out').textContent = e.detail.valid ? (e.detail.summary || 'Sin extras') + ' · S/ ' + e.detail.total.toFixed(2) : 'Falta elegir una opción obligatoria.';
    });

    var cart = $('sami-gallery-cart');
    cart.items = [
      { id: 'a', name: 'Lomo saltado', options: 'Personal · Arroz blanco', price: 34, quantity: 1, image: 'img/comida/lomo.svg', max: 10 },
      { id: 'b', name: 'Chicha morada 1 L', price: 12, quantity: 2, image: 'img/comida/bebida.svg', max: 10 }
    ];
    cart.promoValidate = promoCheck;

    var STEPS = ['received', 'confirmed', 'preparing', 'onTheWay', 'delivered'];
    $('sami-gallery-track-next').addEventListener('click', function () {
      var t = $('sami-gallery-track');
      t.current = STEPS[(STEPS.indexOf(t.current) + 1) % STEPS.length];
    });
    $('sami-gallery-fx').updatedAt = iso(-4 * 60e3);

    $('sami-gallery-pricing').plans = [
      { id: 'free', name: 'Gratis', description: 'Para empezar.', price: 0, features: ['Cursos gratuitos', 'Comunidad', { text: 'Certificados', included: false }], cta: 'Empezar gratis' },
      { id: 'plus', name: 'Plus', description: 'Todo el catálogo, a tu ritmo.', price: { monthly: 19, annual: 144 }, highlighted: true, badge: 'Más elegido', features: ['Todo el catálogo', 'Certificados digitales', { text: 'Clases en vivo', included: true, hint: '2 por mes' }], cta: 'Suscribirme' },
      { id: 'teams', name: 'Equipos', description: 'Para empresas y áreas.', price: { monthly: 15, annual: 120 }, unit: 'por usuario', features: ['Todo lo de Plus', 'Panel de avance', 'Facturación a la empresa'], cta: 'Cotizar', seats: { min: 3, max: 200, label: 'Usuarios' } }
    ];

    $('sami-gallery-curr').modules = [
      { id: 'm1', title: 'Bienvenida y fundamentos', lessons: [
        { id: 'l1', title: 'Presentación del curso', type: 'video', duration: 4, status: 'done', preview: true },
        { id: 'l2', title: 'Principios de accesibilidad', type: 'video', duration: 12, status: 'done' },
        { id: 'l3', title: 'Lectura: pautas esenciales', type: 'reading', duration: 8 }
      ] },
      { id: 'm2', title: 'Color, contraste y tipografía', lessons: [
        { id: 'l4', title: 'Contraste que se lee', type: 'video', duration: 15 },
        { id: 'l5', title: 'Cuestionario del módulo', type: 'quiz', duration: 5 }
      ] },
      { id: 'm3', title: 'Proyecto final', lessons: [{ id: 'l6', title: 'Entrega y revisión', type: 'project', duration: 30, status: 'locked' }] }
    ];
    $('sami-gallery-quiz').questions = [
      { id: 'q1', text: '¿Cuál es el contraste mínimo recomendado para texto normal?', type: 'single', options: [{ id: 'a', text: '3:1' }, { id: 'b', text: '4,5:1' }, { id: 'c', text: '7:1' }], answer: 'b', explanation: 'Para texto normal se recomienda al menos 4,5:1.' },
      { id: 'q2', text: '¿Qué elementos deben mostrar un foco visible?', type: 'multiple', options: [{ id: 'a', text: 'Botones' }, { id: 'b', text: 'Enlaces' }, { id: 'c', text: 'Imágenes decorativas' }], answer: ['a', 'b'], explanation: 'Todo lo que se opera con teclado necesita foco visible.' },
      { id: 'q3', text: 'El color puede ser la única forma de transmitir un estado.', type: 'boolean', answer: 'false', explanation: 'Acompaña el color con texto, icono o forma.' }
    ];
    var cmt = $('sami-gallery-cmt');
    cmt.currentUser = { name: 'Ana Pérez' };
    cmt.comments = [
      { id: 'c1', author: 'Valeria Soto', text: '¿El contraste se mide igual en modo oscuro?', likes: 8, date: iso(-5 * 3600e3), replies: [{ id: 'c1a', author: 'Lucía Paredes', isAuthor: true, text: 'Sí, con los mismos umbrales.', likes: 6, date: iso(-4 * 3600e3) }] },
      { id: 'c2', author: 'Mateo Quispe', text: 'Excelente explicación de los estados de los paneles.', likes: 3, date: iso(-26 * 3600e3), pinned: true }
    ];
    $('sami-gallery-vc-1').published = iso(-2 * 24 * 3600e3);
    $('sami-gallery-ev-1').date = day(12, 15);
    $('sami-gallery-ev-2').date = day(9, 18);
    $('sami-gallery-ticket').date = day(20, 20);

    var seats = $('sami-gallery-seats');
    seats.zones = [{ id: 'vip', label: 'Platea VIP', price: 180 }, { id: 'platea', label: 'Platea', price: 120 }, { id: 'balcon', label: 'Balcón', price: 60 }];
    seats.rows = [
      { label: 'A', zone: 'vip', seats: 'oooo__oooo' },
      { label: 'B', zone: 'vip', seats: 'ooooo__ooooo' },
      { label: 'C', zone: 'platea', seats: 'oooooo__oooooo' },
      { label: 'D', zone: 'platea', seats: 'oooooo__oooooo' },
      { label: 'E', zone: 'balcon', seats: 'oooooooo__oooooooo' }
    ];
    seats.taken = ['A3', 'B6', 'C1', 'C2', 'D7', 'E4', 'E5'];
    seats.accessible = ['D1', 'D14'];
    $('sami-gallery-tsel').tickets = [
      { id: 'early', name: 'Preventa', price: 90, status: 'ended', note: 'Terminó el 1 de diciembre' },
      { id: 'general', name: 'General', description: 'Acceso a la explanada.', price: 120, fee: 12, available: 18, max: 8 },
      { id: 'vip', name: 'VIP', description: 'Zona frente al escenario.', price: 260, fee: 26, available: 140, max: 4 }
    ];

    function calcOut(e) {
      $('sami-gallery-calc-out').textContent = e.detail.expression + ' = ' + e.detail.value;
    }
    $('sami-gallery-calc').addEventListener('samiCalculate', calcOut);
    $('sami-gallery-calc-rnd').addEventListener('samiCalculate', calcOut);

    // Teclado de clave: la clave de prueba de la tarjeta es 2580 (nunca se muestra en la página)
    var pinOut = $('sami-gallery-pin-out');
    $('sami-gallery-pin').addEventListener('samiComplete', function (e) {
      pinOut.textContent = 'Clave de internet completa (' + e.detail.value.length + ' dígitos).';
      e.target.clear();
    });
    $('sami-gallery-pin-rnd').addEventListener('samiComplete', function (e) {
      var pad = e.target;
      if (e.detail.value === '2580') {
        pinOut.textContent = 'Clave correcta.';
        pad.clear();
      } else {
        pad.error = 'Clave incorrecta. Inténtalo de nuevo.';
        pinOut.textContent = '';
      }
    });
    $('sami-gallery-pin-load').addEventListener('samiComplete', function (e) {
      pinOut.textContent = 'Clave de 6 dígitos completa: las teclas no se movieron al escribir.';
      e.target.clear();
    });
    var vkOut = $('sami-gallery-vk-out');
    ['sami-gallery-vk-num', 'sami-gallery-vk-text', 'sami-gallery-vk-pass'].forEach(function (id) {
      $(id).addEventListener('samiEnter', function (e) {
        vkOut.textContent = id === 'sami-gallery-vk-pass' ? 'Clave alfanumérica de ' + e.detail.value.length + ' caracteres.' : 'Intro: ' + e.detail.value;
      });
    });

    customElements.whenDefined('sami-whiteboard').then(function () {
      var wb = $('sami-gallery-wb');
      (wb.componentOnReady ? wb.componentOnReady() : Promise.resolve()).then(function () {
        wb.setElements([
          { id: 't1', type: 'text', x: 40, y: 10, w: 380, h: 40, stroke: 'ink', fill: 'none', width: 2, text: 'Ideas para el lanzamiento', fontSize: 28 },
          { id: 'n1', type: 'note', x: 40, y: 80, w: 170, h: 120, stroke: 'ink', fill: 'warning-soft', width: 1, text: 'Pedidos con un toque', fontSize: 16 },
          { id: 'n2', type: 'note', x: 230, y: 80, w: 170, h: 120, stroke: 'ink', fill: 'pink-soft', width: 1, text: 'Cupones por cumpleaños', fontSize: 16, font: 'hand' },
          { id: 'r1', type: 'pill', x: 40, y: 260, w: 150, h: 56, stroke: 'success', fill: 'success-soft', width: 2, text: 'Investigar', fontSize: 18 },
          { id: 'r2', type: 'diamond', x: 260, y: 238, w: 160, h: 100, stroke: 'warning', fill: 'warning-soft', width: 2, text: '¿Viable?', fontSize: 16 },
          { id: 'r3', type: 'hexagon', x: 500, y: 250, w: 160, h: 76, stroke: 'violet', fill: 'violet-soft', width: 2, text: 'Construir', fontSize: 18 },
          { id: 'a1', type: 'arrow', x: 0, y: 0, w: 0, h: 0, stroke: 'ink', fill: 'none', width: 2, start: 'r1', end: 'r2' },
          { id: 'a2', type: 'arrow', x: 0, y: 0, w: 0, h: 0, stroke: 'ink', fill: 'none', width: 2, start: 'r2', end: 'r3', text: 'Sí', fontSize: 14 },
          { id: 'a3', type: 'arrow', x: 0, y: 0, w: 0, h: 0, stroke: 'accent', fill: 'none', width: 2, start: 'r3', end: 'n2', route: 'curve', dash: 'dashed' }
        ]);
      });
    });

    $('sami-gallery-pattern-check').addEventListener('click', function () {
      var fields = Array.prototype.slice.call(document.querySelectorAll('#sami-gallery-title-pattern ~ .sami-gallery-stack sami-text-field'));
      Promise.all(fields.map(function (f) { return f.checkValidity(); })).then(function (res) {
        $('sami-gallery-pattern-out').textContent = res.every(Boolean) ? 'Todos los campos son válidos.' : 'Revisa los campos marcados.';
      });
    });
    // Validación proactiva y reactiva: sami-form valida al enviar y avisa del resultado
    ['pro', 'rea'].forEach(function (k) {
      var form = $('sami-gallery-val-' + k);
      var out = $('sami-gallery-val-' + k + '-out');
      form.addEventListener('samiInvalid', function () { out.textContent = 'Revisa los campos marcados.'; });
      form.addEventListener('samiSubmit', function (e) { if (e.detail.valid) out.textContent = 'Formulario válido: listo para enviar.'; });
    });
    // En la proactiva el aviso también se pone al día mientras se corrige
    (function () {
      var form = $('sami-gallery-val-pro');
      var out = $('sami-gallery-val-pro-out');
      function refresh() {
        setTimeout(function () {
          if (!out.textContent || !form.querySelector) return;
          var bad = form.querySelectorAll('.sami-field--invalid, .sami-check--invalid').length;
          out.textContent = bad ? 'Revisa los campos marcados.' : 'Todo correcto: ya puedes enviar.';
        }, 0);
      }
      form.addEventListener('samiInput', refresh);
      form.addEventListener('samiChange', refresh);
    })();
    $('sami-gallery-wizard').addEventListener('samiSubmit', function (e) {
      $('sami-gallery-wizard-out').textContent = 'Datos enviados: ' + JSON.stringify(e.detail.data);
    });

    // Los dos sami-search-button de la tarjeta (con texto y compacto) abren la paleta
    $('sami-gallery-cmd-open').closest('.sami-gallery-row').addEventListener('samiSearchOpen', function () { $('sami-gallery-cmd').show(); });
    $('sami-gallery-cmd').addEventListener('samiSelect', function (e) { $('sami-gallery-cmd-out').textContent = 'Elegiste: ' + e.detail.label; });
    $('sami-gallery-rcard').addEventListener('samiAction', function (e) { $('sami-gallery-rcard-out').textContent = 'Acción: ' + e.detail.action + ' · ' + e.detail.heading; });

    // ---- Móvil e híbridas (components-movil.html) ----
    (function () {
      var modeSwitch = document.getElementById('sami-gallery-mobile-mode');
      if (!real.getElementById('sami-gallery-mobile-mode')) return;
      document.getElementById('sami-gallery-mobile-mode').options = [{ value: 'ios', label: 'iOS', icon: 'smartphone' }, { value: 'md', label: 'Android', icon: 'smartphone' }];
      function showMode() {
        var mode = real.documentElement.getAttribute('data-mode') || (window.sami && window.sami.detectMode ? window.sami.detectMode() : 'md');
        modeSwitch.value = mode;
        var out = document.getElementById('sami-gallery-mobile-mode-out');
        out.textContent = 'Modo actual: ' + (mode === 'ios' ? 'iOS (44 px)' : 'Android (48 px)') + '.';
      }
      modeSwitch.addEventListener('samiChange', function (e) {
        if (window.sami && window.sami.applyPlatform) window.sami.applyPlatform({ mode: e.detail, keyboard: false });
        showMode();
      });
      customElements.whenDefined('sami-segmented').then(showMode);

      var sheet = document.getElementById('sami-gallery-as');
      document.getElementById('sami-gallery-as').buttons = [
        { label: 'Compartir', value: 'share', icon: 'share' },
        { label: 'Descargar comprobante', value: 'pdf', icon: 'download' },
        { label: 'Repetir pedido', value: 'repeat', icon: 'rotate-cw' },
        { label: 'Cancelar pedido', value: 'cancel-order', icon: 'trash', role: 'destructive' }
      ];
      var asOut = document.getElementById('sami-gallery-as-out');
      document.getElementById('sami-gallery-as').addEventListener('samiSelect', function (e) { asOut.textContent = 'Elegiste: ' + e.detail.value; });
      document.getElementById('sami-gallery-as').addEventListener('samiClose', function (e) { if (e.detail.role === 'cancel') asOut.textContent = 'Sin elegir (cancelado).'; });
      var asOpen = document.getElementById('sami-gallery-as-open');
      var asCode = document.getElementById('sami-gallery-as-code');
      asOpen.addEventListener('click', function () { sheet.present(); });
      asCode.addEventListener('click', function () {
        window.sami.actionSheet({
          heading: 'Factura F001-245',
          buttons: [{ label: 'Enviar por correo', value: 'mail', icon: 'mail' }, { label: 'Copiar enlace', value: 'link', icon: 'copy' }]
        }).then(function (r) { asOut.textContent = r.role === 'cancel' ? 'Sin elegir (cancelado).' : 'sami.actionSheet() devolvió: ' + r.value; });
      });

      ['sami-gallery-slide-1', 'sami-gallery-slide-2', 'sami-gallery-slide-3'].forEach(function (id) {
        var item = real.getElementById(id);
        if (!item) return;
        item.startActions = [{ label: 'Leído', value: 'read', icon: 'check', tone: 'success' }];
        item.endActions = [{ label: 'Archivar', value: 'archive', icon: 'archive', tone: 'accent' }, { label: 'Eliminar', value: 'delete', icon: 'trash', tone: 'danger', expandable: true }];
        item.addEventListener('samiAction', function (e) {
          var who = item.querySelector('strong').textContent;
          document.getElementById('sami-gallery-sliding-out').textContent = who + ': ' + e.detail.value + ' (' + (e.detail.side === 'end' ? 'derecha' : 'izquierda') + ')';
        });
      });
      // Lo mismo escrito para el primero: de aquí sale la pestaña JavaScript de «Cómo usarlo»
      document.getElementById('sami-gallery-slide-1').startActions = [{ label: 'Leído', value: 'read', icon: 'check', tone: 'success' }];
      document.getElementById('sami-gallery-slide-1').endActions = [{ label: 'Archivar', value: 'archive', icon: 'archive', tone: 'accent' }, { label: 'Eliminar', value: 'delete', icon: 'trash', tone: 'danger', expandable: true }];

      var news = ['Norte Banca', 'Norte Salud', 'Soporte Norte Labs', 'Norte Café'];
      var refresher = document.getElementById('sami-gallery-refresher');
      document.getElementById('sami-gallery-refresher').addEventListener('samiRefresh', function (e) {
        setTimeout(function () {
          var who = news.shift() || 'Norte Labs';
          news.push(who);
          var li = real.createElement('li');
          li.innerHTML = '<div class="sami-gallery-mrow"><sami-avatar size="40" decorative></sami-avatar><span><strong></strong><span></span></span></div>';
          li.querySelector('sami-avatar').name = who;
          li.querySelector('strong').textContent = who;
          li.querySelector('span span').textContent = 'Nuevo mensaje · ahora';
          var list = real.getElementById('sami-gallery-refresher-list');
          if (list) list.insertBefore(li, list.firstChild);
          e.detail.complete();
        }, 900);
      });
      var refreshBtn = document.getElementById('sami-gallery-refresher-btn');
      refreshBtn.addEventListener('click', function () { refresher.refresh(); });

      var infinite = document.getElementById('sami-gallery-infinite');
      var moves = 0;
      function addMoves() {
        var list = real.getElementById('sami-gallery-infinite-list');
        // En las páginas de un componente solo se copian algunas tarjetas
        if (!list) return;
        for (var k = 0; k < 8; k++) {
          moves++;
          var li = real.createElement('li');
          li.innerHTML = '<div class="sami-gallery-mrow"><span><strong></strong><span></span></span></div>';
          li.querySelector('strong').textContent = 'Movimiento ' + moves;
          li.querySelector('span span').textContent = (moves % 3 ? 'Pago con tarjeta' : 'Transferencia recibida') + ' · S/ ' + (moves * 37.5).toFixed(2);
          list.appendChild(li);
        }
      }
      addMoves();
      document.getElementById('sami-gallery-infinite').addEventListener('samiInfinite', function (e) {
        setTimeout(function () {
          addMoves();
          if (moves >= 40) infinite.disabled = true;
          e.detail.complete();
        }, 600);
      });

      // ---- Fase 2: hoja, rueda, fecha, pantallas, carga y select en hoja ----
      var gSheet = document.getElementById('sami-gallery-sheet');
      document.getElementById('sami-gallery-sheet-open').addEventListener('click', function () { gSheet.present(); });
      document.getElementById('sami-gallery-sheet-apply').addEventListener('click', function () {
        gSheet.dismiss();
        real.getElementById('sami-gallery-sheet-out').textContent = 'Filtros aplicados.';
      });
      document.getElementById('sami-gallery-sheet').addEventListener('samiBreakpoint', function (e) {
        real.getElementById('sami-gallery-sheet-out').textContent = 'Altura: ' + Math.round(e.detail.value * 100) + ' %';
      });

      document.getElementById('sami-gallery-wheel').columns = [
        { name: 'talla', label: 'Talla', options: ['XS', 'S', 'M', 'L', 'XL'], value: 'M' },
        { name: 'cantidad', label: 'Cantidad', options: ['1', '2', '3', '4', '5', '6'], value: '1' }
      ];
      document.getElementById('sami-gallery-wheel').addEventListener('samiChange', function (e) {
        real.getElementById('sami-gallery-wheel-out').textContent = 'Talla ' + e.detail.values.talla + ' · cantidad ' + e.detail.values.cantidad;
      });

      document.getElementById('sami-gallery-dt-date').addEventListener('samiChange', function (e) {
        real.getElementById('sami-gallery-dt-out').textContent = 'Valor: ' + e.detail;
      });
      document.getElementById('sami-gallery-dt-time').addEventListener('samiChange', function (e) {
        real.getElementById('sami-gallery-dt-out').textContent = 'Valor: ' + e.detail;
      });

      var gNav = document.getElementById('sami-gallery-nav');
      Array.prototype.forEach.call(real.querySelectorAll('#sami-gallery-nav [data-order]'), function (b) {
        b.addEventListener('click', function () {
          real.getElementById('sami-gallery-nav-detail').textContent = b.querySelector('strong').textContent + ' · ' + b.querySelector('span span').textContent;
          gNav.push('detalle');
        });
      });
      document.getElementById('sami-gallery-nav').addEventListener('samiNavChange', function (e) {
        real.getElementById('sami-gallery-nav-out').textContent = 'Pantalla: ' + e.detail.id + ' (' + e.detail.stack.join(' › ') + ')';
      });

      document.getElementById('sami-gallery-loading-btn').addEventListener('click', function () {
        var l = window.sami.loading('Enviando pedido…');
        setTimeout(function () {
          l.dismiss();
          real.getElementById('sami-gallery-loading-out').textContent = 'Pedido enviado.';
        }, 1500);
      });
      var gLoading = document.getElementById('sami-gallery-loading');
      document.getElementById('sami-gallery-loading-el').addEventListener('click', function () { gLoading.present(); });
      document.getElementById('sami-gallery-loading').addEventListener('samiClose', function () {
        real.getElementById('sami-gallery-loading-out').textContent = 'Carga cerrada.';
      });

      document.getElementById('sami-gallery-select-sheet').options = [
        { value: 'centro', label: 'Norte Salud Centro' },
        { value: 'sur', label: 'Norte Salud Sur' },
        { value: 'este', label: 'Norte Salud Este', disabled: true }
      ];
      document.getElementById('sami-gallery-select-sheet').addEventListener('samiChange', function (e) {
        real.getElementById('sami-gallery-select-sheet-out').textContent = 'Elegiste: ' + e.detail;
      });

      // ---- Fase 3: lector, firma, bienvenida, sin conexión e instalar ----
      document.getElementById('sami-gallery-scanner').addEventListener('samiScan', function (e) {
        real.getElementById('sami-gallery-scanner-out').textContent = 'Leído (' + e.detail.source + '): ' + e.detail.value;
      });
      document.getElementById('sami-gallery-signature').addEventListener('samiChange', function (e) {
        real.getElementById('sami-gallery-signature-out').textContent = e.detail.empty ? 'Sin firma.' : 'Firma lista para guardar.';
      });

      document.getElementById('sami-gallery-onb').slides = [
        { title: 'Pedidos al instante', text: 'Crea un pedido en segundos desde el teléfono.', icon: 'zap' },
        { title: 'Sin conexión', text: 'Sigue trabajando sin internet; se envía al volver la red.', icon: 'wifi-off' },
        { title: 'Todo listo', text: 'Norte Labs S.A.C. te da la bienvenida.', icon: 'check' }
      ];
      var gOnb = document.getElementById('sami-gallery-onb');
      document.getElementById('sami-gallery-onb-open').addEventListener('click', function () { gOnb.present(); });
      document.getElementById('sami-gallery-onb').addEventListener('samiDone', function (e) {
        real.getElementById('sami-gallery-onb-out').textContent = e.detail.skipped ? 'Bienvenida saltada.' : 'Bienvenida completada.';
      });

      document.getElementById('sami-gallery-offline-sim').addEventListener('samiChange', function (e) {
        window.dispatchEvent(new Event(e.detail ? 'offline' : 'online'));
      });

      document.getElementById('sami-gallery-install').addEventListener('samiInstall', function (e) {
        real.getElementById('sami-gallery-install-out').textContent = 'Resultado: ' + e.detail.outcome;
      });
      document.getElementById('sami-gallery-install').addEventListener('samiDismiss', function () {
        real.getElementById('sami-gallery-install-out').textContent = 'Banner cerrado (se pospone 14 días).';
      });
    })();

    // Carga de la página: se muestra 2 s y se quita (en una app, al terminar la ruta)
    [['sami-gallery-pl-open', 'sami-gallery-pl'], ['sami-gallery-pl-bar-open', 'sami-gallery-pl-bar']].forEach(function (pair) {
      $(pair[0]).addEventListener('click', function () {
        var l = $(pair[1]);
        l.show();
        setTimeout(function () { l.hide(); }, 2000);
      });
    });

    // Carga de un panel (contained): cubre solo la lista mientras «llega» la respuesta
    (function () {
      var btn = $('sami-gallery-pl-panel-btn');
      if (!btn) return;
      var loader = $('sami-gallery-pl-panel');
      btn.addEventListener('click', function () {
        btn.disabled = true;
        loader.show();
        setTimeout(function () { loader.hide(); }, 1200);
      });
      loader.addEventListener('samiLoaded', function () {
        btn.disabled = false;
        $('sami-gallery-pl-panel-out').textContent = 'Facturas actualizadas.';
      });
    })();

    // Cambio de ruta: la barra se muestra al navegar y se quita cuando la vista nueva está lista
    (function () {
      var nav = $('sami-gallery-pl-route-nav');
      if (!nav) return;
      var loader = $('sami-gallery-pl-route');
      var VIEWS = {
        inicio: 'Resumen del mes: 128 comprobantes emitidos.',
        facturas: '42 facturas por cobrar, 3 vencidas.',
        clientes: '86 clientes activos; 5 nuevos esta semana.',
      };
      var started = 0;
      var pending;
      nav.addEventListener('samiChange', function (e) {
        var next = e.detail && e.detail.value !== undefined ? e.detail.value : e.detail;
        clearTimeout(pending);
        started = Date.now();
        loader.show();
        pending = setTimeout(function () {
          $('sami-gallery-pl-route-view').textContent = VIEWS[next] || '';
          loader.hide();
        }, 700 + Math.round(Math.random() * 500));
      });
      loader.addEventListener('samiLoaded', function () {
        $('sami-gallery-pl-route-out').textContent = 'samiLoaded · ' + ((Date.now() - started) / 1000).toFixed(1) + ' s';
      });
    })();

    // Viajes y turismo: «Agregar a mi viaje» abre el modal; sus dos botones lo cierran
    $('sami-gallery-tur-add-open').addEventListener('click', function () { $('sami-gallery-tur-add').show(); });
    $('sami-gallery-tur-add-cancel').addEventListener('click', function () { $('sami-gallery-tur-add').close(); });
    $('sami-gallery-tur-add-ok').addEventListener('click', function () { $('sami-gallery-tur-add').close(); });

    $('sami-gallery-cookies').addEventListener('click', function () {
      var c = document.getElementById('sami-gallery-consent');
      if (!c) {
        c = document.createElement('sami-cookie-consent');
        c.id = 'sami-gallery-consent';
        c.storageKey = 'sami-gallery-cookies';
        c.policyHref = '#sami-gallery-title-fab';
        c.addEventListener('samiConsent', function (e) { $('sami-gallery-cookies-out').textContent = 'Elección guardada: ' + JSON.stringify(e.detail.categories || e.detail); });
        document.body.appendChild(c);
      }
      if (c.reset) c.reset(false);
      else c.open = true;
    });
  })();
})();
