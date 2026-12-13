/*
  Más apps por sector, de principio a fin y solo con componentes de SAMI:
  - Gimnasio «Norte Fit»: membresías, reserva de clases por horario y pase de ingreso con QR.
  - Bolsa de empleo «Norte Empleos»: búsqueda con filtros, ficha de la oferta y postulación.
  - Donaciones «Fundación Norte»: campaña con meta, importe fijo o libre, donación mensual.
  Marcas, personas, importes y datos ficticios.
*/
import { esc, j, ok, info, header, panel, cols, labeled, $in, inH } from '../kit.js';

const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marcas, personas, importes y datos ficticios, solo para demostrar los componentes.</p>`;
const pen = v => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(v);

/* ================================================================ gimnasio */
const CLASSES = [
  { value: 'funcional', label: 'Funcional', icon: 'zap', hint: '45 min · intensidad alta' },
  { value: 'yoga', label: 'Yoga', icon: 'heart', hint: '60 min · todos los niveles' },
  { value: 'spinning', label: 'Ciclismo indoor', icon: 'activity', hint: '45 min · intensidad media' },
  { value: 'fuerza', label: 'Fuerza', icon: 'target', hint: '50 min · con entrenador' },
];

function gimnasio() {
  return {
    html:
      header('Norte Fit', 'Sede Miraflores · Ana Torres, plan Total', `<sami-button id="gy-pass" variant="primary" icon="qr-code" label="Mi pase de ingreso"></sami-button>`) +
      `<div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2 sami-grid-cols-xl-4">
        <sami-stat label="Visitas este mes" value="11" delta="3" period="vs. mes anterior"></sami-stat>
        <sami-stat label="Clases reservadas" value="2" hint="Esta semana"></sami-stat>
        <sami-stat label="Racha" value="4 semanas" hint="Con 3 o más visitas"></sami-stat>
        <sami-stat label="Plan" value="Total" hint="Se renueva el 1 de cada mes"></sami-stat>
      </div>` +
      cols(
        [8, 4],
        panel(
          'Reservar una clase',
          'Cupos de 20 personas. Puedes cancelar hasta 2 horas antes.',
          `<div class="sami-vstack sami-gap-4">
            <sami-radio-group id="gy-class" label="Clase" variant="cards" orientation="horizontal" value="funcional" options="${j(CLASSES.map(c => ({ ...c, description: c.hint, hint: undefined })))}"></sami-radio-group>
            <sami-time-slots id="gy-slot" label="Día y hora" days="7" from="06:00" to="21:00" interval="60" closed-days="[]" taken='["07:00","19:00","20:00"]' hint="Las horas tachadas están llenas."></sami-time-slots>
            <div class="sami-hstack sami-justify-end"><sami-button id="gy-book" variant="primary" icon="calendar-check" label="Reservar clase"></sami-button></div>
          </div>`,
        ) +
          panel(
            'Mis próximas clases',
            '',
            `<sami-list-group id="gy-list" label="Clases reservadas" items="${j([
              { id: 'c1', label: 'Yoga', description: 'Miércoles · 08:00 · Sala 2', icon: 'heart', badge: 'Confirmada', badgeTone: 'success' },
              { id: 'c2', label: 'Fuerza', description: 'Viernes · 18:00 · con Diego', icon: 'target', badge: 'Lista de espera', badgeTone: 'warning' },
            ])}"></sami-list-group>`,
          ),
        panel(
          'Meta de la semana',
          '3 visitas',
          `<sami-progress label="Visitas esta semana" value="2" max="3" value-text="2 de 3" tone="success"></sami-progress>
           <sami-chart type="bar" label="Visitas por semana" height="180" compact data="${j({ labels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'], series: [{ name: 'Visitas', values: [2, 3, 4, 3, 3, 2] }] })}"></sami-chart>`,
        ) +
          panel(
            'Sedes',
            '',
            `<sami-amenities columns="1" items="${j([
              { label: 'Miraflores · 5:30 a 23:00', icon: 'map-pin' },
              { label: 'San Isidro · 6:00 a 22:00', icon: 'map-pin' },
              { label: 'Duchas y casilleros', icon: 'lock' },
              { label: 'Estacionamiento', icon: 'car' },
            ])}"></sami-amenities>`,
          ),
      ) +
      `<section class="sami-mt-6"><sami-section-heading heading="Cambiar de membresía" description="El cambio vale desde el próximo mes." level="2"></sami-section-heading>
        <sami-pricing id="gy-plans" currency="PEN" plans="${j([
          { id: 'sede', name: 'Una sede', price: 99, unit: '/mes', features: ['Sala de máquinas', '4 clases al mes'], cta: 'Cambiar a Una sede' },
          { id: 'total', name: 'Total', price: 149, unit: '/mes', current: true, highlighted: true, badge: 'Tu plan', features: ['Todas las sedes', 'Clases ilimitadas', '1 invitado al mes'], cta: 'Tu plan' },
          { id: 'personal', name: 'Total + Entrenador', price: 299, unit: '/mes', features: ['Todo lo de Total', '4 sesiones personales', 'Plan de nutrición'], cta: 'Mejorar plan' },
        ])}"></sami-pricing></section>
      <sami-modal id="gy-pass-modal" heading="Pase de ingreso" description="Muéstralo en el torniquete. Se renueva cada 30 segundos." size="sm">
        <div class="sami-vstack sami-items-center sami-gap-3">
          <sami-qr-code id="gy-qr" value="NORTEFIT-ANA-000123" size="200" label="Código de ingreso de Ana Torres"></sami-qr-code>
          <sami-badge tone="success" dot>Membresía activa</sami-badge>
        </div>
      </sami-modal>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const modal = $('#gy-pass-modal');
      $('#gy-pass').addEventListener('click', () => {
        $('#gy-qr').value = `NORTEFIT-ANA-${Date.now().toString().slice(-6)}`;
        modal.show();
      });
      $('#gy-book').addEventListener('click', () => {
        const slot = $('#gy-slot').value;
        if (!slot) return info('Elige día y hora', 'Toca una de las horas libres.');
        const c = CLASSES.find(x => x.value === $('#gy-class').value) || CLASSES[0];
        const when = new Date(slot).toLocaleString('es', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
        const list = $('#gy-list');
        list.items = [{ id: `c${Date.now()}`, label: c.label, description: `${when} · Sala 1`, icon: c.icon, badge: 'Confirmada', badgeTone: 'success' }, ...(typeof list.items === 'string' ? JSON.parse(list.items) : list.items || [])];
        ok(`${c.label} reservada`, when);
      });
      $('#gy-plans').addEventListener('samiSelect', ev => {
        if (ev.detail.plan.id === 'total') return;
        ok(`Cambio a ${ev.detail.plan.name}`, 'Desde el 1 del próximo mes.');
      });
    },
  };
}

/* ================================================================== empleo */
const JOBS = [
  { id: 'j1', title: 'Diseñadora o diseñador de producto', company: 'Norte Analytics', city: 'Lima', mode: 'hibrido', area: 'diseno', level: 'semi', salary: [6000, 8000], posted: 2, tags: ['Figma', 'Investigación', 'Sistemas de diseño'] },
  { id: 'j2', title: 'Desarrollador frontend', company: 'Norte Wallet', city: 'Lima', mode: 'remoto', area: 'tecnologia', level: 'senior', salary: [9000, 12000], posted: 1, tags: ['TypeScript', 'Web Components', 'Accesibilidad'] },
  { id: 'j3', title: 'Analista de datos', company: 'Norte Retail', city: 'Arequipa', mode: 'presencial', area: 'datos', level: 'junior', salary: [3500, 4500], posted: 5, tags: ['SQL', 'Paneles', 'Excel'] },
  { id: 'j4', title: 'Ejecutiva o ejecutivo comercial', company: 'Norte Logística', city: 'Trujillo', mode: 'presencial', area: 'ventas', level: 'semi', salary: [3000, 5000], posted: 3, tags: ['B2B', 'CRM'] },
  { id: 'j5', title: 'Ingeniera o ingeniero de datos', company: 'Norte Salud', city: 'Lima', mode: 'remoto', area: 'datos', level: 'senior', salary: [10000, 13000], posted: 7, tags: ['Python', 'Nube', 'ETL'] },
  { id: 'j6', title: 'Practicante de diseño', company: 'Norte Estudio', city: 'Lima', mode: 'hibrido', area: 'diseno', level: 'practicas', salary: [1200, 1200], posted: 4, tags: ['Figma', 'Ilustración'] },
];
const MODE = { remoto: 'Remoto', hibrido: 'Híbrido', presencial: 'Presencial' };
const AREA = { diseno: 'Diseño', tecnologia: 'Tecnología', datos: 'Datos', ventas: 'Ventas' };
const LEVEL = { practicas: 'Prácticas', junior: 'Junior', semi: 'Semi senior', senior: 'Senior' };
const countBy = key => Object.entries(JOBS.reduce((a, x) => ((a[x[key]] = (a[x[key]] || 0) + 1), a), {}));

const jobCard = x => `<article class="sami-panel sami-vstack sami-gap-2" data-job="${x.id}">
  <div class="sami-hstack sami-gap-3 sami-items-start">
    <sami-avatar shape="square" size="40" decorative name="${esc(x.company)}"></sami-avatar>
    <div class="sami-vstack sami-gap-1 sami-min-w-0 sami-flex-grow-1">
      <h3 class="sami-fs-md sami-m-0">${esc(x.title)}</h3>
      <span class="sami-text-ink-2 sami-fs-sm">${esc(x.company)} · ${esc(x.city)} · ${MODE[x.mode]}</span>
    </div>
    <sami-favorite-button label="Guardar oferta"></sami-favorite-button>
  </div>
  <div class="sami-hstack sami-flex-wrap sami-gap-1">${x.tags.map(t => `<sami-badge tone="neutral">${esc(t)}</sami-badge>`).join('')}</div>
  <div class="sami-hstack sami-flex-wrap sami-gap-2 sami-items-center sami-justify-between">
    <span class="sami-fw-semibold">${x.salary[0] === x.salary[1] ? pen(x.salary[0]) : `${pen(x.salary[0])} – ${pen(x.salary[1])}`} <span class="sami-text-muted sami-fs-sm sami-fw-normal">al mes</span></span>
    <span class="sami-text-muted sami-fs-sm">Hace ${x.posted} ${x.posted === 1 ? 'día' : 'días'}</span>
  </div>
  <div class="sami-hstack sami-gap-2"><sami-button size="sm" data-job-view="${x.id}" label="Ver oferta"></sami-button><sami-button size="sm" variant="primary" data-job-apply="${x.id}" label="Postular"></sami-button></div>
</article>`;

function empleo() {
  return {
    html:
      header('Norte Empleos', 'Ofertas de empresas verificadas. Postula con tu CV en dos minutos.') +
      `<section class="sami-panel sami-vstack sami-gap-3">
        <sami-text-field id="em-q" type="search" icon="search" label="Buscar ofertas" hide-label placeholder="Puesto, empresa o habilidad"></sami-text-field>
        <sami-chip-group id="em-mode" label="Modalidad" multiple value='[]' options="${j(Object.entries(MODE).map(([value, label]) => ({ value, label, count: JOBS.filter(x => x.mode === value).length })))}"></sami-chip-group>
      </section>` +
      cols(
        [3, 9],
        `<section class="sami-panel sami-vstack sami-gap-4" aria-label="Filtros">
          <sami-facet id="em-area" heading="Área" multiple options="${j(countBy('area').map(([v, n]) => ({ value: v, label: AREA[v], count: n })))}"></sami-facet>
          <sami-facet id="em-level" heading="Experiencia" multiple options="${j(countBy('level').map(([v, n]) => ({ value: v, label: LEVEL[v], count: n })))}"></sami-facet>
          <sami-range id="em-salary" label="Sueldo mínimo" min="0" max="12000" step="500" value="0" value-format="currency" currency="PEN"></sami-range>
        </section>`,
        `<p class="sami-m-0 sami-text-muted sami-fs-sm" id="em-count" aria-live="polite"></p>
         <div id="em-results" class="sami-vstack sami-gap-3"></div>`,
      ) +
      `<sami-drawer id="em-detail" heading="Oferta" size="md"><div id="em-detail-body"></div>
        <div slot="footer" class="sami-hstack sami-gap-2 sami-justify-end"><sami-button id="em-detail-close" label="Cerrar"></sami-button><sami-button id="em-detail-apply" variant="primary" icon="send" label="Postular"></sami-button></div></sami-drawer>
      <sami-modal id="em-apply" heading="Postular" size="md" fullscreen-below="sm">
        <sami-wizard id="em-wizard" submit-label="Enviar postulación">
          <div data-step="Tus datos">
            <div class="sami-vstack sami-gap-4">
              <sami-text-field name="nombre" label="Nombre y apellido" required value="Ana Torres"></sami-text-field>
              <sami-text-field name="correo" type="email" label="Correo" required value="ana.torres@correo.example"></sami-text-field>
              <sami-text-field name="dni" label="DNI" inputmode="numeric" pattern="[0-9]{8}" pattern-message="8 dígitos." value="70000123"></sami-text-field>
            </div>
          </div>
          <div data-step="CV">
            <div class="sami-vstack sami-gap-4">
              <sami-file-upload name="cv" label="Tu CV" accept=".pdf,.doc,.docx" max-size-mb="5" hint="PDF o Word, hasta 5 MB."></sami-file-upload>
              <sami-textarea name="carta" label="¿Por qué te interesa? (opcional)" rows="3" maxlength="600"></sami-textarea>
            </div>
          </div>
          <div data-step="Preguntas">
            <div class="sami-vstack sami-gap-4">
              <sami-radio-group name="inicio" label="¿Cuándo podrías empezar?" value="2sem" options="${j([
                { value: 'ya', label: 'De inmediato' },
                { value: '2sem', label: 'En 2 semanas' },
                { value: 'mes', label: 'En un mes o más' },
              ])}"></sami-radio-group>
              <sami-number-field name="sueldo" label="Sueldo esperado" currency="PEN" min="0" step="100" value="7000"></sami-number-field>
            </div>
          </div>
        </sami-wizard>
      </sami-modal>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      let current = null;
      /** Valor de un filtro múltiple: lista, o texto JSON si se fijó por atributo. */
      const val = el => {
        const v = el.value;
        if (typeof v === 'string') return v.trim().startsWith('[') ? JSON.parse(v) : v ? [v] : [];
        return [].concat(v || []);
      };
      const draw = () => {
        const q = String($('#em-q').value || '').toLowerCase().trim();
        const modes = val($('#em-mode'));
        const areas = val($('#em-area'));
        const levels = val($('#em-level'));
        const min = Number($('#em-salary').value) || 0;
        const list = JOBS.filter(
          x =>
            (!q || [x.title, x.company, ...x.tags].join(' ').toLowerCase().includes(q)) &&
            (!modes.length || modes.includes(x.mode)) &&
            (!areas.length || areas.includes(x.area)) &&
            (!levels.length || levels.includes(x.level)) &&
            x.salary[1] >= min,
        );
        $('#em-count').textContent = `${list.length} ${list.length === 1 ? 'oferta' : 'ofertas'}`;
        $('#em-results').innerHTML = list.length
          ? list.map(jobCard).join('')
          : '<sami-empty-state icon="search" heading="Sin ofertas con esos filtros" description="Quita algún filtro o prueba con otra palabra."></sami-empty-state>';
      };
      ['#em-mode', '#em-area', '#em-level', '#em-salary'].forEach(s => $(s).addEventListener('samiChange', draw));
      $('#em-q').addEventListener('samiInput', draw);
      const apply = id => {
        current = JOBS.find(x => x.id === id) || current;
        $('#em-apply').heading = `Postular: ${current.title}`;
        $('#em-wizard').goTo && $('#em-wizard').goTo(0);
        $('#em-apply').show();
      };
      $('#em-results').addEventListener('click', ev => {
        const b = ev.target.closest("[data-job-view],[data-job-apply]");
        if (!b) return;
        if (b.dataset.jobApply) return apply(b.dataset.jobApply);
        current = JOBS.find(x => x.id === b.dataset.jobView);
        const d = $('#em-detail');
        d.heading = current.title;
        d.description = `${current.company} · ${current.city} · ${MODE[current.mode]}`;
        $('#em-detail-body').innerHTML = `<div class="sami-vstack sami-gap-4">
          <sami-facts variant="tiles" columns="2" items="${j([
            { value: `${pen(current.salary[0])}+`, label: 'sueldo al mes' },
            { value: LEVEL[current.level], label: 'experiencia' },
          ])}"></sami-facts>
          <section><h3 class="sami-fs-md">Qué harás</h3><sami-list-group label="Funciones" items="${j([
            { id: 'f1', label: 'Trabajar con producto y diseño en ciclos de dos semanas', icon: 'check' },
            { id: 'f2', label: 'Proponer mejoras a partir de datos de uso', icon: 'check' },
            { id: 'f3', label: 'Documentar y compartir lo aprendido con el equipo', icon: 'check' },
          ])}"></sami-list-group></section>
          <section><h3 class="sami-fs-md">Beneficios</h3><sami-amenities columns="2" items="${j([
            { label: 'Seguro de salud', icon: 'heart' },
            { label: 'Horario flexible', icon: 'clock' },
            { label: 'Capacitación anual', icon: 'award' },
            { label: 'Equipo de trabajo', icon: 'monitor' },
          ])}"></sami-amenities></section>
          <sami-alert tone="info"><span>La empresa responde en promedio en 5 días hábiles.</span></sami-alert>
        </div>`;
        d.show();
      });
      $('#em-detail-close').addEventListener('click', () => $('#em-detail').close());
      $('#em-detail-apply').addEventListener('click', () => {
        $('#em-detail').close();
        apply(current.id);
      });
      $('#em-wizard').addEventListener('samiSubmit', () => {
        $('#em-apply').close();
        ok('Postulación enviada', `${current.title} · ${current.company}. Te avisaremos por correo.`);
      });
      draw();
    },
  };
}

/* =============================================================== donaciones */
const AMOUNTS = [20, 50, 100, 200];

function donaciones() {
  const raised = 38420;
  const goal = 60000;
  return {
    html:
      `<sami-hero layout="split" eyebrow="Fundación Norte · campaña 2027" heading="Bibliotecas para 40 escuelas rurales" description="Con tu ayuda llevamos libros, estantes y una persona que acompaña la lectura a escuelas de Cajamarca y Amazonas." image="img/equipo.svg" image-alt="Niñas y niños leyendo en una biblioteca escolar" stats="${j([
        { value: '1 280', label: 'personas donantes' },
        { value: '26', label: 'escuelas ya equipadas' },
        { value: '94 %', label: 'llega a los proyectos' },
      ])}"></sami-hero>` +
      cols(
        [7, 5],
        panel(
          'Avance de la campaña',
          `Termina el ${new Date(inH(24 * 45)).toLocaleDateString('es', { day: 'numeric', month: 'long' })}`,
          `<sami-progress label="Recaudado" value="${raised}" max="${goal}" value-text="${pen(raised)} de ${pen(goal)}" size="lg"></sami-progress>
           <sami-facts class="sami-mt-4" variant="tiles" columns="3" items="${j([
             { value: pen(raised), label: 'recaudado' },
             { value: '64 %', label: 'de la meta' },
             { value: '45', label: 'días restantes' },
           ])}"></sami-facts>`,
        ) +
          panel(
            'Qué logra tu aporte',
            '',
            `<sami-list-group label="Equivalencias" items="${j([
              { id: 'a', label: 'S/ 20', description: '4 libros de cuentos para primer grado', icon: 'book-open' },
              { id: 'b', label: 'S/ 50', description: 'Un mes de talleres de lectura para un aula', icon: 'users' },
              { id: 'c', label: 'S/ 100', description: 'Un estante con 30 libros', icon: 'package' },
              { id: 'd', label: 'S/ 200', description: 'Capacitación de una docente', icon: 'award' },
            ])}"></sami-list-group>`,
          ) +
          panel(
            'Cómo usamos el dinero',
            'Informe auditado 2026',
            `<sami-chart type="donut" label="Destino de las donaciones" height="220" data="${j({
              labels: ['Libros y estantes', 'Acompañamiento lector', 'Transporte', 'Administración'],
              series: [{ name: 'Destino', values: [52, 30, 12, 6] }],
            })}"></sami-chart>`,
          ),
        `<section class="sami-panel sami-vstack sami-gap-4" aria-labelledby="dn-h">
          <h2 id="dn-h" class="sami-fs-lg sami-m-0">Haz tu donación</h2>
          ${labeled('Importe', `<sami-segmented id="dn-amount" label="Importe" block value="50" options="${j([...AMOUNTS.map(v => ({ value: String(v), label: `S/ ${v}` })), { value: 'otro', label: 'Otro' }])}"></sami-segmented>`)}
          <sami-number-field id="dn-other" label="Otro importe" currency="PEN" min="10" step="10" value="80" hidden></sami-number-field>
          <sami-switch id="dn-monthly" label="Donar cada mes" hint="Puedes cancelarlo cuando quieras."></sami-switch>
          <sami-text-field id="dn-name" label="Nombre y apellido" required></sami-text-field>
          <sami-text-field id="dn-mail" type="email" label="Correo para el certificado" required></sami-text-field>
          <sami-checkbox id="dn-anon" label="No mostrar mi nombre en la lista de donantes"></sami-checkbox>
          <sami-price-breakdown id="dn-total" heading="Resumen" currency="PEN" total-label="Donas hoy" lines="${j([{ label: 'Donación única', amount: 50 }])}" total="50"></sami-price-breakdown>
          <sami-button id="dn-give" variant="primary" block icon="heart" label="Donar S/ 50"></sami-button>
          <p class="sami-m-0 sami-text-muted sami-fs-xs">Recibirás un certificado de donación para deducir en tu declaración ante la administración tributaria.</p>
        </section>
        <section class="sami-panel sami-vstack sami-gap-2"><h2 class="sami-fs-md sami-m-0">Comparte la campaña</h2><sami-share variant="buttons" url="https://norte.example/bibliotecas" text="Ayuda a llevar bibliotecas a 40 escuelas rurales"></sami-share></section>`,
      ) +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const amount = () => ($('#dn-amount').value === 'otro' ? Number($('#dn-other').value) || 0 : Number($('#dn-amount').value));
      const draw = () => {
        const v = amount();
        const monthly = !!$('#dn-monthly').checked;
        $('#dn-other').hidden = $('#dn-amount').value !== 'otro';
        const box = $('#dn-total');
        box.lines = [{ label: monthly ? 'Donación mensual' : 'Donación única', amount: v }];
        box.total = v;
        $('#dn-give').label = monthly ? `Donar S/ ${v} al mes` : `Donar S/ ${v}`;
      };
      ['#dn-amount', '#dn-other', '#dn-monthly'].forEach(s => $(s).addEventListener('samiChange', draw));
      $('#dn-give').addEventListener('click', async () => {
        const fields = [$('#dn-name'), $('#dn-mail')];
        const results = await Promise.all(fields.map(f => (typeof f.checkValidity === 'function' ? f.checkValidity() : true)));
        if (results.includes(false)) return;
        if (amount() < 10) return info('Importe mínimo', 'El mínimo es S/ 10.');
        ok('¡Gracias por tu donación!', `${$('#dn-monthly').checked ? 'Cada mes' : 'Hoy'}: S/ ${amount()}. Te enviamos el certificado por correo.`);
      });
      draw();
    },
  };
}

export const SECTOR_PAGES = {
  '#/gimnasio': gimnasio,
  '#/empleo': empleo,
  '#/donaciones': donaciones,
};
