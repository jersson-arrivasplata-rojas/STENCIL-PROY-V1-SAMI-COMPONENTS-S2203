/*
  Aprendizaje y entretenimiento (marcas ficticias): cursos «Norte Academia»
  (catálogo, ficha con temario y reseñas, clase con video y cuestionario,
  planes), entradas «Norte Tickets» (eventos, compra con asientos numerados,
  mis entradas) y «Norte TV» (ver un video con comentarios y recomendados).
  Todo con componentes de SAMI; datos ilustrativos.
*/
import { esc, j, ok, info, header, panel, cols, $in } from '../kit.js';

const COURSE = n => `demo/img/cursos/${n}.svg`;
const EVENT = n => `demo/img/eventos/${n}.svg`;
const VIDEO = 'demo/media/curso-paneles.webm';
const VTT = 'demo/media/curso-paneles.es.vtt';
const POSTER = 'demo/media/curso-paneles-poster.jpg';
const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marcas, personas, precios y datos ficticios, solo para demostrar los componentes.</p>`;
const qs = (k, d) => new URLSearchParams(location.hash.split('?')[1] || '').get(k) || d;
const inDays = (d, h = 20) => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(h, 0, 0, 0);
  return x.toISOString();
};

/* =============================================================== cursos */
export const COURSES = [
  { id: 'interfaces', title: 'Diseño de interfaces accesibles', img: 'diseno', cat: 'diseno', instructor: 'Lucía Paredes', rating: 4.8, reviews: 2310, level: 'intermediate', duration: '6 h 20 min', lessons: 32, skills: ['Figma', 'Accesibilidad', 'Sistemas de diseño'], price: 49, old: 89, badge: 'Más vendido', progress: 40 },
  { id: 'datos', title: 'Análisis de datos con hojas de cálculo', img: 'datos', cat: 'datos', instructor: 'Mateo Quispe', rating: 4.7, reviews: 1840, level: 'beginner', duration: '4 h 45 min', lessons: 26, skills: ['Tablas dinámicas', 'Gráficos', 'Limpieza de datos'], price: 0 },
  { id: 'web', title: 'Programación web desde cero', img: 'programacion', cat: 'programacion', instructor: 'Valeria Soto', rating: 4.9, reviews: 5120, level: 'beginner', duration: '12 h', lessons: 64, skills: ['HTML', 'CSS', 'JavaScript'], price: 59, old: 99, progress: 100 },
  { id: 'marketing', title: 'Marketing digital para pequeños negocios', img: 'marketing', cat: 'negocios', instructor: 'Diego Ramos', rating: 4.5, reviews: 760, level: 'beginner', duration: '3 h 30 min', lessons: 18, skills: ['Redes sociales', 'Anuncios', 'Métricas'], price: 29 },
  { id: 'finanzas', title: 'Finanzas personales y presupuesto', img: 'finanzas', cat: 'negocios', instructor: 'Camila Rojas', rating: 4.6, reviews: 980, level: 'beginner', duration: '2 h 50 min', lessons: 15, skills: ['Presupuesto', 'Ahorro', 'Deudas'], price: 19, badge: 'Nuevo' },
  { id: 'ingles', title: 'Inglés para reuniones de trabajo', img: 'ingles', cat: 'idiomas', instructor: 'Andrés Villca', rating: 4.4, reviews: 430, level: 'advanced', duration: '5 h 10 min', lessons: 24, skills: ['Conversación', 'Vocabulario', 'Presentaciones'], price: 39 },
];
const courseCard = (c, o = {}) =>
  `<sami-course-card heading="${esc(c.title)}" href="#/cursos/detalle?id=${c.id}" image="${COURSE(c.img)}" provider="Norte Academia" instructor="${esc(c.instructor)}" rating="${c.rating}" reviews="${c.reviews}" level="${c.level}"
    duration="${c.duration}" lessons="${c.lessons}" skills="${j(c.skills)}" certificate price="${c.price}"${c.old ? ` old-price="${c.old}"` : ''} currency="USD"${c.badge ? ` badge="${esc(c.badge)}"` : ''}${o.progress && c.progress != null ? ` progress="${c.progress}"` : ''}${o.layout ? ` layout="${o.layout}"` : ''}></sami-course-card>`;

const PLANS = [
  { id: 'free', name: 'Gratis', description: 'Para empezar a aprender.', price: 0, features: ['Cursos gratuitos', 'Comunidad', { text: 'Certificados', included: false }, { text: 'Clases en vivo', included: false }], cta: 'Empezar gratis' },
  { id: 'plus', name: 'Plus', description: 'Todo el catálogo, a tu ritmo.', price: { monthly: 19, annual: 144 }, oldPrice: 228, highlighted: true, badge: 'Más elegido', features: ['Todo el catálogo', 'Certificados digitales', 'Descargas sin conexión', { text: 'Clases en vivo', included: true, hint: '2 por mes' }], cta: 'Suscribirme' },
  { id: 'teams', name: 'Equipos', description: 'Para empresas y áreas.', price: { monthly: 15, annual: 120 }, unit: 'por usuario', features: ['Todo lo de Plus', 'Panel de avance', 'Rutas personalizadas', 'Facturación a la empresa'], cta: 'Cotizar', seats: { min: 3, max: 200, label: 'Usuarios' } },
];

function cursos() {
  return {
    html:
      header('Norte Academia', 'Cursos en línea con certificado', `<sami-button variant="ghost" icon="bookmark" label="Mis cursos" href="#/cursos/clase"></sami-button>`) +
      `<h2 class="sami-fs-lg sami-mb-3">Continúa aprendiendo</h2>
      <div class="sami-grid-fit sami-mb-5" style="--sami-min: 320px">${COURSES.filter(c => c.progress != null).map(c => courseCard(c, { progress: true, layout: 'horizontal' })).join('')}</div>
      <h2 class="sami-fs-lg sami-mb-3">Catálogo</h2>
      <sami-chip-group id="cr-cat" class="sami-mb-4" label="Categoría" value="all" options="${j([{ value: 'all', label: 'Todos' }, { value: 'diseno', label: 'Diseño' }, { value: 'datos', label: 'Datos' }, { value: 'programacion', label: 'Programación' }, { value: 'negocios', label: 'Negocios' }, { value: 'idiomas', label: 'Idiomas' }])}"></sami-chip-group>
      <div id="cr-list" class="sami-grid-fit" style="--sami-min: 260px"></div>
      <section class="sami-panel sami-mt-6"><h2 class="sami-fs-lg sami-mt-0">Planes</h2><sami-pricing id="cr-plans" currency="USD" annual-note="Ahorra 37 %"></sami-pricing></section>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const draw = cat => ($('#cr-list').innerHTML = COURSES.filter(c => cat === 'all' || c.cat === cat).map(c => courseCard(c)).join(''));
      $('#cr-cat').addEventListener('samiChange', ev => draw([].concat(ev.detail)[0] || 'all'));
      const plans = $('#cr-plans');
      plans.plans = PLANS;
      plans.addEventListener('samiSelect', ev => ok(`Plan ${ev.detail.plan.name}`, `${ev.detail.billing === 'annual' ? 'Anual' : 'Mensual'}${ev.detail.seats ? ` · ${ev.detail.seats} usuarios` : ''} · US$ ${ev.detail.price}`));
      draw('all');
    },
  };
}

const MODULES = [
  { id: 'm1', title: 'Bienvenida y fundamentos', description: 'Qué es una interfaz accesible y por qué importa.', lessons: [
    { id: 'l1', title: 'Presentación del curso', type: 'video', duration: 4, status: 'done', preview: true },
    { id: 'l2', title: 'Principios de accesibilidad', type: 'video', duration: 12, status: 'done' },
    { id: 'l3', title: 'Lectura: pautas esenciales', type: 'reading', duration: 8, status: 'done' },
  ] },
  { id: 'm2', title: 'Color, contraste y tipografía', lessons: [
    { id: 'l4', title: 'Paneles que se entienden', type: 'video', duration: 9, status: 'current' },
    { id: 'l5', title: 'Contraste en la práctica', type: 'video', duration: 14, status: 'available' },
    { id: 'l6', title: 'Cuestionario del módulo', type: 'quiz', duration: 10, status: 'available' },
  ] },
  { id: 'm3', title: 'Componentes y teclado', lessons: [
    { id: 'l7', title: 'Foco visible y orden', type: 'video', duration: 16, status: 'locked' },
    { id: 'l8', title: 'Clase en vivo: revisión de proyectos', type: 'live', duration: 60, status: 'locked' },
    { id: 'l9', title: 'Proyecto final', type: 'project', duration: 90, status: 'locked' },
    { id: 'l10', title: 'Plantillas descargables', type: 'file', status: 'locked' },
  ] },
];
const REVIEWS = [
  { id: 'r1', author: 'Sofía Medina', text: 'Muy claro y práctico. Los ejemplos de contraste me sirvieron en el trabajo al día siguiente.', likes: 34, date: new Date(Date.now() - 3 * 864e5).toISOString() },
  { id: 'r2', author: 'Tomás Huamán', text: 'Buen ritmo. Me hubiera gustado más ejercicios con lectores de pantalla.', likes: 12, date: new Date(Date.now() - 9 * 864e5).toISOString(), replies: [{ id: 'r2a', author: 'Lucía Paredes', isAuthor: true, text: '¡Gracias! En marzo agregamos un módulo con lectores de pantalla.', likes: 5, date: new Date(Date.now() - 8 * 864e5).toISOString() }] },
];

function curso() {
  const c = COURSES.find(x => x.id === qs('id', 'interfaces')) || COURSES[0];
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Academia', href: '#/cursos' }, { label: c.title }])}"></sami-breadcrumbs>` +
      header(c.title, `Con ${c.instructor} · ${c.reviews.toLocaleString('es-PE')} reseñas · ${c.rating.toLocaleString('es-PE')} de 5`, `<sami-share label="Compartir" url="https://norte.example/cursos/${c.id}" text="${esc(c.title)}"></sami-share>`) +
      cols(
        [8, 4],
        `<section class="sami-panel"><sami-facts variant="inline" label="Datos del curso" items="${j([{ value: c.duration, label: 'Duración', icon: 'clock' }, { value: String(c.lessons), label: 'Clases', icon: 'play' }, { value: { beginner: 'Básico', intermediate: 'Intermedio', advanced: 'Avanzado' }[c.level], label: 'Nivel', icon: 'bar-chart' }, { value: 'Sí', label: 'Certificado', icon: 'shield-check' }])}"></sami-facts></section>
         ${panel('Lo que aprenderás', '', `<ul class="sami-m-0 sami-ps-4"><li>Elegir colores con contraste suficiente.</li><li>Diseñar estados de foco y navegación con teclado.</li><li>Documentar componentes accesibles en un sistema de diseño.</li></ul>`)}
         <section class="sami-panel"><sami-curriculum id="cd-curr" heading="Temario" show-summary></sami-curriculum></section>
         <section class="sami-panel"><sami-rating-breakdown heading="Reseñas" average="${c.rating}" distribution="${j({ 5: 1620, 4: 480, 3: 140, 2: 40, 1: 30 })}"></sami-rating-breakdown></section>
         <section class="sami-panel"><sami-comments id="cd-reviews" heading="Opiniones" count="2310" readonly></sami-comments></section>`,
        `<div class="sami-position-sticky sami-vstack sami-gap-4" style="top: 16px">${courseCard(c)}
          <section class="sami-panel sami-vstack sami-gap-2"><sami-button variant="primary" block icon="play" href="#/cursos/clase" label="Ir a la clase"></sami-button><sami-button block icon="shopping-cart" id="cd-buy" label="Comprar curso"></sami-button>
          <p class="sami-text-muted sami-fs-sm sami-m-0">Garantía de devolución de 14 días.</p></section></div>`,
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      $('#cd-curr').modules = MODULES;
      $('#cd-reviews').comments = REVIEWS;
      $('#cd-curr').addEventListener('samiSelect', () => (location.hash = '#/cursos/clase'));
      $('#cd-curr').addEventListener('samiLocked', ev => info('Clase bloqueada', `Completa las clases anteriores para ver «${ev.detail.lesson.title}».`));
      $('#cd-buy').addEventListener('click', () => ok('Agregado al carrito', c.title));
    },
  };
}

const QUIZ = [
  { id: 'q1', text: '¿Cuál es el contraste mínimo recomendado para texto normal?', type: 'single', options: [{ id: 'a', text: '3:1' }, { id: 'b', text: '4,5:1' }, { id: 'c', text: '7:1' }], answer: 'b', explanation: 'Para texto normal se recomienda al menos 4,5:1; para texto grande basta 3:1.' },
  { id: 'q2', text: '¿Qué elementos deben mostrar un foco visible?', type: 'multiple', options: [{ id: 'a', text: 'Botones' }, { id: 'b', text: 'Enlaces' }, { id: 'c', text: 'Imágenes decorativas' }, { id: 'd', text: 'Campos de formulario' }], answer: ['a', 'b', 'd'], explanation: 'Todo lo que se puede operar con teclado necesita foco visible; lo decorativo no recibe foco.' },
  { id: 'q3', text: 'El color puede ser la única forma de transmitir un estado.', type: 'boolean', answer: 'false', explanation: 'Acompaña el color con texto, icono o forma.' },
];
const COMMENTS = [
  { id: 'c1', author: 'Valeria Soto', text: '¿El contraste se mide igual en modo oscuro?', likes: 8, date: new Date(Date.now() - 5 * 3600e3).toISOString(), replies: [{ id: 'c1a', author: 'Lucía Paredes', isAuthor: true, text: 'Sí, con los mismos umbrales. En la clase 5 lo vemos con ejemplos.', likes: 6, date: new Date(Date.now() - 4 * 3600e3).toISOString() }] },
  { id: 'c2', author: 'Mateo Quispe', text: 'Excelente explicación de los estados de los paneles.', likes: 3, date: new Date(Date.now() - 26 * 3600e3).toISOString(), pinned: true },
];

function clase() {
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Academia', href: '#/cursos' }, { label: 'Diseño de interfaces accesibles', href: '#/cursos/detalle?id=interfaces' }, { label: 'Clase 4' }])}"></sami-breadcrumbs>` +
      cols(
        [8, 4],
        `<sami-media-player kind="video" src="${VIDEO}" poster="${POSTER}" captions="${VTT}" heading="Clase 4 · Paneles que se entienden" has-next></sami-media-player>
         <sami-tabs id="cc-tabs" label="Sobre la clase" value="quiz" items="${j([{ value: 'about', label: 'Resumen' }, { value: 'quiz', label: 'Cuestionario' }, { value: 'comments', label: 'Comentarios' }])}">
           <div data-tab="about" class="sami-panel"><p class="sami-m-0">Cómo ordenar un panel para que se lea de un vistazo: jerarquía, agrupación y estados.</p></div>
           <div data-tab="quiz" class="sami-panel"><sami-quiz id="cc-quiz" heading="Repaso del módulo 2" pass-score="70" feedback="instant" allow-retry></sami-quiz></div>
           <div data-tab="comments" class="sami-panel"><sami-comments id="cc-cmt" count="24"></sami-comments></div>
         </sami-tabs>`,
        `<section class="sami-panel"><sami-curriculum id="cc-curr" heading="Diseño de interfaces accesibles" current="l4" show-summary></sami-curriculum></section>`,
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const curr = $('#cc-curr');
      curr.modules = MODULES;
      curr.addEventListener('samiSelect', ev => ((curr.current = ev.detail.lesson.id), info('Cambiando de clase', ev.detail.lesson.title)));
      curr.addEventListener('samiLocked', ev => info('Clase bloqueada', ev.detail.lesson.title));
      const quiz = $('#cc-quiz');
      quiz.questions = QUIZ;
      quiz.addEventListener('samiFinish', ev => (ev.detail.passed ? ok : info)(ev.detail.passed ? '¡Módulo aprobado!' : 'Sigue practicando', `${ev.detail.score} % de respuestas correctas`));
      const cmt = $('#cc-cmt');
      cmt.comments = COMMENTS;
      cmt.currentUser = { name: 'Ana Pérez' };
    },
  };
}

/* ============================================================= entradas */
export const EVENTS = [
  { id: 'festival', title: 'Festival Norte de Verano', img: 'festival', date: inDays(12, 15), more: 1, venue: 'Explanada Sur', city: 'Lima', cat: 'Música', from: 120, status: 'few', kind: 'music' },
  { id: 'concierto', title: 'Orquesta Sinfónica Juvenil', img: 'concierto', date: inDays(20), venue: 'Gran Teatro Norte', city: 'Lima', cat: 'Música', from: 60, status: 'available', kind: 'music', seated: true },
  { id: 'teatro', title: 'La casa de las palabras', img: 'teatro', date: inDays(5), more: 8, venue: 'Teatro del Parque', city: 'Lima', cat: 'Teatro', from: 45, status: 'new', kind: 'theatre', seated: true },
  { id: 'futbol', title: 'Final del torneo de clubes', img: 'futbol', date: inDays(9, 18), venue: 'Estadio Norte', city: 'Trujillo', cat: 'Deportes', from: 35, status: 'soldout', kind: 'sports' },
  { id: 'standup', title: 'Noche de comedia en vivo', img: 'standup', date: inDays(3, 21), more: 3, venue: 'Sala Bohemia', city: 'Arequipa', cat: 'Comedia', from: 40, status: 'postponed', kind: 'comedy' },
  { id: 'feria', title: 'Feria gastronómica Norte', img: 'feria', date: inDays(30, 11), more: 2, venue: 'Parque de la Exposición', city: 'Lima', cat: 'Gastronomía', from: 0, status: 'available', kind: 'food' },
];
const eventCard = (e, layout) =>
  `<sami-event-card heading="${esc(e.title)}" href="#/entradas/evento?id=${e.id}" image="${EVENT(e.img)}" date="${e.date}"${e.more ? ` more-dates="${e.more}"` : ''} venue="${esc(e.venue)}" city="${esc(e.city)}" category="${esc(e.cat)}" price-from="${e.from}" currency="PEN" status="${e.status}"${layout ? ` layout="${layout}"` : ''}></sami-event-card>`;

function entradas() {
  return {
    html:
      header('Norte Tickets', 'Conciertos, teatro, deportes y más', `<sami-button variant="ghost" icon="ticket" href="#/entradas/mis-entradas" label="Mis entradas"></sami-button>`) +
      `<sami-chip-group id="et-cat" label="Categoría" class="sami-mb-4" value="Todas" options="${j(['Todas', 'Música', 'Teatro', 'Deportes', 'Comedia', 'Gastronomía'])}"></sami-chip-group>
      <div id="et-list" class="sami-grid-fit" style="--sami-min: 260px"></div>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const draw = cat => ($('#et-list').innerHTML = EVENTS.filter(e => !cat || cat === 'Todas' || e.cat === cat).map(e => eventCard(e)).join(''));
      $('#et-cat').addEventListener('samiChange', ev => draw([].concat(ev.detail)[0]));
      draw('Todas');
    },
  };
}

const ZONES = [
  { id: 'vip', label: 'Platea VIP', price: 180 },
  { id: 'platea', label: 'Platea', price: 120 },
  { id: 'balcon', label: 'Balcón', price: 60 },
];
const ROWS = [
  { label: 'A', zone: 'vip', seats: 'oooo__oooo' },
  { label: 'B', zone: 'vip', seats: 'ooooo__ooooo' },
  { label: 'C', zone: 'platea', seats: 'oooooo__oooooo' },
  { label: 'D', zone: 'platea', seats: 'oooooo__oooooo' },
  { label: 'E', zone: 'platea', seats: 'oooooo__oooooo' },
  { label: 'F', zone: 'balcon', seats: 'oooooooo__oooooooo' },
  { label: 'G', zone: 'balcon', seats: 'oooooooo__oooooooo' },
];
const TICKETS = [
  { id: 'early', name: 'Preventa', price: 90, status: 'ended', note: 'Terminó el 1 de diciembre' },
  { id: 'general', name: 'General', description: 'Acceso a la explanada.', price: 120, fee: 12, available: 18, max: 8 },
  { id: 'vip', name: 'VIP', description: 'Zona frente al escenario y barra exclusiva.', price: 260, fee: 26, available: 140, max: 4 },
  { id: 'kids', name: 'Niños (6 a 12 años)', price: 60, fee: 6, available: 300, max: 6 },
  { id: 'camp', name: 'Camping 2 noches', price: 180, status: 'soon', note: 'Venta desde el lunes' },
];

function evento() {
  const e = EVENTS.find(x => x.id === qs('id', 'concierto')) || EVENTS[0];
  const when = new Date(e.date).toLocaleString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return {
    html:
      `<sami-breadcrumbs items="${j([{ label: 'Norte Tickets', href: '#/entradas' }, { label: e.title }])}"></sami-breadcrumbs>` +
      header(e.title, `${when} · ${e.venue}, ${e.city}`, `<sami-share label="Compartir" url="https://norte.example/e/${e.id}" text="${esc(e.title)}"></sami-share>`) +
      `<img src="${EVENT(e.img)}" alt="" class="sami-rounded-md sami-w-100 sami-mb-4" style="aspect-ratio: 21 / 7; object-fit: cover" />` +
      cols(
        [8, 4],
        `<section class="sami-panel"><sami-facts variant="tiles" label="Datos del evento" items="${j([{ value: when, label: 'Fecha', icon: 'calendar' }, { value: e.venue, label: 'Lugar', icon: 'map-pin' }, { value: '+14', label: 'Edad', icon: 'users' }, { value: '3 h', label: 'Duración', icon: 'clock' }])}"></sami-facts></section>
         ${e.seated
           ? `<section class="sami-panel"><sami-seat-map id="ev-seats" label="Elige tus asientos" currency="PEN" max="6" stage="Escenario"></sami-seat-map></section>`
           : `<section class="sami-panel"><sami-ticket-selector id="ev-tickets" heading="Entradas" currency="PEN" max-total="10" checkout-label="Comprar"></sami-ticket-selector></section>`}
         ${panel('Antes de ir', '', `<sami-accordion><sami-accordion-item heading="Puertas y horarios">Las puertas abren 2 horas antes. No se permite el reingreso.</sami-accordion-item><sami-accordion-item heading="Accesibilidad">Hay rampas y espacios para sillas de ruedas; elige los asientos marcados como accesibles.</sami-accordion-item><sami-accordion-item heading="Devoluciones">Si el evento se cancela o reprograma, puedes pedir la devolución en 30 días.</sami-accordion-item></sami-accordion>`)}`,
        `<div class="sami-position-sticky sami-vstack sami-gap-4" style="top: 16px">${eventCard(e, 'horizontal')}
          ${e.seated ? `<section class="sami-panel sami-vstack sami-gap-3"><p id="ev-sum" class="sami-m-0 sami-text-ink-2">Elige hasta 6 asientos en el mapa.</p><sami-button id="ev-buy" variant="primary" block icon="lock" label="Comprar" disabled></sami-button></section>` : ''}
          <sami-banner tone="info" icon="shield-check" heading="Compra segura">Tus entradas llegan al correo y quedan en «Mis entradas» con código QR.</sami-banner></div>`,
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const go = msg => {
        ok('¡Compra lista!', msg);
        location.hash = '#/entradas/mis-entradas';
      };
      const seats = $('#ev-seats');
      if (seats) {
        seats.zones = ZONES;
        seats.rows = ROWS;
        seats.taken = ['A3', 'A4', 'B6', 'C1', 'C2', 'D7', 'D8', 'E10', 'F3', 'F4', 'F5', 'G12'];
        seats.accessible = ['E1', 'E14'];
        let picked = [];
        seats.addEventListener('samiChange', ev => {
          picked = ev.detail.value;
          $('#ev-sum').textContent = picked.length ? `${picked.length} asiento${picked.length > 1 ? 's' : ''}: ${picked.join(', ')}` : 'Elige hasta 6 asientos en el mapa.';
          $('#ev-buy').disabled = !picked.length;
          $('#ev-buy').label = picked.length ? `Comprar · S/ ${ev.detail.total}` : 'Comprar';
        });
        $('#ev-buy').addEventListener('click', () => go(`${picked.length} asiento(s): ${picked.join(', ')}`));
      }
      const tk = $('#ev-tickets');
      if (tk) {
        tk.tickets = TICKETS;
        tk.addEventListener('samiCheckout', ev => go(`${ev.detail.count} entrada(s) · S/ ${ev.detail.total}`));
      }
    },
  };
}

function misEntradas() {
  const e = EVENTS[0];
  const t = EVENTS[2];
  return {
    html:
      header('Mis entradas', 'Muéstralas en la puerta desde tu celular') +
      `<div class="sami-vstack sami-gap-4">
        <sami-ticket heading="${esc(e.title)}" date="${e.date}" venue="${esc(e.venue)}, ${esc(e.city)}" zone="General" gate="Puerta 3" holder="Ana Pérez" kind="General" code="NT-4F7K-2291" image="${EVENT(e.img)}"></sami-ticket>
        <sami-ticket heading="${esc(t.title)}" date="${t.date}" venue="${esc(t.venue)}" zone="Platea" row="C" seat="7" holder="Ana Pérez" kind="Adulto" code="NT-9QX2-0710" image="${EVENT(t.img)}"></sami-ticket>
        <sami-ticket heading="Concierto de otoño" date="2026-05-10T20:00:00" venue="Gran Teatro Norte" zone="Balcón" row="F" seat="12" holder="Ana Pérez" code="NT-1A2B-3C4D" status="used"></sami-ticket>
        <sami-ticket heading="Noche de comedia" date="2026-09-02T21:00:00" venue="Sala Bohemia" zone="General" holder="Ana Pérez" code="NT-7Z7Z-1001" status="cancelled" layout="vertical"></sami-ticket>
      </div>` +
      NOTE,
    init() {},
  };
}

/* ================================================================ video */
const VIDEOS = [
  { title: 'Ceviche en 10 minutos', thumb: 'demo/img/comida/ceviche.svg', channel: 'Cocina Norte', views: 184000, published: new Date(Date.now() - 2 * 864e5).toISOString(), duration: 642, verified: true },
  { title: 'Cómo leer un tablero de datos', thumb: COURSE('datos'), channel: 'Norte Academia', views: 52100, published: new Date(Date.now() - 9 * 864e5).toISOString(), duration: 1310, progress: 65 },
  { title: 'Concierto completo: Orquesta Juvenil', thumb: EVENT('concierto'), channel: 'Norte Tickets', views: 1250000, published: new Date(Date.now() - 40 * 864e5).toISOString(), duration: 5420, verified: true },
  { title: 'En vivo: feria gastronómica', thumb: EVENT('feria'), channel: 'Norte TV', views: 3200, live: true },
  { title: 'Finanzas personales: primer presupuesto', thumb: COURSE('finanzas'), channel: 'Norte Academia', views: 88000, published: new Date(Date.now() - 120 * 864e5).toISOString(), duration: 905 },
];
const videoCard = (v, layout) =>
  `<sami-video-card heading="${esc(v.title)}" href="#/video" thumbnail="${v.thumb}" channel="${esc(v.channel)}" views="${v.views}"${v.published ? ` published="${v.published}"` : ''}${v.duration ? ` duration="${v.duration}"` : ''}${v.progress ? ` progress="${v.progress}"` : ''}${v.verified ? ' verified' : ''}${v.live ? ' live' : ''}${layout ? ` layout="${layout}"` : ''}></sami-video-card>`;

function video() {
  return {
    html:
      cols(
        [8, 4],
        `<sami-media-player kind="video" src="${VIDEO}" poster="${POSTER}" captions="${VTT}" heading="Paneles que se entienden" has-next></sami-media-player>
         <h1 class="sami-fs-lg sami-m-0">Paneles que se entienden: jerarquía y estados</h1>
         <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-center sami-gap-3">
           <div class="sami-hstack sami-items-center sami-gap-2"><sami-avatar name="Norte Academia" size="40"></sami-avatar><div><p class="sami-m-0 sami-fw-semibold">Norte Academia</p><p class="sami-m-0 sami-text-muted sami-fs-sm">128 mil suscriptores</p></div><sami-toggle-button id="vw-sub" label="Suscribirme" label-pressed="Suscrito" icon="bell"></sami-toggle-button></div>
           <div class="sami-hstack sami-gap-2"><sami-toggle-button icon="thumbs-up" label="2,4 mil"></sami-toggle-button><sami-share label="Compartir" url="https://norte.example/v/paneles" text="Paneles que se entienden"></sami-share><sami-button variant="ghost" icon="download" label="Descargar"></sami-button></div>
         </div>
         <section class="sami-panel"><p class="sami-m-0 sami-fw-semibold">52 mil vistas · hace 9 días</p><p class="sami-m-0 sami-text-ink-2">Cómo ordenar un panel para que se lea de un vistazo: jerarquía, agrupación y estados vacíos, de carga y de error.</p></section>
         <section class="sami-panel"><sami-comments id="vw-cmt" count="318"></sami-comments></section>`,
        `<h2 class="sami-fs-md sami-m-0">A continuación</h2><div class="sami-vstack sami-gap-3">${VIDEOS.map(v => videoCard(v, 'horizontal')).join('')}</div>`,
      ) +
      `<h2 class="sami-fs-lg sami-mt-6 sami-mb-3">Más de Norte TV</h2><div class="sami-grid-fit" style="--sami-min: 240px">${VIDEOS.slice(0, 4).map(v => videoCard(v)).join('')}</div>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const cmt = $('#vw-cmt');
      cmt.comments = COMMENTS;
      cmt.currentUser = { name: 'Ana Pérez' };
      cmt.addEventListener('samiComment', () => ok('Comentario publicado'));
      $('#vw-sub').addEventListener('samiChange', ev => ev.detail && ok('Suscrito', 'Verás los videos nuevos en tu inicio.'));
    },
  };
}

export const LEARN_PAGES = {
  '#/cursos': cursos,
  '#/cursos/detalle': curso,
  '#/cursos/clase': clase,
  '#/entradas': entradas,
  '#/entradas/evento': evento,
  '#/entradas/mis-entradas': misEntradas,
  '#/video': video,
};
