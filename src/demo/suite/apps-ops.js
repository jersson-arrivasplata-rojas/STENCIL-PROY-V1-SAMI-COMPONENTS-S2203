/*
  Páginas especiales de operación: salud, personas, trabajo, comunicación, accesos,
  sistema, soporte, finanzas, tienda, reservas y productividad.
*/
import { esc, j, ok, info, fail, header, stats, panel, grid, chart, table, drawer, labeled, MONTHS, wave, $in, cols, tone, summary, summaryRows, callBar } from '../kit.js';
import { usd, nf, PEOPLE, PRODUCTS, BANKS, CITIES, ALL_COMPANIES } from './data.js';
import { rowsOf, detailHref } from './crud.js';

const day = (d, hm) => `${new Date(Date.now() + d * 864e5).toISOString().slice(0, 10)}T${hm}`;
const iso = h => new Date(Date.now() - h * 36e5).toISOString();
const optsOf = arr => arr.map(v => (Array.isArray(v) ? { value: v[0], label: v[1] } : { value: v, label: v }));

/* =================================================================== SALUD */
function recepcion() {
  const appts = rowsOf('appointments').slice(0, 12);
  return {
    html:
      header('Recepción', 'Llegadas de hoy: registra la llegada, confirma el seguro y avisa al consultorio.', `<sami-button variant="primary" icon="user-plus" id="rc-walk" label="Paciente sin cita"></sami-button>`) +
      stats([
        { label: 'Citas de hoy', value: '42', period: 'hoy' },
        { label: 'Ya llegaron', value: '18', period: 'hoy' },
        { label: 'En sala de espera', value: '6', period: 'ahora' },
        { label: 'Espera media', value: '12 min', delta: -8, invert: true, trend: [18, 16, 15, 14, 13, 12] },
      ]) +
      `<sami-data-table id="rc-t" caption="Citas de hoy" page-size="12" search-placeholder="Buscar paciente"></sami-data-table>` +
      drawer('rc-d', 'Registrar llegada', `<div class="sami-vstack sami-gap-4"><p id="rc-who"></p><sami-select id="rc-ins" label="Seguro" value="Particular"></sami-select><sami-text-field label="Teléfono de contacto" type="tel"></sami-text-field><sami-checkbox label="Datos personales confirmados" checked></sami-checkbox><sami-checkbox label="Pagó el copago"></sami-checkbox></div>`, `<div slot="footer" style="display:contents"><sami-button id="rc-cancel" label="Cancelar"></sami-button><sami-button id="rc-ok" variant="primary" label="Registrar llegada"></sami-button></div>`),
    init(root) {
      const t = $in(root, '#rc-t');
      const rows = appts.map((a, i) => ({ id: a.id, time: ['08:00', '08:20', '08:40', '09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40'][i], patient: a.patient, doctor: a.doctor, type: a.type, state: i < 4 ? 'Atendido' : i < 7 ? 'En sala' : 'Por llegar' }));
      t.columns = [{ key: 'time', label: 'Hora' }, { key: 'patient', label: 'Paciente' }, { key: 'doctor', label: 'Profesional', hideBelow: 800 }, { key: 'type', label: 'Tipo', hideBelow: 1000 }, { key: 'state', label: 'Estado', type: 'badge', tones: { Atendido: 'neutral', 'En sala': 'accent', 'Por llegar': 'info' } }];
      t.rows = rows;
      t.rowClickable = true;
      const d = $in(root, '#rc-d');
      let cur = null;
      $in(root, '#rc-ins').options = optsOf(['Particular', 'Seguro Andino', 'Salud Plus', 'Seguro público']);
      t.addEventListener('samiRowClick', ev => { cur = rows.find(r => r.id === ev.detail.id); $in(root, '#rc-who').innerHTML = `<strong>${esc(cur.patient)}</strong> · ${esc(cur.time)} con ${esc(cur.doctor)}`; d.show(); });
      $in(root, '#rc-cancel').addEventListener('click', () => d.close());
      $in(root, '#rc-ok').addEventListener('click', () => { cur.state = 'En sala'; t.rows = rows.slice(); d.close(); ok('Llegada registrada', `${cur.patient} pasa a sala de espera`); });
      $in(root, '#rc-walk').addEventListener('click', () => info('Paciente sin cita', 'Se busca el primer hueco libre del día.'));
    },
  };
}

function flujo() {
  const pts = rowsOf('patients').slice(0, 14);
  const cols = [{ id: 'wait', title: 'En espera', tone: 'info', limit: 5 }, { id: 'triage', title: 'Triaje', tone: 'warning' }, { id: 'consult', title: 'En consulta', tone: 'accent' }, { id: 'exams', title: 'Exámenes', tone: 'neutral' }, { id: 'done', title: 'Alta', tone: 'success' }];
  return {
    html: header('Flujo de pacientes', 'Dónde está cada paciente ahora mismo. Arrastra la tarjeta para cambiarla de etapa.') + `<sami-kanban id="fl-k" label="Flujo de pacientes"></sami-kanban>`,
    init(root) {
      const k = $in(root, '#fl-k');
      k.columns = cols;
      k.cards = pts.map((p, i) => ({ id: p.id, column: cols[i % 5].id, title: p.name.name, description: `${p.age} años · ${['Control', 'Dolor torácico', 'Fiebre', 'Chequeo', 'Herida leve'][i % 5]}`, tags: i % 4 === 1 ? [{ label: 'Prioridad', tone: 'danger' }] : [], assignees: [p.doctor] }));
      k.addEventListener('samiCardMove', ev => ok('Paciente movido', `${ev.detail.card ? ev.detail.card.title : ''} → ${(cols.find(c => c.id === ev.detail.to) || {}).title || ev.detail.to}`));
    },
  };
}

function telemedicina() {
  return {
    html:
      header('Telemedicina', 'Consulta por vídeo con la historia clínica al lado.', `<sami-badge tone="danger" dot>En consulta · 08:42</sami-badge>`) +
      cols([8, 4],
        `<section class="sami-panel sami-vstack sami-gap-4" aria-label="Vídeo de la consulta">
          <div class="sami-pos-relative sami-rounded-md sami-bg-surface-3 sami-vstack sami-items-center sami-justify-center sami-gap-2" style="min-height: 360px">
            <sami-avatar name="Renata Salazar" size="96" decorative></sami-avatar><span class="sami-fw-medium">Renata Salazar</span>
            <div class="sami-pos-absolute sami-bottom-0 sami-end-0 sami-m-3 sami-panel sami-p-3 sami-shadow sami-vstack sami-items-center sami-gap-1"><sami-avatar name="Ana Torres" size="40" decorative></sami-avatar><span class="sami-fs-xs">Tú</span></div>
          </div>
          ${callBar([['mic', 'Micrófono', true], ['video', 'Cámara', true], ['monitor', 'Compartir pantalla'], ['message-square', 'Chat']], 'tm-end', 'Terminar')}
        </section>`,
        `${panel('Paciente', 'HC-20412 · 34 años', `<dl class="sami-dl sami-mb-5"><dt>Motivo</dt><dd>Control de presión</dd><dt>Alergias</dt><dd><sami-badge tone="danger">Penicilina</sami-badge></dd><dt>Última PA</dt><dd>128/82</dd></dl>`)}${panel('Notas', null, '<sami-textarea label="Notas de la consulta" hide-label rows="5" auto-resize placeholder="Escribe mientras hablas…"></sami-textarea><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4 sami-mt-4"><sami-button size="sm" href="#/salud/recetas" icon="pill" label="Recetar"></sami-button></div>')}`,
      ),
    init(root) {
      $in(root, '#tm-end').addEventListener('click', async () => (await window.sami.confirm({ title: '¿Terminar la consulta?', message: 'Se guardará la nota como borrador.', confirmLabel: 'Terminar', tone: 'danger' })) && (ok('Consulta terminada', 'Nota guardada'), (location.hash = '#/salud/consultas')));
    },
  };
}

function agenda() {
  const evs = rowsOf('appointments').slice(0, 24).map((a, i) => ({ id: a.id, title: a.patient, description: a.type, start: day(i % 5, `${String(8 + (i % 8)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), end: day(i % 5, `${String(8 + (i % 8)).padStart(2, '0')}:${i % 2 ? '50' : '20'}`), tone: ['accent', 'info', 'success', 'warning'][i % 4] }));
  return {
    html: header('Agenda del profesional', 'Citas de la semana por profesional. Arrastra para mover; pulsa un hueco para crear.', labeled('Profesional', `<sami-select id="ag-doc" label="Profesional" hide-label size="sm" value="${PEOPLE[0]}"></sami-select>`)) + `<sami-calendar id="ag-cal" label="Agenda" view="week" views="day,week,month" start-hour="8" end-hour="18" editable selectable work-hours="08:00-17:00"></sami-calendar>`,
    init(root) {
      const s = $in(root, '#ag-doc');
      const c = $in(root, '#ag-cal');
      s.options = optsOf(PEOPLE.slice(0, 5));
      c.events = evs;
      s.addEventListener('samiChange', ev => { c.events = evs.filter((_, i) => (i + PEOPLE.indexOf(ev.detail)) % 2 === 0); info('Agenda de', ev.detail); });
      c.addEventListener('samiEventChange', () => ok('Cita movida'));
    },
  };
}

function urgencias() {
  const LV = [['1 · Inmediata', 'danger'], ['2 · Muy urgente', 'warning'], ['3 · Urgente', 'info'], ['4 · Poco urgente', 'success'], ['5 · No urgente', 'neutral']];
  const rows = Array.from({ length: 12 }, (_, i) => ({ id: `U-${300 + i}`, name: rowsOf('patients')[i + 10].name.name, reason: ['Dolor torácico', 'Fractura de muñeca', 'Fiebre alta', 'Corte en la mano', 'Mareos', 'Dolor abdominal'][i % 6], level: LV[[0, 1, 2, 2, 3, 1, 4, 3, 2, 3, 4, 2][i]][0], wait: [0, 4, 18, 25, 40, 9, 65, 32, 22, 51, 80, 14][i] }));
  return {
    html:
      header('Urgencias', 'Cola por nivel de triaje: primero los más graves, luego por tiempo de espera.', `<sami-button variant="primary" icon="plus" id="ur-new" label="Nuevo ingreso"></sami-button>`) +
      `<div class="sami-grid-fit" style="--sami-min: 160px">${LV.map(([l, t]) => `<div class="sami-panel sami-panel--${t === 'neutral' ? 'muted' : t} sami-p-4 sami-vstack sami-gap-1"><span class="sami-heading-3 sami-tabular-nums">${rows.filter(r => r.level === l).length}</span><span class="sami-small sami-text-ink-2">Nivel ${l}</span></div>`).join('')}</div>` +
      `<sami-data-table id="ur-t" caption="Cola de urgencias" page-size="12" row-clickable></sami-data-table>`,
    init(root) {
      const t = $in(root, '#ur-t');
      t.columns = [{ key: 'level', label: 'Triaje', type: 'badge', tones: Object.fromEntries(LV) }, { key: 'name', label: 'Paciente' }, { key: 'reason', label: 'Motivo' }, { key: 'wait', label: 'Espera (min)', type: 'number', sortable: true }];
      t.rows = rows.slice().sort((a, b) => a.level.localeCompare(b.level) || b.wait - a.wait);
      t.addEventListener('samiRowClick', ev => info('Llamar a consulta', rows.find(r => r.id === ev.detail.id).name));
      $in(root, '#ur-new').addEventListener('click', () => ok('Ingreso registrado', 'Pasa a triaje'));
    },
  };
}

const BED = { free: ['Libre', 'success'], occ: ['Ocupada', 'accent'], clean: ['En limpieza', 'warning'] };
const bedCls = s => `sami-rounded-md sami-border sami-py-2 sami-fw-semibold sami-tabular-nums sami-cursor-pointer ${tone(BED[s][1])}`;
function camas() {
  const wards = ['Medicina', 'Cirugía', 'Pediatría', 'UCI'];
  const st = (w, b) => ((w * 7 + b * 3) % 10 < 7 ? 'occ' : (w + b) % 5 === 0 ? 'clean' : 'free');
  return {
    html:
      header('Salas y camas', 'Ocupación por sala. Pulsa una cama para asignarla o marcarla como lista.') +
      stats([{ label: 'Camas ocupadas', value: '58 de 72', period: 'ahora' }, { label: 'Libres', value: '9', period: 'ahora' }, { label: 'En limpieza', value: '5', period: 'ahora' }, { label: 'Altas previstas hoy', value: '7', period: 'hoy' }]) +
      `<div class="sami-hstack sami-flex-wrap sami-gap-2" aria-label="Leyenda">${Object.entries(BED).map(([k, [l, t]]) => `<sami-badge tone="${t}">${l}</sami-badge>`).join('')}</div>` +
      grid(...wards.map((w, wi) => panel(`Sala ${w}`, `${18} camas`, `<div class="sami-grid sami-grid-cols-6 sami-gap-2">${Array.from({ length: 18 }, (_, b) => { const s = st(wi, b); return `<button type="button" class="${bedCls(s)}" data-bed="${w} ${b + 1}" data-s="${s}" aria-label="Cama ${b + 1}, ${{ free: 'libre', occ: 'ocupada', clean: 'en limpieza' }[s]}">${b + 1}</button>`; }).join('')}</div>`, 6))),
    init(root) {
      root.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('[data-bed]');
        if (!b) return;
        const s = b.dataset.s;
        const next = s === 'free' ? 'occ' : s === 'clean' ? 'free' : 'clean';
        b.dataset.s = next;
        b.className = bedCls(next);
        b.setAttribute('aria-label', `Cama ${b.textContent}, ${{ free: 'libre', occ: 'ocupada', clean: 'en limpieza' }[next]}`);
        ok(`Cama ${b.dataset.bed}`, { free: 'Lista para usar', occ: 'Paciente asignado', clean: 'Enviada a limpieza' }[next]);
      });
    },
  };
}

/* ================================================================ PERSONAS */
const shiftCls = t => `sami-w-100 sami-rounded-sm sami-border-0 sami-px-2 sami-py-1 sami-small sami-fw-medium sami-cursor-pointer ${tone(t)}`;
function turnos() {
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const SH = { M: ['Mañana', 'info'], T: ['Tarde', 'accent'], N: ['Noche', 'neutral'], L: ['Libre', 'success'] };
  const grid0 = PEOPLE.map((p, i) => days.map((_, d) => 'MTNL'[(i + d * 2) % 4]));
  return {
    html:
      header('Turnos', 'Cuadrante semanal. Pulsa una celda para cambiar el turno.', `<sami-button icon="send" id="tu-pub" variant="primary" label="Publicar cuadrante"></sami-button>`) +
      `<div class="sami-hstack sami-flex-wrap sami-gap-2" aria-label="Leyenda">${Object.values(SH).map(([l, t]) => `<sami-badge tone="${t}">${l}</sami-badge>`).join('')}</div>` +
      `<div class="sami-tbl-wrap"><table class="sami-tbl sami-tbl--compact"><caption class="sami-visually-hidden">Turnos de la semana</caption><thead><tr><th scope="col">Persona</th>${days.map(d => `<th scope="col">${d}</th>`).join('')}<th scope="col">Horas</th></tr></thead><tbody>${PEOPLE.map((p, i) => `<tr><th scope="row" class="sami-text-nowrap"><span class="sami-hstack sami-gap-2"><sami-avatar name="${p}" size="24" decorative></sami-avatar>${p}</span></th>${days.map((d, k) => `<td><button type="button" class="${shiftCls(SH[grid0[i][k]][1])}" data-shift data-p="${i}" data-d="${k}" aria-label="${p}, ${d}: ${SH[grid0[i][k]][0]}">${SH[grid0[i][k]][0]}</button></td>`).join('')}<td data-h="${i}">${grid0[i].filter(x => x !== 'L').length * 8}</td></tr>`).join('')}</tbody></table></div>`,
    init(root) {
      root.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('[data-shift]');
        if (!b) return;
        const p = Number(b.dataset.p);
        const d = Number(b.dataset.d);
        const next = 'MTNL'[('MTNL'.indexOf(grid0[p][d]) + 1) % 4];
        grid0[p][d] = next;
        b.className = shiftCls(SH[next][1]);
        b.textContent = SH[next][0];
        b.setAttribute('aria-label', `${PEOPLE[p]}, ${days[d]}: ${SH[next][0]}`);
        $in(root, `[data-h="${p}"]`).textContent = grid0[p].filter(x => x !== 'L').length * 8;
      });
      $in(root, '#tu-pub').addEventListener('click', () => ok('Cuadrante publicado', 'Cada persona recibe un aviso'));
    },
  };
}

function seleccion() {
  const cols = [{ id: 'Nuevo', title: 'Nuevos', tone: 'info' }, { id: 'Entrevista', title: 'Entrevista', tone: 'accent' }, { id: 'Prueba técnica', title: 'Prueba técnica', tone: 'warning' }, { id: 'Oferta', title: 'Oferta', tone: 'success' }];
  return {
    html: header('Proceso de selección', 'Candidatos por etapa. Arrastra para avanzar; abre la ficha para evaluar.', `<sami-button href="#/personas/candidatos" label="Ver lista"></sami-button>`) + `<sami-kanban id="se-k" label="Proceso de selección"></sami-kanban>`,
    init(root) {
      const k = $in(root, '#se-k');
      k.columns = cols;
      k.cards = rowsOf('candidates').filter(c => c.stage !== 'Descartado').map(c => ({ id: c.id, column: c.stage, title: c.name.name, description: c.position, tags: [c.source], href: detailHref('candidates', c.id) }));
      k.addEventListener('samiCardMove', ev => { const c = rowsOf('candidates').find(x => x.id === (ev.detail.card || {}).id); if (c) c.stage = ev.detail.to; ok('Etapa actualizada'); });
      k.addEventListener('samiCardClick', ev => (location.hash = detailHref('candidates', ev.detail.id || (ev.detail.card || {}).id)));
    },
  };
}

function desempeno() {
  return {
    html:
      header('Desempeño', 'Ciclo de evaluación de diciembre: avance, objetivos y resultados por área.', `<sami-button variant="primary" icon="send" id="de-remind" label="Recordar a pendientes"></sami-button>`) +
      stats([{ label: 'Evaluaciones completas', value: '68 %', delta: 12, suffix: ' pts', trend: [10, 25, 40, 52, 60, 68] }, { label: 'Objetivos cumplidos', value: '74 %', period: 'trimestre' }, { label: 'Puntuación media', value: '3,9 / 5', period: 'ciclo' }, { label: 'Pendientes', value: '13', period: 'ahora' }]) +
      grid(
        panel('Distribución de puntuaciones', null, chart({ type: 'bar', values: true, label: 'Personas por puntuación', height: 220, data: { labels: ['1', '2', '3', '4', '5'], series: [{ name: 'Personas', values: [1, 3, 11, 18, 7] }] } }), 6),
        panel('Competencias del equipo', null, chart({ type: 'radar', label: 'Competencias', height: 220, data: { labels: ['Comunicación', 'Calidad', 'Iniciativa', 'Colaboración', 'Puntualidad'], series: [{ name: 'Equipo', values: [3.8, 4.1, 3.5, 4.3, 4] }] } }), 6),
        panel('Evaluaciones', null, table({ caption: 'Evaluaciones', pageSize: 8, columns: [{ key: 'who', label: 'Persona' }, { key: 'team', label: 'Área', hideBelow: 700 }, { key: 'score', label: 'Puntuación', type: 'number' }, { key: 'state', label: 'Estado', type: 'badge', tones: { Completa: 'success', 'En curso': 'info', Pendiente: 'warning' } }], rows: rowsOf('employees').slice(0, 16).map((e, i) => ({ id: e.id, who: e.name.name, team: e.team, score: i % 3 === 2 ? null : 3 + (i % 3), state: ['Completa', 'En curso', 'Pendiente'][i % 3] })) }), 12),
      ),
    init: root => $in(root, '#de-remind').addEventListener('click', () => ok('Recordatorio enviado', '13 personas')),
  };
}

/* ================================================================= TRABAJO */
function tablero() {
  const cols = [{ id: 'Por hacer', title: 'Por hacer', tone: 'neutral' }, { id: 'En curso', title: 'En curso', tone: 'accent', limit: 6 }, { id: 'En revisión', title: 'En revisión', tone: 'warning' }, { id: 'Hecha', title: 'Hecha', tone: 'success' }];
  return {
    html: header('Tablero del proyecto', 'Tareas de todos los proyectos por estado.', labeled('Proyecto', `<sami-select id="tb-p" label="Proyecto" hide-label size="sm" value="all"></sami-select>`)) + `<sami-kanban id="tb-k" label="Tablero de tareas" addable></sami-kanban>`,
    init(root) {
      const k = $in(root, '#tb-k');
      const s = $in(root, '#tb-p');
      s.options = [{ value: 'all', label: 'Todos los proyectos' }, ...optsOf(rowsOf('projects').map(p => p.name))];
      const draw = () => (k.cards = rowsOf('tasks').filter(t => s.value === 'all' || t.project === s.value).map(t => ({ id: t.id, column: t.state, title: t.name, description: t.project, priority: { Alta: 'high', Media: 'medium', Baja: 'low' }[t.priority], assignees: [t.assignee], due: t.due.slice(0, 10), href: detailHref('tasks', t.id) })));
      k.columns = cols;
      draw();
      s.addEventListener('samiChange', draw);
      k.addEventListener('samiCardMove', ev => { const t = rowsOf('tasks').find(x => x.id === (ev.detail.card || {}).id); if (t) t.state = ev.detail.to; });
      k.addEventListener('samiAddCard', ev => ok('Nueva tarea', `En la columna «${ev.detail}»`));
    },
  };
}

/* ============================================================ COMUNICACIÓN */
function chatApp() {
  const convs = PEOPLE.slice(0, 6).map((p, i) => ({ id: `c${i}`, label: p, description: ['¿Viste el cierre?', 'Te paso el archivo', 'Listo, gracias', 'Mañana a las 10', '¿Puedes revisar?', '👍'][i], avatar: p, meta: ['09:12', '08:40', 'Ayer', 'Ayer', 'Lun', 'Lun'][i], badge: i < 2 ? String(2 - i) : undefined, badgeTone: 'accent' }));
  return {
    html: header('Chat del equipo', 'Mensajes directos y canales.') + cols([4, 8], `<sami-text-field label="Buscar conversación" hide-label icon="search" size="sm" placeholder="Buscar"></sami-text-field><sami-list-group id="ca-list" label="Conversaciones" mode="single" value="c0" items="${j(convs)}"></sami-list-group><h2 class="sami-heading-6 sami-text-muted sami-mt-2">Canales</h2><sami-list-group label="Canales" mode="action" items="${j(['general', 'ventas', 'soporte', 'random'].map(c => ({ id: c, label: `# ${c}`, icon: 'hash', href: '#/comunicacion/chat' })))}"></sami-list-group>`, '<sami-chat id="ca-chat" me="Ana Torres" height="560px" status="online"></sami-chat>'),
    init(root) {
      const c = $in(root, '#ca-chat');
      const load = id => {
        const who = convs.find(x => x.id === id).label;
        c.heading = who;
        c.subheading = 'En línea';
        c.messages = [{ id: '1', author: who, text: convs.find(x => x.id === id).description, time: iso(1) }, { id: '2', author: 'Ana Torres', text: 'Ahora lo reviso y te cuento.', time: iso(0.8), mine: true, status: 'read' }];
      };
      load('c0');
      $in(root, '#ca-list').addEventListener('samiChange', ev => load([].concat(ev.detail)[0]));
      c.addEventListener('samiSend', ev => setTimeout(() => root.isConnected && c.addMessage && c.addMessage({ id: `${Date.now()}`, author: c.heading, text: '¡Perfecto, gracias!', time: new Date().toISOString() }), 1200));
    },
  };
}

const MAILS = [
  { id: 'm1', from: 'Lucía Paredes', subject: 'Cierre de noviembre', preview: 'Te adjunto el resumen con los números finales…', time: '09:12', unread: true, folder: 'in', tag: 'Finanzas' },
  { id: 'm2', from: 'Norte Labs', subject: 'Renovación del contrato', preview: 'Queremos ampliar a 120 licencias desde enero…', time: '08:40', unread: true, folder: 'in', tag: 'Ventas' },
  { id: 'm3', from: 'SAMI Pay', subject: 'Liquidación LQ-640 enviada', preview: 'US$ 8.214,60 llegarán a tu cuenta mañana.', time: 'Ayer', folder: 'in' },
  { id: 'm4', from: 'Mateo Quispe', subject: 'Diseño de la nueva home', preview: 'Subí la versión 3 al tablero, ¿la revisas?', time: 'Ayer', folder: 'in', tag: 'Producto' },
  { id: 'm5', from: 'Ana Torres', subject: 'Propuesta para Delta SAC', preview: 'Hola, adjunto la propuesta revisada…', time: 'Lun', folder: 'sent' },
];
function correo() {
  return {
    html:
      header('Correo', 'Bandeja de entrada con carpetas, lectura y redacción.', `<sami-button variant="primary" icon="pencil" id="ml-new" label="Redactar"></sami-button>`) +
      cols([3, 4, 5], `<nav aria-label="Carpetas"><sami-list-group id="ml-f" label="Carpetas" mode="single" value="in" items="${j([{ id: 'in', label: 'Recibidos', icon: 'inbox', badge: '2', badgeTone: 'accent' }, { id: 'star', label: 'Destacados', icon: 'star' }, { id: 'sent', label: 'Enviados', icon: 'send' }, { id: 'arch', label: 'Archivados', icon: 'archive' }])}"></sami-list-group></nav>`, '<sami-list-group id="ml-l" label="Mensajes" mode="single"></sami-list-group>', '<article class="sami-panel" id="ml-r" aria-live="polite"></article>') +
      drawer('ml-d', 'Mensaje nuevo', `<form class="sami-vstack sami-gap-4" id="ml-form" novalidate><sami-chips-input id="ml-to" label="Para" type="email" placeholder="correo@empresa.com"></sami-chips-input><sami-text-field id="ml-sub" label="Asunto"></sami-text-field><sami-rich-text id="ml-body" label="Mensaje" rows="8"></sami-rich-text></form>`, `<div slot="footer" style="display:contents"><sami-button id="ml-cancel" label="Descartar"></sami-button><sami-button id="ml-send" variant="primary" icon="send" label="Enviar"></sami-button></div>`, 'lg'),
    init(root) {
      const list = $in(root, '#ml-l');
      const read = id => {
        const m = MAILS.find(x => x.id === id);
        if (!m) return ($in(root, '#ml-r').innerHTML = '<sami-empty-state icon="mail" heading="Elige un mensaje" size="compact"></sami-empty-state>');
        m.unread = false;
        $in(root, '#ml-r').innerHTML = `<header class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar name="${esc(m.from)}" size="40" decorative></sami-avatar><div><h2 class="sami-panel__title">${esc(m.subject)}</h2><span class="sami-text-muted">${esc(m.from)} · ${m.time}</span></div></header><p class="sami-mt-4">${esc(m.preview)}</p><p>Un saludo,<br />${esc(m.from)}</p><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-button size="sm" icon="send" id="ml-reply" label="Responder"></sami-button><sami-button size="sm" variant="ghost" icon="archive" id="ml-arch" label="Archivar"></sami-button></div>`;
        $in(root, '#ml-reply').addEventListener('click', () => (($in(root, '#ml-to').value = [m.from]), ($in(root, '#ml-sub').value = `Re: ${m.subject}`), $in(root, '#ml-d').show()));
        $in(root, '#ml-arch').addEventListener('click', () => ((m.folder = 'arch'), draw(), ok('Archivado')));
      };
      let folder = 'in';
      const draw = () => {
        const items = MAILS.filter(m => (folder === 'star' ? m.tag : m.folder === folder));
        list.items = items.map(m => ({ id: m.id, label: `${m.unread ? '● ' : ''}${m.from}`, description: `${m.subject} — ${m.preview}`, meta: m.time, badge: m.tag }));
        read(items[0] && items[0].id);
      };
      $in(root, '#ml-f').addEventListener('samiChange', ev => ((folder = [].concat(ev.detail)[0]), draw()));
      list.addEventListener('samiChange', ev => read([].concat(ev.detail)[0]));
      const d = $in(root, '#ml-d');
      $in(root, '#ml-new').addEventListener('click', () => d.show());
      $in(root, '#ml-cancel').addEventListener('click', () => d.close());
      $in(root, '#ml-send').addEventListener('click', () => {
        const to = $in(root, '#ml-to');
        to.error = [].concat(to.value || []).length ? undefined : 'Añade al menos un destinatario';
        if (to.error) return;
        MAILS.unshift({ id: `m${Date.now()}`, from: 'Ana Torres', subject: $in(root, '#ml-sub').value || '(sin asunto)', preview: 'Mensaje enviado desde SAMI Suite.', time: 'Ahora', folder: 'sent' });
        d.close();
        ok('Mensaje enviado');
        draw();
      });
      draw();
    },
  };
}

function videollamada() {
  const ppl = PEOPLE.slice(0, 6);
  return {
    html:
      header('Videollamada', 'Reunión «Planificación semanal» · 6 personas.', `<sami-badge tone="danger" dot>Grabando</sami-badge>`) +
      `<section class="sami-panel sami-vstack sami-gap-4" aria-label="Participantes"><div class="sami-grid-fit" style="--sami-min: 200px">${ppl
        .map(
          (p, i) =>
            `<div class="sami-rounded-md sami-bg-surface-3 sami-vstack sami-items-center sami-justify-center sami-gap-2 sami-p-6${i === 1 ? ' sami-panel--selected' : ''}" style="min-height: 160px"><sami-avatar name="${p}" size="56" decorative></sami-avatar><span class="sami-hstack sami-gap-1 sami-small">${p}${i === 0 ? ' (tú)' : ''}${
              i === 3 ? '<sami-icon name="mic" size="14" label="Micrófono apagado"></sami-icon>' : ''
            }${i === 1 ? '<sami-badge tone="accent" size="sm">Hablando</sami-badge>' : ''}</span></div>`,
        )
        .join('')}</div>
      ${callBar([['mic', 'Micrófono', true], ['video', 'Cámara', true], ['monitor', 'Compartir pantalla'], ['users', 'Participantes'], ['message-square', 'Chat']], 'vc-end', 'Salir')}</section>`,
    init(root) {
      $in(root, '#vc-end').addEventListener('click', () => (ok('Saliste de la reunión', 'La grabación estará en Reuniones'), (location.hash = '#/trabajo/reuniones')));
    },
  };
}

function llamada() {
  return {
    html:
      header('Llamada de voz', 'Llamada con un cliente, con su ficha y notas al lado.') +
      cols([7, 5], `<section class="sami-panel sami-vstack sami-items-center sami-justify-center sami-gap-3 sami-py-10" aria-label="Llamada en curso"><sami-avatar name="Delta SAC" size="96" decorative></sami-avatar><strong class="sami-fs-lg">Delta SAC · Diego Ramos</strong><span class="sami-text-muted sami-tabular-nums" id="vl-time" role="timer">00:00</span>
        ${callBar([['mic', 'Silenciar'], ['pause', 'En espera'], ['headphones', 'Altavoz']], 'vl-end', 'Colgar')}</section>`,
        `${panel('Cliente', null, `<dl class="sami-dl sami-mb-5"><dt>Plan</dt><dd>Business</dd><dt>Tickets abiertos</dt><dd>1</dd><dt>Último pago</dt><dd>${usd(4820)}</dd></dl>`)}${panel('Notas de la llamada', null, '<sami-textarea label="Notas" hide-label rows="4" auto-resize placeholder="Resumen de la llamada"></sami-textarea>')}`),
    init(root) {
      let s = 0;
      const t = setInterval(() => { if (!root.isConnected) return clearInterval(t); s += 1; $in(root, '#vl-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
      $in(root, '#vl-end').addEventListener('click', () => (clearInterval(t), ok('Llamada terminada', $in(root, '#vl-time').textContent)));
    },
  };
}

/* ================================================================ ACCESOS */
function permisos() {
  const roles = ['Propietario', 'Administrador', 'Editor', 'Lector', 'Facturación'];
  const perms = [['Informes', ['Ver', 'Crear', 'Compartir']], ['Facturación', ['Ver facturas', 'Emitir facturas', 'Reembolsar']], ['Personas', ['Ver equipo', 'Invitar', 'Cambiar roles']], ['Ajustes', ['Ver', 'Editar', 'Borrar el espacio']]];
  const has = (r, g, p) => r === 0 || (r === 1 && !(g === 3 && p === 2)) || (r === 2 && p < 2 && g < 2) || (r === 3 && p === 0 && g !== 3) || (r === 4 && g === 1);
  return {
    html:
      header('Matriz de permisos', 'Qué puede hacer cada rol. Los cambios se aplican al guardar.', `<sami-button id="pm-save" variant="primary" label="Guardar cambios" disabled></sami-button>`) +
      `<div class="sami-tbl-wrap"><table class="sami-tbl sami-tbl--compact sami-tbl--hover"><caption class="sami-visually-hidden">Permisos por rol</caption><thead><tr><th scope="col">Permiso</th>${roles.map(r => `<th scope="col">${r}</th>`).join('')}</tr></thead><tbody>${perms.map(([g, ps], gi) => `<tr class="sami-bg-surface-2"><th scope="rowgroup" class="sami-fw-semibold" colspan="${roles.length + 1}">${g}</th></tr>${ps.map((p, pi) => `<tr><th scope="row">${p}</th>${roles.map((r, ri) => `<td><sami-checkbox label="${r}: ${g} · ${p}" hide-label ${has(ri, gi, pi) ? 'checked' : ''} ${ri === 0 ? 'disabled' : ''}></sami-checkbox></td>`).join('')}</tr>`).join('')}`).join('')}</tbody></table></div>`,
    init(root) {
      const save = $in(root, '#pm-save');
      let n = 0;
      root.addEventListener('samiChange', ev => { if (ev.target.tagName === 'SAMI-CHECKBOX') { n += 1; save.disabled = false; save.label = `Guardar cambios (${n})`; } });
      save.addEventListener('click', () => { ok('Permisos guardados', `${n} cambio${n === 1 ? '' : 's'}`); n = 0; save.disabled = true; save.label = 'Guardar cambios'; });
    },
  };
}

/* ================================================================= SISTEMA */
function estado() {
  const svc = [['Aplicación web', 'Operativo', 99.98], ['API', 'Operativo', 99.95], ['Pagos', 'Degradado', 99.2], ['Correo', 'Operativo', 99.99], ['Informes', 'Operativo', 99.9], ['Archivos', 'Operativo', 100]];
  const bars = s => `<div class="sami-hstack sami-gap-1 sami-mt-2" style="height: 28px" role="img" aria-label="Disponibilidad de 90 días: ${s[2]} %">${Array.from({ length: 45 }, (_, i) => `<span class="sami-flex-grow-1 sami-h-100 sami-rounded-xs ${s[1] === 'Degradado' && i > 40 ? 'sami-bg-warning' : (i * 7 + s[0].length) % 41 === 0 ? 'sami-bg-danger' : 'sami-bg-success'}"></span>`).join('')}</div>`;
  return {
    html:
      header('Estado del sistema', 'Disponibilidad de cada servicio en los últimos 90 días e incidentes.', `<sami-button icon="bell" id="es-sub" label="Suscribirme a avisos"></sami-button>`) +
      `<sami-alert tone="warning" heading="Pagos: algunas tarjetas tardan más de lo normal">Lo estamos revisando con el procesador. Última actualización hace 12 min.</sami-alert>` +
      `<div class="sami-panel sami-vstack sami-divide-y sami-gap-0">${svc.map(s => `<div class="sami-py-3"><div class="sami-hstack sami-flex-wrap sami-row-gap-2"><strong>${s[0]}</strong><sami-badge tone="${s[1] === 'Operativo' ? 'success' : 'warning'}" dot>${s[1]}</sami-badge><span class="sami-text-muted sami-ms-auto">${String(s[2]).replace('.', ',')} %</span></div>${bars(s)}</div>`).join('')}</div>` +
      grid(panel('Tiempo de respuesta de la API', 'Media por hora, últimas 24 h.', chart({ type: 'line', label: 'Tiempo de respuesta en ms', height: 200, data: { labels: Array.from({ length: 24 }, (_, i) => `${i}h`), series: [{ name: 'ms', values: wave(120, 0, 24, 30) }] } }), 8), panel('Incidentes recientes', null, `<sami-timeline compact items="${j([{ title: 'Pagos lentos', description: 'En curso', tone: 'warning', icon: 'alert-triangle', time: iso(1) }, { title: 'Correo retrasado', description: 'Resuelto en 24 min', tone: 'success', icon: 'check', time: iso(80) }, { title: 'Mantenimiento de base de datos', description: 'Planificado', icon: 'wrench', time: iso(200) }])}"></sami-timeline>`, 4)),
    init: root => $in(root, '#es-sub').addEventListener('click', () => ok('Suscrito', 'Te avisaremos por correo')),
  };
}

/* ================================================================= SOPORTE */
function mesa() {
  const tks = rowsOf('tickets');
  return {
    html:
      header('Mesa de ayuda', 'Tu bandeja de tickets con el detalle al lado. Responde sin cambiar de página.', `<sami-button href="#/soporte/respuestas" icon="sticky-note" label="Respuestas guardadas"></sami-button>`) +
      stats([{ label: 'Abiertos', value: nf(tks.filter(t => t.state === 'Abierto').length), period: 'ahora' }, { label: 'Primera respuesta', value: '18 min', delta: -14, invert: true, trend: [30, 26, 24, 21, 19, 18] }, { label: 'Resueltos hoy', value: '23', period: 'hoy' }, { label: 'Satisfacción', value: '94 %', delta: 2, suffix: ' pts', trend: [89, 90, 92, 92, 93, 94] }]) +
      cols([4, 8], `${labeled('Ver', '<sami-segmented id="hd-f" label="Ver" value="mine"></sami-segmented>')}<sami-list-group id="hd-l" label="Tickets" mode="single"></sami-list-group>`, '<div id="hd-r"></div>'),
    init(root) {
      const f = $in(root, '#hd-f');
      const l = $in(root, '#hd-l');
      f.options = [{ value: 'mine', label: 'Míos' }, { value: 'open', label: 'Sin asignar' }, { value: 'all', label: 'Todos' }];
      const tone = { Urgente: 'danger', Alta: 'warning', Normal: 'info', Baja: 'neutral' };
      const read = id => {
        const t = tks.find(x => x.id === id);
        if (!t) return;
        $in(root, '#hd-r').innerHTML = panel(t.name, `${t.id} · ${t.customer}`, `<div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-badge tone="${tone[t.priority]}">${t.priority}</sami-badge><sami-badge tone="neutral">${t.state}</sami-badge><a class="sami-ms-auto" href="${detailHref('tickets', t.id)}">Abrir ficha completa</a></div><sami-chat class="sami-mt-4" me="${esc(t.agent)}" height="360px" messages="${j([{ id: '1', author: t.customer, text: `${t.name}. ¿Me ayudan?`, time: iso(3) }])}"></sami-chat>`, 12, `<sami-button size="sm" variant="primary" id="hd-solve" label="Resolver"></sami-button>`);
        $in(root, '#hd-solve').addEventListener('click', () => ((t.state = 'Resuelto'), ok('Ticket resuelto', t.id), draw()));
      };
      const draw = () => {
        const v = f.value;
        const items = tks.filter(t => t.state !== 'Resuelto' && t.state !== 'Cerrado' && (v === 'all' || (v === 'mine' ? t.agent === PEOPLE[0] || t._i % 3 === 0 : t._i % 4 === 1)));
        l.items = items.map(t => ({ id: t.id, label: t.name, description: `${t.customer} · ${t.id}`, badge: t.priority, badgeTone: tone[t.priority] }));
        l.value = items[0] && items[0].id;
        read(items[0] && items[0].id);
      };
      f.addEventListener('samiChange', draw);
      l.addEventListener('samiChange', ev => read([].concat(ev.detail)[0]));
      draw();
    },
  };
}

/* ================================================================ FINANZAS */
function listaPrecios() {
  return {
    html: header('Lista de precios', 'Edita precios, costes y estado directamente en la tabla. El margen se recalcula al momento.', `<sami-button icon="download" id="lp-exp" label="Exportar"></sami-button><sami-button variant="primary" icon="percent" id="lp-up" label="Subir 5 %"></sami-button>`) + `<sami-data-table id="lp-t" caption="Lista de precios" page-size="12" search-placeholder="Buscar producto"></sami-data-table>`,
    init(root) {
      const t = $in(root, '#lp-t');
      let rows = PRODUCTS.map((p, i) => { const cost = 6 + i * 4.2; const price = Math.round(cost * 1.8 * 100) / 100; return { id: `SKU-${100 + i}`, name: p, cost: Math.round(cost * 100) / 100, price, margin: Math.round((1 - cost / price) * 1000) / 10, state: i === 4 ? 'Borrador' : 'Activo' }; });
      t.columns = [{ key: 'id', label: 'SKU' }, { key: 'name', label: 'Producto' }, { key: 'cost', label: 'Coste', type: 'currency', editable: 'number', hideBelow: 700 }, { key: 'price', label: 'Precio', type: 'currency', editable: 'number', sortable: true }, { key: 'margin', label: 'Margen', type: 'percent', sortable: true }, { key: 'state', label: 'Estado', type: 'badge', tones: { Activo: 'success', Borrador: 'neutral', Descontinuado: 'danger' }, editable: 'select', options: ['Activo', 'Borrador', 'Descontinuado'] }];
      const recalc = () => { rows = rows.map(r => ({ ...r, margin: r.price ? Math.round((1 - r.cost / r.price) * 1000) / 10 : 0 })); t.rows = rows; };
      recalc();
      t.addEventListener('samiCellEdit', ev => { const r = rows.find(x => x.id === ev.detail.row.id || x.id === ev.detail.row); if (!r) return; r[ev.detail.key] = ev.detail.key === 'state' ? ev.detail.value : Number(ev.detail.value); recalc(); ok('Precio actualizado', `${r.name}: margen ${String(rows.find(x => x.id === r.id).margin).replace('.', ',')} %`); });
      $in(root, '#lp-up').addEventListener('click', () => { rows = rows.map(r => ({ ...r, price: Math.round(r.price * 1.05 * 100) / 100 })); recalc(); ok('Precios subidos un 5 %'); });
      $in(root, '#lp-exp').addEventListener('click', () => ok('CSV listo', `${rows.length} productos`));
    },
  };
}

function nuevaFactura() {
  return {
    html:
      `<sami-breadcrumbs label="Ruta" items="${j([{ label: 'Facturación', href: '#/facturacion/facturas' }, { label: 'Facturas', href: '#/facturacion/facturas' }, { label: 'Nueva factura' }])}"></sami-breadcrumbs>` +
      header('Nueva factura', 'Añade conceptos y revisa el total antes de emitir.', `<sami-button id="nf-draft" label="Guardar borrador"></sami-button><sami-button variant="primary" icon="send" id="nf-emit" label="Emitir y enviar"></sami-button>`) +
      cols([8, 4], `${panel('Cliente y fechas', null, `<div class="sami-grid-fit sami-mb-4"><sami-combobox id="nf-client" label="Cliente" placeholder="Busca un cliente" required></sami-combobox><sami-select id="nf-cur" label="Moneda" value="USD"></sami-select><sami-date-picker id="nf-date" label="Fecha de emisión"></sami-date-picker><sami-date-picker id="nf-due" label="Vence"></sami-date-picker></div>`)}
      ${panel('Conceptos', null, `<div id="nf-lines" class="sami-vstack sami-gap-2"></div><sami-button size="sm" icon="plus" id="nf-add" class="sami-mt-4" label="Añadir concepto"></sami-button>`)}
      ${panel('Notas para el cliente', null, '<sami-textarea label="Notas" hide-label rows="3" value="Gracias por tu compra. Pago por transferencia a Banco Andino."></sami-textarea>')}`,
      `${panel('Resumen', null, summary([], 'nf-sum'))}${panel('Opciones', null, '<div class="sami-vstack sami-gap-4"><sami-switch id="nf-tax" label="Aplicar impuesto (18 %)" checked></sami-switch><sami-switch label="Permitir pago con tarjeta" checked></sami-switch><sami-switch label="Recordatorio automático"></sami-switch></div>')}`),
    init(root) {
      const lines = [{ item: 'Licencias Business (10)', qty: 10, price: 79 }, { item: 'Implementación', qty: 1, price: 1200 }];
      $in(root, '#nf-client').options = ALL_COMPANIES;
      $in(root, '#nf-cur').options = optsOf([['USD', 'Dólares (US$)'], ['PEN', 'Soles (S/)']]);
      $in(root, '#nf-date').value = new Date().toISOString().slice(0, 10);
      $in(root, '#nf-due').value = new Date(Date.now() + 15 * 864e5).toISOString().slice(0, 10);
      const sum = () => {
        const sub = lines.reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
        const tax = $in(root, '#nf-tax').checked ? sub * 0.18 : 0;
        $in(root, '#nf-sum').innerHTML = summaryRows([['Subtotal', usd(sub, 2)], ['Impuesto', usd(tax, 2)], ['Total', usd(sub + tax, 2)]]);
      };
      const draw = () => {
        $in(root, '#nf-lines').innerHTML = lines.map((l, i) => `<div class="sami-grid sami-items-end sami-gap-2" style="grid-template-columns: minmax(0, 3fr) minmax(0, 1fr) minmax(0, 1.4fr) auto" data-i="${i}"><sami-text-field label="Concepto" ${i ? 'hide-label' : ''} value="${esc(l.item)}" data-k="item"></sami-text-field><sami-number-field label="Cant." ${i ? 'hide-label' : ''} min="1" value="${l.qty}" data-k="qty"></sami-number-field><sami-number-field label="Precio" ${i ? 'hide-label' : ''} min="0" step="0.01" prefix-text="US$" value="${l.price}" data-k="price"></sami-number-field><sami-button icon="trash" icon-only variant="ghost" label="Quitar concepto ${i + 1}" data-del="${i}"></sami-button></div>`).join('');
        sum();
      };
      root.addEventListener('samiInput', ev => { const k = ev.target.dataset && ev.target.dataset.k; const ln = ev.target.closest && ev.target.closest('[data-i]'); if (k && ln) ((lines[ln.dataset.i][k] = ev.detail), sum()); });
      root.addEventListener('samiChange', ev => { const k = ev.target.dataset && ev.target.dataset.k; const ln = ev.target.closest && ev.target.closest('[data-i]'); if (k && ln) ((lines[ln.dataset.i][k] = ev.detail), sum()); if (ev.target.id === 'nf-tax') sum(); });
      root.addEventListener('click', ev => { const d = ev.target.closest && ev.target.closest('[data-del]'); if (d && lines.length > 1) (lines.splice(Number(d.dataset.del), 1), draw()); });
      $in(root, '#nf-add').addEventListener('click', () => (lines.push({ item: '', qty: 1, price: 0 }), draw()));
      $in(root, '#nf-draft').addEventListener('click', () => ok('Borrador guardado'));
      $in(root, '#nf-emit').addEventListener('click', () => {
        const c = $in(root, '#nf-client');
        c.error = c.value ? undefined : 'Elige el cliente';
        if (c.error) return c.setFocus && c.setFocus();
        window.sami.toast.success('Factura emitida', { description: `Enviada a ${c.value}`, action: { label: 'Ver facturas', onClick: () => (location.hash = '#/facturacion/facturas') } });
      });
      draw();
    },
  };
}

function resumenContable() {
  return {
    html:
      header('Resumen contable', 'Resultado del año, balance y flujo de caja en una sola vista.', `<sami-button icon="download" id="rc-pdf" label="Descargar estados"></sami-button>`) +
      stats([{ label: 'Ingresos del año', value: usd(1284000), delta: 8.3, trend: [9, 10, 11, 11, 12, 12.8] }, { label: 'Gastos del año', value: usd(902000), delta: 4.1, invert: true, trend: [7, 7.4, 8, 8.2, 8.7, 9] }, { label: 'Resultado', value: usd(382000), delta: 19, trend: [2, 2.6, 3, 2.9, 3.3, 3.8] }, { label: 'Caja disponible', value: usd(214000), period: 'hoy' }]) +
      grid(
        panel('Ingresos y gastos', null, chart({ type: 'bar', format: 'currency', label: 'Ingresos y gastos por mes', height: 260, data: { labels: MONTHS, series: [{ name: 'Ingresos', values: wave(92000, 2600, 12, 5000) }, { name: 'Gastos', values: wave(70000, 1500, 12, 4000, 3) }, { name: 'Resultado', type: 'line', values: wave(22000, 1100, 12, 3000, 2) }] } }), 8),
        panel('Balance', 'Al 30 de noviembre.', summary([['Activo corriente', usd(486000)], ['Activo no corriente', usd(312000)], ['Pasivo', usd(-298000)], ['Patrimonio', usd(500000)]]), 4),
        panel('Flujo de caja', 'Entradas menos salidas por semana.', chart({ type: 'bar', format: 'currency', label: 'Flujo de caja semanal', height: 200, data: { labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], series: [{ name: 'Flujo neto', values: [12000, -4000, 18000, 9000, -2000, 21000, 7000, 15000] }] } }), 6),
        panel('Accesos rápidos', null, `<sami-list-group label="Contabilidad" mode="action" items="${j([{ id: 'd', label: 'Libro diario', icon: 'file-text', href: '#/finanzas/diario' }, { id: 'c', label: 'Conciliación bancaria', icon: 'check-check', href: '#/finanzas/conciliacion', badge: '12', badgeTone: 'warning' }, { id: 'i', label: 'Impuestos', icon: 'percent', href: '#/finanzas/impuestos' }, { id: 'r', label: 'Informes financieros', icon: 'bar-chart', href: '#/finanzas/informes' }])}"></sami-list-group>`, 6),
      ),
    init: root => $in(root, '#rc-pdf').addEventListener('click', () => ok('Estados financieros listos', 'PDF de 6 páginas')),
  };
}

function conciliacion() {
  const bank = rowsOf('transactions').slice(0, 10);
  const book = bank.map((b, i) => ({ id: `AS-${8800 - i}`, name: i % 4 === 3 ? 'Sin asiento' : b.name, amount: i % 4 === 3 ? null : b.amount }));
  return {
    html:
      header('Conciliación bancaria', 'Empareja los movimientos del banco con tus asientos. Los que coinciden se marcan solos.', labeled('Cuenta', `<sami-select id="cn-acc" label="Cuenta" hide-label size="sm" value="${BANKS[0]}"></sami-select>`) + `<sami-button variant="primary" icon="check-check" id="cn-auto" label="Conciliar coincidencias"></sami-button>`) +
      stats([{ label: 'Saldo del banco', value: usd(84210.4), period: 'hoy' }, { label: 'Saldo en libros', value: usd(81960.1), period: 'hoy' }, { label: 'Diferencia', value: usd(2250.3), period: 'por explicar' }, { label: 'Por conciliar', value: '10', period: 'movimientos' }]) +
      `<div class="sami-panel sami-p-0 sami-divide-y" id="cn-list">${bank.map((b, i) => `<div class="sami-grid sami-items-center sami-gap-3 sami-px-4 sami-py-3 sami-transition" style="grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto" data-recon data-i="${i}"><div class="sami-vstack sami-gap-1 sami-min-w-0"><strong class="sami-truncate">${esc(b.name)}</strong><span class="sami-text-muted sami-small">${new Date(b.date).toLocaleDateString('es')} · ${usd(b.amount)}</span></div><sami-icon name="${book[i].amount === null ? 'alert-triangle' : 'link'}" size="20" label="${book[i].amount === null ? 'Sin coincidencia' : 'Coincide'}"></sami-icon><div class="sami-vstack sami-gap-1 sami-items-start sami-min-w-0">${book[i].amount === null ? '<sami-button size="sm" icon="plus" data-create label="Crear asiento"></sami-button>' : `<strong>${book[i].id}</strong><span class="sami-text-muted sami-small">${esc(book[i].name)} · ${usd(book[i].amount)}</span>`}</div><sami-checkbox label="Conciliar" data-ok></sami-checkbox></div>`).join('')}</div>`,
    init(root) {
      const done = (row, on) => row.classList.toggle('sami-bg-success-soft', !!on);
      $in(root, '#cn-acc').options = optsOf(BANKS);
      $in(root, '#cn-auto').addEventListener('click', () => { let n = 0; root.querySelectorAll('[data-recon]').forEach((r, i) => { if (book[i].amount !== null) { r.querySelector('[data-ok]').checked = true; done(r, true); n += 1; } }); ok(`${n} movimientos conciliados`, 'Quedan los que no tienen asiento'); });
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-create]'); if (b) (ok('Asiento creado', 'Se emparejó con el movimiento'), done(b.closest('[data-recon]'), true)); });
      root.addEventListener('samiChange', ev => { if (ev.target.hasAttribute && ev.target.hasAttribute('data-ok')) done(ev.target.closest('[data-recon]'), ev.detail); });
    },
  };
}

function impuestos() {
  return {
    html:
      header('Impuestos', 'IGV por pagar, retenciones y calendario de declaraciones.', `<sami-button variant="primary" icon="file-text" id="tx-decl" label="Preparar declaración"></sami-button>`) +
      `<sami-alert tone="warning" heading="Declaración de noviembre: vence en 5 días">Revisa las compras sin comprobante antes de presentar.</sami-alert>` +
      stats([{ label: 'IGV de ventas', value: usd(41220), period: 'noviembre' }, { label: 'IGV de compras', value: usd(18930), period: 'noviembre' }, { label: 'A pagar', value: usd(22290), period: 'noviembre' }, { label: 'Retenciones', value: usd(1840), period: 'noviembre' }]) +
      grid(
        panel('IGV por mes', null, chart({ type: 'bar', format: 'currency', label: 'IGV por pagar por mes', height: 240, data: { labels: MONTHS.slice(6), series: [{ name: 'Ventas', values: [36000, 38000, 37000, 40000, 41220, 43000] }, { name: 'Compras', values: [16000, 17500, 15800, 19000, 18930, 20000] }] } }), 7),
        panel('Calendario', null, `<sami-list-group label="Vencimientos" items="${j([{ id: '1', label: 'Declaración mensual de IGV', description: 'Noviembre', meta: '17 dic', badge: 'Pendiente', badgeTone: 'warning' }, { id: '2', label: 'Retenciones de cuarta categoría', meta: '17 dic', badge: 'Pendiente', badgeTone: 'warning' }, { id: '3', label: 'Declaración de octubre', meta: '16 nov', badge: 'Presentada', badgeTone: 'success' }])}"></sami-list-group>`, 5),
      ),
    init: root => $in(root, '#tx-decl').addEventListener('click', () => ok('Borrador de declaración listo', 'Revisa y presenta en el portal tributario')),
  };
}

function informesFin() {
  const rep = [['Estado de resultados', 'Ingresos, gastos y resultado del periodo', 'trending-up'], ['Balance general', 'Activo, pasivo y patrimonio', 'layers'], ['Flujo de efectivo', 'Entradas y salidas de caja', 'wallet'], ['Antigüedad de cobros', 'Cuánto te deben y desde cuándo', 'clock'], ['Antigüedad de pagos', 'Cuánto debes y a quién', 'receipt'], ['Gastos por categoría', 'En qué se va el dinero', 'pie-chart']];
  return {
    html:
      header('Informes financieros', 'Informes listos para descargar o programar.', labeled('Periodo', `<sami-date-picker id="if-p" label="Periodo" hide-label type="month" size="sm"></sami-date-picker>`)) +
      `<div class="sami-grid-fit sami-mb-4">${rep.map(([t, d, ic], i) => `<article class="sami-panel sami-vstack sami-items-start sami-gap-2"><sami-icon class="sami-text-accent" name="${ic}" size="24"></sami-icon><h2 class="sami-panel__title">${t}</h2><p class="sami-text-muted sami-small sami-m-0">${d}</p><div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-button size="sm" icon="download" data-dl="${t}" label="PDF"></sami-button><sami-button size="sm" variant="ghost" icon="calendar" data-sch="${t}" label="Programar"></sami-button></div></article>`).join('')}</div>` +
      grid(panel('Antigüedad de cobros', null, chart({ type: 'bar', stacked: true, horizontal: true, format: 'currency', label: 'Cuentas por cobrar por antigüedad', height: 200, data: { labels: ['Norte Labs', 'Delta SAC', 'Grupo Andino', 'Pampa Foods'], series: [{ name: 'Al día', values: [12000, 4000, 8000, 2000] }, { name: '1–30 días', values: [3000, 2500, 0, 1800] }, { name: '+30 días', values: [0, 1800, 900, 0] }] } }), 12)),
    init(root) {
      $in(root, '#if-p').value = new Date().toISOString().slice(0, 7);
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-dl],[data-sch]'); if (!b) return; b.dataset.dl ? ok('Descargando', b.dataset.dl) : ok('Informe programado', `${b.dataset.sch} · cada lunes a las 8:00`); });
    },
  };
}

/* ================================================================== TIENDA */
function envios() {
  return {
    html:
      header('Ajustes de envío', 'Zonas, tarifas y tiempos de entrega.', `<sami-button variant="primary" id="se-save" label="Guardar"></sami-button>`) +
      grid(
        panel('Zonas de envío', null, `<sami-data-table id="se-z" caption="Zonas de envío" searchable="false" page-size="0"></sami-data-table><sami-button size="sm" icon="plus" class="sami-mt-4" id="se-add" label="Añadir zona"></sami-button>`, 8),
        panel('Opciones', null, `<div class="sami-vstack sami-gap-4"><sami-switch label="Envío gratis desde US$ 80" checked></sami-switch><sami-switch label="Recojo en tienda" checked></sami-switch><sami-number-field label="Días para preparar" min="0" max="10" value="1"></sami-number-field><sami-range label="Peso máximo por paquete" min="1" max="30" value="15" suffix=" kg" show-value></sami-range></div>`, 4),
      ),
    init(root) {
      const t = $in(root, '#se-z');
      let rows = [['Lima Metropolitana', 5, '1–2 días'], ['Lima provincias', 9, '2–3 días'], ['Costa norte y sur', 12, '3–4 días'], ['Sierra y selva', 15, '4–6 días'], ['Internacional', 35, '7–15 días']].map(([z, p, d], i) => ({ id: `z${i}`, zone: z, price: p, days: d }));
      t.columns = [{ key: 'zone', label: 'Zona' }, { key: 'price', label: 'Tarifa', type: 'currency', editable: 'number' }, { key: 'days', label: 'Plazo', editable: 'text' }];
      t.rows = rows;
      t.addEventListener('samiCellEdit', () => ok('Tarifa actualizada'));
      $in(root, '#se-add').addEventListener('click', () => { rows = rows.concat({ id: `z${rows.length}`, zone: `Zona ${rows.length + 1}`, price: 10, days: '3 días' }); t.rows = rows; });
      $in(root, '#se-save').addEventListener('click', () => ok('Ajustes de envío guardados'));
    },
  };
}

function ajustesImpuestos() {
  return {
    html:
      header('Ajustes de impuestos', 'Tasas por país y cómo se muestran los precios.', `<sami-button variant="primary" id="ai-save" label="Guardar"></sami-button>`) +
      grid(
        panel('Tasas', null, table({ caption: 'Tasas de impuesto', searchable: false, pageSize: 0, columns: [{ key: 'c', label: 'País' }, { key: 'n', label: 'Impuesto' }, { key: 'r', label: 'Tasa', type: 'percent' }], rows: [{ id: 1, c: 'Perú', n: 'IGV', r: 18 }, { id: 2, c: 'Colombia', n: 'IVA', r: 19 }, { id: 3, c: 'Chile', n: 'IVA', r: 19 }, { id: 4, c: 'México', n: 'IVA', r: 16 }] }), 7),
        panel('Precios', null, `<sami-radio-group label="Los precios del catálogo…" value="inc" options='[{"value":"inc","label":"Incluyen impuestos"},{"value":"exc","label":"No incluyen impuestos"}]'></sami-radio-group><sami-switch class="sami-mt-4" label="Mostrar el impuesto por separado en el carrito" checked></sami-switch>`, 5),
      ),
    init: root => $in(root, '#ai-save').addEventListener('click', () => ok('Ajustes de impuestos guardados')),
  };
}

function metodosPago() {
  const m = [['Tarjetas de crédito y débito', 'credit-card', true, '3,4 % + US$ 0,30'], ['Billeteras digitales', 'smartphone', true, '2,9 %'], ['Transferencia bancaria', 'building', true, 'Sin comisión'], ['Pago en efectivo', 'wallet', false, 'US$ 1 por pago'], ['Pago a plazos', 'calendar', false, '5 %']];
  return {
    html:
      header('Métodos de pago', 'Qué pueden usar tus clientes para pagar y cuánto cuesta cada uno.', `<sami-button href="#/pagos" icon="wallet" label="Ir a la pasarela"></sami-button>`) +
      `<div class="sami-vstack sami-gap-3">${m.map(([n, ic, on, fee], i) => `<article class="sami-panel sami-hstack sami-gap-4"><span class="sami-d-inline-grid sami-place-items-center sami-rounded-md ${tone('accent')}" style="width: 44px; height: 44px"><sami-icon name="${ic}" size="22"></sami-icon></span><div class="sami-flex-grow-1 sami-min-w-0"><h2 class="sami-panel__title">${n}</h2><p class="sami-text-muted sami-small sami-m-0">Comisión: ${fee}</p></div><sami-switch label="Activar ${n}" hide-label data-m="${n}" ${on ? 'checked' : ''}></sami-switch></article>`).join('')}</div>`,
    init(root) {
      root.addEventListener('samiChange', ev => ev.target.dataset && ev.target.dataset.m && ok(ev.detail ? 'Método activado' : 'Método desactivado', ev.target.dataset.m));
    },
  };
}

/* ================================================================= RESERVAS */
function reservar() {
  const svc = rowsOf('services');
  return {
    html:
      header('Página de reserva', 'Lo que ve tu cliente: elige servicio, profesional, día y hora, y confirma.') +
      cols([8, 4],
        `${panel('1. Servicio', null, `<sami-radio-group id="bk-svc" label="Servicio" hide-label value="${svc[0].id}" options="${j(svc.map(s => ({ value: s.id, label: `${s.name} · ${s.duration} min · ${s.price ? usd(s.price) : 'Gratis'}` })))}"></sami-radio-group>`)}
        ${panel('2. Profesional', null, `<sami-chip-group id="bk-who" label="Profesional" value="any" options="${j([{ value: 'any', label: 'Cualquiera' }, ...PEOPLE.slice(0, 4).map(p => ({ value: p, label: p }))])}"></sami-chip-group>`)}
        ${panel('3. Día y hora', null, '<sami-time-slots id="bk-slot" label="Día y hora" hide-label days="7" from="09:00" to="18:00" interval="30" taken=\'["09:30","11:00","15:00","16:30"]\'></sami-time-slots>')}
        ${panel('4. Tus datos', null, '<div class="sami-grid-fit sami-mb-4"><sami-text-field id="bk-name" label="Nombre" required autocomplete="name"></sami-text-field><sami-text-field id="bk-mail" label="Correo" type="email" required autocomplete="email"></sami-text-field></div>')}`,
        panel('Tu reserva', null, `${summary([], 'bk-sum')}<sami-button block class="sami-mt-4" variant="primary" id="bk-ok" label="Confirmar reserva"></sami-button>`),
      ),
    init(root) {
      const get = id => $in(root, id);
      const draw = () => {
        const s = svc.find(x => x.id === get('#bk-svc').value) || svc[0];
        const when = get('#bk-slot').value;
        get('#bk-sum').innerHTML = `<dt>Servicio</dt><dd>${esc(s.name)}</dd><dt>Con</dt><dd>${esc(get('#bk-who').value === 'any' ? 'Cualquiera' : get('#bk-who').value)}</dd><dt>Cuándo</dt><dd>${when ? new Date(when).toLocaleString('es', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Elige día y hora'}</dd>${summaryRows([['Total', s.price ? usd(s.price) : 'Gratis']])}`;
      };
      ['#bk-svc', '#bk-who', '#bk-slot'].forEach(id => get(id).addEventListener('samiChange', draw));
      draw();
      get('#bk-ok').addEventListener('click', () => {
        const slot = get('#bk-slot');
        const n = get('#bk-name');
        const m = get('#bk-mail');
        slot.error = slot.value ? undefined : 'Elige un día y una hora';
        n.error = (n.value || '').trim() ? undefined : 'Escribe tu nombre';
        m.error = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value || '') ? undefined : 'Escribe un correo válido';
        if (slot.error || n.error || m.error) return fail('Faltan datos', [slot, n, m].filter(x => x.error).map(x => x.error).join(' · '));
        ok('¡Reserva confirmada!', 'Te enviamos los detalles por correo');
      });
    },
  };
}

/* ============================================================ PRODUCTIVIDAD */
function archivos() {
  return {
    html:
      header('Archivos', 'Documentos del equipo en carpetas, con búsqueda y vista previa.', `<sami-button icon="folder" id="dr-new" label="Nueva carpeta"></sami-button><sami-button variant="primary" icon="upload" id="dr-up" label="Subir"></sami-button>`) +
      cols([4, 8], `${panel('Carpetas', null, `<sami-tree id="dr-tree" label="Carpetas" variant="files" expanded='["all","fin"]' selected="all" items="${j([{ id: 'all', label: 'Mi unidad', icon: 'folder', children: [{ id: 'fin', label: 'Finanzas', icon: 'folder', badge: 4, children: [{ id: 'cierres', label: 'Cierres', icon: 'folder' }] }, { id: 'mk', label: 'Marketing', icon: 'folder', badge: 6 }, { id: 'legal', label: 'Legal', icon: 'folder', badge: 3 }] }, { id: 'shared', label: 'Compartidos conmigo', icon: 'users' }])}"></sami-tree>`)}${panel('Espacio', null, '<sami-progress label="Usado" value="62" max="100" show-value value-text="62 GB de 100 GB"></sami-progress>')}`, '<sami-file-upload id="dr-drop" label="Suelta archivos aquí" multiple></sami-file-upload><sami-data-table id="dr-t" caption="Archivos" page-size="10" row-clickable search-placeholder="Buscar archivo"></sami-data-table>'),
    init(root) {
      const t = $in(root, '#dr-t');
      t.columns = [{ key: 'name', label: 'Nombre' }, { key: 'owner', label: 'Propietario', hideBelow: 800 }, { key: 'size', label: 'Tamaño', hideBelow: 600 }, { key: 'date', label: 'Modificado', type: 'date', sortable: true }];
      const files = ['Cierre noviembre.xlsx', 'Contrato Norte Labs.pdf', 'Logo SAMI.svg', 'Plan de marketing 2027.docx', 'Fotos evento.zip', 'Presupuesto.xlsx', 'Política de viajes.pdf', 'Guía de marca.pdf'].map((n, i) => ({ id: `f${i}`, name: n, owner: PEOPLE[i % PEOPLE.length], size: `${(i * 137) % 900 + 40} KB`, date: iso(i * 30) }));
      t.rows = files;
      t.addEventListener('samiRowClick', ev => info('Vista previa', files.find(f => f.id === ev.detail.id).name));
      $in(root, '#dr-tree').addEventListener('samiSelect', ev => info('Carpeta', (ev.detail && (ev.detail.label || ev.detail)) || ''));
      $in(root, '#dr-drop').addEventListener('samiChange', ev => ev.detail && ev.detail.length && (t.rows = ev.detail.map((f, i) => ({ id: `n${Date.now()}${i}`, name: f.name, owner: 'Ana Torres', size: `${Math.round(f.size / 1024)} KB`, date: new Date().toISOString() })).concat(t.rows), ok(`${ev.detail.length} archivo(s) subidos`)));
      $in(root, '#dr-up').addEventListener('click', () => $in(root, '#dr-drop').scrollIntoView({ behavior: 'smooth', block: 'center' }));
      $in(root, '#dr-new').addEventListener('click', () => ok('Carpeta creada', 'Nueva carpeta'));
    },
  };
}

function notas() {
  const NOTES = [{ id: 'n1', title: 'Ideas para enero', body: '<p>Campaña de vuelta a clases.</p><ul><li>Descuento en mochilas</li><li>Envío gratis</li></ul>', color: 'accent', pinned: true }, { id: 'n2', title: 'Reunión con Delta SAC', body: '<p>Quieren integración con su ERP. Enviar propuesta el viernes.</p>', color: 'warning' }, { id: 'n3', title: 'Compras de la oficina', body: '<ul><li>Café</li><li>Papel</li><li>Pilas</li></ul>', color: 'success' }];
  return {
    html: header('Notas', 'Apuntes rápidos con formato, colores y notas fijadas.', `<sami-button variant="primary" icon="plus" id="nt-new" label="Nueva nota"></sami-button>`) + cols([7, 5], '<div id="nt-grid" class="sami-grid-fit" style="--sami-min: 200px"></div>', `${panel('Editar nota', null, '<sami-text-field id="nt-title" label="Título"></sami-text-field><sami-rich-text id="nt-body" class="sami-mt-4" label="Contenido" rows="8"></sami-rich-text><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4 sami-mt-4"><sami-button variant="danger-ghost" icon="trash" id="nt-del" label="Borrar"></sami-button><sami-button variant="primary" id="nt-save" label="Guardar"></sami-button></div>')}`),
    init(root) {
      let cur = NOTES[0];
      const grid0 = () => ($in(root, '#nt-grid').innerHTML = NOTES.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).map(n => `<button type="button" class="sami-panel sami-vstack sami-items-start sami-gap-2 sami-text-start sami-cursor-pointer sami-hover-lift ${tone(n.color)}${n === cur ? ' sami-panel--selected' : ''}" data-n="${n.id}" aria-pressed="${n === cur}"><strong class="sami-hstack sami-gap-1 sami-text-ink">${n.pinned ? '<sami-icon name="bookmark" size="14" label="Fijada"></sami-icon>' : ''}${esc(n.title)}</strong><span class="sami-small sami-text-ink-2">${esc(n.body.replace(/<[^>]+>/g, ' ').trim().slice(0, 80))}</span></button>`).join(''));
      const open = n => { cur = n; $in(root, '#nt-title').value = n.title; $in(root, '#nt-body').value = n.body; grid0(); };
      root.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-n]'); if (b) open(NOTES.find(n => n.id === b.dataset.n)); });
      $in(root, '#nt-new').addEventListener('click', () => { const n = { id: `n${Date.now()}`, title: 'Nota sin título', body: '', color: 'info' }; NOTES.unshift(n); open(n); $in(root, '#nt-title').setFocus && $in(root, '#nt-title').setFocus(); });
      $in(root, '#nt-save').addEventListener('click', () => { cur.title = $in(root, '#nt-title').value || 'Nota sin título'; cur.body = $in(root, '#nt-body').value || ''; grid0(); ok('Nota guardada'); });
      $in(root, '#nt-del').addEventListener('click', async () => { if (!(await window.sami.confirm({ title: '¿Borrar la nota?', confirmLabel: 'Borrar', tone: 'danger' }))) return; NOTES.splice(NOTES.indexOf(cur), 1); open(NOTES[0] || { title: '', body: '' }); ok('Nota borrada'); });
      open(cur);
    },
  };
}

function marcadores() {
  const BM = [['Panel general', '#/panel/general', 'layout-dashboard', 'Paneles'], ['Facturas vencidas', '#/facturacion/facturas', 'file-text', 'Finanzas'], ['Conciliación', '#/finanzas/conciliacion', 'check-check', 'Finanzas'], ['Tablero del proyecto', '#/trabajo/tablero', 'columns', 'Trabajo'], ['Mesa de ayuda', '#/soporte/mesa', 'life-buoy', 'Soporte'], ['Agentes de IA', '#/ia/agentes', 'bot', 'IA'], ['Lista de precios', '#/catalogo/precios', 'tag', 'Ventas'], ['Estado del sistema', '#/sistema/estado', 'activity', 'Sistema']];
  return {
    html: header('Marcadores', 'Tus accesos guardados, agrupados por tema.', `<sami-button variant="primary" icon="bookmark" id="bm-add" label="Guardar esta página"></sami-button>`) + `<sami-text-field id="bm-q" label="Filtrar marcadores" hide-label icon="search" placeholder="Filtrar"></sami-text-field><div id="bm-list" class="sami-vstack sami-gap-6 sami-mt-4"></div>`,
    init(root) {
      const draw = () => {
        const q = ($in(root, '#bm-q').value || '').toLowerCase();
        const groups = [...new Set(BM.map(b => b[3]))];
        $in(root, '#bm-list').innerHTML = groups.map(g => { const items = BM.filter(b => b[3] === g && b[0].toLowerCase().includes(q)); return items.length ? `<section class="sami-vstack sami-gap-3"><h2 class="sami-heading-6 sami-text-muted">${g}</h2><div class="sami-grid-fit" style="--sami-min: 220px">${items.map(b => `<a class="sami-panel sami-panel--interactive sami-hstack sami-gap-3 sami-text-decoration-none sami-text-ink sami-p-4" href="${b[1]}"><sami-icon class="sami-text-accent" name="${b[2]}" size="20"></sami-icon><span class="sami-fw-medium">${esc(b[0])}</span></a>`).join('')}</div></section>` : ''; }).join('') || '<sami-empty-state icon="bookmark" heading="Ningún marcador coincide" size="compact"></sami-empty-state>';
      };
      $in(root, '#bm-q').addEventListener('samiInput', draw);
      $in(root, '#bm-add').addEventListener('click', () => { BM.unshift([`Marcador ${BM.length + 1}`, '#/marcadores', 'bookmark', 'Paneles']); draw(); ok('Marcador guardado'); });
      draw();
    },
  };
}

export const OPS_PAGES = {
  '#/salud/recepcion': recepcion,
  '#/salud/flujo': flujo,
  '#/salud/telemedicina': telemedicina,
  '#/salud/agenda': agenda,
  '#/salud/urgencias': urgencias,
  '#/salud/camas': camas,
  '#/personas/turnos': turnos,
  '#/personas/seleccion': seleccion,
  '#/personas/desempeno': desempeno,
  '#/trabajo/tablero': tablero,
  '#/comunicacion/chat': chatApp,
  '#/comunicacion/correo': correo,
  '#/comunicacion/videollamada': videollamada,
  '#/comunicacion/llamada': llamada,
  '#/accesos/permisos': permisos,
  '#/sistema/estado': estado,
  '#/soporte/mesa': mesa,
  '#/catalogo/precios': listaPrecios,
  '#/facturacion/nueva-factura': nuevaFactura,
  '#/finanzas/resumen': resumenContable,
  '#/finanzas/conciliacion': conciliacion,
  '#/finanzas/impuestos': impuestos,
  '#/finanzas/informes': informesFin,
  '#/tienda/ajustes-envio': envios,
  '#/ajustes/impuestos': ajustesImpuestos,
  '#/ajustes/metodos-pago': metodosPago,
  '#/reservas/reservar': reservar,
  '#/archivos': archivos,
  '#/notas': notas,
  '#/marcadores': marcadores,
};
export { CITIES };
