/*
  Diseño libre y avisos:
  - «Organizar página»: tres áreas sami-arrange (arriba, cuerpo, abajo) del mismo
    grupo. En modo edición cualquier bloque se arrastra (o se mueve con teclado),
    incluso de un área a otra; el orden se guarda en el navegador y queda fijo
    al salir del modo edición.
  - «Alertas y recorridos»: banners, alertas modales, avisos en línea, toasts,
    anuncios de novedades y recorridos guiados (sami-tour).
  Datos ficticios.
*/
import { esc, j, ok, info, fail, header, panel, cols, labeled, $in, stat, chart } from '../kit.js';

/* ========================================================= organizar página */
function organizar() {
  const KEY = 'demo-organizar';
  const block = (id, label, body, extra = '') => `<section class="sami-panel sami-min-w-0" data-arrange-id="${id}" data-arrange-label="${esc(label)}"${extra}>${body}</section>`;
  const title = (t, sub) => `<h3 class="sami-panel__title">${esc(t)}</h3>${sub ? `<p class="sami-panel__sub sami-mb-3">${esc(sub)}</p>` : '<div class="sami-mb-3"></div>'}`;
  return {
    html:
      header(
        'Organizar página',
        'Activa el modo edición y arrastra cualquier bloque —menús, gráficos, tablas, formularios— a donde quieras: arriba, en el cuerpo o abajo. Al salir del modo edición el diseño queda fijo y se recuerda.',
        `<sami-switch id="or-edit" label="Modo edición"></sami-switch><sami-button id="or-reset" variant="ghost" icon="rotate-ccw" label="Restablecer"></sami-button>`,
      ) +
      `<sami-banner id="or-help" tone="info" icon="move" heading="Cómo se usa" message="Con el ratón o el dedo: mantén pulsado un bloque y suéltalo en su nuevo lugar. Con teclado: Tab hasta el bloque, Espacio para tomarlo, flechas para moverlo y Espacio para soltarlo." dismissible storage-key="demo-organizar-ayuda"></sami-banner>
      <div class="sami-hstack sami-flex-wrap sami-gap-4 sami-items-end sami-mt-4">
        ${labeled('Disposición del cuerpo', `<sami-segmented id="or-layout" size="sm" label="Disposición del cuerpo" value="grid" options="${j([{ value: 'grid', label: 'Cuadrícula', icon: 'layout-grid' }, { value: 'stack', label: 'Columna', icon: 'list' }])}"></sami-segmented>`)}
        <sami-checkbox id="or-lock" label="Fijar la marca (no se puede mover)" checked></sami-checkbox>
      </div>
      <div class="sami-vstack sami-gap-4 sami-mt-4">
        <div class="sami-vstack sami-gap-2"><span class="sami-text-muted sami-fs-sm sami-fw-semibold">ARRIBA</span>
        <sami-arrange id="or-top" group="pagina" layout="row" storage-key="${KEY}-arriba" label="Área superior">
          <div class="sami-panel sami-hstack sami-gap-2 sami-items-center" data-arrange-id="marca" data-arrange-label="Marca" data-arrange-lock><sami-icon name="sparkles"></sami-icon><strong>Norte Labs</strong></div>
          <nav class="sami-panel sami-hstack sami-flex-wrap sami-gap-1" data-arrange-id="menu" data-arrange-label="Menú principal" aria-label="Menú principal">
            ${['Inicio', 'Productos', 'Clientes', 'Informes'].map((t, i) => `<sami-button size="sm" variant="${i === 0 ? 'primary' : 'ghost'}" label="${t}"></sami-button>`).join('')}
          </nav>
          <div class="sami-panel" data-arrange-id="buscador" data-arrange-label="Buscador" style="flex: 1 1 260px"><sami-text-field label="Buscar" hide-label icon="search" placeholder="Buscar en la página"></sami-text-field></div>
        </sami-arrange></div>
        <div class="sami-vstack sami-gap-2"><span class="sami-text-muted sami-fs-sm sami-fw-semibold">CUERPO</span>
        <sami-arrange id="or-body" group="pagina" layout="grid" min-column="300px" storage-key="${KEY}-cuerpo" label="Cuerpo de la página">
          ${block('indicadores', 'Indicadores', `<div class="sami-grid-fit" style="--sami-min: 180px">${stat({ label: 'Ventas del mes', value: 'S/ 48 210', delta: 6.4 })}${stat({ label: 'Pedidos', value: '1 284', delta: 3.1 })}</div>`, ' data-arrange-span="2"')}
          ${block('grafico', 'Gráfico de ventas', title('Ventas por semana') + chart({ type: 'bar', label: 'Ventas por semana', height: 200, data: { labels: ['S1', 'S2', 'S3', 'S4'], series: [{ name: 'Ventas', values: [9800, 12400, 11100, 14900] }] } }))}
          ${block('tareas', 'Lista de tareas', title('Pendientes', 'Hoy') + `<sami-list-group label="Pendientes" mode="multiple" dense items="${j([{ id: 't1', label: 'Aprobar pedido de compra' }, { id: 't2', label: 'Llamar a Rumbo Logística' }, { id: 't3', label: 'Revisar inventario' }])}"></sami-list-group>`)}
          ${block('mapa', 'Mapa de sedes', title('Sedes') + `<sami-map label="Sedes" height="200px" fit-markers markers="${j([{ id: 'a', lat: -12.0464, lng: -77.0428, label: 'Lima' }, { id: 'b', lat: -16.3988, lng: -71.537, label: 'Arequipa' }, { id: 'c', lat: -8.1116, lng: -79.0288, label: 'Trujillo' }])}"></sami-map>`)}
          ${block('formulario', 'Formulario de contacto', title('Contacto rápido') + `<div class="sami-vstack sami-gap-3"><sami-text-field label="Nombre"></sami-text-field><sami-select label="Motivo" options="${j(['Consulta', 'Reclamo', 'Cotización'])}"></sami-select><sami-button variant="primary" label="Enviar"></sami-button></div>`)}
          ${block('agenda', 'Agenda', title('Agenda', 'Próximas citas') + `<sami-list-group label="Próximas citas" dense items="${j([{ id: 'c1', label: 'Reunión con Altiplano Foods', meta: '09:30', icon: 'users' }, { id: 'c2', label: 'Revisión de presupuesto', meta: '11:00', icon: 'wallet' }, { id: 'c3', label: 'Llamada con proveedores', meta: '15:30', icon: 'phone' }])}"></sami-list-group>`)}
          ${block('qr', 'Código QR', title('Pago con QR', 'Escanéalo desde el celular') + `<div class="sami-hstack sami-justify-center"><sami-qr-code value="https://nortelabs.example/pagar/20871" size="140" label="Pagar pedido 20871"></sami-qr-code></div>`)}
        </sami-arrange></div>
        <div class="sami-vstack sami-gap-2"><span class="sami-text-muted sami-fs-sm sami-fw-semibold">ABAJO</span>
        <sami-arrange id="or-bottom" group="pagina" layout="row" storage-key="${KEY}-abajo" label="Área inferior">
          <nav class="sami-panel sami-hstack sami-flex-wrap sami-gap-1" data-arrange-id="menu-inferior" data-arrange-label="Menú inferior" aria-label="Menú inferior">
            ${[['home', 'Inicio'], ['search', 'Buscar'], ['bell', 'Avisos'], ['user', 'Cuenta']].map(([ic, t]) => `<sami-button size="sm" variant="ghost" icon="${ic}" label="${t}"></sami-button>`).join('')}
          </nav>
          <p class="sami-panel sami-m-0 sami-text-muted sami-fs-sm" data-arrange-id="pie" data-arrange-label="Pie de página" style="flex: 1 1 260px">© 2026 Norte Labs S.A.C. · RUC 20999000123 · Datos de demostración.</p>
        </sami-arrange></div>
      </div>` +
      cols([12], panel('Orden guardado', 'Lo que la página recordará la próxima vez (ids de cada área).', `<pre id="or-state" class="sami-m-0 sami-fs-sm sami-text-break" style="white-space: pre-wrap"></pre>`)),
    init(root) {
      const $ = s => $in(root, s);
      const areas = ['#or-top', '#or-body', '#or-bottom'].map($);
      const show = async () => {
        const [a, b, c] = await Promise.all(areas.map(x => x.getOrder()));
        $('#or-state').textContent = JSON.stringify({ arriba: a, cuerpo: b, abajo: c }, null, 2);
      };
      $('#or-edit').addEventListener('samiChange', ev => {
        const on = !!(ev.detail && ev.detail.checked !== undefined ? ev.detail.checked : ev.detail);
        areas.forEach(x => (x.editing = on));
        (on ? info : ok)(on ? 'Modo edición activado' : 'Diseño fijado', on ? 'Arrastra los bloques a su nuevo lugar.' : 'El orden queda guardado en este navegador.');
      });
      areas.forEach(x => x.addEventListener('samiChange', ev => ev.target === x && ev.detail.to >= 0 && show()));
      $('#or-reset').addEventListener('click', async () => {
        for (const x of areas) await x.reset();
        show();
        ok('Diseño restablecido');
      });
      $('#or-layout').addEventListener('samiChange', ev => ($('#or-body').layout = ev.detail));
      $('#or-lock').addEventListener('samiChange', ev => {
        const m = root.querySelector('[data-arrange-id="marca"]');
        const on = ev.target.checked;
        if (on) m.setAttribute('data-arrange-lock', '');
        else m.removeAttribute('data-arrange-lock');
      });
      setTimeout(show, 50);
    },
  };
}

/* ===================================================== alertas y recorridos */
function alertas() {
  const TONES = [
    ['info', 'Mantenimiento programado', 'El domingo de 02:00 a 04:00 algunas funciones no estarán disponibles.'],
    ['success', 'Pago recibido', 'Tu suscripción quedó renovada hasta diciembre de 2027.'],
    ['warning', 'Tu certificado vence en 5 días', 'Renuévalo para seguir emitiendo comprobantes electrónicos.'],
    ['danger', 'No se pudo sincronizar', 'Revisa tu conexión; reintentaremos en 1 minuto.'],
    ['neutral', 'Modo de demostración', 'Los datos de esta página son ficticios.'],
    ['accent', 'Nuevo: Mi viaje', 'Arma tu itinerario por días y paga cada reserva como prefieras.'],
  ];
  const DIALOGS = [
    { id: 'ok', tone: 'success', label: 'Éxito', icon: 'check', heading: 'Pedido enviado', message: 'Te avisaremos cuando salga del almacén.' },
    { id: 'info', tone: 'info', label: 'Información', icon: 'info', heading: 'Hay una versión nueva', message: 'Recarga la página para usar la última versión.', confirm: 'Recargar', cancel: 'Más tarde' },
    { id: 'warn', tone: 'warning', label: 'Aviso', icon: 'alert-triangle', heading: '¿Salir sin guardar?', message: 'Perderás los cambios de este formulario.', confirm: 'Salir', cancel: 'Seguir editando' },
    { id: 'error', tone: 'danger', label: 'Error', icon: 'x', heading: 'No se pudo procesar el pago', message: 'La tarjeta fue rechazada. Prueba con otro medio de pago.', confirm: 'Entendido' },
    { id: 'ask', tone: 'question', label: 'Pregunta', icon: 'help-circle', heading: '¿Enviar la factura al cliente?', message: 'Se enviará F001-00004821 a facturacion@rumbo.example.', confirm: 'Enviar', cancel: 'No enviar' },
    { id: 'delete', tone: 'danger', label: 'Eliminar (escribir para confirmar)', icon: 'trash', heading: '¿Eliminar el proyecto «Portal 2027»?', message: 'Se borrarán 48 tareas y 12 archivos. No se puede deshacer.', confirm: 'Eliminar proyecto', cancel: 'Cancelar', text: 'ELIMINAR' },
    { id: 'auto', tone: 'success', label: 'Se cierra sola', icon: 'clock', heading: 'Cambios guardados', message: 'Esta alerta se cierra en 4 segundos.', auto: 4000 },
  ];
  return {
    html:
      header('Alertas y recorridos', 'Avisos para cada nivel de urgencia: banners de página, alertas modales, avisos en línea y toasts. Y popovers navegables para anunciar novedades o guiar paso a paso.', `<sami-button id="al-tour-btn" variant="primary" icon="compass" label="Iniciar recorrido"></sami-button>`) +
      `<section id="al-banners" class="sami-vstack sami-gap-3" aria-labelledby="al-b-t">
        <div class="sami-hstack sami-justify-between sami-items-center"><h2 id="al-b-t" class="sami-fs-lg sami-fw-semibold sami-m-0">Banners</h2><sami-button id="al-b-reset" size="sm" variant="ghost" icon="rotate-ccw" label="Mostrar todos de nuevo"></sami-button></div>
        ${TONES.map(([t, h, m], i) => `<sami-banner tone="${t}" heading="${esc(h)}" message="${esc(m)}"${i % 2 ? '' : ` action-label="${t === 'danger' ? 'Reintentar' : 'Ver detalle'}"`} dismissible></sami-banner>`).join('')}
        <h3 class="sami-fs-md sami-fw-semibold sami-mb-0 sami-mt-2">Sólidos (para lo más importante)</h3>
        ${TONES.filter(([t]) => t !== 'neutral').map(([t, h, m]) => `<sami-banner tone="${t}" variant="solid" message="${esc(h)}. ${esc(m)}" dismissible></sami-banner>`).join('')}
      </section>
      <section id="al-dialogs" class="sami-panel sami-mt-6" aria-labelledby="al-d-t">
        <h2 id="al-d-t" class="sami-panel__title">Alertas modales</h2><p class="sami-panel__sub sami-mb-4">Interrumpen para confirmar o avisar. Devuelven la respuesta con una promesa.</p>
        <div class="sami-hstack sami-flex-wrap sami-gap-2">
          ${DIALOGS.map(d => `<sami-button class="sami-demo-dialog-trigger" data-id="${d.id}" icon="${d.icon}" label="${esc(d.label)}"></sami-button>`).join('')}
          <sami-button id="al-process" icon="refresh" label="Proceso con espera"></sami-button>
        </div>
        <p id="al-answer" class="sami-text-muted sami-fs-sm sami-mt-3 sami-mb-0" role="status"></p>
      </section>
      ${DIALOGS.map(d => `<sami-alert-dialog id="dlg-${d.id}" tone="${d.tone}" heading="${esc(d.heading)}" message="${esc(d.message)}"${d.confirm ? ` confirm-label="${esc(d.confirm)}"` : ''}${d.cancel ? ` cancel-label="${esc(d.cancel)}"` : ''}${d.text ? ` confirm-text="${d.text}"` : ''}${d.auto ? ` auto-close="${d.auto}"` : ''}></sami-alert-dialog>`).join('')}
      <sami-alert-dialog id="dlg-process" tone="info" heading="Generando el informe…" message="Esto tarda unos segundos." loading persistent></sami-alert-dialog>
      <div class="sami-grid sami-items-start sami-mt-6">
        <section class="sami-panel sami-g-col-12 sami-g-col-xl-6 sami-min-w-0" aria-labelledby="al-i-t"><h2 id="al-i-t" class="sami-panel__title sami-mb-3">Avisos en línea</h2>
          <div class="sami-vstack sami-gap-3">
            <sami-alert tone="info" heading="Consejo">Puedes arrastrar archivos aquí para adjuntarlos.</sami-alert>
            <sami-alert tone="success" variant="outline">El RUC 20999000456 es válido.</sami-alert>
            <sami-alert tone="warning" dismissible>Faltan 2 campos obligatorios.</sami-alert>
            <sami-alert tone="danger" variant="solid" heading="Error">No se pudo guardar el borrador.</sami-alert>
          </div>
        </section>
        <section class="sami-panel sami-g-col-12 sami-g-col-xl-6 sami-min-w-0" aria-labelledby="al-t-t"><h2 id="al-t-t" class="sami-panel__title">Toasts</h2><p class="sami-panel__sub sami-mb-3">Confirmaciones breves que no interrumpen.</p>
          <div class="sami-hstack sami-flex-wrap sami-gap-2">
            <sami-button id="to-ok" icon="check" label="Éxito"></sami-button><sami-button id="to-info" icon="info" label="Información"></sami-button><sami-button id="to-err" icon="x" label="Error"></sami-button>
          </div>
        </section>
      </div>
      <section id="al-tours" class="sami-panel sami-mt-6" aria-labelledby="al-r-t">
        <h2 id="al-r-t" class="sami-panel__title">Anuncios y recorridos</h2><p class="sami-panel__sub sami-mb-4">Popovers con flecha que señalan un elemento, con imagen, texto y acciones. Se navegan con los botones o con ← y →; Esc los cierra.</p>
        <div class="sami-hstack sami-flex-wrap sami-gap-3 sami-items-center">
          <sami-button id="al-new" icon="sparkles" label="Mi viaje"></sami-button>
          <sami-button id="al-new-surface" variant="ghost" icon="bell" label="Anuncio en superficie clara"></sami-button>
          <sami-button id="al-center" variant="ghost" icon="presentation" label="Novedades (centrado)"></sami-button>
          <sami-button id="al-reset-seen" variant="ghost" size="sm" icon="rotate-ccw" label="Volver a mostrar anuncios vistos"></sami-button>
        </div>
      </section>
      <sami-tour id="tour-new" storage-key="demo-anuncio-mi-viaje" auto-start steps="${j([{ target: '#al-new', title: 'Presentamos Mi viaje', text: 'Guarda lugares y servicios, ordénalos por día y paga cada reserva como prefieras.', image: 'demo/img/viajes/kayak.svg', imageAlt: '', actionLabel: 'Abrir', href: '#/viajes/itinerario', placement: 'bottom' }])}"></sami-tour>
      <sami-tour id="tour-surface" variant="surface" steps="${j([{ target: '#al-new-surface', title: 'Avisos más discretos', text: 'La variante de superficie usa el fondo de las tarjetas: útil para consejos que no deben llamar tanto la atención.', placement: 'right' }])}"></sami-tour>
      <sami-tour id="tour-center" steps="${j([{ title: '¿Qué hay de nuevo?', text: 'Sin elemento al que señalar, el popover aparece centrado.', image: 'demo/img/viajes/montana.svg', imageAlt: '' }, { title: 'Alertas y banners', text: 'Seis tonos con el mismo lenguaje visual que el resto de SAMI.' }, { title: 'Reordena tus páginas', text: 'Prueba la página «Organizar página» para mover bloques libremente.', actionLabel: 'Ir ahora', href: '#/diseno/organizar' }])}"></sami-tour>
      <sami-tour id="tour-guide" spotlight variant="surface" steps="${j([
        { target: '#al-banners', title: 'Banners', text: 'Avisos de página: informativos, de éxito, aviso, error, neutros o de marca. Se pueden descartar y recordar.', placement: 'bottom' },
        { target: '#al-dialogs', title: 'Alertas modales', text: 'Para lo que merece interrumpir: confirmar, avisar de un error o pedir que escriban una palabra antes de borrar.' },
        { target: '#al-tours', title: 'Anuncios y recorridos', text: 'Este mismo recorrido es un sami-tour con foco: oscurece el resto y resalta cada sección.' },
        { title: '¡Listo!', text: 'Ya conoces todos los avisos de SAMI.' },
      ])}"></sami-tour>`,
    init(root) {
      const $ = s => $in(root, s);
      const answer = (label, v) => ($('#al-answer').textContent = `${label}: ${v ? 'confirmó' : 'canceló o cerró'}.`);
      root.querySelectorAll('.sami-demo-dialog-trigger').forEach(b =>
        b.addEventListener('click', async () => {
          const d = DIALOGS.find(x => x.id === b.dataset.id);
          const res = await $(`#dlg-${d.id}`).show();
          answer(d.label, res);
          if (d.id === 'delete' && res) ok('Proyecto eliminado', 'Portal 2027');
        }),
      );
      $('#al-process').addEventListener('click', () => {
        const d = $('#dlg-process');
        Object.assign(d, { tone: 'info', heading: 'Generando el informe…', message: 'Esto tarda unos segundos.', loading: true, persistent: true, autoClose: 0 });
        d.show();
        setTimeout(() => Object.assign(d, { tone: 'success', heading: 'Informe listo', message: 'informe-diciembre.pdf · 4 páginas', loading: false, persistent: false, confirmLabel: 'Descargar', autoClose: 0 }), 1800);
      });
      $('#al-b-reset').addEventListener('click', () => root.querySelectorAll('#al-banners sami-banner').forEach(b => b.show()));
      root.querySelector('#al-banners').addEventListener('samiAction', ev => info(ev.target.heading || 'Acción del banner'));
      $('#to-ok').addEventListener('click', () => ok('Cambios guardados'));
      $('#to-info').addEventListener('click', () => info('Tienes 3 mensajes nuevos', 'De Lucía Paredes y 2 más'));
      $('#to-err').addEventListener('click', () => fail('No se pudo enviar', 'Inténtalo de nuevo en unos minutos.'));
      $('#al-new').addEventListener('click', () => $('#tour-new').start());
      $('#al-new-surface').addEventListener('click', () => $('#tour-surface').start());
      $('#al-center').addEventListener('click', () => $('#tour-center').start());
      $('#al-tour-btn').addEventListener('click', () => $('#tour-guide').start());
      $('#al-reset-seen').addEventListener('click', async () => {
        await $('#tour-new').resetSeen();
        ok('Anuncios restablecidos', 'Se mostrarán otra vez.');
      });
      $('#tour-guide').addEventListener('samiFinish', () => ok('Recorrido terminado'));
    },
  };
}

export const DESIGN_PAGES = {
  '#/diseno/organizar': organizar,
  '#/alertas': alertas,
};
