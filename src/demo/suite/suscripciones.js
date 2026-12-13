/*
  Suscripciones (lado del cliente): «Norte Café Club», café de especialidad cada mes.
  Planes y alta (precios mensual/anual, alta en tres pasos con código promocional),
  «Mi suscripción» (plan, cobros, tarjeta, pausar, cambiar y cancelar con oferta para
  quedarse) y «Entregas» (próximos envíos, elegir el café, saltar o mover un envío).
  La parte de la empresa (suscripciones, cobros, bajas) está en Facturación y pagos.
  Todo con componentes de SAMI; marca, precios y datos ficticios.
*/
import { esc, j, ok, info, header, panel, cols, table, labeled, $in, sectionLinks, ago, inH } from '../kit.js';

const NOTE = `<p class="sami-text-muted sami-fs-sm sami-mt-5">Marca, precios y datos ficticios, solo para demostrar los componentes.</p>`;
const pen = v => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(v);
const day = h => new Date(Date.now() + h * 3600 * 1000).toLocaleDateString('es', { day: 'numeric', month: 'long' });

const PLANS = [
  {
    id: 'descubre',
    name: 'Descubre',
    description: 'Para probar un origen distinto cada mes.',
    price: { monthly: 49, annual: 44 },
    unit: '/mes',
    features: ['1 bolsa de 250 g', 'Molienda a tu gusto', 'Ficha de cata del origen', { text: 'Envío gratis', included: false }],
    cta: 'Elegir Descubre',
  },
  {
    id: 'barista',
    name: 'Barista',
    description: 'El favorito de quien toma café todos los días.',
    price: { monthly: 89, annual: 80 },
    unit: '/mes',
    badge: 'Más elegido',
    highlighted: true,
    features: ['2 bolsas de 250 g', 'Molienda a tu gusto', 'Envío gratis', 'Elige el origen de cada envío'],
    cta: 'Elegir Barista',
  },
  {
    id: 'oficina',
    name: 'Oficina',
    description: 'Para equipos: factura con RUC y entrega en horario de oficina.',
    price: { monthly: 199, annual: 179 },
    unit: '/mes',
    features: ['5 bolsas de 500 g', 'Factura electrónica', 'Envío gratis', 'Cata trimestral para el equipo'],
    cta: 'Elegir Oficina',
  },
];
const planById = id => PLANS.find(p => p.id === id) || PLANS[1];

const ORIGINS = [
  { value: 'cusco', label: 'Cusco · Valle de La Convención', description: 'Chocolate, panela y naranja. Tueste medio.', icon: 'coffee' },
  { value: 'cajamarca', label: 'Cajamarca · Jaén', description: 'Frutos rojos y miel. Tueste claro.', icon: 'coffee' },
  { value: 'amazonas', label: 'Amazonas · Rodríguez de Mendoza', description: 'Cacao y nueces. Tueste medio-oscuro.', icon: 'coffee' },
  { value: 'puno', label: 'Puno · Sandia', description: 'Floral y cítrico. Edición limitada.', icon: 'sparkles' },
];

const FAQ = [
  ['¿Hay permanencia?', 'No. Puedes pausar, cambiar de plan o cancelar desde «Mi suscripción» cuando quieras; el cambio vale desde el siguiente cobro.'],
  ['¿Cuándo se cobra?', 'El día de tu alta y luego cada mes (o cada año en el plan anual). Te avisamos por correo tres días antes.'],
  ['¿Puedo saltarme un envío?', 'Sí, en «Entregas» hasta dos días antes de la fecha. No se cobra ese mes.'],
  ['¿Emiten factura?', 'Sí. En el plan Oficina siempre; en los demás, añade tu RUC en «Mi suscripción».'],
];

/* =================================================== planes y alta */
function planes() {
  return {
    html:
      `<sami-hero layout="split" eyebrow="Norte Café Club" heading="Café de especialidad en tu puerta, cada mes" description="Tostado la semana del envío, de fincas de Cusco, Cajamarca, Amazonas y Puno. Sin permanencia: pausa o cancela cuando quieras." image="img/producto.svg" image-alt="Bolsas de café de Norte Café Club" stats="${j([
        { value: '+3 200', label: 'suscriptores' },
        { value: '4,8', label: 'valoración media' },
        { value: '0', label: 'meses de permanencia' },
      ])}">
        <sami-button slot="actions" variant="primary" icon="coffee" href="#sc-plans" label="Ver planes"></sami-button>
        <sami-button slot="actions" icon="calendar-check" href="#/suscripciones-app/entregas" label="Ya soy suscriptor"></sami-button>
      </sami-hero>` +
      `<section class="sami-mt-8"><sami-section-heading eyebrow="Así funciona" heading="Cuatro pasos y te olvidas" level="2"></sami-section-heading>
        <sami-process variant="steps" numbered items="${j([
          { title: 'Elige tu plan', description: 'Una, dos o cinco bolsas al mes.', icon: 'package' },
          { title: 'Dinos cómo lo preparas', description: 'En grano, para filtro o espresso.', icon: 'coffee' },
          { title: 'Recíbelo cada mes', description: 'Tostado esa semana, en tu puerta.', icon: 'truck' },
          { title: 'Pausa cuando quieras', description: 'Sin llamadas ni permanencia.', icon: 'pause' },
        ])}"></sami-process></section>` +
      `<section class="sami-mt-8" id="sc-plans"><sami-section-heading eyebrow="Planes" heading="Elige cuánto café quieres" description="Con el plan anual pagas 10 % menos." level="2"></sami-section-heading>
        <sami-pricing id="sc-pricing" currency="PEN" show-toggle annual-note="Ahorra 10 %" plans="${j(PLANS)}"></sami-pricing></section>` +
      `<section class="sami-mt-8" id="sc-alta"><sami-section-heading heading="Alta en tres pasos" description="Plan elegido: Barista. Puedes cambiarlo arriba." level="2" heading-id="sc-alta-h"></sami-section-heading>` +
      cols(
        [8, 4],
        `<section class="sami-panel"><sami-wizard id="sc-wizard" submit-label="Confirmar suscripción">
          <div data-step="Tu café" data-description="Molienda y frecuencia">
            <div class="sami-vstack sami-gap-4">
              <sami-radio-group name="molienda" label="¿Cómo lo preparas?" variant="cards" orientation="horizontal" value="filtro" required options="${j([
                { value: 'grano', label: 'En grano', description: 'Lo mueles en casa', icon: 'coffee' },
                { value: 'filtro', label: 'Para filtro', description: 'V60, Chemex, prensa', icon: 'coffee' },
                { value: 'espresso', label: 'Espresso', description: 'Máquina o moka', icon: 'flame' },
              ])}"></sami-radio-group>
              ${labeled('Frecuencia', `<sami-segmented name="frecuencia" label="Frecuencia" value="mensual" options="${j([
                { value: 'quincenal', label: 'Cada 2 semanas' },
                { value: 'mensual', label: 'Cada mes' },
              ])}"></sami-segmented>`)}
            </div>
          </div>
          <div data-step="Entrega" data-description="Dónde y cuándo">
            <div class="sami-vstack sami-gap-4">
              <sami-text-field name="nombre" label="Nombre y apellido" required value="Ana Torres"></sami-text-field>
              <sami-text-field name="direccion" label="Dirección" required value="Av. Los Álamos 245, dpto. 302"></sami-text-field>
              <div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2">
                <sami-select name="distrito" label="Distrito" required value="miraflores" options="${j([
                  { value: 'miraflores', label: 'Miraflores' },
                  { value: 'san-isidro', label: 'San Isidro' },
                  { value: 'surco', label: 'Santiago de Surco' },
                  { value: 'barranco', label: 'Barranco' },
                ])}"></sami-select>
                <sami-select name="franja" label="Franja de entrega" value="manana" options="${j([
                  { value: 'manana', label: '9:00 a 13:00' },
                  { value: 'tarde', label: '14:00 a 18:00' },
                ])}"></sami-select>
              </div>
            </div>
          </div>
          <div data-step="Pago" data-description="Tarjeta y código">
            <div class="sami-vstack sami-gap-4">
              <sami-radio-group name="metodo" label="Método de pago" orientation="horizontal" value="tarjeta" options="${j([
                { value: 'tarjeta', label: 'Tarjeta de crédito o débito' },
                { value: 'yape', label: 'Billetera digital' },
              ])}"></sami-radio-group>
              <sami-promo-code id="sc-promo"></sami-promo-code>
              <sami-checkbox name="acepto" required label="Acepto el cobro recurrente y las condiciones del club"></sami-checkbox>
            </div>
          </div>
        </sami-wizard></section>`,
        `<sami-price-breakdown id="sc-total" heading="Resumen" currency="PEN" total-label="Hoy pagas" lines="${j([
          { label: 'Plan Barista (mensual)', amount: 89 },
          { label: 'Envío', amount: 0, hint: 'Gratis en este plan', tone: 'muted' },
        ])}" total="89"></sami-price-breakdown>
        <sami-alert tone="info"><span>Sin permanencia. Te avisamos tres días antes de cada cobro.</span></sami-alert>`,
      ) +
      `</section>` +
      `<section class="sami-mt-8">` +
      cols(
        [7, 5],
        `<sami-section-heading heading="Preguntas frecuentes" level="2"></sami-section-heading>
         <sami-accordion bordered>${FAQ.map(([q, a]) => `<sami-accordion-item heading="${esc(q)}"><p class="sami-m-0">${esc(a)}</p></sami-accordion-item>`).join('')}</sami-accordion>`,
        `<sami-rating-breakdown heading="Lo que dicen los suscriptores" average="4.8" distribution="${j({ 5: 2410, 4: 520, 3: 96, 2: 24, 1: 11 })}"></sami-rating-breakdown>`,
      ) +
      `</section>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      sectionLinks(root);
      let plan = planById('barista');
      let billing = 'monthly';
      let discount = 0;
      const draw = () => {
        const price = plan.price[billing];
        const months = billing === 'annual' ? 12 : 1;
        const lines = [{ label: `Plan ${plan.name} (${billing === 'annual' ? 'anual' : 'mensual'})`, amount: price * months }];
        lines.push(plan.id === 'descubre' ? { label: 'Envío', amount: 8 * months } : { label: 'Envío', amount: 0, hint: 'Gratis en este plan', tone: 'muted' });
        if (discount) lines.push({ label: 'Código NORTE20', amount: -Math.round(price * months * discount), tone: 'discount' });
        const total = lines.reduce((a, l) => a + l.amount, 0);
        const box = $('#sc-total');
        box.lines = lines;
        box.total = total;
        $('#sc-alta sami-section-heading').description = `Plan elegido: ${plan.name}. Puedes cambiarlo arriba.`;
      };
      $('#sc-pricing').addEventListener('samiSelect', ev => {
        plan = planById(ev.detail.plan.id);
        draw();
        ok(`Plan ${plan.name}`, 'Completa el alta en tres pasos.');
        $('#sc-alta').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      $('#sc-pricing').addEventListener('samiChange', ev => {
        billing = ev.detail === 'annual' ? 'annual' : 'monthly';
        draw();
      });
      const promo = $('#sc-promo');
      promo.validate = code => {
        const okCode = String(code).trim().toUpperCase() === 'NORTE20';
        discount = okCode ? 0.2 : 0;
        draw();
        return okCode ? { ok: true, message: '20 % en tu primer cobro' } : { ok: false, message: 'Código no válido. Prueba con NORTE20' };
      };
      promo.addEventListener('samiRemove', () => {
        discount = 0;
        draw();
      });
      $('#sc-wizard').addEventListener('samiSubmit', () => {
        ok('¡Bienvenida al club!', `Plan ${plan.name}: tu primer envío sale el ${day(72)}.`);
        location.hash = '#/suscripciones-app/cuenta';
      });
      draw();
    },
  };
}

/* =================================================== mi suscripción */
function cuenta() {
  const invoices = [0, 1, 2, 3, 4, 5].map(i => ({ id: `B001-${String(20412 - i * 37).padStart(8, '0')}`, date: ago(24 * (3 + i * 30)), amount: 89, state: i === 0 ? 'Pendiente' : 'Pagada' }));
  return {
    html:
      header(
        'Mi suscripción',
        'Norte Café Club · Ana Torres',
        `<sami-button id="sc-pause" icon="pause" label="Pausar"></sami-button><sami-button id="sc-change" variant="primary" icon="repeat" label="Cambiar de plan"></sami-button>`,
      ) +
      `<sami-banner id="sc-paused" tone="warning" heading="Suscripción en pausa" message="No se cobrará ni se enviará café hasta la fecha que elegiste." action-label="Reanudar ahora" hidden></sami-banner>` +
      cols(
        [8, 4],
        panel(
          'Plan Barista',
          `Activo desde marzo de 2025 · se renueva el ${day(24 * 9)}`,
          `<sami-facts variant="tiles" columns="4" items="${j([
            { value: pen(89), label: 'próximo cobro', hint: day(24 * 9) },
            { value: day(24 * 6), label: 'próxima entrega' },
            { value: 'Para filtro', label: 'molienda' },
            { value: '14', label: 'envíos recibidos' },
          ])}"></sami-facts>
          <sami-progress class="sami-mt-4" label="Ciclo actual" value="21" max="30" value-text="Día 21 de 30"></sami-progress>`,
        ) +
          `<section class="sami-panel" id="sc-plans-box" hidden><sami-section-heading heading="Cambiar de plan" description="El cambio vale desde el próximo cobro; no pagas nada hoy." level="3"></sami-section-heading>
            <sami-pricing id="sc-pricing2" currency="PEN" plans="${j(PLANS.map(p => (p.id === 'barista' ? { ...p, current: true, cta: 'Tu plan' } : { ...p, cta: `Pasar a ${p.name}` })))}"></sami-pricing></section>` +
          table({
            caption: 'Cobros y comprobantes',
            searchable: false,
            pageSize: 6,
            columns: [
              { key: 'id', label: 'Boleta' },
              { key: 'date', label: 'Fecha', type: 'date' },
              { key: 'amount', label: 'Importe', type: 'currency', currency: 'PEN' },
              { key: 'state', label: 'Estado', type: 'badge', tones: { Pagada: 'success', Pendiente: 'warning' } },
            ],
            rows: invoices,
          }),
        `<section class="sami-panel sami-vstack sami-gap-3"><h3 class="sami-panel__title">Método de pago</h3>
           <sami-payment-card brand="visa" last4="4821" holder="ANA TORRES" expiry="08/28" theme="dark" label="Tarjeta de la suscripción"></sami-payment-card>
           <sami-button id="sc-card" icon="credit-card" label="Cambiar tarjeta"></sami-button></section>
         <sami-usage-card heading="Envíos gratis del año" description="Tu plan incluye 12" value="7" max="12" value-text="7 de 12"></sami-usage-card>
         <section class="sami-panel sami-vstack sami-gap-2"><h3 class="sami-panel__title">Comprobantes con RUC</h3>
           <sami-text-field id="sc-ruc" label="RUC para tus facturas" inputmode="numeric" pattern="(10|20)[0-9]{9}" pattern-message="11 dígitos y empieza por 10 o 20." placeholder="20999000123"></sami-text-field>
           <sami-button id="sc-ruc-save" size="sm" label="Guardar RUC"></sami-button></section>
         <section class="sami-panel sami-vstack sami-gap-2"><h3 class="sami-panel__title">Cancelar la suscripción</h3>
           <p class="sami-m-0 sami-text-ink-2 sami-fs-sm">Tu café sigue llegando hasta el final del ciclo pagado.</p>
           <sami-button id="sc-cancel" variant="danger-ghost" icon="x-circle" label="Cancelar suscripción"></sami-button></section>`,
      ) +
      `<sami-modal id="sc-pause-modal" heading="Pausar la suscripción" description="No se cobrará ni se enviará café durante la pausa." size="sm">
        ${labeled('¿Cuánto tiempo?', `<sami-segmented id="sc-pause-len" label="¿Cuánto tiempo?" value="1" options="${j([
          { value: '1', label: '1 mes' },
          { value: '2', label: '2 meses' },
          { value: '3', label: '3 meses' },
        ])}"></sami-segmented>`)}
        <sami-button slot="footer" id="sc-pause-no" label="Volver"></sami-button>
        <sami-button slot="footer" id="sc-pause-ok" variant="primary" icon="pause" label="Pausar"></sami-button>
      </sami-modal>
      <sami-modal id="sc-cancel-modal" heading="¿Por qué te vas?" description="Nos ayuda a mejorar. Después podrás confirmar la baja." size="md">
        <div class="sami-vstack sami-gap-4">
          <sami-radio-group id="sc-reason" label="Motivo" value="precio" options="${j([
            { value: 'precio', label: 'Es caro para mí ahora' },
            { value: 'mucho', label: 'Me sobra café' },
            { value: 'sabor', label: 'No me gustaron los últimos orígenes' },
            { value: 'otro', label: 'Otro motivo' },
          ])}"></sami-radio-group>
          <sami-coupon id="sc-offer" value="30 %" heading="Quédate 3 meses con descuento" description="Sigue en Barista por S/ 62,30 al mes durante tres meses." code="QUEDATE30" action-label="Aplicar"></sami-coupon>
        </div>
        <sami-button slot="footer" id="sc-cancel-yes" variant="danger" label="Cancelar igualmente"></sami-button>
        <sami-button slot="footer" id="sc-cancel-stay" variant="primary" label="Me quedo"></sami-button>
      </sami-modal>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      const pauseModal = $('#sc-pause-modal');
      const cancelModal = $('#sc-cancel-modal');
      $('#sc-change').addEventListener('click', () => {
        const box = $('#sc-plans-box');
        box.hidden = !box.hidden;
        if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      $('#sc-pricing2').addEventListener('samiSelect', ev => {
        if (ev.detail.plan.id === 'barista') return;
        ok(`Cambio a ${ev.detail.plan.name} programado`, `Desde el próximo cobro, el ${day(24 * 9)}.`);
        $('#sc-plans-box').hidden = true;
      });
      $('#sc-pause').addEventListener('click', () => pauseModal.show());
      $('#sc-pause-no').addEventListener('click', () => pauseModal.close());
      $('#sc-pause-ok').addEventListener('click', () => {
        const n = Number($('#sc-pause-len').value || 1);
        pauseModal.close();
        const b = $('#sc-paused');
        b.message = `No se cobrará ni se enviará café hasta el ${day(24 * 30 * n)}.`;
        b.hidden = false;
        ok('Suscripción en pausa', `${n} ${n === 1 ? 'mes' : 'meses'}`);
      });
      $('#sc-paused').addEventListener('samiAction', () => {
        $('#sc-paused').hidden = true;
        ok('Suscripción reanudada', `Tu próximo envío sale el ${day(24 * 6)}.`);
      });
      $('#sc-card').addEventListener('click', () => info('Cambiar tarjeta', 'En una app real se abre el formulario seguro del procesador de pagos.'));
      $('#sc-ruc-save').addEventListener('click', async () => {
        const f = $('#sc-ruc');
        const valid = typeof f.checkValidity === 'function' ? await f.checkValidity() : true;
        if (valid && f.value) ok('RUC guardado', 'Tus próximos comprobantes serán facturas.');
      });
      $('#sc-cancel').addEventListener('click', () => cancelModal.show());
      const stay = msg => {
        cancelModal.close();
        ok('¡Qué bueno que te quedas!', msg);
      };
      $('#sc-cancel-stay').addEventListener('click', () => stay('Tu suscripción sigue igual.'));
      $('#sc-offer').addEventListener('samiApply', () => stay('Descuento del 30 % aplicado los próximos 3 meses.'));
      $('#sc-cancel-yes').addEventListener('click', () => {
        cancelModal.close();
        info('Baja confirmada', `Recibirás el último envío el ${day(24 * 6)}. Puedes volver cuando quieras.`);
      });
    },
  };
}

/* ======================================================== entregas */
function entregas() {
  return {
    html:
      header('Entregas', 'Norte Café Club · plan Barista, cada mes', `<sami-button id="sc-skip" icon="x-circle" label="Saltar el próximo envío"></sami-button>`) +
      cols(
        [7, 5],
        panel(
          'Elige el café del próximo envío',
          `Sale el ${day(24 * 6)} · puedes cambiarlo hasta 2 días antes`,
          `<sami-radio-group id="sc-origin" label="Origen" hide-label variant="cards" value="cusco" options="${j(ORIGINS)}"></sami-radio-group>
           <div class="sami-hstack sami-flex-wrap sami-gap-3 sami-mt-4 sami-items-end">
             <sami-date-picker id="sc-date" label="Fecha de entrega" value="${inH(24 * 6).slice(0, 10)}"></sami-date-picker>
             <sami-button id="sc-save" variant="primary" icon="check" label="Guardar cambios"></sami-button>
           </div>`,
        ),
        panel(
          'Envíos',
          'El próximo y los anteriores',
          `<sami-timeline items="${j([
            { title: 'Próximo envío', description: 'Cusco · Valle de La Convención · 2 bolsas para filtro', time: inH(24 * 6), icon: 'package', tone: 'accent' },
            { title: 'Entregado', description: 'Cajamarca · Jaén · 2 bolsas para filtro', time: ago(24 * 24), icon: 'check', tone: 'success' },
            { title: 'Saltado', description: 'Pediste saltar este mes', time: ago(24 * 54), icon: 'x-circle', tone: 'neutral' },
            { title: 'Entregado', description: 'Amazonas · 2 bolsas en grano', time: ago(24 * 84), icon: 'check', tone: 'success' },
          ])}"></sami-timeline>`,
        ),
      ) +
      `<section class="sami-panel sami-mt-4"><sami-section-heading heading="Valora tu último café" description="Cajamarca · Jaén. Tu nota ayuda a elegir los próximos orígenes." level="3"></sami-section-heading>
        <div class="sami-hstack sami-flex-wrap sami-gap-4 sami-items-end">
          <sami-rating id="sc-rate" label="Tu valoración" value="4"></sami-rating>
          <sami-textarea id="sc-notes" label="¿Qué te pareció?" rows="2" placeholder="Me gustó el dulzor, lo prefiero menos ácido…"></sami-textarea>
          <sami-button id="sc-rate-send" label="Enviar valoración"></sami-button>
        </div></section>` +
      NOTE,
    init(root) {
      const $ = s => $in(root, s);
      $('#sc-save').addEventListener('click', () => {
        const o = ORIGINS.find(x => x.value === $('#sc-origin').value) || ORIGINS[0];
        ok('Próximo envío actualizado', o.label);
      });
      $('#sc-skip').addEventListener('click', async () => {
        const yes = window.samiConfirm ? await window.samiConfirm({ title: '¿Saltar el próximo envío?', message: 'No se cobrará este mes. El siguiente sale en 30 días.', confirmLabel: 'Saltar envío' }) : true;
        if (yes) info('Envío saltado', 'No se cobrará este mes.');
      });
      $('#sc-rate-send').addEventListener('click', () => ok('¡Gracias por tu valoración!', `${$('#sc-rate').value} de 5`));
    },
  };
}

export const SUBSCRIPTION_PAGES = {
  '#/suscripciones-app': planes,
  '#/suscripciones-app/cuenta': cuenta,
  '#/suscripciones-app/entregas': entregas,
};
