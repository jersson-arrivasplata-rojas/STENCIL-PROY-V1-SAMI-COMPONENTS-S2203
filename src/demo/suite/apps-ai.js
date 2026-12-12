/*
  Páginas especiales de IA, marketing y analítica. Las «generaciones» son simuladas:
  no se llama a ningún servicio externo.
*/
import { esc, j, ok, info, fail, header, stats, panel, grid, chart, table, labeled, MONTHS, wave, $in, cols, media, mediaStyle } from '../kit.js';
import { usd, nf, PEOPLE, PRODUCTS } from './data.js';
import { rowsOf, detailHref } from './crud.js';

const iso = h => new Date(Date.now() - h * 36e5).toISOString();
const optsOf = arr => arr.map(v => (Array.isArray(v) ? { value: v[0], label: v[1] } : { value: v, label: v }));
/** Simula una generación: barra de avance y resultado al terminar. */
function fakeRun(root, btnSel, progSel, ms, done) {
  const b = $in(root, btnSel);
  const p = $in(root, progSel);
  b.loading = true;
  p.hidden = false;
  p.value = 0;
  const t0 = Date.now();
  const t = setInterval(() => {
    if (!root.isConnected) return clearInterval(t);
    const v = Math.min(100, Math.round(((Date.now() - t0) / ms) * 100));
    p.value = v;
    if (v >= 100) (clearInterval(t), (b.loading = false), (p.hidden = true), done());
  }, 120);
}

/* ====================================================================== IA */
function uso() {
  return {
    html:
      header('Uso y créditos', 'Cuántos créditos de IA quedan, quién los usa y en qué.', `<sami-button variant="primary" icon="plus" id="us-buy" label="Comprar créditos"></sami-button>`) +
      stats([{ label: 'Créditos restantes', value: '38.400', period: 'de 100.000' }, { label: 'Usados este mes', value: '61.600', delta: 14, invert: true, trend: [30, 36, 41, 48, 55, 61.6] }, { label: 'Se acaban en', value: '9 días', period: 'al ritmo actual' }, { label: 'Coste del mes', value: usd(1284), period: 'diciembre' }]) +
      grid(
        panel('Créditos del plan', null, '<sami-progress label="Créditos usados" value="62" max="100" show-value tone="warning" value-text="61.600 de 100.000" size="lg"></sami-progress><sami-alert class="sami-mt-4" tone="warning" heading="Vas a quedarte sin créditos antes de fin de mes">Activa la recarga automática o compra un paquete.</sami-alert><sami-switch class="sami-mt-4" id="us-auto" label="Recarga automática de 20.000 créditos"></sami-switch>', 5),
        panel('Uso diario por tipo', null, chart({ type: 'bar', stacked: true, label: 'Créditos por día y tipo', height: 240, data: { labels: Array.from({ length: 14 }, (_, i) => `${i + 1}`), series: [{ name: 'Texto', values: wave(2200, 40, 14, 400) }, { name: 'Imágenes', values: wave(900, 20, 14, 300, 2) }, { name: 'Voz', values: wave(300, 10, 14, 120, 3) }] } }), 7),
        panel('Por persona', null, table({ caption: 'Uso por persona', searchable: false, pageSize: 8, columns: [{ key: 'who', label: 'Persona' }, { key: 'credits', label: 'Créditos', type: 'number' }, { key: 'share', label: 'Del total', type: 'percent' }], rows: PEOPLE.map((p, i) => ({ id: i, who: p, credits: [14200, 11800, 9600, 8100, 6400, 5200, 3900, 2400][i], share: [23, 19, 16, 13, 10, 8, 6, 4][i] })) }), 12),
      ),
    init(root) {
      $in(root, '#us-buy').addEventListener('click', () => ok('Paquete añadido', '+50.000 créditos'));
      $in(root, '#us-auto').addEventListener('samiChange', ev => ok(ev.detail ? 'Recarga automática activada' : 'Recarga automática desactivada'));
    },
  };
}

function genImagen() {
  return {
    html:
      header('Generar imagen', 'Describe la imagen, elige estilo y formato. Se generan 4 opciones.') +
      cols([4, 8], `${panel('Indicaciones', null, `<form id="gi-f" class="sami-vstack sami-gap-4" novalidate><sami-textarea id="gi-p" label="¿Qué quieres ver?" rows="4" auto-resize placeholder="Una taza de cerámica sobre una mesa de madera, luz de mañana" required></sami-textarea>
        <sami-chip-group id="gi-style" label="Estilo" value="foto" options='[{"value":"foto","label":"Foto"},{"value":"ilus","label":"Ilustración"},{"value":"3d","label":"3D"},{"value":"plano","label":"Plano"}]'></sami-chip-group>
        <sami-segmented id="gi-ratio" label="Formato" value="1:1"></sami-segmented>
        <sami-range label="Creatividad" value="60" show-value suffix=" %"></sami-range>
        <sami-button id="gi-go" type="submit" variant="primary" icon="wand" label="Generar"></sami-button><sami-progress id="gi-prog" label="Generando" value="0" max="100" hidden></sami-progress></form>`)}`,
        panel('Resultados', 'Pulsa una imagen para guardarla en la biblioteca.', '<div class="sami-grid sami-grid-cols-2 sami-gap-3" id="gi-out"><sami-empty-state class="sami-g-col-full" icon="image" heading="Aún no hay imágenes" description="Escribe qué quieres ver y pulsa «Generar»." size="compact"></sami-empty-state></div>'),
      ),
    init(root) {
      $in(root, '#gi-ratio').options = optsOf([['1:1', 'Cuadrado'], ['16:9', 'Horizontal'], ['9:16', 'Vertical']]);
      const go = ev => {
        ev && ev.preventDefault();
        const p = $in(root, '#gi-p');
        p.error = (p.value || '').trim().length > 5 ? undefined : 'Describe la imagen con algunas palabras más';
        if (p.error) return p.setFocus && p.setFocus();
        fakeRun(root, '#gi-go', '#gi-prog', 2200, () => {
          const r = $in(root, '#gi-ratio').value.replace(':', '/');
          $in(root, '#gi-out').innerHTML = [0, 1, 2, 3].map(i => `<button type="button" class="sami-d-grid sami-place-items-center sami-rounded-md sami-border-0 sami-cursor-pointer sami-hover-lift sami-text-color-white" style="${mediaStyle((p.value.length * 37 + i * 70) % 360, r)}" data-save="${i}" aria-label="Opción ${i + 1}: ${esc(p.value)}. Guardar en la biblioteca"><sami-icon name="image" size="28"></sami-icon></button>`).join('');
          ok('4 imágenes listas', '40 créditos');
        });
      };
      $in(root, '#gi-f').addEventListener('submit', go);
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-save]'); if (b) window.sami.toast.success('Guardada en la biblioteca', { action: { label: 'Ver', onClick: () => (location.hash = '#/ia/imagenes') } }); });
    },
  };
}

function genVideo() {
  return {
    html:
      header('Generar vídeo', 'De un guion corto a un vídeo con escenas, voz y música.') +
      cols([4, 8], `${panel('Guion', null, `<form id="gv-f" class="sami-vstack sami-gap-4" novalidate><sami-textarea id="gv-p" label="Guion o idea" rows="5" auto-resize value="Presenta la nueva colección de tazas: hechas a mano, en 4 colores, con envío gratis." required></sami-textarea><sami-select id="gv-len" label="Duración" value="15"></sami-select><sami-select id="gv-voice" label="Voz" value="Lucía"></sami-select><sami-switch label="Añadir subtítulos" checked></sami-switch><sami-button id="gv-go" type="submit" variant="primary" icon="film" label="Generar vídeo"></sami-button><sami-progress id="gv-prog" label="Generando vídeo" value="0" max="100" hidden show-value></sami-progress></form>`)}`,
      panel('Escenas', null, `<div class="sami-grid-fit" style="--sami-min: 180px" id="gv-out">${['Apertura con el logo', 'Tazas en 4 colores', 'Manos modelando la arcilla', 'Envío gratis · llamada a la acción'].map((s, i) => `<div class="sami-vstack sami-gap-1">${media(i * 60 + 20, { icon: 'film', size: 24 })}<strong class="sami-small">${i + 1}. ${s}</strong><span class="sami-text-muted sami-fs-xs">${[3, 4, 4, 4][i]} s</span></div>`).join('')}</div>`)),
    init(root) {
      $in(root, '#gv-len').options = optsOf([['15', '15 segundos'], ['30', '30 segundos'], ['60', '1 minuto']]);
      $in(root, '#gv-voice').options = optsOf(['Lucía', 'Mateo', 'Sin voz']);
      $in(root, '#gv-f').addEventListener('submit', ev => (ev.preventDefault(), fakeRun(root, '#gv-go', '#gv-prog', 3000, () => window.sami.toast.success('Vídeo listo', { description: '15 s · 1080p', action: { label: 'Abrir', onClick: () => (location.hash = '#/ia/videos') } }))));
    },
  };
}

function voz() {
  return {
    html:
      header('Voz', 'Convierte texto en voz o transcribe un audio.') +
      grid(
        panel('Texto a voz', null, `<form id="vz-f" class="sami-vstack sami-gap-4" novalidate><sami-textarea id="vz-t" label="Texto" rows="4" auto-resize value="Hola, gracias por llamar a Casa Norte. En un momento te atendemos."></sami-textarea><div class="sami-grid-fit sami-mb-4"><sami-select id="vz-v" label="Voz" value="Lucía · cálida"></sami-select><sami-range label="Velocidad" min="0.5" max="2" step="0.1" value="1" suffix="×" show-value></sami-range></div><sami-button id="vz-go" type="submit" variant="primary" icon="play" label="Generar y escuchar"></sami-button><sami-progress id="vz-prog" label="Generando audio" value="0" max="100" hidden></sami-progress><div id="vz-out"></div></form>`, 6),
        panel('Voz a texto', null, `<sami-file-upload id="vz-up" label="Sube un audio" hint="MP3 o WAV, hasta 25 MB" accept="audio/*"></sami-file-upload><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-toggle-button id="vz-rec" icon="mic" label="Grabar" label-pressed="Detener"></sami-toggle-button></div><div id="vz-tr" class="sami-mt-4 sami-vstack sami-gap-2" aria-live="polite"></div>`, 6),
      ),
    init(root) {
      $in(root, '#vz-v').options = optsOf(['Lucía · cálida', 'Mateo · serena', 'Valeria · enérgica']);
      $in(root, '#vz-f').addEventListener('submit', ev => (ev.preventDefault(), fakeRun(root, '#vz-go', '#vz-prog', 1500, () => ($in(root, '#vz-out').innerHTML = `<div class="sami-hstack sami-items-center sami-gap-1 sami-text-accent" style="height: 40px" role="img" aria-label="Audio generado de 6 segundos">${Array.from({ length: 48 }, (_, i) => `<span class="sami-flex-grow-1 sami-rounded-pill sami-bg-accent" style="height:${8 + ((i * 37) % 28)}px"></span>`).join('')}</div><span class="sami-text-muted">0:06 · ${esc($in(root, '#vz-v').value)}</span>`))));
      const tr = () => ($in(root, '#vz-tr').innerHTML = '<p><strong>00:00</strong> Buenos días, llamo por el pedido 10482.</p><p><strong>00:04</strong> Quería saber cuándo llega a Arequipa.</p>');
      $in(root, '#vz-up').addEventListener('samiChange', ev => ev.detail && ev.detail.length && (tr(), ok('Transcripción lista')));
      $in(root, '#vz-rec').addEventListener('samiChange', ev => (ev.detail ? info('Grabando…', 'Pulsa «Detener» para terminar') : (tr(), ok('Grabación transcrita'))));
    },
  };
}

function redactor() {
  return {
    html:
      header('Redactor de documentos', 'Escribe con ayuda: pide un borrador, mejora el tono o resume.', `<sami-button icon="download" id="rd-exp" label="Exportar"></sami-button>`) +
      cols([8, 4], `${panel('Documento', null, '<sami-text-field id="rd-title" label="Título" value="Propuesta para Delta SAC"></sami-text-field><sami-rich-text id="rd-doc" class="sami-mt-4" label="Contenido" rows="14" word-count value="<p>Delta SAC necesita integrar su ERP con la facturación electrónica.</p>"></sami-rich-text>')}`,
      panel('Asistente', null, `<div class="sami-vstack sami-gap-4">${[['draft', 'Escribir un borrador', 'pencil'], ['tone', 'Hacerlo más cercano', 'smile'], ['short', 'Acortar a la mitad', 'minus'], ['sum', 'Resumir en 3 puntos', 'list'], ['en', 'Traducir al inglés', 'globe']].map(([k, l, ic]) => `<sami-button data-ai="${k}" icon="${ic}" label="${l}"></sami-button>`).join('')}<sami-textarea id="rd-ask" label="O pide otra cosa" rows="2" auto-resize placeholder="Añade una tabla de precios…"></sami-textarea><sami-button id="rd-go" variant="primary" icon="sparkles" label="Pedir"></sami-button></div>`)),
    init(root) {
      const doc = $in(root, '#rd-doc');
      const add = html => { doc.value = (doc.value || '') + html; ok('Texto añadido al documento'); };
      const out = {
        draft: '<h2>Propuesta</h2><p>Proponemos conectar su ERP con SAMI Suite en tres semanas, con soporte incluido el primer año.</p><ul><li>Semana 1: análisis</li><li>Semana 2: integración</li><li>Semana 3: pruebas y salida</li></ul>',
        tone: '<p>¡Gracias por confiar en nosotros! Estamos muy contentos de acompañarlos en este cambio.</p>',
        short: '<p><em>(Versión corta)</em> Integramos su ERP en 3 semanas, con soporte un año.</p>',
        sum: '<ul><li>Integración en 3 semanas</li><li>Soporte incluido</li><li>Sin coste de licencias el primer mes</li></ul>',
        en: '<p><em>EN:</em> Delta SAC needs to connect its ERP with e-invoicing.</p>',
      };
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-ai]'); if (!b) return; b.loading = true; setTimeout(() => { if (!root.isConnected) return; b.loading = false; add(out[b.dataset.ai]); }, 900); });
      $in(root, '#rd-go').addEventListener('click', () => { const a = $in(root, '#rd-ask'); a.error = (a.value || '').trim() ? undefined : 'Escribe qué necesitas'; if (!a.error) (add(`<p>${esc(a.value)}: listo, aquí va una primera versión.</p>`), (a.value = '')); });
      $in(root, '#rd-exp').addEventListener('click', () => ok('Documento exportado', `${$in(root, '#rd-title').value}.pdf`));
    },
  };
}

function constructorAgente() {
  return {
    html:
      header('Constructor de agentes', 'Define qué hace el agente, qué herramientas puede usar y pruébalo antes de activarlo.', `<sami-button id="ab-save" label="Guardar borrador"></sami-button><sami-button variant="primary" id="ab-pub" icon="check" label="Activar agente"></sami-button>`) +
      `<sami-stepper id="ab-steps" label="Pasos" clickable current="0" steps='${JSON.stringify([{ label: 'Identidad' }, { label: 'Instrucciones' }, { label: 'Herramientas' }, { label: 'Límites' }])}'></sami-stepper>
      ${cols([7, 5], `
        <div data-s="0">${panel('Identidad', null, '<div class="sami-grid-fit sami-mb-4"><sami-text-field id="ab-name" label="Nombre" value="Asistente de envíos" required></sami-text-field><sami-select id="ab-model" label="Modelo" value="SAMI Preciso"></sami-select><sami-textarea class="sami-g-col-full" label="Descripción" rows="2" value="Responde dudas sobre el estado de los pedidos."></sami-textarea></div>')}</div>
        <div data-s="1" hidden>${panel('Instrucciones', null, '<sami-textarea id="ab-ins" label="Instrucciones" rows="8" auto-resize value="Eres el asistente de envíos de Casa Norte. Busca el pedido por número o correo. Si el pedido lleva más de 5 días de retraso, ofrece un cupón del 10 % y deriva a una persona."></sami-textarea>')}</div>
        <div data-s="2" hidden>${panel('Herramientas', 'Qué puede hacer por sí solo.', `<div class="sami-vstack sami-gap-4">${['Consultar pedidos', 'Consultar envíos', 'Crear tickets', 'Emitir cupones', 'Enviar correos', 'Reembolsar'].map((t, i) => `<sami-switch label="${t}" hint="${i === 5 ? 'Requiere aprobación humana' : ''}" ${i < 4 ? 'checked' : ''}></sami-switch>`).join('')}</div>`)}</div>
        <div data-s="3" hidden>${panel('Límites', null, '<div class="sami-vstack sami-gap-4"><sami-number-field label="Máximo de pasos por tarea" value="8" min="1" max="30"></sami-number-field><sami-number-field label="Gasto máximo diario" value="20" prefix-text="US$" min="1"></sami-number-field><sami-weekly-hours label="Horario en que trabaja"></sami-weekly-hours></div>')}</div>
        <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4 sami-mt-4"><sami-button id="ab-prev" label="Atrás" disabled></sami-button><sami-button id="ab-next" variant="primary" label="Siguiente"></sami-button></div>`,
      panel('Probar', 'Habla con el agente como lo haría un cliente.', `<sami-chat id="ab-chat" heading="Asistente de envíos" me="Cliente de prueba" height="380px" placeholder="¿Dónde está mi pedido 10482?" messages="${j([{ id: '1', author: 'Asistente de envíos', text: 'Hola, soy el asistente de envíos. ¿En qué te ayudo?', time: iso(0.1) }])}"></sami-chat>`))}`,
    init(root) {
      let s = 0;
      $in(root, '#ab-model').options = optsOf(['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión']);
      const steps = $in(root, '#ab-steps');
      const go = n => { s = Math.max(0, Math.min(3, n)); root.querySelectorAll('[data-s]').forEach(d => (d.hidden = Number(d.dataset.s) !== s)); steps.current = s; $in(root, '#ab-prev').disabled = s === 0; $in(root, '#ab-next').disabled = s === 3; };
      steps.addEventListener('samiStepClick', ev => go(ev.detail));
      $in(root, '#ab-prev').addEventListener('click', () => go(s - 1));
      $in(root, '#ab-next').addEventListener('click', () => go(s + 1));
      const chat = $in(root, '#ab-chat');
      chat.addEventListener('samiSend', ev => setTimeout(() => root.isConnected && chat.addMessage({ id: `${Date.now()}`, author: 'Asistente de envíos', text: /\d{4,}/.test(ev.detail) ? 'Tu pedido PED-10482 salió ayer de Lima y llega a Arequipa el jueves. ¿Algo más?' : '¿Me das el número de pedido o el correo de la compra?', time: new Date().toISOString() }), 900));
      $in(root, '#ab-save').addEventListener('click', () => ok('Borrador guardado'));
      $in(root, '#ab-pub').addEventListener('click', () => { const n = $in(root, '#ab-name'); n.error = (n.value || '').trim() ? undefined : 'Ponle un nombre'; if (n.error) return go(0); window.sami.toast.success('Agente activado', { description: n.value, action: { label: 'Ver agentes', onClick: () => (location.hash = '#/ia/agentes') } }); });
    },
  };
}

function constructorFlujo() {
  const NODES = [['zap', 'Disparador', 'Nuevo ticket recibido'], ['bot', 'IA', 'Clasificar por tema y urgencia'], ['filter', 'Condición', 'Si es urgente'], ['bell', 'Acción', 'Avisar al equipo de soporte'], ['send', 'Acción', 'Responder con plantilla']];
  return {
    html:
      header('Constructor de flujos', 'Encadena pasos: cuando pasa algo, la IA y tus herramientas actúan en orden.', `<sami-button id="wf-test" icon="play" label="Probar"></sami-button><sami-button variant="primary" id="wf-on" label="Activar flujo"></sami-button>`) +
      cols([4, 8], panel('Pasos disponibles', 'Pulsa para añadir al final.', `<div class="sami-vstack sami-gap-4">${[['bot', 'IA: resumir'], ['mail', 'Enviar correo'], ['message-square', 'Mensaje al equipo'], ['clock', 'Esperar'], ['check-circle', 'Pedir aprobación'], ['database', 'Guardar en hoja']].map(([ic, l]) => `<sami-button size="sm" icon="${ic}" data-node="${l}" label="${l}"></sami-button>`).join('')}</div>`), '<ol class="sami-list-unstyled sami-vstack sami-items-center sami-gap-0" id="wf-c" aria-label="Pasos del flujo"></ol>'),
    init(root) {
      const nodes = NODES.slice();
      const draw = () => ($in(root, '#wf-c').innerHTML = nodes.map(([ic, k, l], i) => `${i ? '<li aria-hidden="true" class="sami-text-muted sami-py-1"><sami-icon name="arrow-down" size="16"></sami-icon></li>' : ''}<li data-node-item class="sami-panel sami-hstack sami-gap-3 sami-w-100 sami-transition" style="max-width: 440px"><span class="sami-d-inline-grid sami-place-items-center sami-rounded-md sami-bg-accent-soft sami-text-accent" style="width: 36px; height: 36px"><sami-icon name="${ic}" size="18"></sami-icon></span><div class="sami-vstack sami-flex-grow-1 sami-min-w-0"><span class="sami-text-muted sami-fs-xs">${k}</span><strong class="sami-truncate">${esc(l)}</strong></div>${i ? `<sami-button size="sm" variant="ghost" icon="trash" icon-only label="Quitar paso ${i + 1}" data-rm="${i}"></sami-button>` : ''}</li>`).join(''));
      root.addEventListener('click', ev => {
        const a = ev.target.closest && ev.target.closest('[data-node]');
        const r = ev.target.closest && ev.target.closest('[data-rm]');
        if (a) (nodes.push(['plus', 'Acción', a.dataset.node]), draw(), ok('Paso añadido', a.dataset.node));
        if (r) (nodes.splice(Number(r.dataset.rm), 1), draw());
      });
      $in(root, '#wf-test').addEventListener('click', () => { const lis = [...root.querySelectorAll('[data-node-item]')]; lis.forEach((li, i) => setTimeout(() => root.isConnected && li.classList.add('sami-panel--selected'), 300 * i)); setTimeout(() => root.isConnected && (lis.forEach(li => li.classList.remove('sami-panel--selected')), ok('Prueba correcta', `${lis.length} pasos sin errores`)), 300 * lis.length + 400); });
      $in(root, '#wf-on').addEventListener('click', () => ok('Flujo activado', 'Se ejecutará con el próximo ticket'));
      draw();
    },
  };
}

function modoRevision() {
  const items = rowsOf('aiReviews').filter(r => r.state === 'Pendiente');
  return {
    html:
      header('Modo revisión', 'Revisa una por una las respuestas de los agentes. Atajos: A aprobar, E editar, D descartar.', `<span class="sami-text-muted" id="mr-count" role="status"></span>`) +
      `<div class="sami-container-md sami-px-0 sami-mx-0" id="mr-card"></div>`,
    init(root) {
      let i = 0;
      const draw = () => {
        $in(root, '#mr-count').textContent = items.length ? `${Math.min(i + 1, items.length)} de ${items.length}` : '';
        const r = items[i];
        if (!r) return ($in(root, '#mr-card').innerHTML = '<sami-empty-state icon="check-circle" heading="¡Todo revisado!" description="No quedan respuestas pendientes."><sami-button slot="actions" href="#/ia/revisiones" label="Ver historial"></sami-button></sami-empty-state>');
        $in(root, '#mr-card').innerHTML = panel(r.name, `${r.agent} · confianza ${r.confidence} %`, `<sami-progress label="Confianza del agente" value="${r.confidence}" max="100" show-value tone="${r.confidence > 80 ? 'success' : 'warning'}"></sami-progress><sami-textarea id="mr-text" class="sami-mt-4" label="Respuesta propuesta" rows="5" auto-resize value="Hola, gracias por escribirnos. Revisamos tu caso (${esc(r.name.toLowerCase())}) y ya está resuelto."></sami-textarea><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4 sami-mt-4"><sami-button data-r="d" variant="danger-ghost" label="Descartar (D)"></sami-button><sami-button data-r="e" label="Editar (E)"></sami-button><sami-button data-r="a" variant="primary" label="Aprobar (A)"></sami-button></div>`);
      };
      const act = k => { const r = items[i]; if (!r) return; if (k === 'e') return $in(root, '#mr-text').setFocus && $in(root, '#mr-text').setFocus(); r.state = k === 'a' ? 'Aprobada' : 'Descartada'; ok(k === 'a' ? 'Aprobada y enviada' : 'Descartada', r.name); i += 1; draw(); };
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-r]'); if (b) act(b.dataset.r); });
      const onKey = ev => { if (!root.isConnected) return document.removeEventListener('keydown', onKey); if (ev.target.closest && ev.target.closest('input,textarea,[contenteditable]')) return; const k = ev.key.toLowerCase(); if (['a', 'e', 'd'].includes(k)) (ev.preventDefault(), act(k)); };
      document.addEventListener('keydown', onKey);
      draw();
    },
  };
}

function espacio() {
  return {
    html:
      header('Espacio del equipo', 'Proyectos de IA compartidos: prompts, fuentes, agentes y conversaciones del equipo.', `<sami-button variant="primary" icon="user-plus" id="ws-inv" label="Invitar"></sami-button>`) +
      `<div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar-group label="Miembros" max="5" items="${j(PEOPLE.map(name => ({ name })))}"></sami-avatar-group><span class="sami-text-muted">8 miembros</span></div>` +
      grid(
        panel('Proyectos', null, `<sami-list-group label="Proyectos" mode="action" items="${j([['Atención al cliente', 'Agente + 4 fuentes', 'life-buoy'], ['Contenido para redes', '12 prompts', 'share'], ['Análisis de ventas', '3 informes', 'bar-chart'], ['Onboarding', '2 flujos', 'workflow']].map(([l, d, ic], i) => ({ id: `p${i}`, label: l, description: d, icon: ic, href: ['#/ia/agentes', '#/ia/prompts', '#/analitica/ventas', '#/ia/flujos'][i] })))}"></sami-list-group>`, 6),
        panel('Conversaciones recientes', null, `<sami-list-group label="Conversaciones" mode="action" items="${j([['Ideas de campaña de verano', PEOPLE[0]], ['Resumen del cierre', PEOPLE[2]], ['Respuestas a reclamos', PEOPLE[4]]].map(([l, who], i) => ({ id: `c${i}`, label: l, description: who, avatar: who, href: '#/ia/asistente' })))}"></sami-list-group>`, 6),
        panel('Fuentes compartidas', null, `<sami-list-group label="Fuentes" mode="action" items="${j(rowsOf('sources').slice(0, 4).map(s => ({ id: s.id, label: s.name, description: `${s.docs} documentos`, icon: 'database', href: detailHref('sources', s.id) })))}"></sami-list-group>`, 12),
      ),
    init: root => $in(root, '#ws-inv').addEventListener('click', () => (location.hash = '#/accesos/invitaciones')),
  };
}

function ajustesIA() {
  return {
    html:
      header('Ajustes de IA', 'Modelos por defecto, privacidad de los datos y límites del espacio.', `<sami-button variant="primary" id="ia-save" label="Guardar"></sami-button>`) +
      grid(
        panel('Modelos por defecto', null, '<div class="sami-vstack sami-gap-4"><sami-select id="ia-m1" label="Para conversar" value="SAMI Rápido"></sami-select><sami-select id="ia-m2" label="Para analizar documentos" value="SAMI Preciso"></sami-select><sami-select id="ia-m3" label="Para imágenes" value="SAMI Imagen"></sami-select></div>', 6),
        panel('Privacidad', null, '<div class="sami-vstack sami-gap-4"><sami-switch label="No usar nuestros datos para entrenar modelos" checked></sami-switch><sami-switch label="Ocultar datos personales antes de enviarlos" checked></sami-switch><sami-switch label="Guardar el historial de conversaciones"></sami-switch><sami-select id="ia-ret" label="Borrar historial tras" value="30"></sami-select></div>', 6),
        panel('Límites', null, '<div class="sami-grid-fit sami-mb-4"><sami-number-field label="Créditos por persona al mes" value="10000" min="0" step="1000"></sami-number-field><sami-number-field label="Alerta al llegar al" value="80" min="10" max="100" suffix-text="%"></sami-number-field></div>', 12),
      ),
    init(root) {
      const m = ['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión', 'SAMI Imagen'];
      ['#ia-m1', '#ia-m2', '#ia-m3'].forEach(id => ($in(root, id).options = optsOf(m)));
      $in(root, '#ia-ret').options = optsOf([['7', '7 días'], ['30', '30 días'], ['90', '90 días']]);
      $in(root, '#ia-save').addEventListener('click', () => ok('Ajustes de IA guardados'));
    },
  };
}

function asistente() {
  const answers = [[/venta|ingres/i, 'En noviembre vendiste US$ 84.200, un 8 % más que en octubre. El mejor día fue el viernes 28 (Black Friday).'], [/cliente/i, 'Tienes 1.284 clientes activos. 38 % repite compra. Norte Labs es el que más compra este año.'], [/ticket|soporte/i, 'Hay 16 tickets abiertos; 2 son urgentes. La primera respuesta media es de 18 minutos.'], [/factura/i, 'Hay 6 facturas vencidas por US$ 12.480. ¿Quieres que envíe recordatorios?']];
  return {
    html:
      header('Asistente', 'Pregunta en lenguaje normal sobre tu negocio. Usa los datos de SAMI Suite.') +
      `<div class="sami-container-md sami-px-0 sami-mx-0 sami-vstack sami-gap-4"><div class="sami-hstack sami-flex-wrap sami-row-gap-2" id="as-sugg">${['¿Cuánto vendí en noviembre?', '¿Cuántos clientes activos tengo?', '¿Cómo va soporte?', '¿Hay facturas vencidas?'].map(s => `<sami-button size="sm" shape="pill" data-q="${s}" label="${s}"></sami-button>`).join('')}</div>
      <sami-chat id="as-chat" heading="Asistente SAMI" me="Ana Torres" height="480px" placeholder="Escribe tu pregunta…" messages="${j([{ id: '0', author: 'Asistente SAMI', text: 'Hola, Ana. ¿Qué quieres saber hoy?', time: iso(0.05) }])}"></sami-chat>
      <p class="sami-text-muted sami-small sami-m-0">Las respuestas son de ejemplo. Revisa los datos importantes antes de decidir.</p></div>`,
    init(root) {
      const c = $in(root, '#as-chat');
      const reply = q => setTimeout(() => root.isConnected && c.addMessage({ id: `${Date.now()}`, author: 'Asistente SAMI', text: (answers.find(([re]) => re.test(q)) || [0, 'Puedo ayudarte con ventas, clientes, soporte y facturas. Prueba con una de las sugerencias.'])[1], time: new Date().toISOString() }), 800);
      c.addEventListener('samiSend', ev => reply(ev.detail));
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-q]'); if (!b) return; c.addMessage({ id: `${Date.now()}`, author: 'Ana Torres', text: b.dataset.q, time: new Date().toISOString(), mine: true, status: 'sent' }); reply(b.dataset.q); });
    },
  };
}

/* =============================================================== MARKETING */
function redes() {
  const nets = ['Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'X'];
  return {
    html:
      header('Redes sociales', 'Seguidores, alcance e interacción en todas las redes.', `<sami-button variant="primary" icon="pencil" href="#/marketing/editor-publicacion" label="Nueva publicación"></sami-button>`) +
      stats([{ label: 'Seguidores', value: '48.210', delta: 3.2, trend: [44, 45, 46, 46.8, 47.5, 48.2] }, { label: 'Alcance (30 d)', value: '412 mil', delta: 11, trend: [300, 320, 350, 370, 390, 412] }, { label: 'Interacción', value: '4,8 %', delta: 0.6, suffix: ' pts', trend: [3.9, 4.1, 4.3, 4.4, 4.6, 4.8] }, { label: 'Clics al sitio', value: '6.930', delta: -2.1, trend: [7.2, 7.1, 7.3, 7, 7.1, 6.9] }]) +
      grid(
        panel('Seguidores por red', null, chart({ type: 'bar', horizontal: true, values: true, label: 'Seguidores por red', height: 220, data: { labels: nets, series: [{ name: 'Seguidores', values: [21400, 12800, 8200, 4600, 1210] }] } }), 6),
        panel('Interacción por día', null, chart({ type: 'line', label: 'Interacciones por día', height: 220, data: { labels: Array.from({ length: 14 }, (_, i) => `${i + 1}`), series: [{ name: 'Interacciones', values: wave(1800, 30, 14, 400) }] } }), 6),
        panel('Mejores publicaciones', null, table({ caption: 'Mejores publicaciones', searchable: false, pageSize: 5, clickable: true, columns: [{ key: 'name', label: 'Publicación' }, { key: 'network', label: 'Red', hideBelow: 700 }, { key: 'reach', label: 'Alcance', type: 'number' }], rows: rowsOf('posts').slice().sort((a, b) => b.reach - a.reach).slice(0, 5).map(p => ({ id: p.id, name: p.name, network: p.network, reach: p.reach })) }), 12),
      ),
    init(root) {
      root.querySelector('sami-data-table').addEventListener('samiRowClick', ev => (location.hash = detailHref('posts', ev.detail.id)));
    },
  };
}

function planificador() {
  const evs = rowsOf('posts').slice(0, 20).map((p, i) => ({ id: p.id, title: `${p.network}: ${p.name.slice(0, 28)}`, start: `${new Date(Date.now() + (i - 6) * 864e5).toISOString().slice(0, 10)}T${['09:00', '12:30', '18:00'][i % 3]}`, tone: { Instagram: 'accent', LinkedIn: 'info', Facebook: 'neutral', TikTok: 'warning', X: 'success' }[p.network] }));
  return {
    html: header('Planificador de contenido', 'Calendario editorial de todas las redes. Arrastra para reprogramar.', `<sami-button variant="primary" icon="plus" href="#/marketing/editor-publicacion" label="Programar"></sami-button>`) + `<sami-calendar id="pl-cal" label="Calendario editorial" views="month,week" editable selectable></sami-calendar>`,
    init(root) {
      const c = $in(root, '#pl-cal');
      c.events = evs;
      c.addEventListener('samiEventChange', () => ok('Publicación reprogramada'));
      c.addEventListener('samiEventOpen', ev => (location.hash = detailHref('posts', ev.detail.id)));
    },
  };
}

function editorPublicacion() {
  return {
    html:
      header('Editor de publicación', 'Escribe una vez y adapta a cada red, con vista previa.', `<sami-button id="ep-draft" label="Guardar borrador"></sami-button><sami-button variant="primary" icon="send" id="ep-pub" label="Programar"></sami-button>`) +
      cols([7, 5], `${panel('Contenido', null, `<div class="sami-vstack sami-gap-4"><sami-chip-group id="ep-nets" label="Publicar en" multiple value='["Instagram","LinkedIn"]' options='["Instagram","LinkedIn","Facebook","TikTok","X"]'></sami-chip-group><sami-textarea id="ep-text" label="Texto" rows="5" auto-resize maxlength="280" value="¡Llegó la colección de verano! ☀️ Tazas hechas a mano en 4 colores."></sami-textarea><p class="sami-text-muted" id="ep-count" role="status"></p><sami-file-upload label="Imágenes o vídeo" accept="image/*,video/*" multiple></sami-file-upload><div class="sami-grid-fit sami-mb-4"><sami-date-picker id="ep-date" label="Día"></sami-date-picker><sami-time-picker id="ep-time" label="Hora" value="18:00"></sami-time-picker></div></div>`)}`, panel('Vista previa', null, '<div class="sami-panel sami-vstack sami-gap-3 sami-shadow-sm" id="ep-prev"></div>')),
    init(root) {
      const t = $in(root, '#ep-text');
      $in(root, '#ep-date').value = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
      const draw = () => { const v = t.value || ''; $in(root, '#ep-count').textContent = `${v.length} de 280 caracteres`; $in(root, '#ep-prev').innerHTML = `<div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar name="Casa Norte" size="32" decorative></sami-avatar><strong>Casa Norte</strong></div><p class="sami-m-0">${esc(v)}</p>${media(30, { ratio: '1 / 1' })}`; };
      t.addEventListener('samiInput', draw);
      draw();
      $in(root, '#ep-draft').addEventListener('click', () => ok('Borrador guardado'));
      $in(root, '#ep-pub').addEventListener('click', () => { const n = [].concat($in(root, '#ep-nets').value || []); if (!n.length) return fail('Elige al menos una red'); window.sami.toast.success('Publicación programada', { description: `${n.join(', ')} · ${$in(root, '#ep-date').value} ${$in(root, '#ep-time').value}`, action: { label: 'Ver calendario', onClick: () => (location.hash = '#/marketing/planificador') } }); });
    },
  };
}

function editorPagina() {
  const BLOCKS = { hero: ['Portada', 'layout-dashboard'], feats: ['Características', 'layout-grid'], quote: ['Testimonio', 'quote'], price: ['Precios', 'tag'], cta: ['Llamada a la acción', 'arrow-right'], faq: ['Preguntas', 'help-circle'] };
  return {
    html:
      header('Editor de páginas', 'Construye una página con bloques. Reordena con el teclado o arrastrando.', `<sami-button id="pe-prev" icon="eye" label="Vista previa"></sami-button><sami-button variant="primary" id="pe-pub" icon="globe" label="Publicar"></sami-button>`) +
      cols([4, 8], `${panel('Bloques', 'Pulsa para añadir.', `<div class="sami-vstack sami-gap-4">${Object.entries(BLOCKS).map(([k, [l, ic]]) => `<sami-button size="sm" icon="${ic}" data-b="${k}" label="${l}"></sami-button>`).join('')}</div>`)}${panel('Estructura', null, '<sami-sortable id="pe-list" label="Bloques de la página" handle></sami-sortable>')}`, '<div class="sami-panel sami-p-0 sami-overflow-hidden sami-divide-y" id="pe-canvas" aria-label="Vista de la página"></div>'),
    init(root) {
      let blocks = ['hero', 'feats', 'quote', 'cta'].map((k, i) => ({ id: `b${i}`, k }));
      const render = b => ({
        hero: '<section class="sami-px-6 sami-py-8 sami-vstack sami-gap-3 sami-items-center sami-text-center sami-bg-accent-soft"><h2 class="sami-display-4">Ordena tu negocio en un solo lugar</h2><p class="sami-lead sami-m-0">Facturas, pagos e informes, en español.</p><sami-button variant="primary" label="Probar gratis"></sami-button></section>',
        feats: `<section class="sami-px-6 sami-py-8 sami-grid-fit" style="--sami-min: 160px">${['Informes en vivo', 'Pagos integrados', 'IA que ayuda'].map(t => `<div class="sami-vstack sami-items-center sami-text-center sami-gap-2"><sami-icon class="sami-text-accent" name="check-circle" size="24"></sami-icon><strong>${t}</strong></div>`).join('')}</section>`,
        quote: '<section class="sami-px-6 sami-py-8 sami-vstack sami-gap-3"><blockquote class="sami-blockquote"><p>«Cerramos el mes en dos días.»</p><footer>— Valeria Soto, Norte Labs</footer></blockquote></section>',
        price: `<section class="sami-px-6 sami-py-8 sami-grid-fit" style="--sami-min: 160px">${[['Starter', 'Gratis'], ['Growth', 'US$ 29'], ['Business', 'US$ 79']].map(([n, v]) => `<div class="sami-panel sami-vstack sami-items-center sami-gap-1"><strong>${n}</strong><span class="sami-heading-3">${v}</span></div>`).join('')}</section>`,
        cta: '<section class="sami-px-6 sami-py-8 sami-vstack sami-gap-3 sami-items-center sami-text-center sami-bg-surface-2"><h2 class="sami-heading-2">¿Empezamos?</h2><sami-button variant="primary" label="Crear cuenta"></sami-button></section>',
        faq: '<section class="sami-px-6 sami-py-8 sami-vstack sami-gap-3"><sami-accordion label="Preguntas"><sami-accordion-item heading="¿Hay prueba gratis?"><p>Sí, 14 días.</p></sami-accordion-item></sami-accordion></section>',
      }[b.k]);
      const draw = () => {
        $in(root, '#pe-list').items = blocks.map(b => ({ id: b.id, label: BLOCKS[b.k][0], icon: BLOCKS[b.k][1] }));
        $in(root, '#pe-canvas').innerHTML = blocks.map(render).join('');
      };
      $in(root, '#pe-list').addEventListener('samiChange', ev => { blocks = ev.detail.items.map(x => blocks.find(b => b.id === x.id)).filter(Boolean); draw(); });
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-b]'); if (b) (blocks.push({ id: `b${Date.now()}`, k: b.dataset.b }), draw(), ok('Bloque añadido', BLOCKS[b.dataset.b][0])); });
      $in(root, '#pe-prev').addEventListener('click', () => $in(root, '#pe-canvas').scrollIntoView({ behavior: 'smooth' }));
      $in(root, '#pe-pub').addEventListener('click', () => ok('Página publicada', 'nortelabs.example/verano'));
      draw();
    },
  };
}

function menus() {
  const MENU = [{ id: 'm1', label: 'Inicio', meta: '/' }, { id: 'm2', label: 'Tienda', meta: '/tienda' }, { id: 'm3', label: 'Precios', meta: '/precios' }, { id: 'm4', label: 'Blog', meta: '/blog' }, { id: 'm5', label: 'Contacto', meta: '/contacto' }];
  return {
    html:
      header('Menús del sitio', 'Enlaces del menú principal y del pie. Ordena arrastrando o con el teclado.', `<sami-button variant="primary" id="mn-save" label="Guardar menú"></sami-button>`) +
      grid(
        panel('Menú principal', null, `<sami-sortable id="mn-main" label="Menú principal" group="menus" items="${j(MENU)}"></sami-sortable><form id="mn-f" class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4" novalidate><sami-text-field id="mn-l" label="Texto" size="sm"></sami-text-field><sami-text-field id="mn-u" label="Enlace" size="sm" placeholder="/ruta"></sami-text-field><sami-button type="submit" size="sm" icon="plus" label="Añadir"></sami-button></form>`, 6),
        panel('Pie de página', 'Arrastra enlaces entre los dos menús.', `<sami-sortable id="mn-foot" label="Menú del pie" group="menus" items="${j([{ id: 'f1', label: 'Términos', meta: '/terminos' }, { id: 'f2', label: 'Privacidad', meta: '/privacidad' }])}"></sami-sortable>`, 6),
      ),
    init(root) {
      $in(root, '#mn-f').addEventListener('submit', ev => {
        ev.preventDefault();
        const l = $in(root, '#mn-l');
        const u = $in(root, '#mn-u');
        l.error = (l.value || '').trim() ? undefined : 'Escribe el texto';
        u.error = /^\/[\w-/]*$/.test(u.value || '') ? undefined : 'Empieza con / (por ejemplo /nosotros)';
        if (l.error || u.error) return;
        const m = $in(root, '#mn-main');
        m.items = (typeof m.items === 'string' ? JSON.parse(m.items) : m.items).concat({ id: `m${Date.now()}`, label: l.value, meta: u.value });
        l.value = '';
        u.value = '';
        ok('Enlace añadido');
      });
      $in(root, '#mn-save').addEventListener('click', () => ok('Menús guardados'));
    },
  };
}

/* =============================================================== ANALÍTICA */
function anVentas() {
  return {
    html:
      header('Análisis de ventas', 'Qué se vende, dónde, a quién y cómo cambia frente al año pasado.', labeled('Periodo', `<sami-date-picker label="Periodo" hide-label range size="sm"></sami-date-picker>`)) +
      stats([{ label: 'Ventas', value: usd(1284000), delta: 8.3, trend: [9.8, 10.2, 11, 11.5, 12.1, 12.8] }, { label: 'Pedidos', value: '14.860', delta: 6.1, trend: [11, 12, 12.5, 13, 14, 14.9] }, { label: 'Ticket medio', value: usd(86.4), delta: 2, trend: [82, 83, 84, 85, 85.5, 86.4] }, { label: 'Devoluciones', value: '2,1 %', delta: -0.4, suffix: ' pts', invert: true, trend: [2.8, 2.6, 2.5, 2.3, 2.2, 2.1] }]) +
      grid(
        panel('Ventas frente al año pasado', null, chart({ type: 'line', format: 'currency', label: 'Ventas por mes y año anterior', height: 260, data: { labels: MONTHS, series: [{ name: '2026', values: wave(92000, 3400, 12, 6000) }, { name: '2025', comparison: true, values: wave(84000, 2800, 12, 5000, 3) }] } }), 8),
        panel('Por categoría', null, chart({ type: 'donut', format: 'currency', label: 'Ventas por categoría', height: 240, data: { labels: ['Hogar', 'Accesorios', 'Tecnología', 'Plantas'], series: [{ name: 'Ventas', values: [480000, 310000, 360000, 134000] }] } }), 4),
        panel('Productos', null, table({ caption: 'Ventas por producto', pageSize: 8, columns: [{ key: 'name', label: 'Producto' }, { key: 'units', label: 'Unidades', type: 'number' }, { key: 'rev', label: 'Ventas', type: 'currency' }, { key: 'd', label: 'Cambio', type: 'delta', hideBelow: 700 }], rows: PRODUCTS.map((p, i) => ({ id: i, name: p, units: 1800 - i * 120, rev: (1800 - i * 120) * (20 + i * 4), d: [12, 8, -3, 5, 22, -6, 4, 9, 1, -2, 7, 15][i] })) }), 12),
      ),
    init() {},
  };
}

function anMarketing() {
  const camps = rowsOf('campaigns');
  return {
    html:
      header('Análisis de marketing', 'Inversión, retorno y costo por cliente por canal y campaña.', labeled('Periodo', `<sami-date-picker label="Periodo" hide-label type="month" size="sm"></sami-date-picker>`)) +
      stats([{ label: 'Inversión', value: usd(camps.reduce((a, c) => a + c.spend, 0)), delta: 5, invert: true, trend: [5, 5.2, 5.5, 5.4, 5.8, 6] }, { label: 'Ingresos atribuidos', value: usd(camps.reduce((a, c) => a + c.revenue, 0)), delta: 12, trend: [14, 15, 17, 18, 19, 21] }, { label: 'Retorno medio', value: '3,4×', delta: 0.3, suffix: '×', trend: [2.8, 2.9, 3, 3.1, 3.3, 3.4] }, { label: 'Costo por cliente', value: usd(18.4), delta: -6, invert: true, trend: [22, 21, 20, 19.5, 19, 18.4] }]) +
      grid(
        panel('Embudo', 'De visita a compra.', chart({ type: 'bar', horizontal: true, values: true, label: 'Embudo de conversión', height: 220, data: { labels: ['Visitas', 'Productos vistos', 'Carrito', 'Pago iniciado', 'Compra'], series: [{ name: 'Personas', values: [120000, 54000, 14800, 9200, 6930] }] } }), 6),
        panel('Retorno por canal', null, chart({ type: 'bar', label: 'Retorno de la inversión por canal', height: 220, target: 3, targetLabel: 'Mínimo', data: { labels: ['Búsqueda', 'Redes', 'Correo', 'Display', 'Afiliados'], series: [{ name: 'Retorno (×)', values: [4.2, 2.8, 6.1, 1.4, 3.3] }] } }), 6),
        panel('Campañas', null, table({ caption: 'Campañas', pageSize: 6, clickable: true, columns: [{ key: 'name', label: 'Campaña' }, { key: 'channel', label: 'Canal', hideBelow: 700 }, { key: 'spend', label: 'Inversión', type: 'currency' }, { key: 'revenue', label: 'Ingresos', type: 'currency' }, { key: 'roas', label: 'Retorno', type: 'number' }], rows: camps }), 12),
      ),
    init(root) {
      root.querySelector('sami-data-table').addEventListener('samiRowClick', ev => (location.hash = detailHref('campaigns', ev.detail.id)));
    },
  };
}

function anCliente() {
  const c = rowsOf('companies')[0];
  return {
    html:
      header(`Ficha 360° · ${c.name.name}`, 'Todo sobre un cliente: valor, uso, salud de la cuenta y riesgo de baja.', labeled('Cliente', `<sami-combobox id="ci-c" label="Cliente" hide-label size="sm" value="${esc(c.name.name)}"></sami-combobox>`)) +
      stats([{ label: 'Valor de vida', value: usd(48200), period: 'desde 2021' }, { label: 'Ingresos del año', value: usd(14800), delta: 22, trend: [8, 9, 11, 12, 13, 14.8] }, { label: 'Salud de la cuenta', value: '82 / 100', period: 'buena' }, { label: 'Riesgo de baja', value: 'Bajo', period: '90 días' }]) +
      grid(
        panel('Uso del producto', null, chart({ type: 'area', label: 'Personas activas por semana', height: 220, data: { labels: Array.from({ length: 12 }, (_, i) => `S${i + 1}`), series: [{ name: 'Activas', values: wave(40, 2, 12, 5) }] } }), 7),
        panel('Salud', null, chart({ type: 'radar', label: 'Salud de la cuenta por dimensión', height: 220, data: { labels: ['Uso', 'Pagos', 'Soporte', 'Satisfacción', 'Crecimiento'], series: [{ name: 'Cuenta', values: [86, 95, 70, 80, 78] }] } }), 5),
        panel('Línea de tiempo', null, `<sami-timeline items="${j([{ title: 'Amplió a 55 licencias', icon: 'trending-up', tone: 'success', time: iso(300) }, { title: 'Ticket urgente resuelto', icon: 'life-buoy', time: iso(700) }, { title: 'Renovó el contrato anual', icon: 'repeat', tone: 'accent', time: iso(4000) }])}"></sami-timeline>`, 6),
        panel('Recomendaciones', null, '<ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-my-3"><li><sami-icon name="sparkles" size="16"></sami-icon>Ofrecer el plan Business: usa el 92 % de sus licencias.</li><li><sami-icon name="sparkles" size="16"></sami-icon>Agendar revisión trimestral con Lucía Paredes.</li><li><sami-icon name="alert-triangle" size="16"></sami-icon>2 tickets en la última semana sobre exportación.</li></ul>', 6),
      ),
    init(root) {
      const cb = $in(root, '#ci-c');
      cb.options = rowsOf('companies').map(x => x.name.name);
      cb.addEventListener('samiChange', ev => info('Cliente', [].concat(ev.detail)[0]));
    },
  };
}

export const AI_PAGES = {
  '#/ia/uso': uso,
  '#/ia/generar-imagen': genImagen,
  '#/ia/generar-video': genVideo,
  '#/ia/voz': voz,
  '#/ia/redactor': redactor,
  '#/ia/constructor-agente': constructorAgente,
  '#/ia/constructor-flujo': constructorFlujo,
  '#/ia/modo-revision': modoRevision,
  '#/ia/espacio': espacio,
  '#/ia/ajustes': ajustesIA,
  '#/ia/asistente': asistente,
  '#/marketing/redes': redes,
  '#/marketing/planificador': planificador,
  '#/marketing/editor-publicacion': editorPublicacion,
  '#/marketing/editor-pagina': editorPagina,
  '#/marketing/menus': menus,
  '#/analitica/ventas': anVentas,
  '#/analitica/marketing': anMarketing,
  '#/analitica/cliente': anCliente,
};
export { nf };
