/*
  Entidades de organización: salud, personas, trabajo, comunicación, accesos,
  sistema, IA, marketing, soporte y analítica. Ver crud.js para cada campo.
*/
import { entity, rowsOf, detailHref } from './crud.js';
import { C, rowRng, LINE_COLS, lineItems, totals } from './entities-biz.js';
import { person, mailOf, phone, daysAgo, hoursAgo, usd, nf, ALL_COMPANIES, CITIES, TEAMS, ROLES, PEOPLE, FIRST, LAST } from './data.js';
import { j, mediaStyle } from '../kit.js';

const RATIO = { img: '4 / 3', video: '16 / 9', audio: '3 / 1' };

const T = (...pairs) => Object.fromEntries(pairs.map(p => p.split(':')));
const u = (name, sub) => ({ name, sub });
const P = (title, body) => `<article class="sami-panel"><h3 class="sami-panel__title">${title}</h3>${body}</article>`;
const lg = (label, items, mode) => `<sami-list-group label="${label}"${mode ? ` mode="${mode}"` : ''} items="${j(items)}"></sami-list-group>`;
const prog = (label, v, tone = 'accent', text) => `<sami-progress label="${label}" value="${Math.min(100, Math.max(0, v))}" max="100" show-value tone="${tone}"${text ? ` value-text="${text}"` : ''}></sami-progress>`;
const ch = (type, label, data, o = {}) => `<sami-chart type="${type}" label="${label}" height="${o.height || 220}"${o.format ? ` value-format="${o.format}"` : ''}${o.stacked ? ' stacked' : ''} data="${j(data)}"></sami-chart>`;
const LAST6 = ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const ok = (msg, description) => window.sami.toast.success(msg, description ? { description } : undefined);

/* ================================================================ SALUD */
const CENTER = T('Abierto:success', 'Horario reducido:warning', 'Cerrado:neutral');
entity({
  id: 'centers', group: 'Salud', title: 'Centros', one: 'centro', oneCap: 'Centro', prefix: 'CT', icon: 'building', n: 6,
  list: '#/salud/centros', detail: '#/salud/centro', newLabel: 'Nuevo centro',
  desc: 'Sedes de Kallpa Salud: consultorios, camas y ocupación de hoy.',
  status: 'state',
  cols: [C('name', 'Centro', 'text', { req: true }), C('city', 'Ciudad', 'text', { form: 'select', opts: CITIES }), C('rooms', 'Consultorios', 'number'), C('beds', 'Camas', 'number'), C('occupancy', 'Ocupación', 'percent', { form: false }), C('state', 'Estado', 'badge', { tones: CENTER })],
  gen: (i, r) => ({ id: `CT-${i + 1}`, name: ['Kallpa Miraflores', 'Kallpa San Isidro', 'Kallpa Arequipa', 'Kallpa Cusco', 'Kallpa Trujillo', 'Kallpa Piura'][i], city: ['Lima', 'Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Piura'][i], rooms: r.int(6, 24), beds: r.int(10, 80), occupancy: r.int(45, 97), state: i === 5 ? 'Horario reducido' : 'Abierto' }),
  side: row => P('Ocupación de camas', prog('Camas ocupadas', row.occupancy, row.occupancy > 90 ? 'danger' : row.occupancy > 75 ? 'warning' : 'success', `${row.occupancy} %`)),
  extra: row => P('Pacientes atendidos por mes', ch('area', `Pacientes atendidos en ${row.name}`, { labels: LAST6, series: [{ name: 'Pacientes', values: [0.8, 0.9, 1, 0.95, 1.1, 1.2].map(f => Math.round(row.rooms * 60 * f)) }] })),
  related: () => [{ label: 'Camas', text: 'Ver salas y camas', href: '#/salud/camas', icon: 'bed' }, { label: 'Urgencias', text: 'Cola de urgencias', href: '#/salud/urgencias', icon: 'alert-triangle' }],
});

const PAT = T('Activo:success', 'En tratamiento:accent', 'Alta:neutral', 'Seguimiento:warning');
entity({
  id: 'patients', group: 'Salud', title: 'Pacientes', one: 'paciente', oneCap: 'Paciente', prefix: 'HC', icon: 'heart', n: 36,
  list: '#/salud/pacientes', detail: '#/salud/paciente', newLabel: 'Nuevo paciente',
  desc: 'Historias clínicas: datos, alergias, medicación y próximas citas. Datos ficticios.',
  status: 'state', search: 'Buscar nombre o historia clínica',
  cols: [C('name', 'Paciente', 'user', { req: true }), C('age', 'Edad', 'number'), C('blood', 'Grupo sanguíneo', 'text', { form: 'select', opts: ['O+', 'O−', 'A+', 'A−', 'B+', 'AB+'], hide: 900 }), C('doctor', 'Médico', 'text', { rel: 'providers', form: 'select', opts: PEOPLE, hide: 1000 }), C('last', 'Última consulta', 'date'), C('state', 'Estado', 'badge', { tones: PAT })],
  gen: (i, r) => ({ id: `HC-${20400 + i}`, name: u(person(r), `HC-${20400 + i}`), age: r.int(4, 88), blood: r.pick(['O+', 'O+', 'A+', 'B+', 'O−', 'AB+']), doctor: r.pick(PEOPLE), last: daysAgo(r.int(0, 120)), state: r.pick(Object.keys(PAT)), allergies: r.chance(0.4) ? r.pick(['Penicilina', 'Ibuprofeno', 'Maní', 'Látex']) : null }),
  subtitle: row => `${row.age} años · ${row.blood} · ${row.id}`,
  facts: row => [['Edad', `${row.age} años`], ['Grupo', row.blood], ['Alergias', row.allergies || 'Ninguna conocida'], ['Última consulta', new Date(row.last).toLocaleDateString('es')]],
  tabs: row => {
    const r = rowRng(row);
    return [
      { value: 'vitals', label: 'Signos vitales', html: `<div class="sami-grid sami-mt-4">${['Presión sistólica (mmHg)', 'Frecuencia cardiaca (lpm)'].map((t, k) => `<article class="sami-panel sami-g-col-12 sami-g-col-xl-6"><h3 class="sami-panel__title">${t}</h3>${ch('line', t, { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'], series: [{ name: t, values: Array.from({ length: 8 }, () => (k ? r.int(62, 92) : r.int(108, 138))) }] }, { height: 200 })}</article>`).join('')}</div>` },
      { value: 'meds', label: 'Medicación', html: lg('Medicación activa', [{ id: 'm1', label: 'Losartán 50 mg', description: '1 vez al día · desde marzo', icon: 'pill' }, { id: 'm2', label: 'Metformina 850 mg', description: 'Con el almuerzo y la cena', icon: 'pill' }, { id: 'm3', label: 'Vitamina D 1000 UI', description: 'Cada mañana', icon: 'pill' }]) },
    ];
  },
  side: row => P('Alertas clínicas', row.allergies ? `<sami-alert tone="danger" heading="Alergia: ${row.allergies}">Confírmala antes de recetar.</sami-alert>` : '<p class="sami-text-muted">Sin alergias conocidas.</p>'),
  related: row => [{ label: 'Consultas', text: 'Notas de consulta', href: detailHref('visits', rowsOf('visits')[row._i % 10].id), icon: 'stethoscope' }, { label: 'Receta', text: rowsOf('prescriptions')[row._i % 10].id, href: detailHref('prescriptions', rowsOf('prescriptions')[row._i % 10].id), icon: 'pill' }, { label: 'Laboratorio', text: rowsOf('labs')[row._i % 10].name, href: detailHref('labs', rowsOf('labs')[row._i % 10].id), icon: 'flask' }],
  primary: { label: 'Nueva cita', icon: 'calendar-plus', run: () => (location.hash = '#/salud/citas') },
  ownerRole: 'Médico tratante',
});

const VISIT = T('Borrador:neutral', 'Firmada:success', 'Por revisar:warning');
entity({
  id: 'visits', group: 'Salud', title: 'Notas de consulta', one: 'nota', oneCap: 'Nota', prefix: 'NC', icon: 'stethoscope',
  list: '#/salud/consultas', detail: '#/salud/consulta', newLabel: 'Nueva nota',
  desc: 'Notas de cada consulta en formato SOAP: subjetivo, objetivo, evaluación y plan.',
  status: 'state',
  cols: [C('patient', 'Paciente', 'text', { rel: 'patients', req: true }), C('reason', 'Motivo', 'text'), C('doctor', 'Médico', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('date', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: VISIT })],
  titleOf: row => `Consulta de ${row.patient}`,
  gen: (i, r) => ({ id: `NC-${7700 + i}`, patient: rowsOf('patients')[i % 36].name.name, reason: r.pick(['Control de presión', 'Dolor lumbar', 'Fiebre y tos', 'Chequeo anual', 'Resultados de laboratorio', 'Cefalea']), doctor: r.pick(PEOPLE), date: daysAgo(r.int(0, 30)), state: r.pick(Object.keys(VISIT)) }),
  extra: row => P('Nota SOAP', `<form class="sami-vstack sami-gap-4" onsubmit="return false"><sami-textarea label="Subjetivo" rows="2" auto-resize value="Refiere ${row.reason.toLowerCase()} desde hace 3 días."></sami-textarea><sami-textarea label="Objetivo" rows="2" auto-resize value="PA 128/82 · FC 76 · T 36,8 °C · SatO2 98 %"></sami-textarea><sami-textarea label="Evaluación" rows="2" auto-resize value="Cuadro compatible con ${row.reason.toLowerCase()}, sin signos de alarma."></sami-textarea><sami-textarea label="Plan" rows="2" auto-resize value="Control en 2 semanas. Indicaciones por escrito."></sami-textarea></form>`),
  primary: { label: 'Firmar nota', icon: 'check', run: row => { row.state = 'Firmada'; ok('Nota firmada', row.patient); } },
});

const APPT = T('Programada:info', 'Confirmada:success', 'En sala:accent', 'Atendida:neutral', 'Cancelada:danger');
entity({
  id: 'appointments', group: 'Salud', title: 'Citas', one: 'cita', oneCap: 'Cita', prefix: 'CI', icon: 'calendar-check',
  list: '#/salud/citas', detail: '#/salud/cita', newLabel: 'Nueva cita',
  desc: 'Agenda de citas por profesional, con confirmación y reprogramación.',
  status: 'state',
  cols: [C('patient', 'Paciente', 'text', { rel: 'patients', req: true }), C('type', 'Tipo', 'text', { rel: 'visitTypes', form: 'select', opts: ['Consulta general', 'Control', 'Telemedicina', 'Procedimiento', 'Primera vez'] }), C('doctor', 'Profesional', 'text', { form: 'select', opts: PEOPLE }), C('when', 'Fecha y hora', 'date'), C('state', 'Estado', 'badge', { tones: APPT })],
  titleOf: row => `Cita de ${row.patient}`,
  gen: (i, r) => ({ id: `CI-${3300 + i}`, patient: rowsOf('patients')[(i * 7) % 36].name.name, type: r.pick(['Consulta general', 'Control', 'Telemedicina', 'Procedimiento', 'Primera vez']), doctor: r.pick(PEOPLE), when: hoursAgo(-r.int(-24, 200)), state: r.pick(Object.keys(APPT)) }),
  extra: () => P('Reprogramar', `<sami-time-slots id="ap-slots" label="Nueva fecha y hora" days="5" from="08:00" to="14:00" interval="20" taken='["08:40","10:00","12:20"]'></sami-time-slots>`),
  onDetail: (root, row) => root.querySelector('#ap-slots').addEventListener('samiChange', ev => { row.when = new Date(ev.detail).toISOString(); ok('Cita reprogramada', new Date(ev.detail).toLocaleString('es', { weekday: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })); }),
  primary: { label: 'Marcar llegada', icon: 'check', run: row => { row.state = 'En sala'; ok('Paciente en sala', row.patient); } },
});

const RX = T('Activa:success', 'Dispensada:accent', 'Vencida:neutral', 'Anulada:danger');
entity({
  id: 'prescriptions', group: 'Salud', title: 'Recetas', one: 'receta', oneCap: 'Receta', prefix: 'RX', icon: 'pill',
  list: '#/salud/recetas', detail: '#/salud/receta', newLabel: 'Nueva receta',
  desc: 'Recetas emitidas con medicamento, dosis, duración y estado de dispensación.',
  status: 'state',
  cols: [C('id', 'Receta', 'text', { form: false }), C('patient', 'Paciente', 'text', { rel: 'patients', req: true }), C('drug', 'Medicamento principal', 'text'), C('doctor', 'Médico', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('date', 'Emitida', 'date'), C('state', 'Estado', 'badge', { tones: RX })],
  titleOf: row => `Receta ${row.id}`,
  gen: (i, r) => ({ id: `RX-${5100 + i}`, patient: rowsOf('patients')[(i * 5) % 36].name.name, drug: r.pick(['Amoxicilina 500 mg', 'Paracetamol 1 g', 'Losartán 50 mg', 'Omeprazol 20 mg', 'Salbutamol inhalador']), doctor: r.pick(PEOPLE), date: daysAgo(r.int(0, 40)), state: r.pick(Object.keys(RX)) }),
  lines: row => ({ title: 'Indicaciones', columns: [{ key: 'drug', label: 'Medicamento' }, { key: 'dose', label: 'Dosis' }, { key: 'freq', label: 'Frecuencia' }, { key: 'days', label: 'Días', type: 'number' }], rows: [{ id: 1, drug: row.drug, dose: '1 unidad', freq: 'Cada 8 h', days: 7 }, { id: 2, drug: 'Paracetamol 500 mg', dose: '1 tableta', freq: 'Si hay dolor', days: 5 }] }),
  primary: { label: 'Marcar dispensada', icon: 'check', run: row => { row.state = 'Dispensada'; ok('Receta dispensada', row.id); } },
});

const LAB = T('Pendiente:warning', 'En proceso:info', 'Resultado listo:success', 'Fuera de rango:danger');
entity({
  id: 'labs', group: 'Salud', title: 'Laboratorio', one: 'examen', oneCap: 'Examen', prefix: 'LB', icon: 'flask',
  list: '#/salud/laboratorio', detail: '#/salud/examen', newLabel: 'Nueva orden',
  desc: 'Órdenes de laboratorio y sus resultados, con valores de referencia.',
  status: 'state',
  cols: [C('name', 'Examen', 'text', { form: 'select', opts: ['Hemograma completo', 'Perfil lipídico', 'Glucosa en ayunas', 'Perfil tiroideo', 'Examen de orina'], req: true }), C('patient', 'Paciente', 'text', { rel: 'patients' }), C('ordered', 'Ordenado', 'date'), C('doctor', 'Médico', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('state', 'Estado', 'badge', { tones: LAB })],
  gen: (i, r) => ({ id: `LB-${9000 + i}`, name: r.pick(['Hemograma completo', 'Perfil lipídico', 'Glucosa en ayunas', 'Perfil tiroideo', 'Examen de orina']), patient: rowsOf('patients')[(i * 3) % 36].name.name, ordered: daysAgo(r.int(0, 20)), doctor: r.pick(PEOPLE), state: r.pick(Object.keys(LAB)) }),
  lines: row => {
    const r = rowRng(row);
    return { title: 'Resultados', columns: [{ key: 'test', label: 'Prueba' }, { key: 'value', label: 'Resultado' }, { key: 'range', label: 'Referencia' }, { key: 'flag', label: 'Marca', type: 'badge', tones: { Normal: 'success', Alto: 'danger', Bajo: 'warning' } }], rows: [['Glucosa', `${r.int(70, 130)} mg/dL`, '70–100'], ['Colesterol total', `${r.int(150, 250)} mg/dL`, '< 200'], ['Hemoglobina', `${(r.int(115, 165) / 10).toFixed(1)} g/dL`, '12–16'], ['Plaquetas', `${r.int(140, 420)} mil/µL`, '150–400']].map((x, k) => ({ id: k + 1, test: x[0], value: x[1], range: x[2], flag: row.state === 'Fuera de rango' && k === 1 ? 'Alto' : 'Normal' })) };
  },
});

const IMG = T('Programado:info', 'Realizado:accent', 'Informado:success');
entity({
  id: 'imaging', group: 'Salud', title: 'Imágenes', one: 'estudio', oneCap: 'Estudio', prefix: 'IM', icon: 'scan',
  list: '#/salud/imagenes', detail: '#/salud/imagen', newLabel: 'Nuevo estudio',
  desc: 'Radiografías, ecografías y resonancias con su informe.',
  status: 'state',
  cols: [C('name', 'Estudio', 'text', { form: 'select', opts: ['Radiografía de tórax', 'Ecografía abdominal', 'Resonancia de rodilla', 'Tomografía de cráneo', 'Mamografía'], req: true }), C('patient', 'Paciente', 'text', { rel: 'patients' }), C('date', 'Fecha', 'date'), C('radiologist', 'Radiólogo', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('state', 'Estado', 'badge', { tones: IMG })],
  gen: (i, r) => ({ id: `IM-${600 + i}`, name: r.pick(['Radiografía de tórax', 'Ecografía abdominal', 'Resonancia de rodilla', 'Tomografía de cráneo', 'Mamografía']), patient: rowsOf('patients')[(i * 11) % 36].name.name, date: daysAgo(r.int(0, 25)), radiologist: r.pick(PEOPLE), state: r.pick(Object.keys(IMG)) }),
  extra: row => P('Informe', `<div class="sami-d-grid sami-place-items-center sami-rounded-md sami-bg-surface-3 sami-text-muted sami-gap-2 sami-p-8" style="aspect-ratio: 4 / 3; max-width: 520px" role="img" aria-label="Vista previa del estudio ${row.name}"><sami-icon name="scan" size="48"></sami-icon><span class="sami-small">Visor de imágenes</span></div><p class="sami-mt-4">Estudio sin hallazgos agudos. Estructuras de aspecto conservado. Se sugiere control según evolución clínica.</p>`),
});

const REF = T('Enviada:info', 'Aceptada:success', 'Agendada:accent', 'Rechazada:danger');
entity({
  id: 'referrals', group: 'Salud', title: 'Derivaciones', one: 'derivación', oneCap: 'Derivación', prefix: 'DV', icon: 'arrow-up-right',
  list: '#/salud/derivaciones', detail: '#/salud/derivacion', newLabel: 'Nueva derivación',
  desc: 'Pacientes enviados a otra especialidad o centro, con su respuesta.',
  status: 'state',
  cols: [C('patient', 'Paciente', 'text', { rel: 'patients', req: true }), C('specialty', 'Especialidad', 'text', { form: 'select', opts: ['Cardiología', 'Traumatología', 'Dermatología', 'Neurología', 'Endocrinología'] }), C('to', 'Destino', 'text', { rel: 'centers', form: 'select', opts: ['Kallpa Miraflores', 'Kallpa San Isidro', 'Kallpa Arequipa'] }), C('date', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: REF })],
  titleOf: row => `Derivación de ${row.patient}`,
  gen: (i, r) => ({ id: `DV-${400 + i}`, patient: rowsOf('patients')[(i * 13) % 36].name.name, specialty: r.pick(['Cardiología', 'Traumatología', 'Dermatología', 'Neurología', 'Endocrinología']), to: r.pick(['Kallpa Miraflores', 'Kallpa San Isidro', 'Kallpa Arequipa']), date: daysAgo(r.int(0, 20)), state: r.pick(Object.keys(REF)) }),
});

entity({
  id: 'providers', group: 'Salud', title: 'Profesionales', one: 'profesional', oneCap: 'Profesional', prefix: 'PF', icon: 'stethoscope', n: 12,
  list: '#/salud/profesionales', detail: '#/salud/profesional', newLabel: 'Nuevo profesional',
  desc: 'Médicos y personal de salud: especialidad, sede y horario de atención.',
  cols: [C('name', 'Profesional', 'user', { req: true }), C('specialty', 'Especialidad', 'text', { form: 'select', opts: ['Medicina general', 'Pediatría', 'Cardiología', 'Ginecología', 'Traumatología'] }), C('center', 'Sede', 'text', { rel: 'centers', form: 'select', opts: ['Kallpa Miraflores', 'Kallpa San Isidro', 'Kallpa Arequipa'] }), C('patients', 'Pacientes del mes', 'number', { form: false }), C('rating', 'Valoración', 'number', { form: false, hide: 900 })],
  gen: (i, r) => ({ id: `PF-${i + 1}`, name: u(i < PEOPLE.length ? PEOPLE[i] : person(r), `CMP ${r.int(20000, 80000)}`), specialty: r.pick(['Medicina general', 'Pediatría', 'Cardiología', 'Ginecología', 'Traumatología']), center: r.pick(['Kallpa Miraflores', 'Kallpa San Isidro', 'Kallpa Arequipa']), patients: r.int(40, 220), rating: r.int(4, 5) }),
  extra: row => P('Horario de atención', `<sami-weekly-hours id="pf-hours" label="Horario de ${row.name.name}" hide-label value='{"mon":[["08:00","13:00"]],"tue":[["14:00","20:00"]],"wed":[["08:00","13:00"]],"thu":[["14:00","20:00"]],"fri":[["08:00","13:00"]],"sat":[],"sun":[]}'></sami-weekly-hours>`),
  onDetail: root => root.querySelector('#pf-hours').addEventListener('samiChange', () => ok('Horario actualizado')),
  related: () => [{ label: 'Agenda', text: 'Ver agenda del día', href: '#/salud/agenda', icon: 'calendar' }],
});

entity({
  id: 'visitTypes', group: 'Salud', title: 'Tipos de consulta', one: 'tipo de consulta', oneCap: 'Tipo de consulta', prefix: 'TC', icon: 'clipboard', n: 5,
  list: '#/salud/tipos-consulta', detail: '#/salud/tipo-consulta', newLabel: 'Nuevo tipo',
  desc: 'Qué se puede agendar: duración, precio y si admite telemedicina.',
  cols: [C('name', 'Tipo', 'text', { req: true }), C('duration', 'Duración (min)', 'number'), C('price', 'Precio', 'currency'), C('remote', 'Telemedicina', 'text', { form: 'select', opts: ['Sí', 'No'] }), C('month', 'Citas del mes', 'number', { form: false })],
  gen: (i, r) => ({ id: `TC-${i + 1}`, name: ['Consulta general', 'Control', 'Telemedicina', 'Procedimiento', 'Primera vez'][i], duration: [20, 15, 20, 45, 30][i], price: [35, 25, 30, 90, 45][i], remote: ['Sí', 'Sí', 'Sí', 'No', 'No'][i], month: r.int(30, 400) }),
});

/* ============================================================== PERSONAS */
const EMP = T('Activo:success', 'De vacaciones:info', 'Licencia:warning', 'Baja:neutral');
entity({
  id: 'employees', group: 'Personas', title: 'Empleados', one: 'empleado', oneCap: 'Empleado', prefix: 'EM', icon: 'users', n: 40,
  list: '#/personas/empleados', detail: '#/personas/empleado', newLabel: 'Nuevo empleado',
  desc: 'Directorio del equipo: puesto, área, ingreso y estado.',
  status: 'state', search: 'Buscar nombre, puesto o área',
  cols: [C('name', 'Persona', 'user', { req: true }), C('role', 'Puesto', 'text', { rel: 'positions', form: 'select', opts: ROLES }), C('team', 'Área', 'text', { form: 'select', opts: TEAMS }), C('city', 'Sede', 'text', { form: 'select', opts: CITIES, hide: 1000 }), C('since', 'Ingreso', 'date', { hide: 900 }), C('state', 'Estado', 'badge', { tones: EMP })],
  gen: (i, r) => {
    const n = i < PEOPLE.length ? PEOPLE[i] : person(r);
    return { id: `EM-${100 + i}`, name: u(n, mailOf(n)), role: r.pick(ROLES), team: r.pick(TEAMS), city: r.pick(CITIES.slice(0, 6)), since: daysAgo(r.int(30, 2400)), state: r.chance(0.8) ? 'Activo' : r.pick(Object.keys(EMP)), salary: r.int(18, 90) * 100 };
  },
  card: row => `<sami-avatar name="${row.name.name}" size="48" decorative></sami-avatar><strong>${row.name.name}</strong><span class="sami-text-muted">${row.role} · ${row.team}</span>`,
  tabs: row => [
    { value: 'job', label: 'Empleo', html: P('Datos de empleo', `<dl class="sami-dl sami-mb-5"><dt>Sueldo bruto</dt><dd>${usd(row.salary)} / mes</dd><dt>Jornada</dt><dd>Tiempo completo · 40 h</dd><dt>Contrato</dt><dd>Indefinido</dd><dt>Jefe directo</dt><dd>${PEOPLE[row._i % PEOPLE.length]}</dd></dl>`) },
    { value: 'time', label: 'Vacaciones', html: P('Saldo de vacaciones', `${prog('Días usados', 40, 'accent', '12 de 30 días')}<p class="sami-mt-4"><a href="#/personas/ausencias">Ver solicitudes de ausencia</a></p>`) },
  ],
  related: row => [{ label: 'Boleta', text: 'Última boleta de pago', href: detailHref('payslips', rowsOf('payslips')[row._i % 20].id), icon: 'receipt' }, { label: 'Horas', text: 'Parte de horas', href: detailHref('timesheets', rowsOf('timesheets')[row._i % 20].id), icon: 'clock' }],
  ownerRole: 'Jefe directo',
});

const LEAVE = T('Pendiente:warning', 'Aprobada:success', 'Rechazada:danger', 'Disfrutada:neutral');
entity({
  id: 'timeoff', group: 'Personas', title: 'Ausencias', one: 'ausencia', oneCap: 'Ausencia', prefix: 'AU', icon: 'sun',
  list: '#/personas/ausencias', detail: '#/personas/ausencia', newLabel: 'Pedir ausencia',
  desc: 'Vacaciones, permisos y licencias con su aprobación.',
  status: 'state',
  cols: [C('who', 'Persona', 'text', { rel: 'employees', form: 'select', opts: PEOPLE, req: true }), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Vacaciones', 'Permiso personal', 'Licencia médica', 'Día libre'] }), C('from', 'Desde', 'date'), C('days', 'Días', 'number'), C('state', 'Estado', 'badge', { tones: LEAVE })],
  titleOf: row => `${row.kind} de ${row.who}`,
  gen: (i, r) => ({ id: `AU-${300 + i}`, who: r.pick(PEOPLE), kind: r.pick(['Vacaciones', 'Permiso personal', 'Licencia médica', 'Día libre']), from: daysAgo(-r.int(-10, 60)), days: r.int(1, 15), state: r.pick(Object.keys(LEAVE)) }),
  primary: { label: 'Aprobar', icon: 'check', run: row => { row.state = 'Aprobada'; ok('Ausencia aprobada', `${row.who} · ${row.days} días`); } },
  charts: rows => [{ title: 'Días por tipo', type: 'donut', label: 'Días de ausencia por tipo', height: 220, span: 12, data: { labels: ['Vacaciones', 'Permiso personal', 'Licencia médica', 'Día libre'], series: [{ name: 'Días', values: ['Vacaciones', 'Permiso personal', 'Licencia médica', 'Día libre'].map(k => rows.filter(x => x.kind === k).reduce((a, x) => a + x.days, 0)) }] } }],
});

const TS = T('Abierto:neutral', 'Enviado:info', 'Aprobado:success', 'Devuelto:warning');
entity({
  id: 'timesheets', group: 'Personas', title: 'Partes de horas', one: 'parte de horas', oneCap: 'Parte de horas', prefix: 'PH', icon: 'clock',
  list: '#/personas/horas', detail: '#/personas/parte-horas', newLabel: 'Nuevo parte',
  desc: 'Horas trabajadas por semana y proyecto, listas para aprobar.',
  status: 'state',
  cols: [C('who', 'Persona', 'text', { rel: 'employees', form: 'select', opts: PEOPLE, req: true }), C('week', 'Semana', 'text'), C('hours', 'Horas', 'number'), C('billable', 'Facturables', 'percent', { hide: 900 }), C('state', 'Estado', 'badge', { tones: TS })],
  titleOf: row => `Horas de ${row.who} · ${row.week}`,
  gen: (i, r) => ({ id: `PH-${900 + i}`, who: r.pick(PEOPLE), week: `Semana ${50 - (i % 6)}`, hours: r.int(28, 48), billable: r.int(40, 95), state: r.pick(Object.keys(TS)) }),
  lines: row => ({ title: 'Horas por día', columns: [{ key: 'day', label: 'Día' }, { key: 'project', label: 'Proyecto' }, { key: 'hours', label: 'Horas', type: 'number' }], rows: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map((d, k) => ({ id: k, day: d, project: ['Portal clientes', 'App móvil', 'Migración'][k % 3], hours: Math.round(row.hours / 5) })), total: [['Total', `${row.hours} h`, true]] }),
  primary: { label: 'Aprobar horas', icon: 'check', run: row => { row.state = 'Aprobado'; ok('Horas aprobadas', `${row.who} · ${row.hours} h`); } },
});

const PAY = T('Borrador:neutral', 'Calculada:info', 'Pagada:success');
entity({
  id: 'payslips', group: 'Personas', title: 'Planilla', one: 'boleta', oneCap: 'Boleta', prefix: 'BP', icon: 'receipt',
  list: '#/personas/planilla', detail: '#/personas/boleta', noCreate: true,
  desc: 'Boletas de pago del mes: bruto, descuentos y neto por persona.',
  status: 'state', listHeading: 'Boletas de diciembre',
  cols: [C('who', 'Persona', 'text', { rel: 'employees' }), C('gross', 'Bruto', 'currency'), C('deductions', 'Descuentos', 'currency', { hide: 900 }), C('net', 'Neto', 'currency'), C('state', 'Estado', 'badge', { tones: PAY })],
  titleOf: row => `Boleta de ${row.who}`,
  gen: (i, r) => {
    const g = r.int(18, 90) * 100;
    return { id: `BP-${12000 + i}`, who: i < PEOPLE.length ? PEOPLE[i] : person(r), gross: g, deductions: Math.round(g * 0.17), net: Math.round(g * 0.83), state: r.pick(Object.keys(PAY)) };
  },
  lines: row => ({ title: 'Conceptos', columns: [{ key: 'concept', label: 'Concepto' }, { key: 'amount', label: 'Importe', type: 'currency' }], rows: [{ id: 1, concept: 'Sueldo básico', amount: row.gross }, { id: 2, concept: 'Aporte a pensiones (13 %)', amount: -Math.round(row.gross * 0.13) }, { id: 3, concept: 'Impuesto a la renta', amount: -Math.round(row.gross * 0.04) }], total: [['Neto a pagar', usd(row.net), true]] }),
  primary: { label: 'Descargar PDF', icon: 'download', run: row => ok('Boleta lista', `${row.who} · PDF`) },
});

const CAND = T('Nuevo:info', 'Entrevista:accent', 'Prueba técnica:warning', 'Oferta:success', 'Descartado:neutral');
entity({
  id: 'candidates', group: 'Personas', title: 'Candidatos', one: 'candidato', oneCap: 'Candidato', prefix: 'CA', icon: 'user-plus',
  list: '#/personas/candidatos', detail: '#/personas/candidato', newLabel: 'Nuevo candidato',
  desc: 'Personas en proceso de selección, por puesto y etapa.',
  status: 'stage',
  cols: [C('name', 'Candidato', 'user', { req: true }), C('position', 'Puesto', 'text', { rel: 'positions', form: 'select', opts: ROLES }), C('source', 'Fuente', 'text', { form: 'select', opts: ['Portal de empleo', 'Referido', 'LinkedIn', 'Web'], hide: 900 }), C('applied', 'Postuló', 'date', { hide: 1000 }), C('stage', 'Etapa', 'badge', { tones: CAND })],
  gen: (i, r) => {
    const n = person(r);
    return { id: `CA-${700 + i}`, name: u(n, mailOf(n, 'correo.example')), position: r.pick(ROLES.slice(0, 7)), source: r.pick(['Portal de empleo', 'Referido', 'LinkedIn', 'Web']), applied: daysAgo(r.int(1, 40)), stage: r.pick(Object.keys(CAND)), score: r.int(2, 5) };
  },
  extra: row => P('Evaluación', `<sami-rating label="Evaluación de la entrevista" value="${row.score}" show-value id="cd-rate"></sami-rating>`),
  onDetail: (root, row) => root.querySelector('#cd-rate').addEventListener('samiChange', ev => { row.score = ev.detail; ok('Evaluación guardada', `${ev.detail} de 5`); }),
  related: () => [{ label: 'Proceso', text: 'Ver tablero de selección', href: '#/personas/seleccion', icon: 'columns' }],
  primary: { label: 'Pasar a la siguiente etapa', icon: 'arrow-right', run: row => { const ks = Object.keys(CAND); row.stage = ks[Math.min(ks.indexOf(row.stage) + 1, 3)]; ok('Etapa actualizada', `${row.name.name}: ${row.stage}`); } },
});

const POS = T('Abierto:success', 'En pausa:warning', 'Cubierto:neutral');
entity({
  id: 'positions', group: 'Personas', title: 'Puestos', one: 'puesto', oneCap: 'Puesto', prefix: 'PU', icon: 'briefcase', n: 10,
  list: '#/personas/puestos', detail: '#/personas/puesto', newLabel: 'Nuevo puesto',
  desc: 'Roles de la organización y vacantes abiertas.',
  status: 'state',
  cols: [C('name', 'Puesto', 'text', { req: true }), C('team', 'Área', 'text', { form: 'select', opts: TEAMS }), C('people', 'Personas', 'number', { form: false }), C('openings', 'Vacantes', 'number'), C('state', 'Estado', 'badge', { tones: POS })],
  gen: (i, r) => ({ id: `PU-${i + 1}`, name: ROLES[i], team: r.pick(TEAMS), people: r.int(1, 14), openings: r.int(0, 3), state: r.pick(Object.keys(POS)) }),
  extra: () => P('Descripción del puesto', '<sami-rich-text label="Descripción" value="<p>Buscamos a alguien con ganas de aprender, que trabaje bien en equipo y cuide los detalles.</p><ul><li>2+ años de experiencia</li><li>Trabajo híbrido</li></ul>"></sami-rich-text>'),
});

/* ================================================================ TRABAJO */
const PRJ = T('Planificado:info', 'En curso:accent', 'En riesgo:warning', 'Completado:success', 'Pausado:neutral');
entity({
  id: 'projects', group: 'Trabajo', title: 'Proyectos', one: 'proyecto', oneCap: 'Proyecto', prefix: 'PY', icon: 'layers', n: 14,
  list: '#/trabajo/proyectos', detail: '#/trabajo/proyecto', newLabel: 'Nuevo proyecto',
  desc: 'Proyectos con avance, fechas, responsable y presupuesto.',
  status: 'state',
  cols: [C('name', 'Proyecto', 'text', { req: true }), C('client', 'Cliente', 'text', { rel: 'companies', form: 'select', opts: ALL_COMPANIES }), C('progress', 'Avance', 'percent', { form: false }), C('due', 'Entrega', 'date'), C('budget', 'Presupuesto', 'currency', { hide: 900 }), C('state', 'Estado', 'badge', { tones: PRJ }), C('owner', 'Responsable', 'text', { form: 'select', opts: PEOPLE, hide: 1000 })],
  gen: (i, r) => ({ id: `PY-${i + 1}`, name: ['Portal de clientes', 'App móvil 2.0', 'Migración a la nube', 'Rediseño de la web', 'Integración contable', 'Programa de lealtad', 'Tienda B2B', 'Automatizar facturas', 'Centro de ayuda', 'Panel de métricas', 'Onboarding guiado', 'API pública', 'Pagos recurrentes', 'Chat de soporte'][i], client: r.pick(ALL_COMPANIES), progress: r.int(5, 100), due: daysAgo(-r.int(-5, 120)), budget: r.int(20, 300) * 1000, state: r.pick(Object.keys(PRJ)), owner: r.pick(PEOPLE) }),
  card: row => `<strong>${row.name}</strong><span class="sami-text-muted">${row.client}</span>${prog('Avance', row.progress)}`,
  side: row => P('Avance', `${prog('Avance del proyecto', row.progress, row.state === 'En riesgo' ? 'warning' : 'accent')}<sami-avatar-group class="sami-mt-4" label="Equipo" max="4" items="${j(PEOPLE.slice(row._i % 3, (row._i % 3) + 5).map(n => ({ name: n })))}"></sami-avatar-group>`),
  tabs: row => [{ value: 'tasks', label: 'Tareas', html: lg('Tareas del proyecto', rowsOf('tasks').filter(t => t.project === row.name).slice(0, 8).map(t => ({ id: t.id, label: t.name, description: `${t.state} · ${t.assignee}`, href: detailHref('tasks', t.id), icon: t.state === 'Hecha' ? 'check-circle' : 'clock' })), 'action') }],
  extra: row => P('Hitos', `<sami-stepper label="Hitos de ${row.name}" current="${Math.min(3, Math.floor(row.progress / 25))}" steps="${j([{ label: 'Descubrimiento' }, { label: 'Diseño' }, { label: 'Desarrollo' }, { label: 'Lanzamiento' }])}"></sami-stepper>`),
  related: () => [{ label: 'Tablero', text: 'Ver tablero del proyecto', href: '#/trabajo/tablero', icon: 'columns' }],
});

const TASK = T('Por hacer:neutral', 'En curso:accent', 'En revisión:warning', 'Hecha:success');
entity({
  id: 'tasks', group: 'Trabajo', title: 'Tareas', one: 'tarea', oneCap: 'Tarea', prefix: 'TK', icon: 'check-check', n: 48,
  list: '#/trabajo/tareas', detail: '#/trabajo/tarea', newLabel: 'Nueva tarea',
  desc: 'Todas las tareas de los proyectos, con prioridad, responsable y fecha.',
  status: 'state',
  cols: [C('name', 'Tarea', 'text', { req: true }), C('project', 'Proyecto', 'text', { rel: 'projects' }), C('assignee', 'Asignada a', 'text', { form: 'select', opts: PEOPLE }), C('priority', 'Prioridad', 'badge', { tones: T('Alta:danger', 'Media:warning', 'Baja:neutral'), hide: 900 }), C('due', 'Vence', 'date'), C('state', 'Estado', 'badge', { tones: TASK })],
  gen: (i, r) => ({ id: `TK-${1300 + i}`, name: r.pick(['Revisar textos de la home', 'Corregir error de pago', 'Preparar demo', 'Actualizar dependencias', 'Diseñar pantalla de ajustes', 'Escribir pruebas', 'Documentar la API', 'Reunión con el cliente', 'Optimizar imágenes', 'Configurar alertas']), project: rowsOf('projects')[i % 14].name, assignee: r.pick(PEOPLE), priority: r.pick(['Alta', 'Media', 'Baja']), due: daysAgo(-r.int(-6, 30)), state: r.pick(Object.keys(TASK)) }),
  extra: () => P('Subtareas', `<div class="sami-vstack sami-gap-4"><sami-checkbox label="Definir alcance" checked></sami-checkbox><sami-checkbox label="Hacer el cambio"></sami-checkbox><sami-checkbox label="Pedir revisión"></sami-checkbox></div>`),
  primary: { label: 'Marcar hecha', icon: 'check', run: row => { row.state = 'Hecha'; ok('Tarea completada', row.name); } },
});

entity({
  id: 'teams', group: 'Trabajo', title: 'Equipos', one: 'equipo', oneCap: 'Equipo', prefix: 'EQ', icon: 'users', n: 8,
  list: '#/trabajo/equipos', detail: '#/trabajo/equipo', newLabel: 'Nuevo equipo',
  desc: 'Equipos, sus integrantes y la carga de trabajo de cada uno.',
  cols: [C('name', 'Equipo', 'text', { req: true }), C('lead', 'Líder', 'text', { form: 'select', opts: PEOPLE }), C('members', 'Integrantes', 'number', { form: false }), C('open', 'Tareas abiertas', 'number', { form: false }), C('load', 'Carga', 'percent', { form: false })],
  gen: (i, r) => ({ id: `EQ-${i + 1}`, name: TEAMS[i], lead: PEOPLE[i % PEOPLE.length], members: r.int(3, 14), open: r.int(4, 40), load: r.int(40, 110) }),
  card: row => `<strong>${row.name}</strong><span class="sami-text-muted">${row.members} personas · líder ${row.lead}</span>${prog('Carga', row.load, row.load > 95 ? 'danger' : 'accent', `${row.load} %`)}`,
  extra: row => P('Integrantes', lg(`Integrantes de ${row.name}`, PEOPLE.slice(0, Math.min(6, row.members)).map((n, k) => ({ id: `m${k}`, label: n, description: ROLES[k], avatar: n })))),
});

const MEET = T('Programada:info', 'En curso:accent', 'Terminada:neutral', 'Cancelada:danger');
entity({
  id: 'meetings', group: 'Trabajo', title: 'Reuniones', one: 'reunión', oneCap: 'Reunión', prefix: 'RE', icon: 'video',
  list: '#/trabajo/reuniones', detail: '#/trabajo/reunion', newLabel: 'Nueva reunión',
  desc: 'Reuniones con orden del día, asistentes, notas y acuerdos.',
  status: 'state',
  cols: [C('name', 'Reunión', 'text', { req: true }), C('when', 'Fecha y hora', 'date'), C('duration', 'Duración (min)', 'number', { hide: 900 }), C('host', 'Organiza', 'text', { form: 'select', opts: PEOPLE }), C('state', 'Estado', 'badge', { tones: MEET })],
  gen: (i, r) => ({ id: `RE-${200 + i}`, name: r.pick(['Planificación semanal', 'Revisión de diseño', 'Seguimiento con cliente', 'Retrospectiva', 'Comité de producto', 'Uno a uno']), when: hoursAgo(-r.int(-72, 160)), duration: r.pick([15, 30, 45, 60]), host: r.pick(PEOPLE), state: r.pick(Object.keys(MEET)) }),
  extra: () => P('Orden del día y acuerdos', `<sami-accordion label="Orden del día"><sami-accordion-item heading="1. Estado de la semana" open><p>Cada área comparte avances y bloqueos.</p></sami-accordion-item><sami-accordion-item heading="2. Prioridades"><p>Se acordó adelantar la integración de pagos.</p></sami-accordion-item><sami-accordion-item heading="3. Acuerdos"><ul><li>Lucía envía el resumen hoy.</li><li>Próxima revisión el jueves.</li></ul></sami-accordion-item></sami-accordion>`),
  primary: { label: 'Unirse', icon: 'video', run: () => (location.hash = '#/comunicacion/videollamada') },
});

const APR = T('Pendiente:warning', 'Aprobada:success', 'Rechazada:danger');
entity({
  id: 'requests', group: 'Trabajo', title: 'Solicitudes de aprobación', one: 'solicitud', oneCap: 'Solicitud', prefix: 'SA', icon: 'check-circle',
  list: '#/trabajo/solicitudes', detail: '#/trabajo/solicitud', newLabel: 'Nueva solicitud',
  desc: 'Compras, descuentos y accesos que esperan una decisión, con su historial.',
  status: 'state',
  cols: [C('name', 'Solicitud', 'text', { req: true }), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Compra', 'Descuento', 'Viaje', 'Acceso', 'Contratación'] }), C('amount', 'Importe', 'currency', { hide: 900 }), C('by', 'Solicita', 'text', { form: 'select', opts: PEOPLE }), C('state', 'Estado', 'badge', { tones: APR }), C('date', 'Fecha', 'date', { form: false })],
  gen: (i, r) => ({ id: `SA-${800 + i}`, name: r.pick(['Laptop para diseño', 'Descuento 15 % a Delta SAC', 'Viaje a Arequipa', 'Acceso a facturación', 'Nueva analista de datos', 'Licencias de software']), kind: r.pick(['Compra', 'Descuento', 'Viaje', 'Acceso', 'Contratación']), amount: r.int(1, 90) * 100, by: r.pick(PEOPLE), state: r.pick(Object.keys(APR)), date: daysAgo(r.int(0, 15)) }),
  extra: row => P('Flujo de aprobación', `<sami-stepper label="Aprobadores" current="${row.state === 'Pendiente' ? 1 : 3}" steps="${j([{ label: 'Jefe directo', description: 'Aprobado' }, { label: 'Finanzas', description: row.state === 'Pendiente' ? 'Esperando' : row.state }, { label: 'Dirección', description: 'Opcional' }])}"></sami-stepper>`),
  primary: { label: 'Aprobar', icon: 'check', run: row => { row.state = 'Aprobada'; ok('Solicitud aprobada', row.name); } },
  related: () => [{ label: 'Bandeja', text: 'Todas las aprobaciones', href: '#/aprobaciones', icon: 'inbox' }],
});

/* ========================================================= COMUNICACIÓN */
const ANN = T('Borrador:neutral', 'Programado:info', 'Publicado:success');
entity({
  id: 'announcements', group: 'Comunicación', title: 'Anuncios', one: 'anuncio', oneCap: 'Anuncio', prefix: 'AN', icon: 'megaphone', n: 12,
  list: '#/comunicacion/anuncios', detail: '#/comunicacion/anuncio', newLabel: 'Nuevo anuncio',
  desc: 'Comunicados internos para todo el equipo o un área, con lecturas.',
  status: 'state',
  cols: [C('name', 'Título', 'text', { req: true }), C('audience', 'Para', 'text', { form: 'select', opts: ['Todo el equipo', ...TEAMS] }), C('author', 'Autor', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('reads', 'Lecturas', 'percent', { form: false }), C('date', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: ANN })],
  gen: (i, r) => ({ id: `AN-${50 + i}`, name: ['Cierre de oficina el 24', 'Nueva política de viajes', 'Bienvenida a las nuevas personas', 'Resultados del trimestre', 'Simulacro de sismo', 'Encuesta de clima', 'Cambios en el seguro', 'Hackatón interno', 'Mantenimiento del sistema', 'Fiesta de fin de año', 'Horario de verano', 'Nuevo beneficio de salud'][i], audience: r.pick(['Todo el equipo', ...TEAMS]), author: r.pick(PEOPLE), reads: r.int(20, 100), date: daysAgo(i * 3 - 3), state: i < 2 ? 'Programado' : i === 2 ? 'Borrador' : 'Publicado' }),
  extra: row => P('Contenido', `<p>${row.name}. Te contamos lo que cambia y desde cuándo. Si tienes dudas, escribe en el canal #general o responde a este anuncio.</p>${prog('Personas que lo leyeron', row.reads, 'success', `${row.reads} %`)}`),
  primary: { label: 'Publicar ahora', icon: 'send', run: row => { row.state = 'Publicado'; ok('Anuncio publicado', row.name); } },
});

/* ================================================================ ACCESOS */
const AREQ = T('Pendiente:warning', 'Concedido:success', 'Denegado:danger', 'Caducado:neutral');
entity({
  id: 'accessRequests', group: 'Accesos', title: 'Solicitudes de acceso', one: 'solicitud de acceso', oneCap: 'Solicitud de acceso', prefix: 'SQ', icon: 'key',
  list: '#/accesos/solicitudes', detail: '#/accesos/solicitud', newLabel: 'Pedir acceso',
  desc: 'Personas que piden permisos a una app o un dato, con caducidad.',
  status: 'state',
  cols: [C('who', 'Persona', 'text', { form: 'select', opts: PEOPLE, req: true }), C('resource', 'Recurso', 'text', { form: 'select', opts: ['Facturación', 'Panel de finanzas', 'Datos de clientes', 'Producción (lectura)', 'Marketing'] }), C('level', 'Nivel', 'text', { form: 'select', opts: ['Lectura', 'Edición', 'Administración'] }), C('until', 'Hasta', 'date', { hide: 900 }), C('state', 'Estado', 'badge', { tones: AREQ })],
  titleOf: row => `${row.who} → ${row.resource}`,
  gen: (i, r) => ({ id: `SQ-${150 + i}`, who: r.pick(PEOPLE), resource: r.pick(['Facturación', 'Panel de finanzas', 'Datos de clientes', 'Producción (lectura)', 'Marketing']), level: r.pick(['Lectura', 'Edición', 'Administración']), until: daysAgo(-r.int(7, 90)), state: r.pick(Object.keys(AREQ)) }),
  extra: row => P('Motivo', `<p>«Necesito ${row.level.toLowerCase()} en ${row.resource} para el cierre de mes.»</p>`),
  primary: { label: 'Conceder', icon: 'check', run: row => { row.state = 'Concedido'; ok('Acceso concedido', `${row.who} · ${row.resource}`); } },
});

entity({
  id: 'accessActivity', group: 'Accesos', title: 'Actividad de accesos', one: 'evento', oneCap: 'Evento', prefix: 'EV', icon: 'activity', n: 40, noCreate: true,
  list: '#/accesos/actividad', detail: '#/accesos/evento',
  desc: 'Quién cambió qué permiso y cuándo.',
  status: 'kind',
  cols: [C('name', 'Acción', 'text'), C('actor', 'Hecho por', 'text'), C('target', 'Afectado', 'text', { hide: 900 }), C('kind', 'Tipo', 'badge', { tones: T('Concesión:success', 'Revocación:danger', 'Cambio de rol:info', 'Invitación:accent') }), C('date', 'Fecha', 'date')],
  gen: (i, r) => {
    const k = r.pick(['Concesión', 'Revocación', 'Cambio de rol', 'Invitación']);
    return { id: `EV-${9900 - i}`, name: { Concesión: 'Concedió acceso a Facturación', Revocación: 'Quitó acceso de administración', 'Cambio de rol': 'Cambió rol a Editor', Invitación: 'Invitó a una persona' }[k], actor: r.pick(PEOPLE), target: r.pick(PEOPLE), kind: k, date: hoursAgo(i * 5) };
  },
});

const INV = T('Enviada:info', 'Aceptada:success', 'Caducada:neutral', 'Revocada:danger');
entity({
  id: 'invitations', group: 'Accesos', title: 'Invitaciones', one: 'invitación', oneCap: 'Invitación', prefix: 'IN', icon: 'mail',
  list: '#/accesos/invitaciones', detail: '#/accesos/invitacion', newLabel: 'Invitar',
  desc: 'Invitaciones enviadas al espacio de trabajo y su estado.',
  status: 'state',
  cols: [C('email', 'Correo', 'text', { form: 'email', req: true }), C('role', 'Rol', 'text', { rel: 'roles', form: 'select', opts: ['Administrador', 'Editor', 'Lector', 'Facturación'] }), C('by', 'Invitó', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('sent', 'Enviada', 'date', { form: false }), C('state', 'Estado', 'badge', { tones: INV })],
  titleOf: row => row.email,
  gen: (i, r) => ({ id: `IN-${60 + i}`, email: mailOf(`${r.pick(FIRST)} ${r.pick(LAST)}`), role: r.pick(['Administrador', 'Editor', 'Lector', 'Facturación']), by: r.pick(PEOPLE), sent: daysAgo(r.int(0, 20)), state: r.pick(Object.keys(INV)) }),
  primary: { label: 'Reenviar', icon: 'send', run: row => ok('Invitación reenviada', row.email) },
});

const PERMS = ['Ver informes', 'Editar informes', 'Gestionar facturación', 'Invitar personas', 'Cambiar ajustes', 'Exportar datos'];
entity({
  id: 'roles', group: 'Accesos', title: 'Roles', one: 'rol', oneCap: 'Rol', prefix: 'RL', icon: 'shield', n: 5,
  list: '#/accesos/roles', detail: '#/accesos/rol', newLabel: 'Nuevo rol',
  desc: 'Qué puede hacer cada rol. Cambia un permiso y se aplica a todas sus personas.',
  cols: [C('name', 'Rol', 'text', { req: true }), C('people', 'Personas', 'number', { form: false }), C('perms', 'Permisos', 'number', { form: false }), C('desc', 'Descripción', 'text', { form: 'textarea', hide: 900 })],
  gen: (i, r) => ({ id: `RL-${i + 1}`, name: ['Propietario', 'Administrador', 'Editor', 'Lector', 'Facturación'][i], people: [1, 3, 12, 30, 2][i], perms: [6, 5, 2, 1, 2][i], desc: ['Control total', 'Todo menos borrar el espacio', 'Crea y edita contenido', 'Solo lectura', 'Facturas y pagos'][i] }),
  extra: row => P('Permisos', `<div class="sami-vstack sami-gap-4">${PERMS.map((p, k) => `<sami-switch label="${p}" ${k < row.perms ? 'checked' : ''} data-perm="${k}"></sami-switch>`).join('')}</div>`),
  onDetail: (root, row) => root.querySelectorAll('[data-perm]').forEach(s => s.addEventListener('samiChange', ev => ok(ev.detail ? 'Permiso concedido' : 'Permiso retirado', `${row.name}: ${PERMS[s.dataset.perm]}`))),
  related: () => [{ label: 'Matriz', text: 'Ver todos los permisos', href: '#/accesos/permisos', icon: 'table' }],
});

const SIGN = T('Correcto:success', 'Fallido:danger', 'Bloqueado:warning');
entity({
  id: 'signins', group: 'Accesos', title: 'Inicios de sesión', one: 'inicio de sesión', oneCap: 'Inicio de sesión', prefix: 'IS', icon: 'log-in', n: 40, noCreate: true,
  list: '#/accesos/inicios-sesion', detail: '#/accesos/inicio-sesion',
  desc: 'Historial de inicios de sesión con dispositivo, lugar y resultado.',
  status: 'result',
  cols: [C('who', 'Persona', 'text'), C('device', 'Dispositivo', 'text', { hide: 900 }), C('place', 'Lugar', 'text', { hide: 1000 }), C('result', 'Resultado', 'badge', { tones: SIGN }), C('date', 'Fecha', 'date')],
  titleOf: row => `Sesión de ${row.who}`,
  gen: (i, r) => ({ id: `IS-${50000 - i}`, who: r.pick(PEOPLE), device: r.pick(['Chrome · Windows', 'Safari · iPhone', 'Firefox · Ubuntu', 'App Android']), place: `${r.pick(CITIES)} · 190.${r.int(10, 250)}.${r.int(0, 255)}.${r.int(1, 254)}`, result: r.chance(0.82) ? 'Correcto' : r.pick(['Fallido', 'Bloqueado']), date: hoursAgo(i * 3) }),
  primary: { label: 'Cerrar esa sesión', icon: 'log-out', run: row => ok('Sesión cerrada', `${row.who} · ${row.device}`) },
});

const USR = T('Activo:success', 'Invitado:info', 'Suspendido:danger');
entity({
  id: 'users', group: 'Accesos', title: 'Usuarios', one: 'usuario', oneCap: 'Usuario', prefix: 'US', icon: 'user', n: 30,
  list: '#/accesos/usuarios', detail: '#/accesos/usuario', newLabel: 'Nuevo usuario',
  desc: 'Cuentas del espacio de trabajo con su rol, 2FA y último acceso.',
  status: 'state',
  cols: [C('name', 'Usuario', 'user', { req: true }), C('role', 'Rol', 'text', { rel: 'roles', form: 'select', opts: ['Administrador', 'Editor', 'Lector', 'Facturación'] }), C('mfa', '2FA', 'text', { form: 'select', opts: ['Activado', 'Desactivado'], hide: 900 }), C('last', 'Último acceso', 'date'), C('state', 'Estado', 'badge', { tones: USR })],
  gen: (i, r) => {
    const n = i < PEOPLE.length ? PEOPLE[i] : person(r);
    return { id: `US-${i + 1}`, name: u(n, mailOf(n)), role: i === 0 ? 'Administrador' : r.pick(['Editor', 'Lector', 'Facturación', 'Editor']), mfa: r.chance(0.7) ? 'Activado' : 'Desactivado', last: hoursAgo(r.int(1, 400)), state: r.chance(0.85) ? 'Activo' : r.pick(['Invitado', 'Suspendido']) };
  },
  side: row => P('Seguridad', row.mfa === 'Activado' ? '<sami-badge tone="success" dot>2FA activado</sami-badge>' : '<sami-alert tone="warning" heading="Sin 2FA">Pídele que active la verificación en dos pasos.</sami-alert>'),
  related: row => [{ label: 'Sesiones', text: 'Inicios de sesión', href: '#/accesos/inicios-sesion', icon: 'log-in' }, { label: 'Rol', text: row.role, href: detailHref('roles', (rowsOf('roles').find(x => x.name === row.role) || rowsOf('roles')[0]).id), icon: 'shield' }],
  primary: { label: 'Suspender', icon: 'lock', run: row => { row.state = 'Suspendido'; ok('Usuario suspendido', row.name.name); } },
});

/* ================================================================ SISTEMA */
entity({
  id: 'audit', group: 'Sistema', title: 'Auditoría', one: 'registro', oneCap: 'Registro', prefix: 'AD', icon: 'history', n: 48, noCreate: true,
  list: '#/sistema/auditoria', detail: '#/sistema/registro-auditoria',
  desc: 'Registro inalterable de cambios: quién, qué, cuándo y desde dónde.',
  status: 'severity', search: 'Buscar acción, persona u objeto',
  cols: [C('name', 'Acción', 'text'), C('actor', 'Persona', 'text'), C('object', 'Objeto', 'text', { hide: 900 }), C('severity', 'Nivel', 'badge', { tones: T('Info:info', 'Aviso:warning', 'Crítico:danger') }), C('date', 'Fecha', 'date')],
  titleOf: row => `${row.name} · ${row.id}`,
  gen: (i, r) => ({ id: `AD-${77000 - i}`, name: r.pick(['Actualizó una factura', 'Exportó clientes', 'Cambió la contraseña', 'Eliminó un producto', 'Modificó ajustes de pago', 'Creó una clave API']), actor: r.pick(PEOPLE), object: r.pick(['FAC-2041', 'Clientes (CSV)', 'Cuenta', 'Producto 118', 'Pasarela', 'Clave sk_live_…9f2']), severity: r.chance(0.7) ? 'Info' : r.pick(['Aviso', 'Crítico']), date: hoursAgo(i * 2) }),
  extra: row => P('Cambio', `<pre class="sami-pre"><code>{
  "accion": "${row.name}",
  "objeto": "${row.object}",
  "antes": { "estado": "Borrador" },
  "despues": { "estado": "Enviada" }
}</code></pre>`),
});

const JOB = T('En cola:neutral', 'Ejecutando:info', 'Completado:success', 'Fallido:danger');
entity({
  id: 'jobs', group: 'Sistema', title: 'Tareas en segundo plano', one: 'tarea', oneCap: 'Tarea', prefix: 'JB', icon: 'refresh', n: 30, noCreate: true,
  list: '#/sistema/tareas', detail: '#/sistema/tarea',
  desc: 'Procesos automáticos: envíos, importaciones, informes y limpiezas.',
  status: 'state',
  cols: [C('name', 'Tarea', 'text'), C('queue', 'Cola', 'text', { hide: 900 }), C('duration', 'Duración (s)', 'number'), C('state', 'Estado', 'badge', { tones: JOB }), C('date', 'Inicio', 'date')],
  gen: (i, r) => ({ id: `JB-${4000 - i}`, name: r.pick(['Enviar boletín', 'Importar productos', 'Generar informe mensual', 'Limpiar sesiones', 'Sincronizar inventario', 'Calcular comisiones']), queue: r.pick(['default', 'correo', 'informes']), duration: r.int(1, 900), state: i < 2 ? 'Ejecutando' : r.chance(0.85) ? 'Completado' : 'Fallido', date: hoursAgo(i * 1.5) }),
  primary: { label: 'Reintentar', icon: 'refresh', run: row => { row.state = 'En cola'; ok('Tarea en cola', row.name); } },
  extra: row => P('Registro', `<pre class="sami-pre"><code>[info] ${row.name}: inicio
[info] 1.240 elementos procesados
${row.state === 'Fallido' ? '[error] Tiempo de espera agotado tras 30 s' : '[info] terminado sin errores'}</code></pre>`),
});

const BAK = T('Correcta:success', 'En curso:info', 'Fallida:danger');
entity({
  id: 'backups', group: 'Sistema', title: 'Copias de seguridad', one: 'copia', oneCap: 'Copia', prefix: 'BK', icon: 'database', n: 20,
  list: '#/sistema/copias', detail: '#/sistema/copia', newLabel: 'Crear copia ahora',
  desc: 'Copias automáticas diarias con retención de 30 días.',
  status: 'state',
  cols: [C('name', 'Copia', 'text', { req: true }), C('size', 'Tamaño (GB)', 'number'), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Automática', 'Manual'] }), C('state', 'Estado', 'badge', { tones: BAK }), C('date', 'Fecha', 'date', { form: false })],
  gen: (i, r) => ({ id: `BK-${300 - i}`, name: `Copia ${new Date(Date.now() - i * 864e5).toLocaleDateString('es')}`, size: r.int(12, 48), kind: i % 7 === 3 ? 'Manual' : 'Automática', state: i === 0 ? 'En curso' : r.chance(0.94) ? 'Correcta' : 'Fallida', date: daysAgo(i) }),
  primary: { label: 'Restaurar', icon: 'undo', run: async row => { const y = await window.sami.confirm({ title: `¿Restaurar ${row.name}?`, message: 'Los cambios posteriores se perderán.', confirmLabel: 'Restaurar', tone: 'danger' }); if (y) ok('Restauración iniciada', row.name); } },
});

const CONN = T('Conectado:success', 'Con errores:warning', 'Desconectado:neutral');
entity({
  id: 'connections', group: 'Sistema', title: 'Conexiones', one: 'conexión', oneCap: 'Conexión', prefix: 'CX', icon: 'link', n: 10,
  list: '#/sistema/conexiones', detail: '#/sistema/conexion', newLabel: 'Nueva conexión',
  desc: 'Integraciones con otras herramientas: estado, última sincronización y errores.',
  status: 'state',
  cols: [C('name', 'Servicio', 'text', { req: true }), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Contabilidad', 'Correo', 'Almacenamiento', 'Mensajería', 'Pagos'] }), C('synced', 'Última sincronización', 'date', { form: false }), C('state', 'Estado', 'badge', { tones: CONN })],
  gen: (i, r) => ({ id: `CX-${i + 1}`, name: ['Contabilidad Norte', 'Correo transaccional', 'Almacén de archivos', 'Mensajería interna', 'Pasarela SAMI Pay', 'Hoja de cálculo', 'Calendario', 'CRM externo', 'Webhooks', 'Analítica web'][i], kind: r.pick(['Contabilidad', 'Correo', 'Almacenamiento', 'Mensajería', 'Pagos']), synced: hoursAgo(r.int(0, 30)), state: r.chance(0.75) ? 'Conectado' : r.pick(['Con errores', 'Desconectado']) }),
  side: row => P('Sincronización', `<sami-switch label="Sincronizar automáticamente" ${row.state === 'Conectado' ? 'checked' : ''}></sami-switch>`),
  primary: { label: 'Sincronizar ahora', icon: 'refresh', run: row => { row.state = 'Conectado'; ok('Sincronizado', row.name); } },
});

entity({
  id: 'events', group: 'Sistema', title: 'Registro de eventos', one: 'evento', oneCap: 'Evento', prefix: 'LG', icon: 'list', n: 48, noCreate: true,
  list: '#/sistema/eventos', detail: '#/sistema/evento',
  desc: 'Eventos técnicos de la plataforma, filtrables por nivel y servicio.',
  status: 'level',
  cols: [C('name', 'Mensaje', 'text'), C('service', 'Servicio', 'text', { hide: 900 }), C('level', 'Nivel', 'badge', { tones: T('debug:neutral', 'info:info', 'warn:warning', 'error:danger') }), C('date', 'Fecha', 'date')],
  titleOf: row => row.id,
  gen: (i, r) => {
    const l = r.pick(['info', 'info', 'info', 'debug', 'warn', 'error']);
    return { id: `LG-${880000 - i * 17}`, name: { info: 'Petición atendida en 84 ms', debug: 'Caché renovada', warn: 'Uso de memoria al 82 %', error: 'Fallo al conectar con la base de datos' }[l], service: r.pick(['api', 'web', 'pagos', 'correo', 'colas']), level: l, date: hoursAgo(i * 0.4) };
  },
});

const ERR = T('Nuevo:danger', 'Asignado:warning', 'Resuelto:success', 'Ignorado:neutral');
entity({
  id: 'errors', group: 'Sistema', title: 'Errores', one: 'error', oneCap: 'Error', prefix: 'ER', icon: 'alert-triangle', n: 18, noCreate: true,
  list: '#/sistema/errores', detail: '#/sistema/error',
  desc: 'Errores agrupados con su frecuencia, personas afectadas y traza.',
  status: 'state',
  cols: [C('name', 'Error', 'text'), C('count', 'Veces', 'number'), C('users', 'Personas afectadas', 'number', { hide: 900 }), C('state', 'Estado', 'badge', { tones: ERR }), C('date', 'Último', 'date')],
  gen: (i, r) => ({ id: `ER-${i + 1}`, name: r.pick(["TypeError: no se puede leer 'total'", 'Tiempo de espera en /api/pagos', 'Fallo al subir imagen (413)', 'Sesión caducada durante el pago', 'Error 500 en exportación CSV']), count: r.int(1, 900), users: r.int(1, 140), state: r.pick(Object.keys(ERR)), date: hoursAgo(r.int(0, 72)) }),
  extra: row => `${P('Veces por día', ch('bar', `Ocurrencias de ${row.id}`, { labels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], series: [{ name: 'Veces', values: [3, 5, 2, 8, 12, 4, 6].map(x => Math.round((x * row.count) / 40)) }] }, { height: 180 }))}${P('Traza', `<pre class="sami-pre"><code>${row.name}
  at calcularTotal (carrito.js:118:14)
  at confirmarPago (pago.js:42:9)
  at HTMLButtonElement.onclick (checkout:1:1)</code></pre>`)}`,
  primary: { label: 'Marcar resuelto', icon: 'check', run: row => { row.state = 'Resuelto'; ok('Error resuelto', row.id); } },
});

const MNT = T('Programado:info', 'En curso:warning', 'Completado:success');
entity({
  id: 'maintenance', group: 'Sistema', title: 'Ventanas de mantenimiento', one: 'mantenimiento', oneCap: 'Mantenimiento', prefix: 'MT', icon: 'wrench', n: 8,
  list: '#/sistema/mantenimientos', detail: '#/sistema/mantenimiento', newLabel: 'Programar mantenimiento',
  desc: 'Paradas planificadas y a quién afectan. Se avisa a los clientes 48 h antes.',
  status: 'state',
  cols: [C('name', 'Trabajo', 'text', { req: true }), C('start', 'Inicio', 'date'), C('duration', 'Duración (min)', 'number'), C('impact', 'Impacto', 'text', { form: 'select', opts: ['Sin corte', 'Corte parcial', 'Corte total'] }), C('state', 'Estado', 'badge', { tones: MNT })],
  gen: (i, r) => ({ id: `MT-${i + 1}`, name: ['Actualizar base de datos', 'Cambiar certificados', 'Mover servidores', 'Actualizar pasarela', 'Optimizar índices', 'Renovar balanceador', 'Parche de seguridad', 'Migrar archivos'][i], start: daysAgo(-(i * 6 - 10)), duration: r.pick([15, 30, 60, 120]), impact: r.pick(['Sin corte', 'Corte parcial', 'Corte total']), state: i < 2 ? 'Completado' : i === 2 ? 'En curso' : 'Programado' }),
  related: () => [{ label: 'Estado', text: 'Página de estado', href: '#/sistema/estado', icon: 'activity' }],
});

/* ===================================================================== IA */
const RUN = T('Completada:success', 'En curso:info', 'Requiere revisión:warning', 'Fallida:danger');
entity({
  id: 'agentRuns', group: 'IA', title: 'Actividad de agentes', one: 'ejecución', oneCap: 'Ejecución', prefix: 'EJ', icon: 'bot', n: 40, noCreate: true,
  list: '#/ia/actividad', detail: '#/ia/ejecucion',
  desc: 'Lo que hicieron los agentes: pasos, herramientas usadas, coste y resultado.',
  status: 'state',
  cols: [C('name', 'Tarea', 'text'), C('agent', 'Agente', 'text', { rel: 'agents' }), C('steps', 'Pasos', 'number', { hide: 900 }), C('cost', 'Coste', 'currency', { hide: 1000 }), C('state', 'Estado', 'badge', { tones: RUN }), C('date', 'Fecha', 'date')],
  gen: (i, r) => ({ id: `EJ-${12000 - i}`, name: r.pick(['Responder ticket de envío', 'Clasificar correos', 'Resumir reunión', 'Preparar borrador de propuesta', 'Conciliar pagos del día', 'Actualizar fichas de producto']), agent: r.pick(['Asistente de soporte', 'Clasificador de correo', 'Redactor comercial', 'Conciliador']), steps: r.int(2, 14), cost: r.money(0.01, 0.9), state: i < 2 ? 'En curso' : r.pick(Object.keys(RUN)), date: hoursAgo(i * 1.2) }),
  timeline: row => [{ title: 'Recibió la tarea', description: row.name, icon: 'inbox' }, { title: 'Buscó en la base de conocimiento', description: '3 artículos relevantes', icon: 'search' }, { title: 'Usó la herramienta «Consultar pedido»', description: 'PED-10482 · Enviado', icon: 'package' }, { title: 'Redactó la respuesta', description: '182 palabras', icon: 'pencil' }, { title: row.state, icon: row.state === 'Fallida' ? 'x-circle' : 'check', tone: RUN[row.state] }],
  related: () => [{ label: 'Revisión', text: 'Cola de revisión', href: '#/ia/revisiones', icon: 'check-circle' }],
});

const RND = T('En cola:neutral', 'Generando:info', 'Lista:success', 'Error:danger');
entity({
  id: 'renders', group: 'IA', title: 'Cola de generación', one: 'trabajo', oneCap: 'Trabajo', prefix: 'GN', icon: 'layers', n: 20, noCreate: true,
  list: '#/ia/cola', detail: '#/ia/trabajo',
  desc: 'Imágenes, vídeos y audios en proceso, con su posición y tiempo estimado.',
  status: 'state',
  cols: [C('name', 'Petición', 'text'), C('kind', 'Tipo', 'text'), C('progress', 'Avance', 'percent'), C('by', 'Pedido por', 'text', { hide: 900 }), C('state', 'Estado', 'badge', { tones: RND })],
  gen: (i, r) => ({ id: `GN-${500 + i}`, name: r.pick(['Foto de producto sobre mármol', 'Vídeo corto de bienvenida', 'Locución para anuncio', 'Banner navideño', 'Ilustración para el blog']), kind: r.pick(['Imagen', 'Vídeo', 'Audio']), progress: i < 3 ? r.int(10, 90) : i < 6 ? 0 : 100, by: r.pick(PEOPLE), state: i < 3 ? 'Generando' : i < 6 ? 'En cola' : r.chance(0.9) ? 'Lista' : 'Error' }),
  side: row => P('Avance', prog('Avance de la generación', row.progress, row.state === 'Error' ? 'danger' : 'accent')),
});

const AG = T('Activo:success', 'En pruebas:info', 'Pausado:neutral');
entity({
  id: 'agents', group: 'IA', title: 'Agentes', one: 'agente', oneCap: 'Agente', prefix: 'AGT', icon: 'bot', n: 6,
  list: '#/ia/agentes', detail: '#/ia/agente', newLabel: 'Nuevo agente',
  desc: 'Asistentes que trabajan solos con instrucciones, herramientas y límites.',
  status: 'state',
  cols: [C('name', 'Agente', 'text', { req: true }), C('model', 'Modelo', 'text', { rel: 'models', form: 'select', opts: ['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión'] }), C('runs', 'Ejecuciones (30 d)', 'number', { form: false }), C('success', 'Éxito', 'percent', { form: false }), C('state', 'Estado', 'badge', { tones: AG })],
  gen: (i, r) => ({ id: `AGT-${i + 1}`, name: ['Asistente de soporte', 'Clasificador de correo', 'Redactor comercial', 'Conciliador', 'Recepcionista telefónico', 'Investigador de mercado'][i], model: r.pick(['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión']), runs: r.int(80, 4000), success: r.int(78, 99), state: r.pick(Object.keys(AG)) }),
  card: row => `<sami-icon name="bot" size="28"></sami-icon><strong>${row.name}</strong><span class="sami-text-muted">${row.model} · ${nf(row.runs)} ejecuciones</span>`,
  extra: row => P('Instrucciones', `<sami-textarea label="Instrucciones del agente" rows="4" auto-resize value="Eres ${row.name.toLowerCase()} de Norte Labs. Responde en español, con tono cercano y breve. Si no sabes algo, deriva a una persona."></sami-textarea><div class="sami-mt-4">${['Buscar en la base de conocimiento', 'Consultar pedidos', 'Crear tickets', 'Enviar correos'].map((t, k) => `<sami-switch label="${t}" ${k < 3 ? 'checked' : ''}></sami-switch>`).join('')}</div>`),
  related: () => [{ label: 'Constructor', text: 'Abrir en el constructor', href: '#/ia/constructor-agente', icon: 'wand' }, { label: 'Actividad', text: 'Ver ejecuciones', href: '#/ia/actividad', icon: 'activity' }],
});

const REV = T('Pendiente:warning', 'Aprobada:success', 'Corregida:info', 'Descartada:neutral');
entity({
  id: 'aiReviews', group: 'IA', title: 'Cola de revisión', one: 'revisión', oneCap: 'Revisión', prefix: 'RV', icon: 'check-circle', n: 24, noCreate: true,
  list: '#/ia/revisiones', detail: '#/ia/revision',
  desc: 'Respuestas de agentes que necesitan visto bueno humano antes de salir.',
  status: 'state',
  cols: [C('name', 'Borrador', 'text'), C('agent', 'Agente', 'text', { rel: 'agents' }), C('confidence', 'Confianza', 'percent'), C('state', 'Estado', 'badge', { tones: REV }), C('date', 'Fecha', 'date')],
  gen: (i, r) => ({ id: `RV-${900 + i}`, name: r.pick(['Respuesta a reclamo de envío', 'Propuesta para Delta SAC', 'Reembolso de US$ 89', 'Correo de renovación', 'Aviso de precio nuevo']), agent: r.pick(['Asistente de soporte', 'Redactor comercial', 'Conciliador']), confidence: r.int(55, 97), state: i < 10 ? 'Pendiente' : r.pick(Object.keys(REV)), date: hoursAgo(i * 2) }),
  extra: row => P('Borrador propuesto', `<sami-textarea id="rv-text" label="Texto que se enviará" rows="5" auto-resize value="Hola, gracias por escribirnos. Revisamos tu caso (${row.name.toLowerCase()}) y ya lo resolvimos. Si necesitas algo más, responde a este correo."></sami-textarea>`),
  primary: { label: 'Aprobar y enviar', icon: 'send', run: row => { row.state = 'Aprobada'; ok('Aprobado y enviado', row.name); } },
});

const WF = T('Activo:success', 'Borrador:neutral', 'Con errores:danger');
entity({
  id: 'workflows', group: 'IA', title: 'Flujos', one: 'flujo', oneCap: 'Flujo', prefix: 'FL', icon: 'workflow', n: 9,
  list: '#/ia/flujos', detail: '#/ia/flujo', newLabel: 'Nuevo flujo',
  desc: 'Automatizaciones: cuando pasa algo, la IA y otras herramientas hacen pasos en orden.',
  status: 'state',
  cols: [C('name', 'Flujo', 'text', { req: true }), C('trigger', 'Disparador', 'text', { form: 'select', opts: ['Nuevo ticket', 'Pedido pagado', 'Correo recibido', 'Cada día 8:00', 'Formulario enviado'] }), C('runs', 'Ejecuciones', 'number', { form: false }), C('state', 'Estado', 'badge', { tones: WF })],
  gen: (i, r) => ({ id: `FL-${i + 1}`, name: ['Clasificar tickets nuevos', 'Agradecer compras', 'Resumen diario de ventas', 'Etiquetar correos', 'Responder preguntas frecuentes', 'Alertar stock bajo', 'Bienvenida a clientes', 'Encuesta tras soporte', 'Recordatorio de pago'][i], trigger: r.pick(['Nuevo ticket', 'Pedido pagado', 'Correo recibido', 'Cada día 8:00', 'Formulario enviado']), runs: r.int(10, 9000), state: r.pick(Object.keys(WF)) }),
  extra: row => P('Pasos', `<sami-timeline compact items="${j([{ title: `Cuando: ${row.trigger}`, icon: 'zap', tone: 'accent' }, { title: 'La IA lee y clasifica', icon: 'bot' }, { title: 'Si es urgente → avisar a Soporte', icon: 'filter', tone: 'warning' }, { title: 'Enviar respuesta o crear tarea', icon: 'send', tone: 'success' }])}"></sami-timeline>`),
  related: () => [{ label: 'Constructor', text: 'Editar en el constructor', href: '#/ia/constructor-flujo', icon: 'workflow' }],
});

const CALL = T('Atendida:success', 'Derivada:info', 'Perdida:danger', 'Buzón:neutral');
entity({
  id: 'calls', group: 'IA', title: 'Llamadas de recepción', one: 'llamada', oneCap: 'Llamada', prefix: 'LL', icon: 'phone', n: 30, noCreate: true,
  list: '#/ia/llamadas', detail: '#/ia/llamada',
  desc: 'Llamadas atendidas por la recepcionista virtual: motivo, duración y resultado.',
  status: 'state',
  cols: [C('caller', 'Llamante', 'text'), C('reason', 'Motivo', 'text'), C('duration', 'Duración (s)', 'number', { hide: 900 }), C('state', 'Resultado', 'badge', { tones: CALL }), C('date', 'Fecha', 'date')],
  titleOf: row => `Llamada de ${row.caller}`,
  gen: (i, r) => ({ id: `LL-${2000 - i}`, caller: r.chance(0.7) ? person(r) : phone(r), reason: r.pick(['Reservar una cita', 'Consultar horario', 'Estado de pedido', 'Hablar con ventas', 'Reclamo']), duration: r.int(20, 420), state: r.pick(Object.keys(CALL)), date: hoursAgo(i * 2.5) }),
  extra: row => P('Transcripción', `<sami-chat heading="Transcripción" me="Recepción" height="280px" composer="false" messages="${j([{ id: '1', author: 'Recepción', text: 'Hola, gracias por llamar a Casa Norte. ¿En qué te ayudo?', time: row.date || new Date().toISOString(), mine: true }, { id: '2', author: row.caller, text: `Quería ${row.reason.toLowerCase()}.`, time: row.date || new Date().toISOString() }, { id: '3', author: 'Recepción', text: 'Claro, lo reviso ahora mismo…', time: row.date || new Date().toISOString(), mine: true }])}"></sami-chat>`),
});

entity({
  id: 'prompts', group: 'IA', title: 'Biblioteca de prompts', one: 'prompt', oneCap: 'Prompt', prefix: 'PM', icon: 'sticky-note', n: 14,
  list: '#/ia/prompts', detail: '#/ia/prompt', newLabel: 'Nuevo prompt',
  desc: 'Instrucciones reutilizables del equipo, con variables y versiones.',
  cols: [C('name', 'Prompt', 'text', { req: true }), C('category', 'Categoría', 'text', { form: 'select', opts: ['Soporte', 'Ventas', 'Marketing', 'Interno'] }), C('uses', 'Usos', 'number', { form: false }), C('author', 'Autor', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('updated', 'Actualizado', 'date', { form: false })],
  gen: (i, r) => ({ id: `PM-${i + 1}`, name: ['Responder reclamo con empatía', 'Resumen de reunión', 'Descripción de producto', 'Correo de seguimiento', 'Post para redes', 'Traducir al inglés', 'Extraer datos de factura', 'Plan de contenidos', 'Respuesta corta de soporte', 'Propuesta comercial', 'Revisión de tono', 'Titulares A/B', 'Preguntas frecuentes', 'Guion de llamada'][i], category: r.pick(['Soporte', 'Ventas', 'Marketing', 'Interno']), uses: r.int(3, 900), author: r.pick(PEOPLE), updated: daysAgo(r.int(0, 60)) }),
  extra: row => P('Texto', `<sami-textarea label="Prompt" rows="5" auto-resize value="Actúa como experto. Tarea: ${row.name.toLowerCase()}. Usa estas variables: {{cliente}}, {{producto}}, {{tono}}. Responde en menos de 150 palabras."></sami-textarea><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-badge tone="neutral">{{cliente}}</sami-badge><sami-badge tone="neutral">{{producto}}</sami-badge><sami-badge tone="neutral">{{tono}}</sami-badge></div>`),
  primary: { label: 'Probar', icon: 'play', run: () => (location.hash = '#/ia/asistente') },
});

const media = (id, title, one, icon, kind, list, detail, names) =>
  entity({
    id, group: 'IA', title, one, oneCap: one[0].toUpperCase() + one.slice(1), prefix: id.slice(0, 2).toUpperCase(), icon, n: 16,
    list, detail, newLabel: 'Generar nuevo',
    desc: `${title} creados con IA por el equipo, con su prompt y licencia de uso interno.`,
    cols: [C('name', 'Nombre', 'text', { req: true }), C('by', 'Creado por', 'text', { form: 'select', opts: PEOPLE }), C('size', kind === 'img' ? 'Resolución' : 'Duración', 'text'), C('date', 'Fecha', 'date', { form: false })],
    gen: (i, r) => ({ id: `${id.slice(0, 2).toUpperCase()}-${100 + i}`, name: names[i % names.length] + (i >= names.length ? ` ${Math.floor(i / names.length) + 1}` : ''), by: r.pick(PEOPLE), size: kind === 'img' ? r.pick(['1024×1024', '1536×1024', '1024×1536']) : `0:${String(r.int(6, 59)).padStart(2, '0')}`, date: daysAgo(r.int(0, 40)), hue: r.int(0, 360) }),
    card: row => `<div class="sami-d-grid sami-place-items-center sami-rounded-md sami-w-100 sami-text-color-white" style="${mediaStyle(row.hue, RATIO[kind])}" aria-hidden="true"><sami-icon name="${icon}" size="28"></sami-icon></div><strong>${row.name}</strong><span class="sami-text-muted">${row.size} · ${row.by}</span>`,
    extra: row => P('Vista previa', `<div class="sami-d-grid sami-place-items-center sami-rounded-md sami-w-100 sami-text-color-white" style="${mediaStyle(row.hue, RATIO[kind])}; max-width: 520px" role="img" aria-label="Vista previa de ${row.name}"><sami-icon name="${icon}" size="40"></sami-icon></div>${kind === 'img' ? '' : `<div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-button icon="play" label="Reproducir"></sami-button><sami-progress label="Reproducción" value="0" max="100"></sami-progress></div>`}<p class="sami-mt-4 sami-text-muted">Prompt: «${row.name}, luz suave, estilo limpio»</p>`),
  });
media('images', 'Imágenes', 'imagen', 'image', 'img', '#/ia/imagenes', '#/ia/imagen', ['Taza sobre mesa de madera', 'Paisaje andino al amanecer', 'Ilustración de equipo', 'Fondo abstracto azul', 'Mochila en la ciudad', 'Planta junto a la ventana']);
media('videos', 'Vídeos', 'vídeo', 'film', 'video', '#/ia/videos', '#/ia/video', ['Bienvenida a la tienda', 'Producto girando', 'Tutorial de 30 segundos', 'Anuncio de rebajas']);
media('audios', 'Audios', 'audio', 'music', 'audio', '#/ia/audios', '#/ia/audio', ['Locución de bienvenida', 'Jingle corto', 'Mensaje de espera', 'Podcast interno']);

entity({
  id: 'models', group: 'IA', title: 'Modelos', one: 'modelo', oneCap: 'Modelo', prefix: 'MD', icon: 'cpu', n: 5, noCreate: true,
  list: '#/ia/modelos', detail: '#/ia/modelo',
  desc: 'Modelos disponibles en tu plan: para qué sirven, velocidad y precio.',
  cols: [C('name', 'Modelo', 'text'), C('use', 'Ideal para', 'text'), C('speed', 'Velocidad', 'text', { hide: 900 }), C('price', 'Precio por 1.000 palabras', 'currency'), C('usage', 'Uso del mes', 'percent')],
  gen: (i, r) => ({ id: `MD-${i + 1}`, name: ['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión', 'SAMI Voz', 'SAMI Imagen'][i], use: ['Respuestas breves', 'Análisis y redacción', 'Leer imágenes y PDF', 'Voz a texto y texto a voz', 'Generar imágenes'][i], speed: ['Muy rápida', 'Media', 'Media', 'Rápida', 'Lenta'][i], price: [0.002, 0.012, 0.015, 0.006, 0.04][i], usage: r.int(5, 70) }),
  extra: row => P('Uso por día', ch('area', `Uso de ${row.name}`, { labels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], series: [{ name: 'Peticiones', values: [120, 180, 160, 210, 240, 90, 70].map(x => Math.round((x * row.usage) / 30)) }] }, { height: 180 })),
});

entity({
  id: 'aiRequests', group: 'IA', title: 'Registro de peticiones', one: 'petición', oneCap: 'Petición', prefix: 'RQ', icon: 'list', n: 48, noCreate: true,
  list: '#/ia/peticiones', detail: '#/ia/peticion',
  desc: 'Cada llamada a un modelo: quién, cuánto tardó, cuánto costó y si falló.',
  status: 'status',
  cols: [C('name', 'Origen', 'text'), C('model', 'Modelo', 'text', { rel: 'models' }), C('ms', 'Latencia (ms)', 'number'), C('cost', 'Coste', 'currency', { hide: 900 }), C('status', 'Estado', 'badge', { tones: T('200:success', '429:warning', '500:danger') }), C('date', 'Fecha', 'date')],
  titleOf: row => row.id,
  gen: (i, r) => ({ id: `RQ-${900000 - i * 13}`, name: r.pick(['Asistente de soporte', 'Redactor', 'Generador de imágenes', 'API pública', 'Flujo «Clasificar tickets»']), model: r.pick(['SAMI Rápido', 'SAMI Preciso', 'SAMI Visión']), ms: r.int(180, 4200), cost: r.money(0.001, 0.08, 3), status: r.chance(0.9) ? '200' : r.pick(['429', '500']), date: hoursAgo(i * 0.2) }),
  extra: row => P('Petición y respuesta', `<pre class="sami-pre"><code>POST /v1/respuestas
{ "modelo": "${row.model}", "entrada": "…", "max_palabras": 300 }

→ ${row.status} en ${row.ms} ms</code></pre>`),
});

const SRC = T('Sincronizada:success', 'Indexando:info', 'Con errores:danger');
entity({
  id: 'sources', group: 'IA', title: 'Fuentes de conocimiento', one: 'fuente', oneCap: 'Fuente', prefix: 'FT', icon: 'database', n: 10,
  list: '#/ia/fuentes', detail: '#/ia/fuente', newLabel: 'Añadir fuente',
  desc: 'Documentos y sitios que los agentes pueden consultar para responder.',
  status: 'state',
  cols: [C('name', 'Fuente', 'text', { req: true }), C('kind', 'Tipo', 'text', { form: 'select', opts: ['Sitio web', 'Carpeta', 'PDF', 'Base de conocimiento'] }), C('docs', 'Documentos', 'number', { form: false }), C('synced', 'Sincronizada', 'date', { form: false }), C('state', 'Estado', 'badge', { tones: SRC })],
  gen: (i, r) => ({ id: `FT-${i + 1}`, name: ['Centro de ayuda', 'Políticas internas', 'Catálogo de productos', 'Manual de marca', 'Preguntas frecuentes', 'Contratos tipo', 'Guía de envíos', 'Precios 2026', 'Onboarding', 'Notas de versión'][i], kind: r.pick(['Sitio web', 'Carpeta', 'PDF', 'Base de conocimiento']), docs: r.int(4, 600), synced: hoursAgo(r.int(1, 96)), state: i === 1 ? 'Indexando' : r.chance(0.9) ? 'Sincronizada' : 'Con errores' }),
  primary: { label: 'Sincronizar', icon: 'refresh', run: row => { row.state = 'Sincronizada'; ok('Fuente sincronizada', row.name); } },
});

/* ============================================================= MARKETING */
const POST = T('Borrador:neutral', 'Programada:info', 'Publicada:success', 'Fallida:danger');
const NETS = ['Instagram', 'LinkedIn', 'Facebook', 'TikTok', 'X'];
entity({
  id: 'posts', group: 'Marketing', title: 'Publicaciones', one: 'publicación', oneCap: 'Publicación', prefix: 'PS', icon: 'share',
  list: '#/marketing/publicaciones', detail: '#/marketing/publicacion', newLabel: 'Nueva publicación',
  desc: 'Publicaciones en redes con su programación y resultados.',
  status: 'state',
  cols: [C('name', 'Texto', 'text', { form: 'textarea', req: true }), C('network', 'Red', 'text', { form: 'select', opts: NETS }), C('when', 'Fecha', 'date'), C('reach', 'Alcance', 'number', { form: false, hide: 900 }), C('state', 'Estado', 'badge', { tones: POST })],
  titleOf: row => (row.name.length > 48 ? `${row.name.slice(0, 46)}…` : row.name),
  gen: (i, r) => ({ id: `PS-${400 + i}`, name: r.pick(['¡Llegó la colección de verano! ☀️', 'Así preparamos cada pedido en Casa Norte', '3 ideas para regalar esta Navidad', 'Conoce al equipo detrás de SAMI', 'Envío gratis este fin de semana', 'Nuevo: tazas de cerámica hechas a mano']), network: r.pick(NETS), when: daysAgo(r.int(-14, 30)), reach: r.int(200, 40000), state: r.pick(Object.keys(POST)) }),
  extra: row => P('Vista previa', `<div class="sami-panel sami-vstack sami-gap-3 sami-shadow-sm" style="max-width: 420px"><div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar name="Casa Norte" size="32" decorative></sami-avatar><strong>Casa Norte</strong><span class="sami-text-muted">· ${row.network}</span></div><p class="sami-m-0">${row.name}</p><div class="sami-d-grid sami-place-items-center sami-rounded-md sami-w-100 sami-text-color-white" style="${mediaStyle((row._i * 47) % 360, '1 / 1')}" aria-hidden="true"><sami-icon name="image" size="28"></sami-icon></div><div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-text-muted"><sami-icon name="heart" size="16"></sami-icon>${nf(Math.round(row.reach / 30))} <sami-icon name="message-square" size="16"></sami-icon>${nf(Math.round(row.reach / 300))}</div></div>`),
  related: () => [{ label: 'Planificador', text: 'Ver calendario editorial', href: '#/marketing/planificador', icon: 'calendar' }, { label: 'Editor', text: 'Abrir en el editor', href: '#/marketing/editor-publicacion', icon: 'pencil' }],
});

const NL = T('Borrador:neutral', 'Programado:info', 'Enviado:success');
entity({
  id: 'newsletters', group: 'Marketing', title: 'Boletines', one: 'boletín', oneCap: 'Boletín', prefix: 'NL', icon: 'mail', n: 14,
  list: '#/marketing/boletines', detail: '#/marketing/boletin', newLabel: 'Nuevo boletín',
  desc: 'Correos a tu lista: aperturas, clics y bajas.',
  status: 'state',
  cols: [C('name', 'Asunto', 'text', { req: true }), C('list', 'Lista', 'text', { form: 'select', opts: ['Todos los clientes', 'Compradores frecuentes', 'Prueba gratuita', 'Newsletter blog'] }), C('open', 'Apertura', 'percent', { form: false }), C('click', 'Clics', 'percent', { form: false, hide: 900 }), C('date', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: NL })],
  gen: (i, r) => ({ id: `NL-${i + 1}`, name: ['Novedades de diciembre', 'Tu resumen del año', 'Ofertas solo para ti', 'Lo nuevo en el blog', 'Nuevas funciones', 'Te extrañamos', 'Guía de regalos', 'Gracias por tu compra', 'Encuesta rápida', 'Agenda de eventos', 'Cambios de precio', 'Bienvenida', 'Consejos de uso', 'Cierre de temporada'][i], list: r.pick(['Todos los clientes', 'Compradores frecuentes', 'Prueba gratuita', 'Newsletter blog']), open: r.int(18, 62), click: r.int(2, 14), date: daysAgo(i * 7 - 7), state: i === 0 ? 'Programado' : i === 1 ? 'Borrador' : 'Enviado' }),
  extra: row => P('Resultados', `<div class="sami-grid sami-mt-4"><article class="sami-panel sami-g-col-12 sami-g-col-xl-6">${prog('Apertura', row.open, 'accent', `${row.open} %`)}</article><article class="sami-panel sami-g-col-12 sami-g-col-xl-6">${prog('Clics', row.click * 4, 'success', `${row.click} %`)}</article></div>`),
});

const BLOG = T('Borrador:neutral', 'En revisión:warning', 'Publicado:success');
entity({
  id: 'blogPosts', group: 'Marketing', title: 'Artículos del blog', one: 'artículo', oneCap: 'Artículo', prefix: 'BL', icon: 'newspaper', n: 20,
  list: '#/marketing/blog', detail: '#/marketing/articulo', newLabel: 'Nuevo artículo',
  desc: 'Artículos del blog con categoría, autor, lecturas y comentarios.',
  status: 'state',
  cols: [C('name', 'Título', 'text', { req: true }), C('category', 'Categoría', 'text', { rel: 'blogCats', form: 'select', opts: ['Guías', 'Novedades', 'Casos de éxito', 'Equipo'] }), C('author', 'Autor', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('views', 'Lecturas', 'number', { form: false }), C('date', 'Fecha', 'date'), C('state', 'Estado', 'badge', { tones: BLOG })],
  gen: (i, r) => ({ id: `BL-${i + 1}`, name: r.pick(['Cómo ordenar tu inventario en 5 pasos', 'Lo que aprendimos lanzando la app', 'Guía de envíos para principiantes', 'Por qué cambiamos de proveedor', 'Diseñar para personas reales', 'Cerrar el mes sin estrés']), category: r.pick(['Guías', 'Novedades', 'Casos de éxito', 'Equipo']), author: r.pick(PEOPLE), views: r.int(80, 9000), date: daysAgo(i * 4), state: i < 2 ? 'Borrador' : i === 2 ? 'En revisión' : 'Publicado' }),
  extra: row => P('Contenido', `<sami-rich-text label="Contenido del artículo" value="<h2>${row.name}</h2><p>Empezamos con una pregunta sencilla: ¿qué hace que un equipo trabaje mejor? En este artículo te contamos lo que nos funcionó.</p>"></sami-rich-text>`),
  related: () => [{ label: 'Comentarios', text: 'Moderar comentarios', href: '#/marketing/comentarios', icon: 'message-square' }],
});

entity({
  id: 'blogCats', group: 'Marketing', title: 'Categorías del blog', one: 'categoría', oneCap: 'Categoría', prefix: 'BC', icon: 'tag', n: 4,
  list: '#/marketing/categorias-blog', detail: '#/marketing/categoria-blog', newLabel: 'Nueva categoría',
  desc: 'Cómo se agrupan los artículos del blog.',
  cols: [C('name', 'Categoría', 'text', { req: true }), C('slug', 'Ruta', 'text'), C('posts', 'Artículos', 'number', { form: false })],
  gen: (i, r) => ({ id: `BC-${i + 1}`, name: ['Guías', 'Novedades', 'Casos de éxito', 'Equipo'][i], slug: ['/guias', '/novedades', '/casos', '/equipo'][i], posts: r.int(2, 30) }),
  tabs: row => [{ value: 'posts', label: 'Artículos', html: lg('Artículos', rowsOf('blogPosts').filter(p => p.category === row.name).map(p => ({ id: p.id, label: p.name, description: p.state, href: detailHref('blogPosts', p.id), icon: 'newspaper' })), 'action') }],
});

const COM = T('Pendiente:warning', 'Aprobado:success', 'Spam:danger');
entity({
  id: 'comments', group: 'Marketing', title: 'Comentarios', one: 'comentario', oneCap: 'Comentario', prefix: 'CM', icon: 'message-square', n: 30, noCreate: true,
  list: '#/marketing/comentarios', detail: '#/marketing/comentario',
  desc: 'Comentarios del blog esperando moderación.',
  status: 'state',
  cols: [C('who', 'Autor', 'text'), C('name', 'Comentario', 'text'), C('post', 'Artículo', 'text', { rel: 'blogPosts', hide: 900 }), C('state', 'Estado', 'badge', { tones: COM }), C('date', 'Fecha', 'date')],
  titleOf: row => `Comentario de ${row.who}`,
  gen: (i, r) => ({ id: `CM-${700 + i}`, who: person(r), name: r.pick(['¡Muy útil, gracias!', '¿Sirve también para tiendas pequeñas?', 'Me encantó el ejemplo del final.', 'Compra seguidores baratos aquí →', 'No me funcionó el paso 3.']), post: rowsOf('blogPosts')[i % 20].name, state: i < 8 ? 'Pendiente' : r.pick(Object.keys(COM)), date: hoursAgo(i * 6) }),
  primary: { label: 'Aprobar', icon: 'check', run: row => { row.state = 'Aprobado'; ok('Comentario aprobado', row.who); } },
});

const BAN = T('Activo:success', 'Programado:info', 'Finalizado:neutral');
entity({
  id: 'banners', group: 'Marketing', title: 'Banners', one: 'banner', oneCap: 'Banner', prefix: 'BN', icon: 'image', n: 8,
  list: '#/marketing/banners', detail: '#/marketing/banner', newLabel: 'Nuevo banner',
  desc: 'Avisos destacados en la web y la app, con fechas y clics.',
  status: 'state',
  cols: [C('name', 'Banner', 'text', { req: true }), C('place', 'Ubicación', 'text', { form: 'select', opts: ['Portada', 'Carrito', 'App', 'Blog'] }), C('from', 'Desde', 'date'), C('to', 'Hasta', 'date'), C('clicks', 'Clics', 'number', { form: false }), C('state', 'Estado', 'badge', { tones: BAN })],
  gen: (i, r) => ({ id: `BN-${i + 1}`, name: ['Rebajas de verano', 'Envío gratis', 'Nueva colección', 'Descarga la app', 'Black Friday', 'Navidad', 'Cyber días', 'Clientes frecuentes'][i], place: r.pick(['Portada', 'Carrito', 'App', 'Blog']), from: daysAgo(10 - i * 5), to: daysAgo(-(20 - i * 5)), clicks: r.int(40, 9000), state: i < 3 ? 'Activo' : i < 5 ? 'Programado' : 'Finalizado', hue: r.int(0, 360) }),
  extra: row => P('Vista previa', `<div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-3 sami-rounded-lg sami-p-6 sami-text-color-white" style="${mediaStyle(row.hue, 'auto')}"><div class="sami-vstack sami-gap-1"><strong class="sami-fs-lg">${row.name}</strong><span>Solo hasta el ${new Date(row.to).toLocaleDateString('es', { day: 'numeric', month: 'long' })}</span></div><sami-button size="sm" label="Ver más"></sami-button></div>`),
});

const LP = T('Borrador:neutral', 'Publicada:success', 'Archivada:neutral');
entity({
  id: 'landings', group: 'Marketing', title: 'Landing pages', one: 'landing', oneCap: 'Landing', prefix: 'LP', icon: 'globe', n: 8,
  list: '#/marketing/landings', detail: '#/marketing/landing', newLabel: 'Nueva landing',
  desc: 'Páginas de campaña con visitas, conversión y prueba A/B.',
  status: 'state',
  cols: [C('name', 'Página', 'text', { req: true }), C('url', 'Dirección', 'text', { hide: 900 }), C('visits', 'Visitas', 'number', { form: false }), C('conv', 'Conversión', 'percent', { form: false }), C('state', 'Estado', 'badge', { tones: LP })],
  gen: (i, r) => ({ id: `LP-${i + 1}`, name: ['Prueba gratis 14 días', 'Webinar de inventario', 'Descarga la guía', 'Plan Business', 'Socios', 'Evento Lima 2026', 'Programa de referidos', 'App móvil'][i], url: `nortelabs.example/${['prueba', 'webinar', 'guia', 'business', 'socios', 'evento', 'referidos', 'app'][i]}`, visits: r.int(300, 40000), conv: r.int(1, 18), state: i < 6 ? 'Publicada' : 'Borrador' }),
  extra: row => P('Prueba A/B', ch('bar', `Conversión de las variantes de ${row.name}`, { labels: ['Variante A', 'Variante B'], series: [{ name: 'Conversión %', values: [row.conv, Math.round(row.conv * 1.18)] }] }, { height: 160 })),
  related: () => [{ label: 'Editor', text: 'Abrir en el editor', href: '#/marketing/editor-pagina', icon: 'pencil' }],
});

entity({
  id: 'webPages', group: 'Marketing', title: 'Páginas web', one: 'página', oneCap: 'Página', prefix: 'WP', icon: 'file', n: 10,
  list: '#/marketing/paginas', detail: '#/marketing/pagina', newLabel: 'Nueva página',
  desc: 'Páginas del sitio: dirección, plantilla y estado de publicación.',
  status: 'state',
  cols: [C('name', 'Página', 'text', { req: true }), C('url', 'Ruta', 'text'), C('template', 'Plantilla', 'text', { form: 'select', opts: ['Básica', 'Con barra lateral', 'Ancho completo'] }), C('updated', 'Actualizada', 'date', { form: false }), C('state', 'Estado', 'badge', { tones: LP })],
  gen: (i, r) => ({ id: `WP-${i + 1}`, name: ['Inicio', 'Nosotros', 'Precios', 'Contacto', 'Preguntas frecuentes', 'Trabaja con nosotros', 'Prensa', 'Términos', 'Privacidad', 'Mapa del sitio'][i], url: ['/', '/nosotros', '/precios', '/contacto', '/faq', '/empleo', '/prensa', '/terminos', '/privacidad', '/mapa'][i], template: r.pick(['Básica', 'Con barra lateral', 'Ancho completo']), updated: daysAgo(r.int(0, 90)), state: i === 6 ? 'Borrador' : 'Publicada' }),
  extra: row => P('SEO', `<form class="sami-vstack sami-gap-4" onsubmit="return false"><sami-text-field label="Título para buscadores" value="${row.name} · Norte Labs"></sami-text-field><sami-textarea label="Descripción" rows="2" maxlength="160" value="Todo sobre ${row.name.toLowerCase()} en Norte Labs."></sami-textarea></form>`),
});

/* ================================================================ SOPORTE */
const TK = T('Abierto:info', 'En espera:warning', 'Resuelto:success', 'Cerrado:neutral');
entity({
  id: 'tickets', group: 'Soporte', groupHref: '#/tickets', title: 'Tickets', one: 'ticket', oneCap: 'Ticket', prefix: 'TCK', icon: 'life-buoy', n: 24,
  list: '#/soporte/tickets', detail: '#/soporte/ticket', newLabel: 'Nuevo ticket',
  desc: 'Consultas de clientes con prioridad, SLA y conversación.',
  status: 'state',
  cols: [C('name', 'Asunto', 'text', { req: true }), C('customer', 'Cliente', 'text', { rel: 'people' }), C('priority', 'Prioridad', 'badge', { tones: T('Urgente:danger', 'Alta:warning', 'Normal:info', 'Baja:neutral') }), C('agent', 'Agente', 'text', { form: 'select', opts: PEOPLE, hide: 900 }), C('state', 'Estado', 'badge', { tones: TK }), C('date', 'Creado', 'date', { form: false })],
  gen: (i, r) => ({ id: `TCK-${4800 + i}`, name: r.pick(['No me llegó el pedido', 'Error al pagar con tarjeta', 'Quiero cambiar de plan', 'No puedo iniciar sesión', 'Factura con RUC equivocado', 'Producto llegó dañado']), customer: person(r), priority: r.pick(['Urgente', 'Alta', 'Normal', 'Normal', 'Baja']), agent: r.pick(PEOPLE), state: r.pick(Object.keys(TK)), date: hoursAgo(r.int(1, 200)) }),
  tabs: row => [{ value: 'conv', label: 'Conversación', html: `<sami-chat label="Conversación del ticket ${row.id}" id="tk-chat" placeholder="Responder al cliente…" me="${row.agent}" height="320px" messages="${j([{ id: '1', author: row.customer, text: `Hola, ${row.name.toLowerCase()}. ¿Me ayudan?`, time: hoursAgo(3) }, { id: '2', author: row.agent, text: 'Hola, claro que sí. Ya lo estoy revisando.', time: hoursAgo(2.8), mine: true, status: 'read' }])}"></sami-chat>` }],
  side: row => P('SLA', prog('Tiempo de respuesta consumido', row.priority === 'Urgente' ? 85 : 40, row.priority === 'Urgente' ? 'danger' : 'accent', row.priority === 'Urgente' ? 'Quedan 18 min' : 'Quedan 6 h')),
  related: () => [{ label: 'Plantillas', text: 'Respuestas guardadas', href: '#/soporte/respuestas', icon: 'sticky-note' }, { label: 'Mesa', text: 'Volver a la mesa de ayuda', href: '#/soporte/mesa', icon: 'inbox' }],
  primary: { label: 'Resolver', icon: 'check', run: row => { row.state = 'Resuelto'; ok('Ticket resuelto', row.id); } },
});

entity({
  id: 'replies', group: 'Soporte', title: 'Respuestas guardadas', one: 'respuesta', oneCap: 'Respuesta', prefix: 'RG', icon: 'sticky-note', n: 10,
  list: '#/soporte/respuestas', detail: '#/soporte/respuesta', newLabel: 'Nueva respuesta',
  desc: 'Plantillas para responder rápido las preguntas de siempre.',
  cols: [C('name', 'Nombre', 'text', { req: true }), C('category', 'Categoría', 'text', { form: 'select', opts: ['Envíos', 'Pagos', 'Cuenta', 'Devoluciones'] }), C('uses', 'Usos', 'number', { form: false }), C('body', 'Texto', 'text', { form: 'textarea', list: false })],
  gen: (i, r) => ({ id: `RG-${i + 1}`, name: ['Pedido en camino', 'Pago rechazado', 'Restablecer contraseña', 'Cómo devolver', 'Cambio de plan', 'Factura electrónica', 'Horario de atención', 'Cupón no válido', 'Producto agotado', 'Gracias por tu paciencia'][i], category: r.pick(['Envíos', 'Pagos', 'Cuenta', 'Devoluciones']), uses: r.int(10, 900), body: 'Hola {{nombre}}, gracias por escribirnos. Te cuento cómo resolverlo…' }),
});

/* ============================================================== ANALÍTICA */
const CMP = T('Activa:success', 'Programada:info', 'Pausada:warning', 'Terminada:neutral');
entity({
  id: 'campaigns', group: 'Analítica', title: 'Campañas', one: 'campaña', oneCap: 'Campaña', prefix: 'CP', icon: 'megaphone', n: 12,
  list: '#/analitica/campanas', detail: '#/analitica/campana', newLabel: 'Nueva campaña',
  desc: 'Campañas de marketing con inversión, resultados y retorno.',
  status: 'state',
  cols: [C('name', 'Campaña', 'text', { req: true }), C('channel', 'Canal', 'text', { form: 'select', opts: ['Búsqueda', 'Redes', 'Correo', 'Display', 'Afiliados'] }), C('spend', 'Inversión', 'currency'), C('revenue', 'Ingresos', 'currency', { form: false }), C('roas', 'Retorno', 'number', { form: false, hide: 900 }), C('state', 'Estado', 'badge', { tones: CMP })],
  gen: (i, r) => {
    const s = r.int(5, 120) * 100;
    const roas = Math.round(r.money(0.6, 6) * 10) / 10;
    return { id: `CP-${i + 1}`, name: ['Verano 2026', 'Black Friday', 'Navidad', 'Vuelta a clases', 'Día de la madre', 'Lanzamiento app', 'Remarketing', 'Marca', 'Cyber días', 'Referidos', 'Webinar', 'Fin de año'][i], channel: r.pick(['Búsqueda', 'Redes', 'Correo', 'Display', 'Afiliados']), spend: s, revenue: Math.round(s * roas), roas, state: r.pick(Object.keys(CMP)) };
  },
  extra: row => P('Rendimiento diario', ch('bar', `Inversión e ingresos de ${row.name}`, { labels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'], series: [{ name: 'Inversión', values: [1, 1.1, 0.9, 1.2, 1, 0.8, 0.7].map(f => Math.round((row.spend / 7) * f)) }, { name: 'Ingresos', type: 'line', values: [1, 1.2, 1, 1.3, 1.4, 1, 0.9].map(f => Math.round((row.revenue / 7) * f)) }] }, { format: 'currency' })),
});

export { lineItems, LINE_COLS, totals };
