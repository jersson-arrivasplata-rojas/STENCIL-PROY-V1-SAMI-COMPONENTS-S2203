/*
  Herramientas: pizarra colaborativa propia de SAMI, conversor de archivos en
  el navegador y un sitio de marca/portafolio («Norte Estudio») con proceso,
  cifras, contacto, botón flotante, compartir y aviso de cookies.
  Todo con componentes de SAMI; datos ilustrativos.
*/
import { esc, j, ok, info, header, panel, cols, $in } from '../kit.js';

const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marcas, personas y datos ficticios, solo para demostrar los componentes.</p>`;

/* =============================================================== pizarra */
const S = { stroke: 'ink', fill: 'none', width: 2 };
const BOARD = [
  { ...S, id: 'title', type: 'text', x: 40, y: -10, w: 560, h: 42, text: 'Lanzamiento de la app Norte · plan de trabajo', fontSize: 32 },
  // Marco 1: ideas
  { ...S, id: 'f1', type: 'frame', x: 40, y: 70, w: 640, h: 220, stroke: 'muted', width: 1, text: 'Ideas del equipo', fontSize: 14 },
  { ...S, id: 'n1', type: 'note', x: 64, y: 100, w: 180, h: 150, fill: 'warning-soft', width: 1, text: 'Pedidos con un toque desde el historial', fontSize: 16 },
  { ...S, id: 'n2', type: 'note', x: 264, y: 100, w: 180, h: 150, fill: 'success-soft', width: 1, text: 'Cupones por cumpleaños', fontSize: 16, font: 'hand' },
  { ...S, id: 'n3', type: 'note', x: 464, y: 100, w: 180, h: 150, fill: 'pink-soft', width: 1, text: 'Seguimiento del repartidor en vivo', fontSize: 16 },
  // Marco 2: flujo
  { ...S, id: 'f2', type: 'frame', x: 40, y: 350, w: 980, h: 300, stroke: 'muted', width: 1, text: 'Flujo de validación', fontSize: 14 },
  { ...S, id: 's1', type: 'pill', x: 70, y: 470, w: 140, h: 56, stroke: 'success', fill: 'success-soft', text: 'Idea', fontSize: 18 },
  { ...S, id: 's2', type: 'rect', x: 270, y: 460, w: 160, h: 76, stroke: 'accent', fill: 'accent-soft', text: 'Investigar con clientes', fontSize: 16 },
  { ...S, id: 's3', type: 'diamond', x: 490, y: 438, w: 170, h: 120, stroke: 'warning', fill: 'warning-soft', text: '¿Viable?', fontSize: 18 },
  { ...S, id: 's4', type: 'hexagon', x: 770, y: 460, w: 170, h: 76, stroke: 'violet', fill: 'violet-soft', text: 'Construir', fontSize: 18 },
  { ...S, id: 's5', type: 'cylinder', x: 515, y: 580, w: 120, h: 60, stroke: 'teal', fill: 'teal-soft', text: 'Archivo', fontSize: 14 },
  { ...S, id: 's6', type: 'star', x: 940, y: 395, w: 64, h: 64, stroke: 'orange', fill: 'orange-soft', width: 2 },
  { ...S, id: 'a1', type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: 's1', end: 's2' },
  { ...S, id: 'a2', type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: 's2', end: 's3' },
  { ...S, id: 'a3', type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: 's3', end: 's4', text: 'Sí', fontSize: 14 },
  { ...S, id: 'a4', type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: 's3', end: 's5', text: 'No', fontSize: 14, dash: 'dashed', stroke: 'muted' },
  { ...S, id: 'a5', type: 'arrow', x: 0, y: 0, w: 0, h: 0, start: 's5', end: 's2', route: 'curve', stroke: 'accent', headStart: 'dot', text: 'Reintentar', fontSize: 14 },
  // Comentario suelto
  { ...S, id: 'c1', type: 'callout', x: 740, y: 90, w: 240, h: 110, stroke: 'accent', fill: 'surface', text: 'Prioridad: cupones antes del 15 de marzo', fontSize: 16 },
  { ...S, id: 'p1', type: 'path', x: 0, y: 0, w: 0, h: 0, stroke: 'warning', width: 16, opacity: 0.4, points: [330, 36, 420, 34, 520, 37, 600, 35] },
];
function pizarra() {
  return {
    html:
      header(
        'Pizarra',
        'Diagramas, notas, marcos y conectores que siguen a las figuras. Se guarda sola en este navegador y exporta a PNG, SVG o JSON.',
        `<sami-button variant="ghost" icon="refresh" id="wb-sample" label="Cargar ejemplo"></sami-button>`,
      ) +
      `<sami-whiteboard id="wb" class="sami-mb-4" storage-key="sami-demo-board-v2" height="680px" filename="pizarra-norte" label="Pizarra de ideas"></sami-whiteboard>` +
      cols(
        [6, 6],
        panel('Qué puedes hacer', '', `<sami-facts variant="list" items="${j([
          { icon: 'shapes', value: '10 figuras', label: 'Rectángulo, píldora, elipse, rombo, triángulo, hexágono, paralelogramo, cilindro, estrella y globo', hint: 'Botón de figuras o tecla S' },
          { icon: 'workflow', value: 'Conectores', label: 'Se enganchan a las figuras y las siguen', hint: 'Rectos, en ángulo o curvos; puntas y etiqueta' },
          { icon: 'frame', value: 'Marcos', label: 'Agrupan zonas: al mover el marco se mueve su contenido' },
          { icon: 'layout-template', value: 'Plantillas', label: 'Flujo, mapa mental, kanban, retrospectiva y FODA' },
          { icon: 'image', value: 'Imágenes', label: 'Con el botón, pegando o arrastrando al lienzo' },
        ])}"></sami-facts>`),
        panel('Atajos más usados', 'Pulsa ? en la pizarra para verlos todos', `<sami-facts variant="list" items="${j([
          { value: 'V · H · P · M · K · E', label: 'Seleccionar, mano, lápiz, resaltador, láser y borrador' },
          { value: 'S · R · O · D · A · L', label: 'Figuras, rectángulo, elipse, rombo, flecha y línea' },
          { value: 'T · N · F · I', label: 'Texto, nota, marco e imagen' },
          { value: 'Ctrl+C · Ctrl+V · Ctrl+D', label: 'Copiar, pegar y duplicar' },
          { value: 'Ctrl+G · Ctrl+Mayús+L', label: 'Agrupar y bloquear' },
          { value: 'Mayús+1 · Mayús+2', label: 'Ver todo y ver la selección' },
        ])}"></sami-facts>`),
      ) +
      NOTE,
    async init(root) {
      const $ = s => $in(root, s);
      const wb = $('#wb');
      await customElements.whenDefined('sami-whiteboard');
      if (wb.componentOnReady) await wb.componentOnReady();
      const els = await wb.getElements();
      if (!els.length) {
        await wb.setElements(BOARD);
        requestAnimationFrame(() => wb.zoomToFit());
      }
      $('#wb-sample').addEventListener('click', async () => {
        await wb.setElements(BOARD);
        wb.zoomToFit();
        info('Ejemplo cargado', 'Puedes deshacerlo con Ctrl+Z.');
      });
    },
  };
}

/* ============================================================ convertidor */
function convertidor() {
  const csv = 'producto,unidades,precio\nLomo saltado,120,34\nCeviche clásico,95,36\nChicha morada 1 L,210,12\n';
  const md = '# Informe semanal\n\nVentas **en alza** por tercera semana.\n\n- Delivery: 62 %\n- Recojo: 23 %\n- Local: 15 %\n\n> Meta del mes: S/ 120 000\n';
  return {
    html:
      header('Convertidor de archivos', 'PDF a imagen, imágenes a PDF, Word, Excel, CSV, JSON, Markdown y más. Los archivos no salen de tu equipo.') +
      cols(
        [8, 4],
        `<section class="sami-panel"><sami-file-converter id="fc" heading="Convierte tus archivos" description="Arrastra varios a la vez; cada uno puede ir a un formato distinto."></sami-file-converter></section>`,
        `${panel('Archivos de prueba', 'Agrégalos al conversor con un clic', `<div class="sami-vstack sami-gap-2">
            <sami-button block icon="file-spreadsheet" id="fc-csv" label="ventas.csv → Excel"></sami-button>
            <sami-button block icon="file-text" id="fc-md" label="informe.md → Word"></sami-button>
            <sami-button block icon="image" id="fc-img" label="2 imágenes → un PDF"></sami-button></div>`)}
         ${panel('Conversiones', '', `<sami-facts variant="list" items="${j([
           { value: 'PNG · JPG · TXT', label: 'PDF', hint: 'Páginas con pdf.js; sin él, fotos incrustadas' },
           { value: 'PDF · PNG · JPG · WebP', label: 'Imágenes' },
           { value: 'PDF · HTML · Markdown · TXT', label: 'Word (DOCX)' },
           { value: 'CSV · JSON · PDF · Word · HTML', label: 'Excel (XLSX)' },
           { value: 'Excel · JSON · PDF · Word · HTML', label: 'CSV y JSON' },
           { value: 'PDF · Word · HTML', label: 'Markdown, HTML y TXT' },
         ])}"></sami-facts>
         <sami-switch id="fc-engine" class="sami-mt-3" label="Cargar pdf.js (convierte cada página de un PDF)" hint="Se descarga de un CDN público solo si lo activas."></sami-switch>`)}`,
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const fc = $('#fc');
      const file = (name, type, body) => new File([body], name, { type });
      $('#fc-csv').addEventListener('click', () => {
        fc.target = 'xlsx';
        fc.addFiles([file('ventas.csv', 'text/csv', csv)]);
      });
      $('#fc-md').addEventListener('click', () => {
        fc.target = 'docx';
        fc.addFiles([file('informe.md', 'text/markdown', md)]);
      });
      $('#fc-img').addEventListener('click', async () => {
        const make = (hue, label) =>
          new Promise(res => {
            const c = document.createElement('canvas');
            c.width = 800;
            c.height = 500;
            const g = c.getContext('2d');
            g.fillStyle = `hsl(${hue} 60% 55%)`;
            g.fillRect(0, 0, 800, 500);
            g.fillStyle = '#fff';
            g.font = '600 56px system-ui, sans-serif';
            g.fillText(label, 60, 270);
            c.toBlob(b => res(new File([b], `${label.toLowerCase().replace(/\s+/g, '-')}.png`, { type: 'image/png' })), 'image/png');
          });
        fc.target = 'pdf';
        fc.merge = true;
        fc.addFiles([await make(215, 'Foto 1'), await make(150, 'Foto 2')]);
      });
      fc.addEventListener('samiConvert', ev => ok('Conversión lista', `${ev.detail.items.length} archivo(s) convertido(s)`));
      $('#fc-engine').addEventListener('samiChange', ev => {
        if (!ev.detail || window.pdfjsLib) return;
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
        s.onload = () => {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
          ok('pdf.js cargado', 'Ya puedes convertir cada página de un PDF en imagen.');
        };
        s.onerror = () => info('No se pudo cargar pdf.js', 'Revisa tu conexión.');
        document.head.appendChild(s);
      });
    },
  };
}

/* ================================================================= marca */
function marca() {
  return {
    html:
      `<section class="sami-panel sami-vstack sami-items-start sami-gap-3" style="padding: clamp(24px, 5vw, 56px)">
        <sami-badge tone="accent">Estudio de diseño y desarrollo</sami-badge>
        <h1 class="sami-fs-3xl sami-m-0" style="max-width: 18ch">Productos digitales claros, rápidos y accesibles</h1>
        <p class="sami-m-0 sami-text-ink-2" style="max-width: 60ch">Norte Estudio diseña y construye sitios, tiendas y aplicaciones para negocios de Perú y la región.</p>
        <div class="sami-hstack sami-flex-wrap sami-gap-2"><sami-button variant="primary" icon="message-square" id="mk-brief" label="Cuéntanos tu proyecto"></sami-button><sami-button icon="briefcase" href="#/cursos" label="Ver proyectos"></sami-button></div>
        <sami-facts class="sami-w-100 sami-mt-3" variant="tiles" columns="4" items="${j([{ value: '+120', label: 'Proyectos entregados' }, { value: '9 años', label: 'De experiencia' }, { value: '4,9/5', label: 'Satisfacción', hint: '86 reseñas' }, { value: '3', label: 'Países' }])}"></sami-facts>
      </section>` +
      cols(
        [7, 5],
        `${panel('Servicios', '', `<div class="sami-grid-fit" style="--sami-min: 200px">${[
          ['monitor', 'Sitios web', 'Rápidos, medibles y fáciles de editar.'],
          ['shopping-cart', 'Tiendas en línea', 'Catálogo, carrito, pagos y envíos.'],
          ['smartphone', 'Aplicaciones', 'Web y móviles con un mismo sistema de diseño.'],
          ['palette', 'Sistemas de diseño', 'Componentes accesibles y documentados.'],
        ]
          .map(([ic, t, d]) => `<div class="sami-vstack sami-gap-1"><sami-icon name="${ic}" size="22"></sami-icon><p class="sami-m-0 sami-fw-semibold">${t}</p><p class="sami-m-0 sami-text-ink-2 sami-fs-sm">${d}</p></div>`)
          .join('')}</div>`)}
         ${panel('Cómo empezamos', '', `<sami-stepper current="0" orientation="vertical" steps="${j([{ label: 'Conversación', description: '30 minutos para entender tu objetivo.' }, { label: 'Propuesta', description: 'Alcance, plazos y presupuesto en 3 días.' }, { label: 'Diseño y desarrollo', description: 'Entregas cada 2 semanas.' }, { label: 'Lanzamiento y soporte', description: 'Medimos y mejoramos.' }])}"></sami-stepper>`)}`,
        `<sami-contact-card name="Norte Estudio" role="Atención a nuevos proyectos" verified response-time="Responde el mismo día" hours="Lun a vie, 9:00 a 18:00" address="Av. Los Álamos 245, Miraflores, Lima"
            phone="+51 900 000 640" whatsapp="+51900000640" whatsapp-message="Hola, quiero cotizar un proyecto." email="hola@norte.example" action-label="Agendar llamada" action-icon="calendar"></sami-contact-card>
         <section class="sami-panel sami-vstack sami-gap-2"><h2 class="sami-fs-md sami-m-0">Comparte esta página</h2><sami-share variant="buttons" url="https://norte.example/estudio" text="Norte Estudio: productos digitales accesibles"></sami-share></section>
         <section class="sami-panel sami-vstack sami-gap-2"><h2 class="sami-fs-md sami-m-0">Preferencias de cookies</h2><p class="sami-m-0 sami-text-ink-2 sami-fs-sm">El aviso aparece la primera vez. Puedes volver a abrirlo aquí.</p><sami-button id="mk-cookies" icon="settings" label="Configurar cookies"></sami-button></section>`,
      ) +
      `<sami-cookie-consent id="mk-consent" storage-key="sami-demo-cookies" policy-href="#/marca"></sami-cookie-consent>
      <sami-fab kind="menu" label="Contacto" icon="message-square" actions="${j([{ label: 'WhatsApp', icon: 'message-square', href: 'https://wa.me/51900000640', external: true }, { label: 'Llamar', icon: 'phone', href: 'tel:+51900000640' }, { label: 'Correo', icon: 'mail', href: 'mailto:hola@norte.example' }])}"></sami-fab>
      <sami-fab kind="top" position="bottom-left" label="Volver arriba"></sami-fab>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      $('#mk-brief').addEventListener('click', () => info('Cuéntanos tu proyecto', 'Aquí abrirías el formulario de brief.'));
      $('#mk-cookies').addEventListener('click', () => $('#mk-consent').reset(true));
      $('#mk-consent').addEventListener('samiConsent', ev => {
        const on = Object.keys(ev.detail.categories).filter(k => ev.detail.categories[k]);
        ok('Preferencias guardadas', on.join(', '));
      });
    },
  };
}

export const TOOL_PAGES = {
  '#/pizarra': pizarra,
  '#/convertidor': convertidor,
  '#/marca': marca,
};
