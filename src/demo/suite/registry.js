/*
  Registro del catálogo: menú lateral completo, rutas de todas las páginas y
  títulos de las rutas de detalle (que no salen en el menú pero sí en el buscador).
*/
import { ENTITIES, listPage, detailPage } from './crud.js';
import './entities-biz.js';
import './entities-org.js';
import { DASHBOARD_PAGES } from './dashboards.js';
import { SCREEN_PAGES, AUTH_KINDS } from './screens.js';
import { SHOWCASE, SHOWCASE_PAGES } from './showcase.js';
import { OPS_PAGES } from './apps-ops.js';
import { AI_PAGES } from './apps-ai.js';
import { COMPROBANTE_PAGES } from './comprobantes.js';
import { MEDIA_PAGES } from './multimedia.js';
import { EXPORT_PAGES } from './exportar.js';
import { MOBILE_PAGES } from './movil.js';
import { TRAVEL_PAGES } from './viajes.js';
import { COMMERCE_PAGES } from './comercio.js';
import { LEARN_PAGES } from './aprendizaje.js';
import { TOOL_PAGES } from './herramientas.js';
import { DESIGN_PAGES } from './diseno.js';
import { SUBSCRIPTION_PAGES } from './suscripciones.js';
import { LANDING_PAGES } from './landings.js';
import { SECTOR_PAGES } from './sectores.js';
import { homePage } from './inicio.js';

/** Enlace del menú a la lista de una entidad. */
const L = (id, label) => ({ label: label || ENTITIES[id].title, href: ENTITIES[id].list });
const I = (label, href, icon, extra = {}) => ({ label, href, icon, ...extra });
const G = (label, icon, children) => ({ label, icon, children });

/**
 * Tipos de grupo del menú, en orden. La portada (#/inicio) los usa para presentar las áreas con
 * los mismos textos que el menú (y scripts/docs-site.js, para la versión sin JavaScript).
 */
export const NAV_KINDS = [
  { kind: 'suite', title: 'Áreas del negocio', desc: 'Lo que usa una empresa en el día a día, con datos de ejemplo de Norte Labs S.A.C.' },
  { kind: 'sector', title: 'Apps por sector', desc: 'Aplicaciones de otros rubros, cada una con su flujo de principio a fin.' },
  { kind: 'templates', title: 'Plantillas de pantallas', desc: 'Pantallas sueltas que casi todo proyecto necesita: acceso, precios, perfil, páginas legales y de error.' },
  { kind: 'components', title: 'Componentes en contexto', desc: 'Los componentes dentro de pantallas reales, para comparar variantes antes de elegir.' },
];

/**
 * Menú de SAMI Suite. Cada grupo lleva `kind` (ver NAV_KINDS), un icono y una descripción
 * corta: sami-nav ignora esos campos; la portada y la página de ejemplos los muestran.
 */
export const NAV = [
  {
    heading: 'General',
    kind: 'suite',
    icon: 'layout-dashboard',
    desc: 'El punto de partida: paneles por área, tu día, el calendario, las tareas y tus archivos.',
    items: [
      I('Inicio', '#/inicio', 'home'),
      G('Paneles', 'layout-dashboard', [
        { label: 'General', href: '#/panel/general' },
        { label: 'Ventas', href: '#/panel/ventas' },
        { label: 'Finanzas', href: '#/panel/finanzas' },
        { label: 'CRM', href: '#/panel/crm' },
        { label: 'Inteligencia de negocio', href: '#/panel/bi' },
        { label: 'Tiempo real', href: '#/panel/tiempo-real' },
        { label: 'IA', href: '#/panel/ia' },
        { label: 'Personas', href: '#/panel/personas' },
        { label: 'Médico', href: '#/panel/medico' },
        { label: 'Inversiones', href: '#/panel/inversiones' },
        { label: 'Viajes', href: '#/panel/viajes' },
      ]),
      I('Mi día', '#/mi-dia', 'sun'),
      I('Calendario', '#/calendario', 'calendar'),
      I('Tareas', '#/tareas', 'check-check'),
      G('Productividad', 'folder', [
        { label: 'Archivos', href: '#/archivos' },
        { label: 'Notas', href: '#/notas' },
        { label: 'Marcadores', href: '#/marcadores' },
        { label: 'Biblioteca de medios', href: '#/medios' },
      ]),
    ],
  },
  {
    heading: 'Comercial',
    kind: 'suite',
    icon: 'target',
    desc: 'CRM, clientes, marketing y sitio web: de la primera visita a la venta ganada.',
    items: [
      G('CRM', 'target', [L('leads'), L('deals'), { label: 'Pipeline', href: '#/pipeline' }, L('quotes'), L('activities'), L('trials')]),
      G('Clientes', 'users', [{ label: 'Resumen de clientes', href: '#/clientes' }, L('companies'), L('people'), L('segments'), L('shoppers'), L('feedback'), { label: 'Ficha 360°', href: '#/analitica/cliente' }]),
      G('Marketing', 'megaphone', [
        { label: 'Redes sociales', href: '#/marketing/redes' },
        { label: 'Planificador', href: '#/marketing/planificador' },
        L('posts'),
        { label: 'Editor de publicación', href: '#/marketing/editor-publicacion' },
        L('campaigns'),
        L('newsletters'),
        L('banners'),
        L('landings'),
      ]),
      G('Sitio y blog', 'globe', [L('webPages'), { label: 'Editor de páginas', href: '#/marketing/editor-pagina' }, { label: 'Menús', href: '#/marketing/menus' }, L('blogPosts'), L('blogCats'), L('comments')]),
    ],
  },
  {
    heading: 'Tienda y ventas',
    kind: 'suite',
    icon: 'store',
    desc: 'Catálogo, pedidos, promociones, reseñas y el flujo de compra de una tienda online.',
    items: [
      I('Resumen de la tienda', '#/tienda', 'store'),
      G('Catálogo', 'tag', [
        { label: 'Productos', href: '#/tienda/productos' },
        { label: 'Editar producto', href: '#/tienda/producto' },
        L('categories'),
        L('brands'),
        L('plans'),
        { label: 'Lista de precios', href: '#/catalogo/precios' },
        { label: 'Inventario', href: '#/tienda/inventario' },
      ]),
      G('Pedidos', 'shopping-cart', [{ label: 'Tablero de pedidos', href: '#/pedidos' }, L('orders'), L('carts'), L('shipments'), L('returns'), { label: 'Ajustes de envío', href: '#/tienda/ajustes-envio' }]),
      I('Promociones', '#/tienda/promociones', 'percent'),
      I('Reseñas', '#/tienda/resenas', 'star', { badge: 2, badgeTone: 'warning' }),
      I('Flujo de compra', '#/tienda/checkout', 'credit-card'),
      I('Vitrina online', '#/tienda/vitrina', 'globe'),
    ],
  },
  {
    heading: 'Facturación y pagos',
    kind: 'suite',
    icon: 'file-text',
    desc: 'Facturas, boletas, suscripciones, pasarela de pagos y finanzas.',
    items: [
      G('Facturación', 'file-text', [{ label: 'Resumen de facturas', href: '#/facturas' }, L('invoices'), { label: 'Nueva factura', href: '#/facturacion/nueva-factura' }, L('receipts'), L('refunds'), L('subscriptions'), { label: 'Resumen de suscripciones', href: '#/suscripciones' }]),
      G('Boletas y facturas', 'receipt', [
        { label: 'Comprobantes', href: '#/comprobantes' },
        { label: 'Emitir boleta o factura', href: '#/comprobantes/emitir' },
        { label: 'Boleta de venta', href: '#/comprobantes/B001-00012345' },
        { label: 'Factura electrónica', href: '#/comprobantes/F001-00004821' },
      ]),
      G('Pagos', 'wallet', [
        { label: 'Pasarela de pagos', href: '#/pagos' },
        { label: 'Formulario de pago', href: '#/pagos/checkout' },
        { label: 'Tarjetas', href: '#/pagos/tarjetas' },
        L('payouts'),
        { label: 'Métodos de pago', href: '#/ajustes/metodos-pago' },
        { label: 'Impuestos', href: '#/ajustes/impuestos' },
      ]),
      G('Finanzas', 'trending-up', [
        { label: 'Resumen contable', href: '#/finanzas/resumen' },
        L('journal'),
        L('income'),
        L('expenses'),
        L('transactions'),
        { label: 'Conciliación', href: '#/finanzas/conciliacion' },
        L('budgets'),
        { label: 'Declaraciones', href: '#/finanzas/impuestos' },
        { label: 'Informes financieros', href: '#/finanzas/informes' },
      ]),
    ],
  },
  {
    heading: 'Operación',
    kind: 'suite',
    icon: 'package',
    desc: 'Reservas, inventario y compras, sedes, proyectos y aprobaciones.',
    items: [
      G('Reservas', 'calendar-check', [L('bookings'), L('services'), { label: 'Página de reserva', href: '#/reservas/reservar' }]),
      G('Inventario y compras', 'package', [L('pos'), L('transfers'), L('suppliers')]),
      I('Sedes y reparto', '#/sedes', 'map-pin'),
      G('Proyectos', 'layers', [L('projects'), { label: 'Tablero', href: '#/trabajo/tablero' }, L('tasks'), L('teams'), L('meetings')]),
      G('Aprobaciones', 'check-circle', [{ label: 'Bandeja de aprobaciones', href: '#/aprobaciones' }, L('requests')]),
    ],
  },
  {
    heading: 'Personas',
    kind: 'suite',
    icon: 'users',
    desc: 'Equipo, vacaciones, turnos, boletas de pago y selección de personal.',
    items: [
      G('Equipo', 'users', [{ label: 'Panel de personas', href: '#/panel/personas' }, L('employees'), L('positions'), { label: 'Desempeño', href: '#/personas/desempeno' }]),
      G('Tiempo y pagos', 'clock', [L('timeoff'), L('timesheets'), { label: 'Turnos', href: '#/personas/turnos' }, L('payslips')]),
      G('Selección', 'user-plus', [L('candidates'), { label: 'Proceso de selección', href: '#/personas/seleccion' }]),
    ],
  },
  {
    heading: 'Comunicación',
    kind: 'suite',
    icon: 'message-square',
    desc: 'Mensajes, chat del equipo, correo, videollamadas, anuncios y notificaciones.',
    items: [
      I('Mensajes', '#/mensajes', 'message-square'),
      G('Conversaciones', 'inbox', [
        { label: 'Chat del equipo', href: '#/comunicacion/chat' },
        { label: 'Correo', href: '#/comunicacion/correo' },
        { label: 'Videollamada', href: '#/comunicacion/videollamada' },
        { label: 'Llamada de voz', href: '#/comunicacion/llamada' },
      ]),
      I('Anuncios', ENTITIES.announcements.list, 'megaphone'),
      I('Notificaciones', '#/notificaciones', 'bell'),
    ],
  },
  {
    heading: 'Soporte',
    kind: 'suite',
    icon: 'life-buoy',
    desc: 'Mesa de ayuda, tickets, respuestas guardadas y centro de ayuda.',
    items: [
      I('Mesa de ayuda', '#/soporte/mesa', 'inbox'),
      I('Tickets', '#/tickets', 'life-buoy', { badge: 16, badgeTone: 'accent' }),
      I('Lista de tickets', ENTITIES.tickets.list, 'list'),
      I('Respuestas guardadas', ENTITIES.replies.list, 'sticky-note'),
      I('Base de conocimiento', '#/conocimiento', 'folder-open'),
      I('Centro de ayuda', '#/ayuda', 'help-circle'),
    ],
  },
  {
    heading: 'Analítica',
    kind: 'suite',
    icon: 'bar-chart',
    desc: 'Informes, constructor de informes, embudos y uso del producto.',
    items: [
      G('Análisis', 'bar-chart', [
        { label: 'Informes', href: '#/informes' },
        { label: 'Detalle de informe', href: '#/analisis/detalle' },
        { label: 'Constructor de informes', href: '#/analisis/constructor' },
        { label: 'Ingresos', href: '#/analisis/ingresos' },
        { label: 'Clientes', href: '#/analisis/clientes' },
        { label: 'Embudo', href: '#/analisis/embudo' },
        { label: 'Ventas', href: '#/analitica/ventas' },
        { label: 'Marketing', href: '#/analitica/marketing' },
      ]),
      I('Uso del producto', '#/uso', 'activity'),
    ],
  },
  {
    heading: 'Inteligencia artificial',
    kind: 'suite',
    icon: 'bot',
    desc: 'Asistentes, agentes, flujos automáticos y creación de imagen, vídeo y voz.',
    items: [
      G('Asistentes', 'bot', [{ label: 'Panel de IA', href: '#/panel/ia' }, { label: 'Asistente', href: '#/ia/asistente' }, L('agents'), { label: 'Constructor de agentes', href: '#/ia/constructor-agente' }, L('calls'), { label: 'Espacio del equipo', href: '#/ia/espacio' }]),
      G('Automatización', 'workflow', [L('workflows'), { label: 'Constructor de flujos', href: '#/ia/constructor-flujo' }, L('agentRuns'), L('aiReviews'), { label: 'Modo revisión', href: '#/ia/modo-revision' }]),
      G('Crear con IA', 'wand', [{ label: 'Generar imagen', href: '#/ia/generar-imagen' }, { label: 'Generar vídeo', href: '#/ia/generar-video' }, { label: 'Voz', href: '#/ia/voz' }, { label: 'Redactor', href: '#/ia/redactor' }, L('renders')]),
      G('Biblioteca', 'folder-open', [L('images'), L('videos'), L('audios'), L('prompts'), L('sources')]),
      G('Administración de IA', 'cpu', [L('models'), L('aiRequests'), { label: 'Uso y créditos', href: '#/ia/uso' }, { label: 'Ajustes de IA', href: '#/ia/ajustes' }]),
    ],
  },
  {
    heading: 'Herramientas y documentos',
    kind: 'suite',
    icon: 'pencil',
    desc: 'Pizarra, convertidor de archivos, multimedia y exportación a Excel, Word y PDF.',
    items: [
      I('Pizarra', '#/pizarra', 'pencil'),
      I('Convertidor de archivos', '#/convertidor', 'refresh'),
      G('Multimedia', 'film', [
        { label: 'Sliders y carruseles', href: '#/multimedia/sliders' },
        { label: 'Música', href: '#/multimedia/musica' },
        { label: 'Vídeo', href: '#/multimedia/video' },
        { label: 'Imágenes de producto', href: '#/multimedia/imagenes' },
      ]),
      G('Exportar y documentos', 'file-down', [
        { label: 'Centro de exportación', href: '#/exportar' },
        { label: 'Hoja de cálculo (Excel)', href: '#/exportar/excel' },
        { label: 'Documento (Word)', href: '#/exportar/word' },
        { label: 'Informe PDF', href: '#/exportar/pdf' },
      ]),
    ],
  },
  {
    heading: 'Accesos y sistema',
    kind: 'suite',
    icon: 'shield',
    desc: 'Usuarios, roles y permisos, estado del sistema, auditoría y ajustes.',
    items: [
      G('Accesos', 'shield', [L('users'), L('roles'), { label: 'Matriz de permisos', href: '#/accesos/permisos' }, L('invitations'), L('accessRequests'), L('accessActivity'), L('signins'), { label: 'Equipo y accesos', href: '#/equipo' }]),
      G('Sistema', 'server', [{ label: 'Estado del sistema', href: '#/sistema/estado' }, L('audit'), L('events'), L('errors'), L('jobs'), L('backups'), L('connections'), L('maintenance')]),
      I('Seguridad', '#/seguridad', 'lock'),
      I('Ajustes', '#/ajustes', 'settings'),
    ],
  },
  {
    heading: 'Viajes y reservas',
    kind: 'sector',
    icon: 'plane',
    desc: 'Norte Viajes: buscador, resultados con filtros, ficha, reserva y pagos.',
    items: [
      G('Norte Viajes', 'plane', [
        { label: 'Inicio y buscador', href: '#/viajes' },
        { label: 'Resultados y filtros', href: '#/viajes/resultados' },
        { label: 'Ficha y reserva', href: '#/viajes/detalle' },
        { label: 'Mi viaje y pagos', href: '#/viajes/itinerario' },
      ]),
    ],
  },
  {
    heading: 'Comercio y servicios',
    kind: 'sector',
    icon: 'utensils',
    desc: 'Comida a domicilio, cupones, inmuebles, cambio de moneda y calculadoras.',
    items: [
      G('Comida a domicilio', 'utensils', [
        { label: 'Restaurantes', href: '#/comida' },
        { label: 'Carta y carrito', href: '#/comida/local' },
        { label: 'Seguimiento del pedido', href: '#/comida/pedido' },
      ]),
      I('Cupones y ofertas', '#/cupones', 'percent'),
      G('Inmuebles', 'home', [
        { label: 'Búsqueda', href: '#/inmuebles' },
        { label: 'Ficha y simulador', href: '#/inmuebles/detalle' },
      ]),
      I('Cambio de moneda', '#/cambio', 'hand-coins'),
      I('Calculadoras y teclados', '#/calculadora', 'calculator'),
    ],
  },
  {
    heading: 'Aprendizaje y entretenimiento',
    kind: 'sector',
    icon: 'presentation',
    desc: 'Cursos con clases y cuestionarios, entradas con elección de asientos y vídeo.',
    items: [
      G('Cursos', 'presentation', [
        { label: 'Catálogo y planes', href: '#/cursos' },
        { label: 'Ficha del curso', href: '#/cursos/detalle' },
        { label: 'Clase y cuestionario', href: '#/cursos/clase' },
      ]),
      G('Entradas', 'ticket', [
        { label: 'Eventos', href: '#/entradas' },
        { label: 'Compra y asientos', href: '#/entradas/evento' },
        { label: 'Mis entradas', href: '#/entradas/mis-entradas' },
      ]),
      I('Video', '#/video', 'film'),
    ],
  },
  {
    heading: 'Salud',
    kind: 'sector',
    icon: 'stethoscope',
    desc: 'Recepción, flujo de pacientes, urgencias, telemedicina e historia clínica.',
    items: [
      G('Atención', 'stethoscope', [
        { label: 'Panel médico', href: '#/panel/medico' },
        { label: 'Recepción', href: '#/salud/recepcion' },
        { label: 'Flujo de pacientes', href: '#/salud/flujo' },
        { label: 'Urgencias', href: '#/salud/urgencias' },
        { label: 'Telemedicina', href: '#/salud/telemedicina' },
        { label: 'Agenda del profesional', href: '#/salud/agenda' },
      ]),
      G('Historia clínica', 'heart', [L('patients'), L('appointments'), L('visits'), L('prescriptions'), L('labs'), L('imaging'), L('referrals')]),
      G('Centros', 'building', [L('centers'), { label: 'Salas y camas', href: '#/salud/camas' }, L('providers'), L('visitTypes')]),
    ],
  },
  {
    heading: 'Suscripciones',
    kind: 'sector',
    icon: 'repeat',
    desc: 'Norte Café Club: planes con precio mensual o anual, alta con código promocional, pausar, cambiar o cancelar, y entregas.',
    items: [
      G('Norte Café Club', 'coffee', [
        { label: 'Planes y alta', href: '#/suscripciones-app' },
        { label: 'Mi suscripción', href: '#/suscripciones-app/cuenta' },
        { label: 'Entregas', href: '#/suscripciones-app/entregas' },
      ]),
    ],
  },
  {
    heading: 'Más sectores',
    kind: 'sector',
    icon: 'briefcase',
    desc: 'Gimnasio con reservas y pase QR, bolsa de empleo con filtros y postulación, y campaña de donaciones.',
    items: [
      I('Gimnasio (Norte Fit)', '#/gimnasio', 'activity'),
      I('Bolsa de empleo (Norte Empleos)', '#/empleo', 'briefcase'),
      I('Donaciones (Fundación Norte)', '#/donaciones', 'heart'),
    ],
  },
  {
    heading: 'Landing pages',
    kind: 'templates',
    icon: 'layout-template',
    desc: 'Páginas de presentación completas: software, app móvil, evento, curso con inscripción y restaurante con reservas.',
    items: [
      I('Software (Norte Analytics)', '#/landing/software', 'bar-chart'),
      I('App móvil (Norte Wallet)', '#/landing/app', 'smartphone'),
      I('Evento (Norte Summit 2027)', '#/landing/evento', 'ticket'),
      I('Curso e inscripción (Norte Academia)', '#/landing/curso', 'presentation'),
      I('Restaurante (Sabores del Norte)', '#/landing/restaurante', 'utensils'),
    ],
  },
  {
    heading: 'Plantillas de pantallas',
    kind: 'templates',
    icon: 'file',
    desc: 'Sitio de marca, inicio de sesión y registro, precios, perfil, páginas legales, de error y de mantenimiento.',
    items: [
      I('Sitio de marca', '#/marca', 'globe'),
      G('Acceso', 'log-in', AUTH_KINDS.map(k => ({ label: k.title, href: `#/pantallas/${k.key}` }))),
      G('Páginas generales', 'file', [
        { label: 'Precios', href: '#/pantallas/precios' },
        { label: 'Resultados de búsqueda', href: '#/pantallas/busqueda' },
        { label: 'Historial', href: '#/pantallas/historial' },
        { label: 'Mi perfil', href: '#/perfil' },
        { label: 'Suscripción', href: '#/suscripcion' },
        { label: 'Privacidad', href: '#/privacidad' },
        { label: 'Términos', href: '#/terminos' },
      ]),
      G('Estados', 'alert-triangle', [
        { label: 'Próximamente', href: '#/pantallas/proximamente' },
        { label: 'Próximamente (avance)', href: '#/pantallas/lanzamiento' },
        { label: 'Mantenimiento', href: '#/pantallas/mantenimiento' },
        { label: 'Error 404', href: '#/pantallas/404' },
        { label: 'Error 500', href: '#/pantallas/500' },
      ]),
    ],
  },
  {
    heading: 'Componentes en contexto',
    kind: 'components',
    icon: 'layers',
    desc: 'Interfaz, formularios, tablas y gráficos dentro de la suite, alertas y recorridos, y la versión móvil.',
    items: [
      G('Interfaz', 'layers', SHOWCASE.ui.map(x => ({ label: x.title, href: `#/ui/${x.key}` }))),
      G('Formularios', 'pencil', SHOWCASE.forms.map(x => ({ label: x.title, href: `#/formularios/${x.key}` }))),
      G('Tablas', 'table', SHOWCASE.tables.map(x => ({ label: x.title, href: `#/tablas/${x.key}` }))),
      G('Gráficos', 'pie-chart', SHOWCASE.charts.map(x => ({ label: x.title, href: `#/graficos/${x.key}` }))),
      I('Organizar página', '#/diseno/organizar', 'move'),
      I('Alertas y recorridos', '#/alertas', 'bell'),
      I('App móvil (Android · iOS)', '#/movil', 'smartphone'),
      // Iconos, funciones y tema de la interfaz son material de consulta: viven en la documentación
      // (los enlaces antiguos redirigen: MOVED_TO_GALLERY en reports.js)
      // (esta página es Ejemplos: su portada es #/inicio)
      I('Documentación de componentes', 'componentes.html', 'book-open'),
    ],
  },
];

/** Páginas del catálogo: listas, detalles y páginas especiales. */
export const SUITE_PAGES = {
  ...Object.fromEntries(Object.keys(ENTITIES).flatMap(id => [[ENTITIES[id].list, listPage(id)], [ENTITIES[id].detail, detailPage(id)]])),
  ...DASHBOARD_PAGES,
  ...SCREEN_PAGES,
  ...SHOWCASE_PAGES,
  ...OPS_PAGES,
  ...AI_PAGES,
  ...COMPROBANTE_PAGES,
  ...MEDIA_PAGES,
  ...EXPORT_PAGES,
  ...TRAVEL_PAGES,
  ...COMMERCE_PAGES,
  ...LEARN_PAGES,
  ...TOOL_PAGES,
  ...DESIGN_PAGES,
  ...MOBILE_PAGES,
  ...SUBSCRIPTION_PAGES,
  ...LANDING_PAGES,
  ...SECTOR_PAGES,
  '#/inicio': () => homePage(NAV, NAV_KINDS),
};

/** Rutas de detalle: no están en el menú, pero el router y el buscador las conocen. */
export const SUITE_TITLES = Object.fromEntries(Object.keys(ENTITIES).map(id => [ENTITIES[id].detail, `${ENTITIES[id].oneCap || ENTITIES[id].one} · detalle`]));

/** Para resaltar en el menú la lista cuando se está en uno de sus detalles. */
export const ACTIVE_ALIAS = Object.fromEntries(Object.keys(ENTITIES).map(id => [ENTITIES[id].detail, ENTITIES[id].list]));
