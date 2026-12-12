/*
  Escaparate dentro del panel: componentes de interfaz, formularios, tablas y
  gráficos, cada uno en su página y con un caso de uso real (no solo la pieza suelta).
*/
import { esc, j, ok, info, fail, header, panel, grid, chart, table, labeled, MONTHS, wave, $in } from '../kit.js';
import { usd, PEOPLE, PRODUCTS, CITIES } from './data.js';
import { rowsOf } from './crud.js';

const IMGS = ['oficina', 'equipo', 'evento', 'producto', 'almacen'];
const row = (...xs) => `<div class="sami-hstack sami-flex-wrap sami-row-gap-2">${xs.join('')}</div>`;
const stack = (...xs) => `<div class="sami-vstack sami-gap-4">${xs.join('')}</div>`;
const page = (title, desc, body, init) => () => ({ html: header(title, desc, `<sami-button variant="ghost" icon="layers" href="demo/components.html" label="Galería completa"></sami-button>`) + (typeof body === 'function' ? body() : body), init: init || (() => {}) });

/* ================================================================== UI */
const UI = {
  botones: ['Botones', 'Variantes, tamaños, iconos, carga y grupos.', () =>
    grid(
      panel('Variantes', null, row(...['primary', 'secondary', 'ghost', 'danger', 'danger-ghost'].map(v => `<sami-button variant="${v}" label="${v}"></sami-button>`)), 6),
      panel('Tamaños y formas', null, row('<sami-button size="sm" label="Pequeño"></sami-button>', '<sami-button label="Mediano"></sami-button>', '<sami-button size="lg" label="Grande"></sami-button>', '<sami-button shape="pill" label="Píldora"></sami-button>', '<sami-button shape="circle" icon="plus" icon-only label="Añadir"></sami-button>'), 6),
      panel('Con icono y estados', null, row('<sami-button icon="download" label="Descargar"></sami-button>', '<sami-button icon-end="arrow-right" variant="primary" label="Seguir"></sami-button>', '<sami-button id="b-load" variant="primary" label="Guardar (carga 2 s)"></sami-button>', '<sami-button disabled label="Desactivado"></sami-button>'), 6),
      panel('Grupos', null, row('<sami-button-group label="Alineación"><sami-button icon="align-left" icon-only label="Izquierda"></sami-button><sami-button icon="align-center" icon-only label="Centro"></sami-button><sami-button icon="align-right" icon-only label="Derecha"></sami-button></sami-button-group>', '<sami-toggle-button label="Negrita" icon="bold"></sami-toggle-button>', '<sami-copy-button text="SAMI-2026" label="Copiar cupón"></sami-copy-button>'), 6),
    ), root => $in(root, '#b-load').addEventListener('click', ev => { const b = ev.currentTarget; b.loading = true; setTimeout(() => ((b.loading = false), ok('Guardado')), 2000); })],
  insignias: ['Insignias y etiquetas', 'Estados, contadores y chips seleccionables.', () =>
    grid(
      panel('Tonos', null, row(...['neutral', 'accent', 'success', 'warning', 'danger', 'info'].map(t => `<sami-badge tone="${t}" dot>${t}</sami-badge>`)), 6),
      panel('Variantes', null, row('<sami-badge tone="accent" variant="solid">Sólida</sami-badge>', '<sami-badge tone="accent" variant="outline">Contorno</sami-badge>', '<sami-badge tone="success" icon="check">Con icono</sami-badge>', '<sami-badge tone="neutral" shape="square" size="sm">v2.4</sami-badge>'), 6),
      panel('Chips de filtro', 'Selección múltiple.', `<sami-chip-group id="u-chips" label="Categorías" multiple options='["Ropa","Hogar","Tecnología","Plantas","Regalos"]' value='["Hogar"]'></sami-chip-group>`, 12),
    ), root => $in(root, '#u-chips').addEventListener('samiChange', ev => info('Filtros', [].concat(ev.detail).join(', ') || 'Ninguno'))],
  alertas: ['Alertas', 'Mensajes en la página con tono, acción y cierre.', () =>
    stack(
      '<sami-alert tone="info" heading="Nueva versión disponible">Recarga para ver las novedades.<sami-button slot="actions" size="sm" label="Recargar"></sami-button></sami-alert>',
      '<sami-alert tone="success" heading="Pago recibido">US$ 4.820 de Norte Labs.</sami-alert>',
      '<sami-alert tone="warning" heading="Tu prueba termina en 3 días" dismissible>Elige un plan para no perder tus datos.</sami-alert>',
      '<sami-alert tone="danger" variant="outline" heading="No se pudo sincronizar">Revisa la conexión con tu banco.</sami-alert>',
      '<sami-alert tone="accent" variant="solid" heading="Modo de prueba activado">Los pagos no son reales.</sami-alert>',
    )],
  avatares: ['Avatares', 'Personas con iniciales, foto, estado y grupos.', () =>
    grid(
      panel('Tamaños y estados', null, row(...[24, 32, 40, 56].map((s, i) => `<sami-avatar name="${PEOPLE[i]}" size="${s}" status="${['online', 'away', 'busy', 'offline'][i]}"></sami-avatar>`), '<sami-avatar name="Casa Norte" shape="square" size="40"></sami-avatar>'), 6),
      panel('Grupo', 'Con «+N» al superar el máximo.', `<sami-avatar-group label="Equipo" max="4" items="${j(PEOPLE.map(name => ({ name })))}"></sami-avatar-group>`, 6),
      panel('En una lista', null, `<sami-list-group label="Equipo" items="${j(PEOPLE.slice(0, 4).map((n, i) => ({ id: `p${i}`, label: n, description: ['Ventas', 'Producto', 'Soporte', 'Finanzas'][i], avatar: n, badge: i === 0 ? 'Líder' : undefined, badgeTone: 'accent' })))}"></sami-list-group>`, 12),
    )],
  tarjetas: ['Tarjetas y paneles', 'Contenedores para cifras, contenido e imágenes.', () =>
    grid(
      ...['Ingresos', 'Clientes', 'Tickets'].map((t, i) => panel(t, 'Este mes', `<p class="sami-heading-2 sami-mb-3">${['US$ 84.200', '1.284', '16'][i]}</p><sami-progress label="Meta" value="${[72, 88, 40][i]}" max="100" size="sm"></sami-progress>`, 4)),
      ...IMGS.slice(0, 3).map((f, i) => `<article class="sami-panel sami-panel--flush sami-g-col-12 sami-g-col-xl-4"><img class="sami-panel__media" src="demo/img/${f}.svg" alt="" /><div class="sami-panel__body"><h3 class="sami-panel__title">${['Nueva oficina', 'Equipo de soporte', 'Encuentro anual'][i]}</h3><p class="sami-panel__text">Una tarjeta con imagen, texto y acción.</p><sami-button size="sm" variant="ghost" icon-end="arrow-right" label="Leer más"></sami-button></div></article>`),
    )],
  acordeon: ['Acordeón y desplegables', 'Contenido que se abre y se cierra.', () =>
    grid(
      panel('Acordeón', null, '<sami-accordion label="Preguntas"><sami-accordion-item heading="¿Cómo exporto mis datos?" open><p>Desde Ajustes → Datos → Exportar.</p></sami-accordion-item><sami-accordion-item heading="¿Puedo invitar a mi contador?" icon="users"><p>Sí, con el rol Facturación.</p></sami-accordion-item><sami-accordion-item heading="Opción bloqueada" disabled><p>—</p></sami-accordion-item></sami-accordion>', 7),
      panel('Desplegable', null, '<sami-collapse label="Mostrar filtros avanzados" label-open="Ocultar filtros avanzados"><div class="sami-vstack sami-gap-4"><sami-checkbox label="Solo clientes activos"></sami-checkbox><sami-checkbox label="Con deuda"></sami-checkbox></div></sami-collapse>', 5),
    )],
  pestanas: ['Pestañas', 'Navegación entre secciones de una misma página.', () =>
    grid(
      panel('Línea', null, `<sami-tabs id="t1" label="Secciones" value="a" items='${JSON.stringify([{ value: 'a', label: 'Resumen' }, { value: 'b', label: 'Actividad', badge: '4' }, { value: 'c', label: 'Ajustes' }])}'></sami-tabs><p class="sami-mt-4" id="t1-out">Contenido de «Resumen».</p>`, 6),
      panel('Píldora y vertical', null, `<sami-tabs label="Periodo" variant="pill" value="m" items='${JSON.stringify([{ value: 'd', label: 'Día' }, { value: 'w', label: 'Semana' }, { value: 'm', label: 'Mes' }])}'></sami-tabs><sami-tabs class="sami-mt-4" label="Ajustes" orientation="vertical" value="p" items='${JSON.stringify([{ value: 'p', label: 'Perfil' }, { value: 's', label: 'Seguridad' }, { value: 'n', label: 'Avisos' }])}'></sami-tabs>`, 6),
    ), root => $in(root, '#t1').addEventListener('samiChange', ev => ($in(root, '#t1-out').textContent = `Contenido de «${{ a: 'Resumen', b: 'Actividad', c: 'Ajustes' }[ev.detail]}».`))],
  modales: ['Ventanas modales', 'Diálogos para confirmar, formularios cortos y avisos.', () =>
    panel('Abrir', null, row('<sami-button id="m-open" variant="primary" label="Formulario en modal"></sami-button>', '<sami-button id="m-confirm" variant="danger" label="Confirmar borrado"></sami-button>', '<sami-button id="m-alert" label="Aviso simple"></sami-button>')) +
    `<sami-modal id="m-form" heading="Invitar a una persona" description="Le llegará un correo con el enlace." size="sm"><form class="sami-vstack sami-gap-4" id="m-f" novalidate><sami-text-field id="m-mail" label="Correo" type="email" required></sami-text-field><sami-select id="m-role" label="Rol" value="Editor"></sami-select></form><div slot="footer" style="display:contents"><sami-button id="m-cancel" label="Cancelar"></sami-button><sami-button id="m-send" variant="primary" label="Invitar"></sami-button></div></sami-modal>`,
    root => {
      const m = $in(root, '#m-form');
      $in(root, '#m-role').options = ['Administrador', 'Editor', 'Lector'].map(v => ({ value: v, label: v }));
      $in(root, '#m-open').addEventListener('click', () => m.show());
      $in(root, '#m-cancel').addEventListener('click', () => m.close());
      $in(root, '#m-send').addEventListener('click', () => { const e = $in(root, '#m-mail'); e.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.value || '') ? undefined : 'Escribe un correo válido'; if (!e.error) (m.close(), ok('Invitación enviada', e.value)); });
      $in(root, '#m-confirm').addEventListener('click', async () => (await window.sami.confirm({ title: '¿Eliminar el informe?', message: 'No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' })) && ok('Eliminado'));
      $in(root, '#m-alert').addEventListener('click', () => window.sami.alert ? window.sami.alert({ title: 'Mantenimiento esta noche', message: 'De 01:00 a 03:00.' }) : info('Mantenimiento esta noche'));
    }],
  paneles: ['Paneles laterales', 'Drawers para editar sin salir de la lista.', () =>
    panel('Abrir', null, row('<sami-button id="d-open" variant="primary" icon="pencil" label="Editar cliente"></sami-button>', '<sami-button id="d-lg" label="Panel grande"></sami-button>')) +
    `<sami-drawer id="d1" heading="Editar cliente" size="md"><form class="sami-vstack sami-gap-4"><sami-text-field label="Nombre" value="Norte Labs"></sami-text-field><sami-text-field label="Correo" value="hola@nortelabs.example"></sami-text-field><sami-textarea label="Notas" rows="3"></sami-textarea></form><div slot="footer" style="display:contents"><sami-button id="d-close" label="Cancelar"></sami-button><sami-button id="d-save" variant="primary" label="Guardar"></sami-button></div></sami-drawer><sami-drawer id="d2" heading="Vista previa del informe" size="lg"><p>Un panel ancho para contenido largo.</p>${chart({ type: 'area', label: 'Ingresos', height: 220, data: { labels: MONTHS, series: [{ name: 'Ingresos', values: wave(40, 3, 12, 4) }] } })}</sami-drawer>`,
    root => {
      $in(root, '#d-open').addEventListener('click', () => $in(root, '#d1').show());
      $in(root, '#d-lg').addEventListener('click', () => $in(root, '#d2').show());
      $in(root, '#d-close').addEventListener('click', () => $in(root, '#d1').close());
      $in(root, '#d-save').addEventListener('click', () => ($in(root, '#d1').close(), ok('Cliente guardado')));
    }],
  menus: ['Menús y popovers', 'Acciones contextuales y paneles flotantes.', () =>
    panel('Menús', null, row(
      '<sami-popover label="Acciones" kind="menu"><sami-button slot="trigger" icon-end="chevron-down" label="Acciones"></sami-button><sami-menu-item icon="pencil" data-m="Editar">Editar</sami-menu-item><sami-menu-item icon="copy" data-m="Duplicar">Duplicar</sami-menu-item><sami-menu-item icon="trash" tone="danger" data-m="Eliminar">Eliminar</sami-menu-item></sami-popover>',
      '<sami-popover label="Filtros" kind="dialog" width="280px"><sami-button slot="trigger" icon="filter" label="Filtros"></sami-button><div class="sami-vstack sami-gap-4"><sami-checkbox label="Pagadas"></sami-checkbox><sami-checkbox label="Vencidas" checked></sami-checkbox><sami-button size="sm" variant="primary" label="Aplicar"></sami-button></div></sami-popover>',
      '<sami-tooltip text="Descarga los datos en CSV"><sami-button icon="download" icon-only label="Exportar"></sami-button></sami-tooltip>',
      '<span class="sami-text-muted">Atajo: <sami-kbd shortcut="mod+k"></sami-kbd></span>',
    )),
    root => root.addEventListener('click', ev => { const it = ev.target.closest && ev.target.closest('[data-m]'); if (it) info(it.dataset.m); })],
  avisos: ['Notificaciones emergentes', 'Toasts que no interrumpen: éxito, error, con acción y con promesa.', () =>
    panel('Lanzar', null, row('<sami-button data-t="ok" label="Éxito"></sami-button>', '<sami-button data-t="err" label="Error"></sami-button>', '<sami-button data-t="act" label="Con deshacer"></sami-button>', '<sami-button data-t="prom" variant="primary" label="Proceso de 2 s"></sami-button>')),
    root => root.addEventListener('click', ev => {
      const b = ev.target.closest && ev.target.closest('[data-t]');
      if (!b) return;
      const t = window.sami.toast;
      if (b.dataset.t === 'ok') t.success('Cambios guardados');
      if (b.dataset.t === 'err') t.error('No se pudo enviar', { description: 'Revisa la conexión.' });
      if (b.dataset.t === 'act') t('Factura archivada', { action: { label: 'Deshacer', onClick: () => t.success('Restaurada') } });
      if (b.dataset.t === 'prom') t.promise ? t.promise(new Promise(r => setTimeout(r, 2000)), { loading: 'Generando PDF…', success: 'PDF listo', error: 'Falló' }) : t.success('PDF listo');
    })],
  progreso: ['Progreso', 'Barras de avance, segmentos e indicadores.', () =>
    grid(
      panel('Barras', null, stack('<sami-progress label="Subida" value="35" max="100" show-value></sami-progress>', '<sami-progress label="Cuota" value="82" max="100" show-value tone="success"></sami-progress>', '<sami-progress label="Disco" value="94" max="100" show-value tone="danger" size="lg"></sami-progress>', '<sami-progress label="Procesando" indeterminate></sami-progress>'), 6),
      panel('Por segmentos', null, `<sami-progress label="Almacenamiento" segments='${JSON.stringify([{ label: 'Documentos', value: 32 }, { label: 'Imágenes', value: 24 }, { label: 'Vídeos', value: 18 }])}' max="100" show-value></sami-progress>`, 6),
      panel('Indicador', null, chart({ type: 'gauge', label: 'Objetivo trimestral', format: 'percent', max: 100, target: 85, data: { labels: ['Objetivo'], series: [{ name: 'Objetivo', values: [68] }] } }), 6),
      panel('Pasos', null, `<sami-stepper label="Pedido" current="2" steps='${JSON.stringify([{ label: 'Pagado' }, { label: 'Preparado' }, { label: 'En camino' }, { label: 'Entregado' }])}'></sami-stepper>`, 6),
    )],
  cargando: ['Estados de carga', 'Spinners y esqueletos mientras llegan los datos.', () =>
    grid(
      panel('Spinners', null, row('<sami-spinner size="sm" label="Cargando"></sami-spinner>', '<sami-spinner label="Cargando"></sami-spinner>', '<sami-spinner size="lg" variant="dots" label="Cargando" show-label></sami-spinner>', '<sami-button loading label="Guardando"></sami-button>'), 6),
      panel('Esqueleto', 'Mismo tamaño que el contenido final.', `<div id="sk">${stack('<sami-skeleton width="40%" height="20px"></sami-skeleton>', '<sami-skeleton lines="3"></sami-skeleton>')}</div><sami-button id="sk-btn" size="sm" class="sami-mt-4" label="Simular carga"></sami-button>`, 6),
    ), root => $in(root, '#sk-btn').addEventListener('click', () => { const s = $in(root, '#sk'); const html = s.innerHTML; s.innerHTML = '<p>Ingresos de diciembre: <strong>US$ 84.200</strong>. Un 8 % más que noviembre.</p>'; setTimeout(() => root.isConnected && (s.innerHTML = html), 2500); })],
  listas: ['Listas', 'Listas de acciones, selección y ordenables.', () =>
    grid(
      panel('Con acciones', null, `<sami-list-group label="Accesos rápidos" mode="action" items="${j([{ id: 'a', label: 'Nueva factura', icon: 'file-text', href: '#/facturacion/nueva-factura' }, { id: 'b', label: 'Invitar a alguien', icon: 'user-plus', href: '#/accesos/invitaciones' }, { id: 'c', label: 'Ver informes', icon: 'bar-chart', href: '#/informes', badge: '3' }])}"></sami-list-group>`, 4),
      panel('Selección única', null, `<sami-list-group label="Plan" mode="single" value="g" items="${j([{ id: 's', label: 'Starter', meta: 'Gratis' }, { id: 'g', label: 'Growth', meta: 'US$ 29' }, { id: 'b', label: 'Business', meta: 'US$ 79' }])}"></sami-list-group>`, 4),
      panel('Ordenable', 'Arrastra o usa el teclado.', `<sami-sortable label="Prioridades" items="${j(['Cerrar el mes', 'Revisar contratos', 'Plan de marketing', 'Contratar soporte'].map((l, i) => ({ id: `s${i}`, label: l, icon: 'grip-vertical' })))}"></sami-sortable>`, 4),
    )],
  linea: ['Línea de tiempo', 'Historial de eventos con iconos, personas y tonos.', () =>
    panel('Pedido PED-10482', null, `<sami-timeline items="${j([
      { title: 'Pedido creado', description: '3 productos · US$ 186', icon: 'shopping-cart', time: new Date(Date.now() - 50 * 36e5).toISOString() },
      { title: 'Pago aprobado', description: 'Visa ···· 4242', icon: 'credit-card', tone: 'success', time: new Date(Date.now() - 49 * 36e5).toISOString() },
      { title: 'Lucía Paredes preparó el paquete', user: PEOPLE[0], time: new Date(Date.now() - 30 * 36e5).toISOString() },
      { title: 'Retraso en reparto', description: 'Lluvias en la ruta', icon: 'alert-triangle', tone: 'warning', time: new Date(Date.now() - 6 * 36e5).toISOString() },
    ])}"></sami-timeline>`)],
  navegacion: ['Navegación', 'Migas, paginación, pasos y scrollspy.', () =>
    grid(
      panel('Migas', null, `<sami-breadcrumbs label="Ruta" items="${j([{ label: 'Inicio', href: '#/panel/general' }, { label: 'Clientes', href: '#/clientes/empresas' }, { label: 'Norte Labs' }])}"></sami-breadcrumbs>`, 6),
      panel('Paginación', null, '<sami-pagination id="pg" total="248" page-size="20"></sami-pagination>', 6),
      panel('Pasos clicables', null, `<sami-stepper label="Alta de cliente" clickable current="1" steps='${JSON.stringify([{ label: 'Empresa', description: 'Datos fiscales' }, { label: 'Contacto' }, { label: 'Plan' }, { label: 'Confirmar' }])}'></sami-stepper>`, 12),
    ), root => $in(root, '#pg').addEventListener('samiPageChange', ev => info(`Página ${ev.detail}`))],
  carrusel: ['Carrusel y galería', 'Contenido deslizable y visor de imágenes.', () =>
    `<sami-carousel label="Novedades" per-view="3" per-view-mobile="1" peek="48" show-dots>${IMGS.map((f, i) => `<figure class="sami-panel sami-panel--flush sami-m-0"><img class="sami-panel__media" src="demo/img/${f}.svg" alt="" /><figcaption class="sami-panel__body"><strong>${['Nueva oficina', 'Equipo', 'Encuentro anual', 'Informes programados', 'Inventario en vivo'][i]}</strong><span class="sami-text-muted sami-small">Novedad de diciembre</span></figcaption></figure>`).join('')}</sami-carousel>` +
    panel('Galería', 'Abre una imagen para verla en grande.', `<sami-lightbox label="Fotos del evento" columns="5" ratio="landscape" captions images="${j(IMGS.map((f, i) => ({ src: `demo/img/${f}.svg`, alt: `Foto ${i + 1}`, caption: `Foto ${i + 1}` })))}"></sami-lightbox>`)],
  arbol: ['Árbol', 'Jerarquías: carpetas, categorías o permisos.', () =>
    grid(
      panel('Archivos', null, `<sami-tree label="Archivos" variant="files" guides expanded='["docs","fin"]' items="${j([{ id: 'docs', label: 'Documentos', icon: 'folder', children: [{ id: 'c1', label: 'Contrato Norte Labs.pdf', icon: 'file-text', meta: '284 KB' }, { id: 'fin', label: 'Finanzas', icon: 'folder', children: [{ id: 'f1', label: 'Cierre noviembre.xlsx', icon: 'table', meta: '48 KB' }] }] }, { id: 'img', label: 'Imágenes', icon: 'folder', badge: 12, children: [{ id: 'i1', label: 'logo.svg', icon: 'image' }] }])}"></sami-tree>`, 6),
      panel('Con casillas y filtro', null, `<sami-tree label="Permisos" checkable filterable filter-placeholder="Filtrar permisos" expanded='["ventas"]' items="${j([{ id: 'ventas', label: 'Ventas', children: [{ id: 'v1', label: 'Ver pedidos' }, { id: 'v2', label: 'Crear facturas' }] }, { id: 'fin', label: 'Finanzas', children: [{ id: 'f1', label: 'Ver informes' }, { id: 'f2', label: 'Aprobar gastos' }] }])}"></sami-tree>`, 6),
    )],
  vacios: ['Estados vacíos', 'Qué mostrar cuando todavía no hay nada.', () =>
    grid(
      panel('Primera vez', null, '<sami-empty-state icon="file-text" heading="Aún no tienes facturas" description="Crea la primera y aparecerá aquí."><sami-button slot="actions" variant="primary" icon="plus" href="#/facturacion/nueva-factura" label="Nueva factura"></sami-button></sami-empty-state>', 6),
      panel('Sin resultados', null, '<sami-empty-state icon="search" heading="Nada coincide con «zzz»" description="Prueba con otra palabra." size="compact"></sami-empty-state>', 6),
    )],
  calendario: ['Calendario', 'Mes, semana y día con eventos editables.', () =>
    `<sami-calendar label="Agenda del equipo" views="month,week,day" editable selectable events="${j([0, 1, 2, 4, 6, 9].map((d, i) => { const day = new Date(Date.now() + d * 864e5).toISOString().slice(0, 10); return { id: `e${i}`, title: ['Revisión semanal', 'Demo con Norte Labs', 'Cierre de mes', 'Capacitación', 'Retro', 'Viaje a Cusco'][i], start: `${day}T${['09:00', '11:00', '15:00', '10:00', '16:00', '08:00'][i]}`, end: `${day}T${['10:00', '12:00', '17:00', '12:00', '17:00', '18:00'][i]}`, tone: ['accent', 'success', 'warning', 'info', 'neutral', 'danger'][i] }; }))}"></sami-calendar>`],
  mapa: ['Mapa', 'Sedes y repartos sobre un mapa interactivo.', () =>
    `<sami-map label="Sedes" height="420px" fit-markers markers="${j([{ id: 'l', lat: -12.09, lng: -77.03, label: 'Lima · Miraflores', tone: 'accent', href: '#/sedes' }, { id: 'a', lat: -16.4, lng: -71.54, label: 'Arequipa' }, { id: 'c', lat: -13.53, lng: -71.97, label: 'Cusco' }, { id: 't', lat: -8.11, lng: -79.03, label: 'Trujillo' }])}"></sami-map>`],
  chat: ['Chat', 'Conversación con mensajes propios, estados de lectura y redacción.', () =>
    `<sami-chat id="c1" heading="Lucía Paredes" subheading="Ventas" status="online" me="Ana Torres" height="440px" messages="${j([{ id: '1', author: PEOPLE[0], text: '¿Viste el cierre de noviembre?', time: new Date(Date.now() - 50 * 6e4).toISOString() }, { id: '2', author: 'Ana Torres', text: 'Sí, subimos un 8 %. ¡Bien!', time: new Date(Date.now() - 45 * 6e4).toISOString(), mine: true, status: 'read' }])}"></sami-chat>`],
};

/* ============================================================ FORMULARIOS */
const FORMS = {
  constructor: ['Constructor de formularios', 'Arma un formulario arrastrando campos y mira la vista previa al momento.', () =>
    `<div class="sami-grid sami-items-start"><div class="sami-g-col-12 sami-g-col-lg-3 sami-min-w-0">${panel('Campos disponibles', 'Pulsa para añadir.', `<div class="sami-vstack sami-gap-4">${['Texto', 'Correo', 'Número', 'Fecha', 'Selección', 'Casilla'].map(t => `<sami-button size="sm" icon="plus" data-add="${t}" label="${t}"></sami-button>`).join('')}</div>`)}</div>
    <div class="sami-g-col-12 sami-g-col-md-6 sami-g-col-lg-4 sami-min-w-0">${panel('Orden', 'Arrastra para reordenar.', '<sami-sortable id="fb-list" label="Campos del formulario" empty-text="Añade un campo"></sami-sortable>')}</div>
    <div class="sami-g-col-12 sami-g-col-md-6 sami-g-col-lg-5 sami-min-w-0">${panel('Vista previa', null, '<form class="sami-vstack sami-gap-4" id="fb-prev" onsubmit="return false"></form>')}</div></div>`,
    root => {
      const list = $in(root, '#fb-list');
      let items = [{ id: 'f1', label: 'Nombre', kind: 'Texto' }, { id: 'f2', label: 'Correo', kind: 'Correo' }];
      const draw = () => {
        list.items = items.map(x => ({ id: x.id, label: x.label, description: x.kind, icon: 'grip-vertical' }));
        $in(root, '#fb-prev').innerHTML = items.map(x => ({ Texto: `<sami-text-field label="${x.label}"></sami-text-field>`, Correo: `<sami-text-field type="email" label="${x.label}"></sami-text-field>`, Número: `<sami-number-field label="${x.label}"></sami-number-field>`, Fecha: `<sami-date-picker label="${x.label}"></sami-date-picker>`, Selección: `<sami-select label="${x.label}" placeholder="Elige"></sami-select>`, Casilla: `<sami-checkbox label="${x.label}"></sami-checkbox>` }[x.kind])).join('') + '<sami-button variant="primary" label="Enviar"></sami-button>';
      };
      root.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.add; items.push({ id: `f${Date.now()}`, label: `${k} ${items.length + 1}`, kind: k }); draw(); ok('Campo añadido', k); }));
      list.addEventListener('samiChange', ev => { items = ev.detail.items.map(x => items.find(y => y.id === x.id)).filter(Boolean); draw(); });
      draw();
    }],
  campos: ['Tipos de campo', 'Todos los controles de entrada de SAMI en un formulario.', () =>
    panel('Datos del cliente', null, `<form class="sami-grid-fit sami-mb-4" onsubmit="return false">
      <sami-text-field label="Nombre" required></sami-text-field><sami-text-field label="Correo" type="email" icon="mail"></sami-text-field>
      <sami-text-field label="Sitio web" prefix-text="https://"></sami-text-field><sami-number-field label="Empleados" min="1" value="12"></sami-number-field>
      <sami-select id="fc-sel" label="País" value="PE"></sami-select><sami-combobox id="fc-combo" label="Ciudad" placeholder="Escribe para buscar" clearable></sami-combobox>
      <sami-chips-input label="Etiquetas" value='["B2B","Lima"]' placeholder="Añade y pulsa Enter"></sami-chips-input><sami-password-field label="Contraseña"></sami-password-field>
      <sami-radio-group label="Tipo" orientation="horizontal" value="emp" options='[{"value":"emp","label":"Empresa"},{"value":"per","label":"Persona"}]'></sami-radio-group><sami-switch label="Enviar boletín" checked></sami-switch>
      <sami-textarea class="sami-g-col-full" label="Notas" rows="3" auto-resize></sami-textarea>
    </form>`),
    root => {
      $in(root, '#fc-sel').options = [['PE', 'Perú'], ['CO', 'Colombia'], ['CL', 'Chile'], ['MX', 'México']].map(([value, label]) => ({ value, label }));
      $in(root, '#fc-combo').options = CITIES;
    }],
  fechas: ['Fechas', 'Día, mes y rango con límites.', () =>
    grid(
      panel('Un día', null, stack('<sami-date-picker label="Fecha de entrega" hint="Solo días futuros" id="fd-min"></sami-date-picker>', '<sami-date-picker label="Mes de cierre" type="month"></sami-date-picker>'), 6),
      panel('Rango', null, '<sami-date-picker id="fd-range" label="Periodo del informe" range></sami-date-picker><p class="sami-text-muted sami-mt-4" id="fd-out" role="status"></p>', 6),
    ), root => { $in(root, '#fd-min').min = new Date().toISOString().slice(0, 10); $in(root, '#fd-range').addEventListener('samiChange', ev => ($in(root, '#fd-out').textContent = `Elegiste: ${ev.detail}`)); }],
  horas: ['Horas y horarios', 'Hora suelta, franjas libres para reservar y horario semanal.', () =>
    grid(
      panel('Hora', null, stack('<sami-time-picker label="Hora de inicio" value="09:30"></sami-time-picker>', '<sami-time-picker label="Hora (12 h)" hour-cycle="12" value="14:15"></sami-time-picker>', '<sami-range label="Ventana de entrega" dual min="480" max="1320" step="30" value="[540,1080]" value-format="time" show-value show-limits></sami-range>'), 5),
      panel('Franjas para reservar', null, '<sami-time-slots id="fh-slots" label="Elige día y hora" days="7" from="09:00" to="17:00" interval="30" taken=\'["10:00","13:30"]\'></sami-time-slots>', 7),
      panel('Horario semanal', null, '<sami-weekly-hours id="fh-week" label="Horario de atención"></sami-weekly-hours>', 12),
    ), root => { $in(root, '#fh-slots').addEventListener('samiChange', ev => ok('Hora elegida', new Date(ev.detail).toLocaleString('es', { weekday: 'long', hour: '2-digit', minute: '2-digit' }))); $in(root, '#fh-week').addEventListener('samiChange', () => ok('Horario actualizado')); }],
  editor: ['Editor de texto', 'Texto enriquecido con atajos de Markdown y contador de palabras.', () =>
    panel('Artículo', null, '<sami-rich-text label="Contenido" word-count markdown-shortcuts rows="10" value="<h2>Cómo cerramos el mes en dos días</h2><p>Escribe aquí. Prueba <strong>**negrita**</strong> o una lista con «- ».</p>"></sami-rich-text>')],
  deslizadores: ['Deslizadores y valoración', 'Rangos, precios y estrellas.', () =>
    grid(
      panel('Rangos', null, stack('<sami-range label="Volumen" value="60" show-value></sami-range>', '<sami-range label="Precio" dual min="0" max="500" step="10" value="[40,260]" value-format="currency" show-value show-limits></sami-range>', '<sami-range label="Descuento" max="50" value="15" suffix="%" show-value></sami-range>'), 6),
      panel('Valoración', null, stack('<sami-rating id="fr" label="¿Qué te pareció la atención?" value="4" show-value></sami-rating>', '<sami-rating label="Media de reseñas" value="4.5" readonly show-value caption="(128 reseñas)"></sami-rating>'), 6),
    ), root => $in(root, '#fr').addEventListener('samiChange', ev => ok('¡Gracias!', `${ev.detail} de 5`))],
  color: ['Color', 'Paletas con contraste comprobado y color libre.', () =>
    grid(
      panel('Color de marca', null, '<sami-color-picker id="fco" label="Color principal" value="#2f6bea" show-input show-contrast allow-custom></sami-color-picker>', 6),
      panel('Vista previa', null, '<div class="sami-hstack sami-flex-wrap sami-gap-3 sami-p-4 sami-rounded-md sami-bg-surface-2" id="fco-prev"><sami-button variant="primary" label="Botón"></sami-button><sami-badge tone="accent">Insignia</sami-badge></div>', 6),
    ), root => $in(root, '#fco').addEventListener('samiChange', ev => $in(root, '#fco-prev').style.setProperty('--sami-accent', ev.detail))],
  archivos: ['Subir archivos', 'Arrastrar y soltar, varios archivos, límite de tamaño.', () =>
    grid(
      panel('Documentos', null, '<sami-file-upload id="fu" label="Contratos" hint="PDF de hasta 10 MB" accept=".pdf" multiple max-size-mb="10"></sami-file-upload>', 6),
      panel('Imagen de perfil', null, '<sami-file-upload label="Foto" hint="JPG o PNG, cuadrada" accept="image/*"></sami-file-upload>', 6),
    ), root => $in(root, '#fu').addEventListener('samiChange', ev => ev.detail && ev.detail.length && ok(`${ev.detail.length} archivo(s) listos`))],
  transferencia: ['Lista de transferencia', 'Dos listas y flechas para pasar elementos de un lado a otro: columnas de un informe, miembros de un equipo o permisos de un rol.', () =>
    `<div class="sami-grid sami-items-start">
      ${panel('Columnas del informe', 'Marca columnas y pásalas con la flecha; doble clic pasa una sola. La tabla de abajo usa las de la derecha, en ese orden.', `<sami-transfer id="tr-cols" label="Columnas visibles" source-label="Disponibles" target-label="En el informe" height="240px" hint="El orden de la derecha es el orden de las columnas."></sami-transfer><div class="sami-mt-5"><sami-data-table id="tr-table" caption="Vista previa del informe" page-size="4" searchable="false"></sami-data-table></div>`, 7)}
      ${panel('Miembros del equipo', 'Con correo como segunda línea y filtro sin acentos (prueba «lucia»).', `<sami-transfer id="tr-team" label="Equipo de Finanzas" target-label="En el equipo" height="220px" name="miembros"></sami-transfer><p class="sami-small sami-text-muted sami-mt-4 sami-mb-1">Valor (evento <code>samiChange</code>):</p><pre class="sami-m-0 sami-p-3 sami-rounded-md sami-bg-surface-2 sami-small sami-text-break" style="white-space: pre-wrap" id="tr-out"></pre>`, 5)}
      ${panel('Permisos del rol «Analista»', 'Las opciones bloqueadas no se pueden mover. Al guardar se valida que haya al menos un permiso de lectura.', `<sami-transfer id="tr-perm" label="Permisos" source-label="Sin conceder" target-label="Concedidos" height="200px" filterable="false"></sami-transfer><div class="sami-hstack sami-justify-end sami-gap-2 sami-mt-4"><sami-button id="tr-perm-reset" label="Restablecer"></sami-button><sami-button id="tr-perm-save" variant="primary" label="Guardar permisos"></sami-button></div>`)}
    </div>`,
    root => {
      const COLS = [['client', 'Cliente'], ['country', 'País'], ['plan', 'Plan'], ['mrr', 'MRR'], ['users', 'Usuarios'], ['since', 'Cliente desde'], ['last', 'Último acceso'], ['owner', 'Responsable'], ['state', 'Estado'], ['nps', 'NPS']];
      const ROWS = [
        { client: 'Casa Norte', country: 'Perú', plan: 'Business', mrr: 'US$ 1.240', users: 42, since: 'mar 2024', last: 'hoy', owner: 'Lucía Paredes', state: 'Activo', nps: 62 },
        { client: 'Altiplano Foods', country: 'Bolivia', plan: 'Growth', mrr: 'US$ 680', users: 18, since: 'ago 2025', last: 'ayer', owner: 'Mateo Quispe', state: 'Activo', nps: 48 },
        { client: 'Rumbo Logística', country: 'Chile', plan: 'Business', mrr: 'US$ 2.100', users: 55, since: 'ene 2023', last: 'hoy', owner: 'Valeria Soto', state: 'En riesgo', nps: 21 },
        { client: 'Andes Studio', country: 'Perú', plan: 'Starter', mrr: 'US$ 120', users: 4, since: 'oct 2026', last: 'hace 3 días', owner: 'Diego Ramos', state: 'Prueba', nps: 70 },
      ];
      const cols = $in(root, '#tr-cols');
      const tbl = $in(root, '#tr-table');
      cols.options = COLS.map(([value, label]) => ({ value, label }));
      cols.value = ['client', 'plan', 'mrr', 'state'];
      const draw = v => {
        tbl.columns = v.map(k => ({ key: k, label: COLS.find(c => c[0] === k)[1], ...(k === 'state' ? { type: 'badge', tones: { Activo: 'success', 'En riesgo': 'warning', Prueba: 'info' } } : {}) }));
        tbl.rows = ROWS.map((r, i) => ({ id: i, ...r }));
      };
      draw(cols.value);
      cols.addEventListener('samiChange', ev => draw(ev.detail));

      const team = $in(root, '#tr-team');
      const out = $in(root, '#tr-out');
      team.options = PEOPLE.map(n => ({ value: n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '.'), label: n, description: `${n.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')}@nortelabs.example` }));
      team.value = ['valeria.soto'];
      const show = v => (out.textContent = JSON.stringify(v));
      show(team.value);
      team.addEventListener('samiChange', ev => show(ev.detail));

      const perm = $in(root, '#tr-perm');
      const PERMS = [
        { value: 'dash.read', label: 'Ver paneles', description: 'Obligatorio para todos los roles', disabled: true },
        { value: 'rep.read', label: 'Ver informes' },
        { value: 'rep.write', label: 'Crear y editar informes' },
        { value: 'rep.share', label: 'Compartir informes' },
        { value: 'data.export', label: 'Exportar datos' },
        { value: 'bill.read', label: 'Ver facturación' },
        { value: 'users.admin', label: 'Gestionar personas', disabled: true, description: 'Solo administradores' },
      ];
      const DEFAULT = ['dash.read', 'rep.read'];
      perm.options = PERMS;
      perm.value = DEFAULT.slice();
      perm.addEventListener('samiChange', () => (perm.error = undefined));
      $in(root, '#tr-perm-reset').addEventListener('click', () => ((perm.value = DEFAULT.slice()), (perm.error = undefined)));
      $in(root, '#tr-perm-save').addEventListener('click', () => {
        const v = Array.isArray(perm.value) ? perm.value : [];
        perm.error = v.some(x => /\.read$/.test(x) && x !== 'dash.read') ? undefined : 'Concede al menos un permiso de lectura además de «Ver paneles»';
        if (!perm.error) ok('Permisos guardados', `${v.length} permisos para «Analista»`);
      });
    }],
  validacion: ['Validación', 'Errores claros al enviar, con foco en el primer campo con problema.', () =>
    panel('Crear cuenta de empresa', 'Pulsa «Crear» con campos vacíos para ver los errores.', `<form class="sami-grid-fit sami-mb-4" id="fv" novalidate>
      <sami-text-field id="fv-name" label="Razón social" required></sami-text-field><sami-text-field id="fv-ruc" label="RUC" hint="11 cifras" required></sami-text-field>
      <sami-text-field id="fv-mail" label="Correo de facturación" type="email" required></sami-text-field><sami-number-field id="fv-emp" label="Empleados" min="1" max="10000" required></sami-number-field>
      <sami-checkbox id="fv-terms" class="sami-g-col-full" label="Acepto los términos" required></sami-checkbox>
      <div class="sami-g-col-full"><sami-button type="submit" variant="primary" label="Crear"></sami-button></div></form>`),
    root => $in(root, '#fv').addEventListener('submit', ev => {
      ev.preventDefault();
      const f = id => $in(root, id);
      const rules = [['#fv-name', v => (v || '').trim().length > 2, 'Escribe la razón social'], ['#fv-ruc', v => /^\d{11}$/.test(v || ''), 'El RUC tiene 11 cifras'], ['#fv-mail', v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || ''), 'Escribe un correo válido'], ['#fv-emp', v => Number(v) >= 1, 'Indica cuántas personas trabajan']];
      let first = null;
      rules.forEach(([id, test, msg]) => { const el = f(id); el.error = test(el.value) ? undefined : msg; if (el.error && !first) first = el; });
      const t = f('#fv-terms');
      t.error = t.checked ? undefined : 'Necesitas aceptar los términos';
      if (t.error && !first) first = t;
      if (first) return (first.setFocus && first.setFocus(), fail('Revisa los campos marcados'));
      ok('Cuenta creada');
    })],
  pasos: ['Formulario por pasos', 'Un asistente que valida cada paso antes de seguir.', () =>
    panel('Alta de proveedor', null, `<sami-stepper id="fs-steps" label="Pasos" current="0" steps='${JSON.stringify([{ label: 'Empresa' }, { label: 'Contacto' }, { label: 'Pago' }, { label: 'Confirmar' }])}'></sami-stepper>
      <div class="sami-mt-4">
        <div data-step="0" class="sami-grid-fit sami-mb-4"><sami-text-field id="fs-a" label="Razón social" required></sami-text-field><sami-select id="fs-cat" label="Rubro" value="Textil"></sami-select></div>
        <div data-step="1" class="sami-grid-fit sami-mb-4" hidden><sami-text-field id="fs-b" label="Persona de contacto" required></sami-text-field><sami-text-field label="Teléfono" type="tel"></sami-text-field></div>
        <div data-step="2" class="sami-grid-fit sami-mb-4" hidden><sami-select id="fs-bank" label="Banco" value="Banco Andino"></sami-select><sami-text-field id="fs-c" label="Número de cuenta" required></sami-text-field></div>
        <div data-step="3" hidden><sami-alert tone="success" heading="Todo listo">Revisa los datos y pulsa «Crear proveedor».</sami-alert></div>
      </div>
      <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4 sami-mt-4"><sami-button id="fs-prev" label="Atrás" disabled></sami-button><sami-button id="fs-next" variant="primary" label="Siguiente"></sami-button></div>`),
    root => {
      let step = 0;
      const req = ['#fs-a', '#fs-b', '#fs-c'];
      $in(root, '#fs-cat').options = ['Textil', 'Empaque', 'Plantas'].map(v => ({ value: v, label: v }));
      $in(root, '#fs-bank').options = ['Banco Andino', 'Caja Sur'].map(v => ({ value: v, label: v }));
      const go = n => { step = n; root.querySelectorAll('[data-step]').forEach(d => (d.hidden = Number(d.dataset.step) !== step)); $in(root, '#fs-steps').current = step; $in(root, '#fs-prev').disabled = step === 0; $in(root, '#fs-next').label = step === 3 ? 'Crear proveedor' : 'Siguiente'; };
      $in(root, '#fs-prev').addEventListener('click', () => go(step - 1));
      $in(root, '#fs-next').addEventListener('click', () => {
        if (step === 3) return (ok('Proveedor creado'), go(0));
        const el = req[step] && $in(root, req[step]);
        if (el) { el.error = (el.value || '').trim() ? undefined : 'Este dato es obligatorio'; if (el.error) return el.setFocus && el.setFocus(); }
        go(step + 1);
      });
    }],
};

/* ================================================================ TABLAS */
const ORDERS = () => rowsOf('orders');
const TABLES = {
  herramientas: ['Tabla con herramientas', 'Búsqueda, selección, acciones en lote y exportación.', () =>
    `<sami-data-table id="tt" caption="Pedidos" page-size="8" selectable search-placeholder="Buscar pedido o cliente"><sami-button slot="toolbar" size="sm" icon="download" id="tt-exp" label="Exportar"></sami-button><sami-button slot="toolbar" size="sm" variant="danger-ghost" icon="archive" id="tt-arch" label="Archivar" disabled></sami-button></sami-data-table>`,
    root => {
      const t = $in(root, '#tt');
      t.columns = [{ key: 'id', label: 'Pedido' }, { key: 'customer', label: 'Cliente', type: 'user' }, { key: 'total', label: 'Total', type: 'currency', sortable: true }, { key: 'state', label: 'Estado', type: 'badge', tones: { Pagado: 'success', Pendiente: 'warning', Enviado: 'info', Entregado: 'accent', Cancelado: 'neutral' } }, { key: 'date', label: 'Fecha', type: 'date', sortable: true, hideBelow: 800 }];
      t.rows = ORDERS();
      t.addEventListener('samiSelectionChange', ev => ($in(root, '#tt-arch').disabled = !ev.detail.length));
      $in(root, '#tt-exp').addEventListener('click', () => ok('CSV listo'));
      $in(root, '#tt-arch').addEventListener('click', () => ok(`${t.selected.length} archivados`));
    }],
  basicas: ['Tablas básicas', 'Compacta, sin búsqueda y con totales.', () =>
    grid(
      panel('Compacta', null, table({ caption: 'Productos más vendidos', searchable: false, pageSize: 6, columns: [{ key: 'name', label: 'Producto' }, { key: 'units', label: 'Unidades', type: 'number' }, { key: 'rev', label: 'Ingresos', type: 'currency' }], rows: PRODUCTS.slice(0, 6).map((p, i) => ({ id: i, name: p, units: 420 - i * 52, rev: (420 - i * 52) * (18 + i * 3) })) }), 6),
      panel('Variación', null, table({ caption: 'Ventas por ciudad', searchable: false, pageSize: 6, columns: [{ key: 'city', label: 'Ciudad' }, { key: 'v', label: 'Ventas', type: 'currency' }, { key: 'd', label: 'Cambio', type: 'delta' }], rows: CITIES.slice(0, 6).map((c, i) => ({ id: i, city: c, v: 90000 - i * 11000, d: [8.2, -3.1, 4.4, 12, -0.8, 2.5][i] })) }), 6),
    )],
  cuadricula: ['Cuadrícula de datos', 'Muchas columnas, orden, columnas que se ocultan en pantallas pequeñas.', () =>
    `<sami-data-table id="tg" caption="Empleados" page-size="12" density="compact"></sami-data-table>`,
    root => {
      const t = $in(root, '#tg');
      t.columns = [{ key: 'id', label: 'ID' }, { key: 'name', label: 'Persona', type: 'user' }, { key: 'role', label: 'Puesto' }, { key: 'team', label: 'Área', hideBelow: 700 }, { key: 'city', label: 'Sede', hideBelow: 900 }, { key: 'salary', label: 'Sueldo', type: 'currency', sortable: true, hideBelow: 1000 }, { key: 'since', label: 'Ingreso', type: 'date', sortable: true, hideBelow: 1100 }, { key: 'state', label: 'Estado', type: 'badge', tones: { Activo: 'success', 'De vacaciones': 'info', Licencia: 'warning', Baja: 'neutral' } }];
      t.rows = rowsOf('employees');
    }],
  edicion: ['Edición en la tabla', 'Cambia precios y estados sin salir de la lista: Enter o doble clic para editar.', () =>
    `<sami-data-table id="te" caption="Lista de precios" page-size="10"></sami-data-table>`,
    root => {
      const t = $in(root, '#te');
      t.columns = [{ key: 'name', label: 'Producto' }, { key: 'price', label: 'Precio', type: 'currency', editable: 'number' }, { key: 'stock', label: 'Stock', type: 'number', editable: 'number' }, { key: 'state', label: 'Estado', type: 'badge', tones: { Activo: 'success', Borrador: 'neutral', Agotado: 'danger' }, editable: 'select', options: ['Activo', 'Borrador', 'Agotado'] }];
      t.rows = PRODUCTS.map((p, i) => ({ id: `p${i}`, name: p, price: 12 + i * 7.5, stock: (i * 37) % 120, state: i % 5 === 3 ? 'Agotado' : 'Activo' }));
      t.addEventListener('samiCellEdit', ev => ok('Guardado', `${ev.detail.key}: ${ev.detail.previous} → ${ev.detail.value}`));
    }],
  infinita: ['Desplazamiento infinito', 'Carga más filas al llegar al final, con botón de respaldo.', () =>
    `<sami-data-table id="ti" caption="Movimientos" page-size="15" infinite has-more></sami-data-table>`,
    root => {
      const t = $in(root, '#ti');
      const all = rowsOf('transactions');
      let n = 15;
      t.columns = [{ key: 'id', label: 'Movimiento' }, { key: 'name', label: 'Descripción' }, { key: 'amount', label: 'Importe', type: 'currency' }, { key: 'date', label: 'Fecha', type: 'date', hideBelow: 700 }];
      t.rows = all.slice(0, n);
      t.addEventListener('samiLoadMore', () => setTimeout(() => { n += 15; t.rows = all.slice(0, n); t.hasMore = n < all.length; }, 700));
    }],
  movil: ['Tabla en móvil', 'En pantallas estrechas, cada fila se ve como tarjeta.', () =>
    `<sami-preview-frame device="mobile" label="Vista previa en móvil" min-height="520"><div class="sami-p-3">${table({ caption: 'Pedidos', pageSize: 6, clickable: true, columns: [{ key: 'id', label: 'Pedido' }, { key: 'total', label: 'Total', type: 'currency' }, { key: 'state', label: 'Estado', type: 'badge', tones: { Pagado: 'success', Pendiente: 'warning', Enviado: 'info', Entregado: 'accent', Cancelado: 'neutral' } }], rows: ORDERS().slice(0, 12).map(o => ({ id: o.id, total: o.total, state: o.state })) })}</div></sami-preview-frame>`],
};

/* =============================================================== GRÁFICOS */
const L = MONTHS;
const CH = {
  areas: ['Áreas', 'Evolución de un total y su composición.', [
    ['Ingresos', { type: 'area', format: 'currency', label: 'Ingresos', data: { labels: L, series: [{ name: 'Ingresos', values: wave(42000, 2100, 12, 3000) }] } }, 6],
    ['Por canal (apiladas)', { type: 'area', stacked: true, format: 'currency', label: 'Ingresos por canal', data: { labels: L, series: [{ name: 'Web', values: wave(20000, 1200, 12, 1500) }, { name: 'App', values: wave(9000, 800, 12, 900, 2) }, { name: 'Tiendas', values: wave(12000, 300, 12, 700, 3) }] } }, 6],
  ]],
  barras: ['Barras', 'Comparar categorías: verticales, horizontales, agrupadas y apiladas.', [
    ['Pedidos por mes', { type: 'bar', label: 'Pedidos por mes', target: 1200, data: { labels: L, series: [{ name: 'Pedidos', values: wave(900, 40, 12, 120) }] } }, 6],
    ['Top productos', { type: 'bar', horizontal: true, values: true, label: 'Unidades por producto', data: { labels: PRODUCTS.slice(0, 6), series: [{ name: 'Unidades', values: [420, 380, 310, 260, 220, 180] }] } }, 6],
    ['Este año y el anterior', { type: 'bar', label: 'Ventas por trimestre', format: 'currency', data: { labels: ['T1', 'T2', 'T3', 'T4'], series: [{ name: '2026', values: [210000, 240000, 232000, 280000] }, { name: '2025', values: [180000, 205000, 215000, 240000] }] } }, 6],
    ['Por estado (apiladas)', { type: 'bar', stacked: true, label: 'Tickets por estado', data: { labels: ['L', 'M', 'X', 'J', 'V'], series: [{ name: 'Resueltos', values: [22, 26, 19, 30, 24] }, { name: 'Abiertos', values: [6, 4, 8, 5, 7] }] } }, 6],
  ]],
  lineas: ['Líneas', 'Tendencias en el tiempo y comparación con el periodo anterior.', [
    ['Visitas', { type: 'line', label: 'Visitas por día', data: { labels: Array.from({ length: 30 }, (_, i) => `${i + 1}`), series: [{ name: 'Este mes', values: wave(1800, 12, 30, 260) }, { name: 'Mes anterior', comparison: true, values: wave(1700, 8, 30, 200, 3) }] } }, 12],
    ['Conversión', { type: 'line', format: 'percent', label: 'Conversión', data: { labels: L, series: [{ name: 'Web', values: wave(2, 0.1, 12, 0.3).map(v => v) }, { name: 'App', values: wave(3, 0.12, 12, 0.4, 2) }] } }, 12],
  ]],
  anillos: ['Anillos', 'Partes de un todo, con el total en el centro.', [
    ['Clientes por plan', { type: 'donut', label: 'Clientes por plan', data: { labels: ['Starter', 'Growth', 'Business', 'Enterprise'], series: [{ name: 'Clientes', values: [612, 418, 186, 68] }] } }, 6],
    ['Gasto por área', { type: 'donut', format: 'currency', label: 'Gasto por área', data: { labels: ['Marketing', 'Ventas', 'Producto', 'Soporte'], series: [{ name: 'Gasto', values: [42000, 38000, 61000, 22000] }] } }, 6],
  ]],
  circulares: ['Circulares', 'Pocas partes, muy distintas entre sí.', [
    ['Dispositivo', { type: 'pie', label: 'Visitas por dispositivo', data: { labels: ['Móvil', 'Escritorio', 'Tableta'], series: [{ name: 'Visitas', values: [64, 31, 5] }] } }, 6],
    ['Método de pago', { type: 'pie', label: 'Pagos por método', data: { labels: ['Tarjeta', 'Billetera', 'Efectivo'], series: [{ name: 'Pagos', values: [71, 21, 8] }] } }, 6],
  ]],
  polar: ['Área polar', 'Sectores iguales cuyo radio muestra el valor.', [
    ['Pedidos por canal', { type: 'polar', label: 'Pedidos por canal', data: { labels: ['Web', 'App', 'Tienda física', 'Teléfono', 'Marketplace'], series: [{ name: 'Pedidos', values: [420, 310, 180, 60, 140] }] } }, 6],
    ['Consultas por especialidad', { type: 'polar', label: 'Consultas', data: { labels: ['General', 'Pediatría', 'Cardiología', 'Ginecología'], series: [{ name: 'Consultas', values: [420, 210, 96, 150] }] } }, 6],
  ]],
  radar: ['Radar', 'Comparar perfiles en varias dimensiones.', [
    ['Producto frente a competencia', { type: 'radar', label: 'Comparación de producto', data: { labels: ['Precio', 'Calidad', 'Soporte', 'Facilidad', 'Funciones', 'Integraciones'], series: [{ name: 'SAMI', values: [80, 88, 92, 85, 74, 70] }, { name: 'Media del mercado', comparison: true, values: [70, 72, 65, 68, 80, 75] }] } }, 12],
  ]],
  dispersion: ['Dispersión', 'Relación entre dos medidas.', [
    ['Precio y unidades vendidas', { type: 'scatter', label: 'Precio frente a unidades', xLabel: 'Precio (US$)', yLabel: 'Unidades', data: { labels: [], series: [{ name: 'Productos', values: [], points: Array.from({ length: 24 }, (_, i) => [10 + i * 6, Math.round(400 - i * 12 + ((i * 37) % 60))]) }] } }, 12],
  ]],
  combinados: ['Combinados', 'Barras y línea sobre el mismo eje.', [
    ['Ventas y objetivo', { type: 'bar', format: 'currency', label: 'Ventas y objetivo', data: { labels: L, series: [{ name: 'Ventas', values: wave(80000, 3000, 12, 6000) }, { name: 'Objetivo', type: 'line', values: L.map((_, i) => 82000 + i * 2800) }] } }, 12],
  ]],
  indicadores: ['Indicadores', 'Un valor frente a su máximo y su meta.', [
    ['Cuota de ventas', { type: 'gauge', format: 'percent', max: 100, target: 85, label: 'Cuota de ventas', data: { labels: ['Cuota'], series: [{ name: 'Cuota', values: [72] }] } }, 4],
    ['Satisfacción', { type: 'gauge', max: 10, target: 8, label: 'Satisfacción de clientes', data: { labels: ['CSAT'], series: [{ name: 'CSAT', values: [8.6] }] } }, 4],
    ['Uso de disco', { type: 'gauge', format: 'percent', max: 100, target: 90, label: 'Uso de disco', data: { labels: ['Disco'], series: [{ name: 'Disco', values: [64] }] } }, 4],
  ]],
  avanzados: ['Mapas de calor', 'Patrones por día y hora o por cohorte.', [
    ['Tickets por día y hora', { type: 'heatmap', values: true, label: 'Tickets por día y hora', data: { labels: ['8', '10', '12', '14', '16', '18'], series: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'].map((d, k) => ({ name: d, values: [3, 8, 12, 9, 11, 4].map((v, h) => v + ((k * 3 + h) % 5)) })) } }, 12],
  ]],
};
const chartPage = k => {
  const [title, desc, list] = CH[k];
  return page(title, desc, grid(...list.map(([t, o, span]) => panel(t, null, chart({ height: 260, ...o }), span))));
};

export const SHOWCASE = {
  ui: Object.keys(UI).map(k => ({ key: k, title: UI[k][0] })),
  forms: Object.keys(FORMS).map(k => ({ key: k, title: FORMS[k][0] })),
  tables: Object.keys(TABLES).map(k => ({ key: k, title: TABLES[k][0] })),
  charts: Object.keys(CH).map(k => ({ key: k, title: CH[k][0] })),
};
export const SHOWCASE_PAGES = {
  ...Object.fromEntries(Object.entries(UI).map(([k, [t, d, b, i]]) => [`#/ui/${k}`, page(t, d, b, i)])),
  ...Object.fromEntries(Object.entries(FORMS).map(([k, [t, d, b, i]]) => [`#/formularios/${k}`, page(t, d, b, i)])),
  ...Object.fromEntries(Object.entries(TABLES).map(([k, [t, d, b, i]]) => [`#/tablas/${k}`, page(t, d, b, i)])),
  ...Object.fromEntries(Object.keys(CH).map(k => [`#/graficos/${k}`, chartPage(k)])),
};
export { esc, usd };
