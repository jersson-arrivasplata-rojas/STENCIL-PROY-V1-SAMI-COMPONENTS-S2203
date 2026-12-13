/*
  Landing pages: páginas de una sola pantalla para presentar un producto y convertir
  (probar, descargar, comprar, inscribirse o reservar). Cinco casos con marcas ficticias:
  software (Norte Analytics), app móvil (Norte Wallet), evento (Norte Summit 2027),
  curso con captación de contactos (Norte Academia) y restaurante (Sabores del Norte).
  Todas se arman con la misma pieza (landing): barra de navegación, secciones de SAMI
  y pie del sitio. Sin CSS propio: componentes, clases y tokens de SAMI.
*/
import { esc, j, ok, info, cols, labeled, $in, sectionLinks, inH } from '../kit.js';

const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marcas, precios, personas y datos ficticios, solo para demostrar los componentes.</p>`;

/* ------------------------------------------------------------ piezas comunes */
/** Sección con encabezado de SAMI; `id` sirve de ancla para la barra de navegación. */
const section = (id, head, body, extra = '') =>
  `<section id="${id}" class="sami-mt-8"${extra}><sami-section-heading${head.eyebrow ? ` eyebrow="${esc(head.eyebrow)}"` : ''} heading="${esc(head.heading)}"${
    head.description ? ` description="${esc(head.description)}"` : ''
  }${head.align ? ` align="${head.align}"` : ''} level="2"></sami-section-heading>${body}</section>`;

/** Rejilla de sami-feature-card (beneficios, módulos, platos…). */
const features = (list, o = {}) =>
  `<div class="sami-grid-fit" style="--sami-min: ${o.min || 220}px">${list
    .map(
      f =>
        `<sami-feature-card level="3" variant="${o.variant || 'outline'}" heading="${esc(f.heading)}"${f.icon ? ` icon="${f.icon}"` : ''}${f.image ? ` image="${f.image}"` : ''}${
          f.number ? ` number="${esc(f.number)}"` : ''
        }${f.badge ? ` badge="${esc(f.badge)}"` : ''} description="${esc(f.description)}"${f.items ? ` items="${j(f.items)}"` : ''}></sami-feature-card>`,
    )
    .join('')}</div>`;

/** Opiniones: tarjetas con estrellas, cita y persona. */
const quotes = list =>
  `<div class="sami-grid-fit" style="--sami-min: 260px">${list
    .map(
      q => `<figure class="sami-panel sami-vstack sami-gap-3 sami-m-0">
        <sami-rating label="Valoración" hide-label readonly size="sm" value="${q.stars || 5}"></sami-rating>
        <blockquote class="sami-m-0 sami-text-ink"><q>${esc(q.text)}</q></blockquote>
        <figcaption class="sami-hstack sami-gap-2 sami-items-center"><sami-avatar size="32" decorative name="${esc(q.name)}"></sami-avatar><span class="sami-vstack"><span class="sami-fw-semibold sami-fs-sm">${esc(
          q.name,
        )}</span><span class="sami-text-muted sami-fs-xs">${esc(q.role)}</span></span></figcaption>
      </figure>`,
    )
    .join('')}</div>`;

const faq = list =>
  `<sami-accordion bordered>${list.map(([q, a]) => `<sami-accordion-item heading="${esc(q)}"><p class="sami-m-0">${esc(a)}</p></sami-accordion-item>`).join('')}</sami-accordion>`;

/** Bloque final de llamada a la acción. */
const cta = (heading, description, actions) =>
  `<section class="sami-panel sami-mt-8 sami-vstack sami-items-center sami-gap-3 sami-text-center" style="padding: clamp(24px, 5vw, 48px)">
    <h2 class="sami-fs-2xl sami-m-0">${esc(heading)}</h2><p class="sami-m-0 sami-text-ink-2" style="max-width: 56ch">${esc(description)}</p>
    <div class="sami-hstack sami-flex-wrap sami-justify-center sami-gap-2">${actions}</div></section>`;

const LEGAL = [
  { label: 'Privacidad', href: '#/privacidad' },
  { label: 'Términos', href: '#/terminos' },
];
/** Iconos genéricos de SAMI (las marcas de redes sociales se registran con registerIcons). */
const SOCIAL = [
  { label: 'Correo', href: 'mailto:hola@norte.example', icon: 'mail' },
  { label: 'Teléfono', href: 'tel:+51900000123', icon: 'phone' },
  { label: 'Sitio web', href: 'https://norte.example', icon: 'globe', external: true },
];

/**
 * Landing completa: barra (enlaces a las secciones de la propia página), cuerpo y pie.
 * Los enlaces «#seccion» desplazan sin cambiar la ruta (sectionLinks en init).
 */
const landing = o =>
  `<div class="sami-vstack sami-gap-0">
    <sami-navbar brand="${esc(o.brand)}" expand="md" label="${esc(o.brand)}" items="${j(o.nav.map(([label, href]) => ({ label, href })))}">
      ${o.navActions || ''}
    </sami-navbar>
    <div class="sami-mt-4">${o.body}</div>
    <sami-site-footer class="sami-mt-8" brand="${esc(o.brand)}" description="${esc(o.tagline)}" columns="${j(o.footer)}" social="${j(SOCIAL)}" legal="${j(
      LEGAL,
    )}" copyright="© 2027 ${esc(o.company || o.brand)}"></sami-site-footer>
  </div>` + NOTE;

/* ================================================================ software */
function saas() {
  const PLANS = [
    { id: 'starter', name: 'Inicial', description: 'Para un equipo pequeño.', price: { monthly: 0, annual: 0 }, priceLabel: 'Gratis', features: ['3 paneles', '1 fuente de datos', 'Historial de 30 días'], cta: 'Empezar gratis' },
    { id: 'pro', name: 'Profesional', description: 'Para equipos que deciden con datos.', price: { monthly: 129, annual: 109 }, unit: '/mes', badge: 'Recomendado', highlighted: true, features: ['Paneles ilimitados', '10 fuentes de datos', 'Alertas por correo y chat', 'Historial de 2 años'], cta: 'Probar 14 días' },
    { id: 'empresa', name: 'Empresa', description: 'Seguridad y soporte a medida.', price: { monthly: 0, annual: 0 }, priceLabel: 'A medida', features: ['Inicio de sesión único', 'Registro de auditoría', 'Soporte con acuerdo de servicio'], cta: 'Hablar con ventas' },
  ];
  return {
    html: landing({
      brand: 'Norte Analytics',
      company: 'Norte Labs S.A.C.',
      tagline: 'Paneles e informes para equipos de ventas, operaciones y finanzas.',
      nav: [
        ['Producto', '#ld-saas-product'],
        ['Cómo funciona', '#ld-saas-how'],
        ['Precios', '#ld-saas-pricing'],
        ['Preguntas', '#ld-saas-faq'],
      ],
      navActions: `<sami-button slot="actions" size="sm" variant="ghost" href="#/login" label="Entrar"></sami-button><sami-button slot="actions" size="sm" variant="primary" href="#ld-saas-pricing" label="Probar gratis"></sami-button>`,
      footer: [
        { heading: 'Producto', links: [{ label: 'Paneles', href: '#/panel' }, { label: 'Informes', href: '#/informes' }, { label: 'Precios', href: '#ld-saas-pricing' }] },
        { heading: 'Recursos', links: [{ label: 'Documentación', href: 'componentes.html' }, { label: 'Estado del servicio', href: '#/sistema/estado' }] },
        { heading: 'Empresa', links: [{ label: 'Contacto', href: '#/marca' }] },
      ],
      body:
        `<sami-hero layout="split" eyebrow="Nuevo: alertas en el chat del equipo" heading="Tus datos de ventas, claros en cinco minutos" description="Conecta tu facturación, tu CRM y tus hojas de cálculo. Norte Analytics arma los paneles y te avisa cuando algo cambia." image="img/oficina.svg" image-alt="Panel de Norte Analytics en un portátil" stats="${j([
          { value: '+1 200', label: 'equipos' },
          { value: '5 min', label: 'para el primer panel' },
          { value: '99,9 %', label: 'disponibilidad' },
        ])}">
          <sami-button slot="actions" variant="primary" icon="rocket" href="#ld-saas-pricing" label="Probar 14 días gratis"></sami-button>
          <sami-button slot="actions" icon="play" id="ld-saas-demo" label="Ver la demo (2 min)"></sami-button>
          <p class="sami-m-0 sami-text-muted sami-fs-sm">Sin tarjeta. Cancela cuando quieras.</p>
        </sami-hero>` +
        section(
          'ld-saas-product',
          { eyebrow: 'Producto', heading: 'Todo lo que necesitas para decidir', description: 'Sin fórmulas ni exportaciones manuales.' },
          features([
            { icon: 'bar-chart', heading: 'Paneles en vivo', description: 'Ventas, cobros y margen actualizados cada 15 minutos.' },
            { icon: 'bell', heading: 'Alertas útiles', description: 'Te avisa si una meta se desvía, no por cada cambio.' },
            { icon: 'file-text', heading: 'Informes programados', description: 'PDF o Excel en el correo del equipo cada lunes.' },
            { icon: 'lock', heading: 'Permisos por área', description: 'Cada persona ve solo lo que le corresponde.' },
          ]),
        ) +
        `<section class="sami-panel sami-mt-8">${cols(
          [7, 5],
          `<sami-section-heading eyebrow="Resultados" heading="Menos tiempo armando informes" description="Promedio de 140 equipos en su primer trimestre con Norte Analytics." level="2"></sami-section-heading>
           <sami-facts variant="tiles" columns="3" items="${j([
             { value: '-6 h', label: 'por semana en informes' },
             { value: '+18 %', label: 'cobros a tiempo' },
             { value: '3×', label: 'más consultas a los datos' },
           ])}"></sami-facts>`,
          `<sami-chart type="area" label="Horas por semana dedicadas a informes" height="220" data="${j({
            labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'],
            series: [{ name: 'Horas', values: [9, 8.5, 7, 5, 4, 3.5, 3, 3] }],
          })}"></sami-chart>`,
        )}</section>` +
        section(
          'ld-saas-how',
          { eyebrow: 'Cómo funciona', heading: 'De tus datos a un panel en tres pasos' },
          `<sami-process variant="steps" numbered items="${j([
            { title: 'Conecta', description: 'Facturación, CRM, banco o una hoja de cálculo.', icon: 'link' },
            { title: 'Elige una plantilla', description: 'Ventas, cobranza, inventario o finanzas.', icon: 'layout-grid' },
            { title: 'Comparte', description: 'Enlace, informe programado o pantalla de la oficina.', icon: 'share' },
          ])}"></sami-process>`,
        ) +
        section(
          'ld-saas-pricing',
          { eyebrow: 'Precios', heading: 'Empieza gratis y crece cuando lo necesites', description: 'Precios en soles, sin IGV.' },
          `<sami-pricing id="ld-saas-plans" currency="PEN" show-toggle annual-note="2 meses gratis" plans="${j(PLANS)}"></sami-pricing>`,
        ) +
        section(
          'ld-saas-quotes',
          { heading: 'Lo que dicen los equipos' },
          quotes([
            { name: 'Lucía Paredes', role: 'Jefa de ventas, Norte Distribuciones', text: 'El lunes a las 8 ya tenemos el informe; antes nos tomaba media mañana.' },
            { name: 'Mateo Quispe', role: 'Finanzas, Norte Logística', text: 'Las alertas de cobranza nos ayudaron a bajar la mora en dos meses.' },
            { name: 'Valeria Soto', role: 'Operaciones, Norte Retail', text: 'Lo configuramos sin ayuda del área de sistemas.' },
          ]),
        ) +
        section(
          'ld-saas-faq',
          { heading: 'Preguntas frecuentes' },
          faq([
            ['¿Necesito tarjeta para la prueba?', 'No. Al terminar los 14 días eliges un plan o sigues en el gratuito.'],
            ['¿Dónde se guardan los datos?', 'En servidores cifrados. Puedes exportarlos o borrarlos cuando quieras.'],
            ['¿Emiten factura?', 'Sí, factura electrónica con tu RUC cada mes.'],
          ]),
        ) +
        cta('Prueba Norte Analytics con tus datos', 'Configura tu primer panel en cinco minutos. Si no te sirve, no pagas nada.', `<sami-button variant="primary" icon="rocket" href="#ld-saas-pricing" label="Probar gratis"></sami-button><sami-button icon="calendar" id="ld-saas-sales" label="Agendar una demo"></sami-button>`),
    }),
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      $('#ld-saas-demo').addEventListener('click', () => info('Demo de 2 minutos', 'Aquí se abriría el vídeo del producto.'));
      $('#ld-saas-sales').addEventListener('click', () => info('Agendar una demo', 'Aquí se abriría el calendario del equipo comercial.'));
      $('#ld-saas-plans').addEventListener('samiSelect', ev => ok(`Plan ${ev.detail.plan.name}`, 'En una app real, aquí empieza el registro.'));
    },
  };
}

/* ================================================================ app móvil */
function app() {
  return {
    html: landing({
      brand: 'Norte Wallet',
      company: 'Norte Labs S.A.C.',
      tagline: 'Paga, cobra y ahorra desde el celular.',
      nav: [
        ['Funciones', '#ld-app-features'],
        ['Seguridad', '#ld-app-security'],
        ['Descargar', '#ld-app-download'],
      ],
      navActions: `<sami-button slot="actions" size="sm" variant="primary" icon="download" href="#ld-app-download" label="Descargar"></sami-button>`,
      footer: [
        { heading: 'App', links: [{ label: 'Funciones', href: '#ld-app-features' }, { label: 'Seguridad', href: '#ld-app-security' }] },
        { heading: 'Ayuda', links: [{ label: 'Centro de ayuda', href: '#/ayuda' }, { label: 'Estado del servicio', href: '#/sistema/estado' }] },
      ],
      body:
        `<sami-hero layout="split" eyebrow="Gratis en Android y iOS" heading="Tu dinero, en una app que entiendes" description="Envía dinero con un número de celular, paga con QR y separa tus ahorros por metas. Sin comisiones entre cuentas Norte." image="img/producto.svg" image-alt="Pantalla de Norte Wallet" stats="${j([
          { value: '4,7', label: 'en las tiendas de apps' },
          { value: '0', label: 'comisión entre cuentas' },
          { value: '24/7', label: 'bloqueo desde la app' },
        ])}">
          <sami-button slot="actions" variant="primary" icon="download" href="#ld-app-download" label="Descargar la app"></sami-button>
          <sami-button slot="actions" icon="qr-code" href="#ld-app-download" label="Escanear el código"></sami-button>
        </sami-hero>` +
        section(
          'ld-app-features',
          { eyebrow: 'Funciones', heading: 'Lo que puedes hacer desde el primer día' },
          features([
            { icon: 'send', heading: 'Envía con un número', description: 'A cualquier contacto, al instante y sin comisión.' },
            { icon: 'qr-code', heading: 'Paga con QR', description: 'En tiendas, taxis y mercados que aceptan pagos con QR.' },
            { icon: 'target', heading: 'Metas de ahorro', description: 'Separa dinero para un viaje o una emergencia.' },
            { icon: 'credit-card', heading: 'Tarjeta virtual', description: 'Para compras en línea; la congelas con un toque.' },
          ]),
        ) +
        `<section class="sami-panel sami-mt-8">${cols(
          [6, 6],
          `<sami-section-heading eyebrow="Así se ve" heading="Tu tarjeta virtual, lista al registrarte" description="Úsala en compras en línea y suscripciones. Si la pierdes de vista, congélala desde la app." level="2"></sami-section-heading>
           <sami-list-group label="Ventajas de la tarjeta virtual" items="${j([
             { id: 'a', label: 'Número nuevo cuando quieras', icon: 'refresh' },
             { id: 'b', label: 'Límite por compra', icon: 'sliders' },
             { id: 'c', label: 'Aviso al instante de cada pago', icon: 'bell' },
           ])}"></sami-list-group>`,
          `<div class="sami-vstack sami-items-center sami-gap-3">
             <sami-payment-card brand="visa" last4="0123" holder="ANA TORRES" expiry="11/30" bank="Norte Wallet" theme="dark" label="Tarjeta virtual de ejemplo"></sami-payment-card>
             <sami-switch id="ld-app-freeze" label="Congelar tarjeta"></sami-switch>
           </div>`,
        )}</section>` +
        section(
          'ld-app-security',
          { eyebrow: 'Seguridad', heading: 'Tu dinero, protegido', description: 'Cada operación pide tu huella, tu rostro o tu clave de 6 dígitos.' },
          features(
            [
              { icon: 'scan', heading: 'Ingreso biométrico', description: 'Huella o rostro, sin contraseñas que recordar.' },
              { icon: 'shield-check', heading: 'Clave por operación', description: 'Las transferencias grandes piden confirmación.' },
              { icon: 'smartphone', heading: 'Un solo dispositivo', description: 'Si cambias de celular, te avisamos y validamos.' },
            ],
            { variant: 'filled' },
          ),
        ) +
        section(
          'ld-app-download',
          { eyebrow: 'Descargar', heading: 'Escanea y empieza en dos minutos', description: 'Solo necesitas tu DNI y un número de celular.' },
          `<div class="sami-panel">${cols(
            [4, 8],
            `<div class="sami-vstack sami-items-center sami-gap-2"><sami-qr-code value="https://norte.example/wallet" size="180" label="Código para descargar Norte Wallet"></sami-qr-code><span class="sami-text-muted sami-fs-sm">Apunta la cámara del celular</span></div>`,
            `<sami-process variant="steps" numbered level="4" items="${j([
              { title: 'Descarga la app', description: 'En la tienda de tu celular.', icon: 'download' },
              { title: 'Valida tu identidad', description: 'Foto del DNI y una selfie.', icon: 'user' },
              { title: 'Crea tu clave', description: '6 dígitos que solo tú conoces.', icon: 'lock' },
            ])}"></sami-process>
             <div class="sami-hstack sami-flex-wrap sami-gap-2 sami-mt-4"><sami-button variant="primary" icon="smartphone" id="ld-app-android" label="Descargar para Android"></sami-button><sami-button icon="smartphone" id="ld-app-ios" label="Descargar para iOS"></sami-button></div>`,
          )}</div>`,
        ) +
        `<sami-install-banner id="ld-app-install" heading="Norte Wallet" description="Ábrela también desde el escritorio del celular." storage-key="sami-demo-ld-wallet"></sami-install-banner>`,
    }),
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      const card = $('sami-payment-card');
      $('#ld-app-freeze').addEventListener('samiChange', ev => {
        card.frozen = !!ev.detail;
        info(ev.detail ? 'Tarjeta congelada' : 'Tarjeta activa', ev.detail ? 'Nadie podrá usarla hasta que la descongeles.' : 'Ya puedes usarla de nuevo.');
      });
      ['#ld-app-android', '#ld-app-ios'].forEach(id => $(id).addEventListener('click', () => info('Descarga', 'En una app real, aquí se abre la tienda de apps.')));
    },
  };
}

/* ================================================================== evento */
function evento() {
  const TICKETS = [
    { id: 'early', name: 'Preventa', description: 'Acceso a las dos jornadas.', price: 180, fee: 9, status: 'soldout' },
    { id: 'general', name: 'General', description: 'Acceso a las dos jornadas y a la feria.', price: 240, fee: 12, available: 120, max: 6 },
    { id: 'vip', name: 'VIP', description: 'Primera fila, almuerzo y networking con ponentes.', price: 520, fee: 26, available: 8, max: 2, note: 'Quedan pocas' },
    { id: 'student', name: 'Estudiante', description: 'Con carné vigente en el ingreso.', price: 90, fee: 5, available: 60, max: 1 },
  ];
  return {
    html: landing({
      brand: 'Norte Summit 2027',
      company: 'Norte Labs S.A.C.',
      tagline: 'Dos días sobre producto, diseño y datos en Lima.',
      nav: [
        ['Ponentes', '#ld-ev-speakers'],
        ['Agenda', '#ld-ev-agenda'],
        ['Lugar', '#ld-ev-place'],
        ['Entradas', '#ld-ev-tickets'],
      ],
      navActions: `<sami-button slot="actions" size="sm" variant="primary" icon="ticket" href="#ld-ev-tickets" label="Comprar entradas"></sami-button>`,
      footer: [
        { heading: 'Evento', links: [{ label: 'Agenda', href: '#ld-ev-agenda' }, { label: 'Entradas', href: '#ld-ev-tickets' }, { label: 'Mis entradas', href: '#/entradas/mis-entradas' }] },
        { heading: 'Participa', links: [{ label: 'Patrocina', href: '#/marca' }, { label: 'Propón una charla', href: '#/marca' }] },
      ],
      body:
        `<sami-hero layout="cover" eyebrow="14 y 15 de mayo de 2027 · Lima" heading="Norte Summit 2027" description="Producto, diseño y datos: 30 charlas, 4 talleres y una feria de empresas en dos días." image="img/evento.svg" image-alt="Escenario del Norte Summit">
          <sami-button slot="actions" variant="primary" icon="ticket" href="#ld-ev-tickets" label="Comprar entradas"></sami-button>
          <sami-button slot="actions" icon="calendar" href="#ld-ev-agenda" label="Ver la agenda"></sami-button>
        </sami-hero>
        <section class="sami-panel sami-mt-4 sami-vstack sami-items-center sami-gap-2"><span class="sami-text-muted sami-fs-sm">Faltan</span><sami-countdown id="ld-ev-count" label="Tiempo para el inicio del evento" target="${inH(24 * 150)}"></sami-countdown></section>` +
        section(
          'ld-ev-speakers',
          { eyebrow: 'Ponentes', heading: 'Quienes hacen productos que usamos todos los días' },
          `<div class="sami-grid-fit" style="--sami-min: 200px">${[
            ['Camila Rojas', 'Diseño de servicios', 'Norte Banca'],
            ['Andrés Villca', 'Datos y producto', 'Norte Analytics'],
            ['Sofía Medina', 'Investigación', 'Norte Salud'],
            ['Tomás Huamán', 'Ingeniería', 'Norte Logística'],
          ]
            .map(
              ([n, r, c]) =>
                `<article class="sami-panel sami-vstack sami-items-center sami-gap-2 sami-text-center"><sami-avatar size="56" decorative name="${n}"></sami-avatar><h3 class="sami-fs-md sami-m-0">${n}</h3><p class="sami-m-0 sami-text-ink-2 sami-fs-sm">${r}</p><sami-badge tone="neutral">${c}</sami-badge></article>`,
            )
            .join('')}</div>`,
        ) +
        section(
          'ld-ev-agenda',
          { eyebrow: 'Agenda', heading: 'Dos días, tres salas' },
          `<sami-tabs label="Días del evento" value="d1" items="${j([{ value: 'd1', label: 'Viernes 14' }, { value: 'd2', label: 'Sábado 15' }])}">
            <div data-tab="d1" class="sami-panel">${'<sami-timeline items="' + j([
              { title: 'Acreditación y café', time: '08:00', icon: 'coffee', tone: 'neutral' },
              { title: 'Charla de apertura: productos que se entienden', description: 'Camila Rojas · Sala principal', time: '09:00', icon: 'mic', tone: 'accent' },
              { title: 'Taller: investigación con usuarios en una semana', description: 'Sofía Medina · Sala 2 · cupos limitados', time: '11:00', icon: 'users' },
              { title: 'Almuerzo y feria de empresas', time: '13:00', icon: 'utensils', tone: 'neutral' },
              { title: 'Panel: datos para decidir sin perderse', description: 'Andrés Villca y equipo · Sala principal', time: '15:00', icon: 'bar-chart' },
            ]) + '"></sami-timeline>'}</div>
            <div data-tab="d2" class="sami-panel">${'<sami-timeline items="' + j([
              { title: 'Charla: sistemas de diseño que escalan', description: 'Tomás Huamán · Sala principal', time: '09:30', icon: 'layers', tone: 'accent' },
              { title: 'Taller: accesibilidad en la práctica', description: 'Sala 3 · trae tu portátil', time: '11:30', icon: 'accessibility' },
              { title: 'Demostraciones de startups', time: '14:00', icon: 'rocket' },
              { title: 'Cierre y premiación', time: '17:30', icon: 'award', tone: 'success' },
            ]) + '"></sami-timeline>'}</div>
          </sami-tabs>`,
        ) +
        section(
          'ld-ev-place',
          { eyebrow: 'Lugar', heading: 'Centro de Convenciones Norte', description: 'Av. Los Álamos 245, Miraflores, Lima. A 5 minutos del parque Kennedy.' },
          cols(
            [8, 4],
            `<sami-map label="Ubicación del evento" height="300" zoom="15" center="${j([-12.1211, -77.0297])}" markers="${j([{ id: 'v', lat: -12.1211, lng: -77.0297, label: 'Centro de Convenciones Norte', tone: 'accent', icon: 'map-pin' }])}"></sami-map>`,
            `<sami-amenities heading="En el lugar" columns="1" items="${j([
              { label: 'Estacionamiento', icon: 'car' },
              { label: 'Accesible en silla de ruedas', icon: 'accessibility' },
              { label: 'Wifi en todas las salas', icon: 'wifi' },
              { label: 'Zona de lactancia', icon: 'baby' },
            ])}"></sami-amenities>`,
          ),
        ) +
        section(
          'ld-ev-tickets',
          { eyebrow: 'Entradas', heading: 'Elige tu entrada', description: 'Precios en soles. La entrada llega a tu correo con un código QR.' },
          `<sami-ticket-selector id="ld-ev-sel" heading="Entradas" currency="PEN" max-total="8" checkout-label="Comprar" tickets="${j(TICKETS)}"></sami-ticket-selector>`,
        ) +
        section(
          'ld-ev-faq',
          { heading: 'Antes de venir' },
          faq([
            ['¿Puedo cambiar el nombre de la entrada?', 'Sí, hasta 48 horas antes desde «Mis entradas».'],
            ['¿Las charlas se graban?', 'Sí. Quien tenga entrada recibe las grabaciones una semana después.'],
            ['¿Hay devoluciones?', 'Hasta 30 días antes del evento, con un cargo del 10 %.'],
          ]),
        ),
    }),
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      $('#ld-ev-sel').addEventListener('samiCheckout', ev => {
        const n = (ev.detail.lines || []).reduce((a, l) => a + l.quantity, 0);
        ok('¡Entradas reservadas!', `${n} ${n === 1 ? 'entrada' : 'entradas'}. Te las enviamos por correo.`);
      });
    },
  };
}

/* ======================================================= curso (captación) */
function curso() {
  return {
    html: landing({
      brand: 'Norte Academia',
      company: 'Norte Labs S.A.C.',
      tagline: 'Cursos prácticos de diseño, datos y programación.',
      nav: [
        ['Programa', '#ld-cu-program'],
        ['Docentes', '#ld-cu-teachers'],
        ['Inscríbete', '#ld-cu-lead'],
      ],
      navActions: `<sami-button slot="actions" size="sm" variant="primary" href="#ld-cu-lead" label="Reserva tu cupo"></sami-button>`,
      footer: [
        { heading: 'Academia', links: [{ label: 'Todos los cursos', href: '#/cursos' }, { label: 'Ficha de un curso', href: '#/cursos/detalle' }] },
        { heading: 'Ayuda', links: [{ label: 'Preguntas frecuentes', href: '#ld-cu-faq' }] },
      ],
      body:
        `<sami-hero layout="split" eyebrow="Inicio: 3 de marzo · 8 semanas · en vivo" heading="Diseño de interfaces desde cero" description="Aprende a diseñar pantallas claras y accesibles con un proyecto real cada semana. Clases en vivo martes y jueves de 19:00 a 21:00." image="img/cursos/diseno.svg" image-alt="Curso de diseño de interfaces" stats="${j([
          { value: '8', label: 'semanas' },
          { value: '4,9', label: 'valoración' },
          { value: '25', label: 'cupos por grupo' },
        ])}">
          <sami-button slot="actions" variant="primary" icon="pencil" href="#ld-cu-lead" label="Reserva tu cupo"></sami-button>
          <sami-button slot="actions" icon="download" href="#ld-cu-lead" label="Descargar el temario"></sami-button>
        </sami-hero>` +
        section(
          'ld-cu-program',
          { eyebrow: 'Programa', heading: 'Qué vas a aprender', description: 'Cada módulo termina con un entregable que suma a tu portafolio.' },
          cols(
            [7, 5],
            `<sami-curriculum heading="Temario" show-summary modules="${j([
              { id: 'm1', title: 'Fundamentos', lessons: [{ id: 'l1', title: 'Jerarquía y espacio', type: 'live', duration: 45 }, { id: 'l2', title: 'Tipografía para pantallas', type: 'live', duration: 50 }, { id: 'l3', title: 'Color y contraste', type: 'project', duration: 40 }] },
              { id: 'm2', title: 'Componentes', lessons: [{ id: 'l4', title: 'Botones, campos y estados', type: 'live', duration: 55 }, { id: 'l5', title: 'Formularios que se entienden', type: 'project', duration: 60 }] },
              { id: 'm3', title: 'Prototipos', lessons: [{ id: 'l6', title: 'Flujos y navegación', type: 'live', duration: 50 }, { id: 'l7', title: 'Pruebas con usuarios', type: 'quiz', duration: 45 }] },
              { id: 'm4', title: 'Proyecto final', lessons: [{ id: 'l8', title: 'Presentación del caso', type: 'project', duration: 90 }] },
            ])}"></sami-curriculum>`,
            features(
              [
                { icon: 'video', heading: 'En vivo y grabado', description: 'Si faltas, ves la clase cuando quieras.' },
                { icon: 'message-square', heading: 'Revisión de tus entregas', description: 'Comentarios de un docente cada semana.' },
                { icon: 'award', heading: 'Certificado', description: 'Al aprobar el proyecto final.' },
              ],
              { min: 200, variant: 'filled' },
            ),
          ),
        ) +
        section(
          'ld-cu-teachers',
          { eyebrow: 'Docentes', heading: 'Aprende con quienes lo hacen a diario' },
          `<div class="sami-grid-fit" style="--sami-min: 260px">${[
            ['Valeria Soto', 'Diseñadora de producto · 10 años', 'Lidera el diseño de apps de pagos.'],
            ['Diego Ramos', 'Investigador de experiencia · 7 años', 'Ha hecho más de 300 pruebas con usuarios.'],
          ]
            .map(
              ([n, r, d]) =>
                `<article class="sami-panel sami-hstack sami-gap-3 sami-items-start"><sami-avatar size="56" decorative name="${n}"></sami-avatar><div class="sami-vstack sami-gap-1"><h3 class="sami-fs-md sami-m-0">${n}</h3><span class="sami-text-muted sami-fs-sm">${r}</span><p class="sami-m-0 sami-text-ink-2">${d}</p></div></article>`,
            )
            .join('')}</div>` +
            `<div class="sami-mt-4">${quotes([
              { name: 'Camila Rojas', role: 'Egresada, grupo 12', text: 'A las seis semanas ya tenía un portafolio que pude mostrar en entrevistas.' },
              { name: 'Mateo Quispe', role: 'Egresado, grupo 14', text: 'Las revisiones semanales valen todo el curso.' },
            ])}</div>`,
        ) +
        section(
          'ld-cu-lead',
          { eyebrow: 'Inscríbete', heading: 'Reserva tu cupo sin pagar todavía', description: 'Te enviamos el temario completo y te llamamos para resolver tus dudas.' },
          `<div class="sami-panel">${cols(
            [7, 5],
            `<sami-form id="ld-cu-form">
              <div class="sami-vstack sami-gap-4">
                <sami-text-field name="nombre" label="Nombre y apellido" required autocomplete="name"></sami-text-field>
                <div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2">
                  <sami-text-field name="correo" type="email" label="Correo" required autocomplete="email"></sami-text-field>
                  <sami-text-field name="celular" type="tel" label="Celular" inputmode="tel" placeholder="900 000 000"></sami-text-field>
                </div>
                <sami-radio-group name="horario" label="Grupo" orientation="horizontal" value="noche" options="${j([
                  { value: 'noche', label: 'Mar y jue, 19:00' },
                  { value: 'sabado', label: 'Sábados, 9:00' },
                ])}"></sami-radio-group>
                <sami-checkbox name="acepto" required label="Acepto que me contacten sobre este curso"></sami-checkbox>
                <div><sami-button type="submit" variant="primary" icon="send" label="Reservar mi cupo"></sami-button></div>
              </div>
            </sami-form>`,
            `<sami-price-breakdown heading="Inversión" currency="PEN" total-label="Total" lines="${j([
              { label: 'Curso completo (8 semanas)', amount: 890 },
              { label: 'Descuento por inscripción anticipada', amount: -140, tone: 'discount' },
            ])}" total="750"></sami-price-breakdown>
             <sami-alert tone="info" class="sami-mt-3"><span>Paga al contado o en 3 cuotas de S/ 250. Reservar no te obliga a pagar.</span></sami-alert>`,
          )}</div>`,
        ) +
        section(
          'ld-cu-faq',
          { heading: 'Preguntas frecuentes' },
          faq([
            ['¿Necesito experiencia previa?', 'No. Empezamos desde cero y usamos herramientas gratuitas.'],
            ['¿Qué pasa si no puedo asistir a una clase?', 'Todas quedan grabadas y puedes enviar el entregable de esa semana.'],
            ['¿Emiten boleta o factura?', 'Sí; para factura indica tu RUC al pagar.'],
          ]),
        ),
    }),
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      $('#ld-cu-form').addEventListener('samiSubmit', ev => {
        const d = ev.detail || {};
        if (!d.valid) return;
        const name = (d.values && d.values.nombre) || '';
        ok('¡Cupo reservado!', `${name ? name + ', t' : 'T'}e enviamos el temario por correo.`);
      });
    },
  };
}

/* ============================================================== restaurante */
function restaurante() {
  const DISHES = [
    { image: 'img/comida/ceviche.svg', heading: 'Ceviche del día', description: 'Pesca del día, leche de tigre de ají limo, camote y choclo.', badge: 'S/ 42' },
    { image: 'img/comida/lomo.svg', heading: 'Lomo saltado', description: 'Lomo fino al wok con papas nativas y arroz con choclo.', badge: 'S/ 48' },
    { image: 'img/comida/chaufa.svg', heading: 'Chaufa de mariscos', description: 'Arroz al wok, langostinos, calamar y tortilla.', badge: 'S/ 44' },
    { image: 'img/comida/postre.svg', heading: 'Suspiro de lúcuma', description: 'Manjar de lúcuma y merengue al oporto.', badge: 'S/ 18' },
  ];
  return {
    html: landing({
      brand: 'Sabores del Norte',
      company: 'Sabores del Norte',
      tagline: 'Cocina norteña en Miraflores desde 2015.',
      nav: [
        ['Carta', '#ld-rs-menu'],
        ['Reservas', '#ld-rs-book'],
        ['Horario', '#ld-rs-hours'],
        ['Opiniones', '#ld-rs-reviews'],
      ],
      navActions: `<sami-button slot="actions" size="sm" variant="primary" icon="calendar" href="#ld-rs-book" label="Reservar mesa"></sami-button>`,
      footer: [
        { heading: 'Restaurante', links: [{ label: 'Carta', href: '#ld-rs-menu' }, { label: 'Reservas', href: '#ld-rs-book' }, { label: 'Pedir a domicilio', href: '#/comida' }] },
        { heading: 'Contacto', links: [{ label: 'Av. Los Álamos 245, Miraflores', href: '#ld-rs-hours' }, { label: '+51 900 000 456', href: 'tel:+51900000456' }] },
      ],
      body:
        `<sami-hero layout="split" eyebrow="Miraflores · Lima" heading="Cocina del norte, hecha al momento" description="Ceviches, arroces y guisos con productos de Piura, Lambayeque y Tumbes. Almuerzos y cenas de martes a domingo." image="img/comida/ceviche.svg" image-alt="Ceviche de Sabores del Norte">
          <sami-button slot="actions" variant="primary" icon="calendar" href="#ld-rs-book" label="Reservar mesa"></sami-button>
          <sami-button slot="actions" icon="utensils" href="#ld-rs-menu" label="Ver la carta"></sami-button>
          <sami-review-score score="9.1" reviews="1284" layout="inline"></sami-review-score>
        </sami-hero>` +
        section('ld-rs-menu', { eyebrow: 'Carta', heading: 'Los más pedidos', description: 'Precios en soles, IGV incluido.' }, features(DISHES, { min: 220 })) +
        section(
          'ld-rs-book',
          { eyebrow: 'Reservas', heading: 'Reserva tu mesa', description: 'Confirmamos al instante. Para grupos de más de 8 personas, escríbenos.' },
          `<div class="sami-panel">${cols(
            [8, 4],
            `<sami-time-slots id="ld-rs-slot" label="Día y hora" days="7" from="12:00" to="22:00" interval="30" closed-days="[1]" taken='["13:00","13:30","20:00","20:30"]' hint="Cerrado los lunes. Las horas tachadas están completas."></sami-time-slots>`,
            `<div class="sami-vstack sami-gap-4">
               ${labeled('Personas', `<sami-segmented id="ld-rs-people" label="Personas" value="2" options="${j(['1', '2', '3', '4', '5', '6'].map(v => ({ value: v, label: v })))}"></sami-segmented>`)}
               <sami-select id="ld-rs-zone" label="Zona" value="salon" options="${j([
                 { value: 'salon', label: 'Salón' },
                 { value: 'terraza', label: 'Terraza' },
                 { value: 'barra', label: 'Barra' },
               ])}"></sami-select>
               <sami-text-field id="ld-rs-name" label="Nombre para la reserva" required></sami-text-field>
               <sami-button id="ld-rs-confirm" variant="primary" block icon="check" label="Confirmar reserva"></sami-button>
             </div>`,
          )}</div>`,
        ) +
        section(
          'ld-rs-hours',
          { eyebrow: 'Horario y ubicación', heading: 'Te esperamos' },
          cols(
            [6, 6],
            `<sami-weekly-hours label="Horario de atención" disabled value="${j({
              tue: [['12:00', '16:00'], ['19:00', '23:00']],
              wed: [['12:00', '16:00'], ['19:00', '23:00']],
              thu: [['12:00', '16:00'], ['19:00', '23:00']],
              fri: [['12:00', '16:00'], ['19:00', '23:30']],
              sat: [['12:00', '23:30']],
              sun: [['12:00', '17:00']],
            })}"></sami-weekly-hours>`,
            `<sami-map label="Ubicación del restaurante" height="280" zoom="16" center="${j([-12.1211, -77.0297])}" markers="${j([{ id: 'r', lat: -12.1211, lng: -77.0297, label: 'Sabores del Norte', tone: 'accent', icon: 'utensils' }])}"></sami-map>`,
          ),
        ) +
        section(
          'ld-rs-reviews',
          { eyebrow: 'Opiniones', heading: 'Lo que dicen quienes vinieron' },
          cols(
            [5, 7],
            `<sami-rating-breakdown heading="Valoración" average="4.6" distribution="${j({ 5: 820, 4: 310, 3: 98, 2: 34, 1: 22 })}" categories="${j([
              { label: 'Comida', value: 4.8, icon: 'utensils' },
              { label: 'Atención', value: 4.5, icon: 'users' },
              { label: 'Ambiente', value: 4.4, icon: 'home' },
            ])}"></sami-rating-breakdown>`,
            quotes([
              { name: 'Sofía Medina', role: 'Cena en pareja', text: 'El ceviche llegó al minuto y el suspiro fue lo mejor de la noche.' },
              { name: 'Andrés Villca', role: 'Almuerzo de trabajo', stars: 4, text: 'Rápidos al mediodía; conviene reservar en terraza.' },
            ]),
          ),
        ) +
        `<sami-cookie-consent storage-key="sami-demo-ld-restaurante" policy-href="#/privacidad"></sami-cookie-consent>`,
    }),
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      $('#ld-rs-confirm').addEventListener('click', async () => {
        const slot = $('#ld-rs-slot').value;
        const name = $('#ld-rs-name');
        if (!slot) return info('Elige día y hora', 'Toca una de las horas libres.');
        const valid = typeof name.checkValidity === 'function' ? await name.checkValidity() : !!name.value;
        if (!valid) return;
        const when = new Date(slot).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
        ok('¡Reserva confirmada!', `${$('#ld-rs-people').value} personas, ${when}, a nombre de ${name.value}.`);
      });
    },
  };
}

export const LANDING_PAGES = {
  '#/landing/software': saas,
  '#/landing/app': app,
  '#/landing/evento': evento,
  '#/landing/curso': curso,
  '#/landing/restaurante': restaurante,
};
