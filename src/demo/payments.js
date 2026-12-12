/*
  Pagos: pasarela (panel del comercio), formulario de pago y tarjetas.
  Todo es ficticio: no se envía nada a ningún sitio. Las tarjetas de prueba siguen
  el formato habitual de los entornos de prueba (4242…, 4000…0002).
*/
import { esc, j, ago, wave, ok, info, fail, header, stats, panel, grid, chart, drawer, dl, labeled, badge, $in, COMPANIES, PEOPLE, cols } from './kit.js';

/** Importes con céntimos: en pagos cada céntimo cuenta (kit.money los redondea). */
const money = v => new Intl.NumberFormat('es', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

/* ------------------------------------------------------------ tarjetas */
/** Marca por el prefijo (IIN). */
export const brandOf = n => {
  const d = String(n).replace(/\D/g, '');
  if (/^3[47]/.test(d)) return 'amex';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'mastercard';
  if (/^4/.test(d)) return 'visa';
  if (/^3(0[0-5]|[68])/.test(d)) return 'diners';
  return '';
};
const BRAND = { visa: 'Visa', mastercard: 'Mastercard', amex: 'American Express', diners: 'Diners Club', '': 'Tarjeta' };
/** Algoritmo de Luhn: detecta errores de tecleo en el número. */
export const luhn = n => {
  const d = String(n).replace(/\D/g, '');
  if (d.length < 13) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let x = Number(d[d.length - 1 - i]);
    if (i % 2) {
      x *= 2;
      if (x > 9) x -= 9;
    }
    sum += x;
  }
  return sum % 10 === 0;
};
/** 4242424242424242 → "4242 4242 4242 4242" (Amex: 4-6-5). */
const groupChars = (d, brand) => (brand === 'amex' ? [d.slice(0, 4), d.slice(4, 10), d.slice(10)] : d.match(/.{1,4}/g) || []).filter(Boolean).join(' ');
const groupNum = (n, brand) => groupChars(String(n).replace(/\D/g, '').slice(0, brand === 'amex' ? 15 : 19), brand);

/** Tarjeta dibujada con sami-payment-card (imagen con nombre accesible). */
const ccard = c =>
  `<sami-payment-card brand="${c.brand || 'other'}" last4="${esc(c.last4 || '')}" holder="${esc(c.holder || '')}" expiry="${esc(c.exp || '')}" bank="${esc(c.bank || 'Banco Andino')}" theme="${c.theme || 'blue'}"${
    c.number ? ` number="${esc(c.number)}"` : ''
  }${c.hidden === false ? ' reveal' : ''}${c.frozen ? ' frozen' : ''}${c.label ? ` label="${esc(c.label)}"` : ''}></sami-payment-card>`;

/* ============================================================ PASARELA */
const STATES = { Aprobado: 'success', Rechazado: 'danger', Reembolsado: 'neutral', Pendiente: 'warning', Contracargo: 'danger' };
function txRows() {
  const methods = ['Visa ···· 4242', 'Mastercard ···· 5454', 'Billetera móvil', 'Visa ···· 1881', 'Amex ···· 0005', 'Transferencia', 'Efectivo en agente'];
  const states = ['Aprobado', 'Aprobado', 'Aprobado', 'Rechazado', 'Aprobado', 'Pendiente', 'Aprobado', 'Reembolsado', 'Aprobado', 'Contracargo'];
  return Array.from({ length: 28 }, (_, i) => {
    const who = PEOPLE[i % PEOPLE.length];
    return {
      id: `pay_${(91342 - i * 37).toString(36)}${i}`,
      customer: { name: who, sub: COMPANIES[i % COMPANIES.length] },
      method: methods[(i * 3) % methods.length],
      amount: Math.round((18 + ((i * 47) % 230) + (i % 3) * 0.9) * 100) / 100,
      state: states[i % states.length],
      date: ago(i * 3.4 + 0.2),
    };
  });
}

function pasarela() {
  const days = Array.from({ length: 14 }, (_, i) => `${i < 2 ? 29 + i : i - 1} ${i < 2 ? 'nov' : 'dic'}`);
  const rows = txRows();
  return {
    html:
      header(
        'Pasarela de pagos',
        'Cobros con tarjeta, billetera móvil, transferencia y efectivo de Casa Norte. Abre un pago para ver su recorrido o reembolsarlo.',
        `<sami-switch id="pg-test" label="Modo de prueba" checked></sami-switch><sami-button icon="link" id="pg-link" label="Crear enlace de pago"></sami-button><sami-button variant="primary" icon="credit-card" href="#/pagos/checkout" label="Ver formulario de pago"></sami-button>`,
      ) +
      `<sami-alert id="pg-test-alert" tone="warning" heading="Estás en modo de prueba">Los cobros no mueven dinero real. Usa las tarjetas de prueba del formulario de pago.</sami-alert>` +
      stats([
        { label: 'Volumen procesado', value: '62,4 mil US$', delta: 9.6, trend: [41, 44, 47, 52, 57, 62], period: 'últimos 14 días' },
        { label: 'Tasa de aprobación', value: '94,2 %', delta: 1.1, suffix: ' pp', trend: [92, 92.5, 93, 93.4, 93.8, 94.2], period: 'últimos 14 días' },
        { label: 'Pagos rechazados', value: '73', delta: -12, invert: true, trend: [96, 90, 88, 81, 77, 73], period: 'últimos 14 días' },
        { label: 'Contracargos', value: '0,21 %', delta: -0.04, suffix: ' pp', invert: true, trend: [0.3, 0.28, 0.26, 0.24, 0.22, 0.21], period: 'límite de la red: 0,9 %' },
      ]) +
      grid(
        panel(
          'Volumen por día',
          'Pagos aprobados frente a rechazados, en dólares.',
          chart({ type: 'bar', stacked: true, label: 'Volumen por día', format: 'currency', height: 260, data: { labels: days, series: [{ name: 'Aprobados', values: wave(3900, 90, 14, 700, 3) }, { name: 'Rechazados', values: wave(260, 4, 14, 90, 1) }] } }),
          8,
        ),
        panel(
          'Métodos de pago',
          'Reparto del volumen aprobado.',
          chart({ type: 'donut', label: 'Métodos de pago', format: 'currency', height: 220, data: { labels: ['Tarjeta de crédito', 'Tarjeta de débito', 'Billetera móvil', 'Transferencia', 'Efectivo'], series: [{ name: 'Volumen', values: [29800, 14100, 11200, 4900, 2400] }] } }),
          4,
        ),
        panel(
          'Por qué se rechazan',
          'Motivos que devuelve el banco emisor.',
          chart({ type: 'bar', label: 'Motivos de rechazo', height: 220, data: { labels: ['Fondos insuficientes', 'Datos incorrectos', 'Riesgo de fraude', 'Tarjeta vencida', 'Límite excedido'], series: [{ name: 'Pagos', values: [31, 18, 11, 8, 5] }] } }).replace('<sami-chart ', '<sami-chart horizontal show-values '),
          6,
        ),
        panel(
          'Enlaces de pago',
          'Compártelos por chat o correo: el cliente paga sin crear cuenta.',
          `<ul class="sami-list-unstyled sami-vstack sami-gap-2" id="pg-links">${[
            ['Mochila urbana 22 L', 89, 14],
            ['Taller de cerámica · 20 dic', 45, 32],
            ['Pedido mayorista Delta SAC', 1240, 1],
          ]
            .map(([t, a, n], i) => `<li class="sami-grid sami-items-center sami-gap-1 sami-col-gap-3 sami-border sami-rounded-md sami-p-3" style="grid-template-columns: minmax(0, 1fr) auto"><div class="sami-vstack sami-min-w-0"><strong>${esc(t)}</strong><span class="sami-text-muted sami-small">${money(a)} · ${n} pago${n === 1 ? '' : 's'}</span></div><sami-copy-button style="grid-column: 2; grid-row: 1 / span 2" size="sm" variant="ghost" icon-only target="#pg-l${i}" label="Copiar el enlace de ${esc(t)}"></sami-copy-button><code class="sami-truncate sami-small sami-text-ink-2" id="pg-l${i}">pay.casanorte.example/${['mochila', 'taller-ceramica', 'delta-sac'][i]}</code></li>`)
            .join('')}</ul>`,
          6,
        ),
      ) +
      `<section class="sami-mt-10" aria-labelledby="pg-tx-h">
        <div class="sami-hstack sami-flex-wrap sami-items-end sami-justify-between sami-gap-3 sami-mb-4"><div><h2 class="sami-section-title" id="pg-tx-h">Transacciones</h2><p class="sami-section-sub">Busca por cliente o identificador. Pulsa una fila para ver el detalle.</p></div>
          <sami-segmented id="pg-filter" label="Estado" value="all"></sami-segmented></div>
        <sami-data-table id="pg-table" caption="Transacciones" page-size="8" row-clickable search-placeholder="Buscar cliente, método o ID">
          <sami-button slot="toolbar" size="sm" icon="download" id="pg-export" label="Exportar CSV"></sami-button>
        </sami-data-table>
      </section>` +
      grid(
        panel(
          'Claves de la API',
          'La clave pública va en tu web; la secreta, solo en tu servidor.',
          `<div class="sami-vstack sami-gap-4">
            <sami-text-field id="pg-pk" label="Clave pública" readonly value="pk_test_51NorteLabsCasaNorte8f2a"><sami-copy-button slot="end" size="sm" variant="ghost" icon-only target="#pg-pk" label="Copiar la clave pública"></sami-copy-button></sami-text-field>
            <sami-text-field id="pg-sk" label="Clave secreta" type="password" readonly value="sk_test_51NorteLabs9cd1e77b03a4f6" hint="No la compartas ni la subas a tu repositorio."><sami-toggle-button slot="end" size="sm" icon-only icon="eye" icon-pressed="eye-off" label="Mostrar la clave secreta" label-pressed="Ocultar la clave secreta" id="pg-sk-eye"></sami-toggle-button></sami-text-field>
            <div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-button size="sm" variant="danger-ghost" icon="refresh" id="pg-roll" label="Regenerar la clave secreta"></sami-button></div>
          </div>`,
          6,
        ),
        panel(
          'Webhooks',
          'Avisos que la pasarela envía a tu servidor en cada cambio de un pago.',
          `<sami-list-group label="Webhooks" items="${j([
            { id: 'w1', label: 'https://api.casanorte.example/pagos', description: 'payment.succeeded, payment.failed, refund.created', icon: 'send', badge: '99,8 %', badgeTone: 'success' },
            { id: 'w2', label: 'https://erp.casanorte.example/hooks', description: 'payout.paid', icon: 'send', badge: 'Fallando', badgeTone: 'danger' },
          ])}"></sami-list-group>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-end sami-mt-4"><sami-button size="sm" icon="zap" id="pg-ping" label="Enviar evento de prueba"></sami-button></div>`,
          6,
        ),
      ) +
      drawer(
        'pg-detail',
        'Pago',
        `<div id="pg-d-body"></div>`,
        `<div slot="footer" style="display: contents"><sami-button icon="download" id="pg-d-receipt" label="Recibo"></sami-button><sami-button variant="danger" icon="undo" id="pg-d-refund" label="Reembolsar"></sami-button></div>`,
        'md',
      ) +
      drawer(
        'pg-link-d',
        'Nuevo enlace de pago',
        `<div class="sami-vstack sami-gap-4">
          <sami-text-field id="pg-l-title" label="Concepto" required placeholder="Por ejemplo: Taller de cerámica"></sami-text-field>
          <sami-text-field id="pg-l-amount" label="Importe" type="number" prefix-text="US$" required></sami-text-field>
          <sami-select id="pg-l-cur" label="Moneda" value="USD"></sami-select>
          <sami-chip-group id="pg-l-methods" label="Métodos aceptados" show-label multiple></sami-chip-group>
          <sami-date-picker id="pg-l-exp" label="Caduca el" min="2026-12-13" hint="Opcional"></sami-date-picker>
        </div>`,
        `<div slot="footer" style="display: contents"><sami-button id="pg-l-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="pg-l-save" label="Crear enlace"></sami-button></div>`,
      ),
    init(root) {
      let data = rows.slice();
      let current = null;
      const t = $in(root, '#pg-table');
      t.columns = [
        { key: 'customer', label: 'Cliente', type: 'user', sortable: true },
        { key: 'method', label: 'Método', hideBelow: 760 },
        { key: 'amount', label: 'Importe', type: 'currency', sortable: true },
        { key: 'state', label: 'Estado', type: 'badge', tones: STATES },
        { key: 'date', label: 'Fecha', type: 'date', sortable: true, hideBelow: 900 },
        { key: 'id', label: 'ID', hideBelow: 1100 },
      ];
      const f = $in(root, '#pg-filter');
      f.options = [
        { value: 'all', label: 'Todos' },
        { value: 'Aprobado', label: 'Aprobados' },
        { value: 'Rechazado', label: 'Rechazados' },
        { value: 'Reembolsado', label: 'Reembolsos' },
      ];
      const show = () => (t.rows = f.value === 'all' ? data : data.filter(r => r.state === f.value));
      f.addEventListener('samiChange', show);
      show();
      $in(root, '#pg-test').addEventListener('samiChange', ev => {
        $in(root, '#pg-test-alert').hidden = !ev.detail;
        info(ev.detail ? 'Modo de prueba activado' : 'Modo real activado', ev.detail ? 'Los cobros no mueven dinero.' : 'Los cobros nuevos son reales.');
      });
      const d = $in(root, '#pg-detail');
      const detail = r => {
        current = r;
        d.heading = `${money(r.amount)} · ${r.state}`;
        const fails = r.state === 'Rechazado';
        $in(root, '#pg-d-body').innerHTML =
          dl([
            ['Cliente', `${esc(r.customer.name)} · ${esc(r.customer.sub)}`],
            ['Método', esc(r.method)],
            ['Estado', badge(r.state, STATES[r.state])],
            ['ID', `<code id="pg-d-id">${esc(r.id)}</code> <sami-copy-button size="sm" variant="ghost" icon-only target="#pg-d-id" label="Copiar el ID"></sami-copy-button>`],
            ['Comisión', money(Math.round(r.amount * 0.034 * 100) / 100)],
            ['Neto', money(Math.round(r.amount * 0.966 * 100) / 100)],
          ]) +
          `<h3 class="sami-heading-6 sami-fs-sm sami-mt-5 sami-mb-3">Recorrido</h3><sami-timeline items="${j(
            [
              { title: 'Pago creado', description: 'Formulario de Casa Norte', icon: 'plus', time: r.date },
              { title: 'Verificación 3-D Secure', description: 'El cliente confirmó con el código del banco', icon: 'shield', tone: 'accent', time: r.date },
              fails
                ? { title: 'Rechazado por el emisor', description: 'Fondos insuficientes (código 51)', icon: 'x-circle', tone: 'danger', time: r.date }
                : { title: 'Autorizado y capturado', description: 'Banco Andino · código 004211', icon: 'check', tone: 'success', time: r.date },
              r.state === 'Reembolsado' ? { title: 'Reembolsado', description: 'Llega a la tarjeta en 5 a 10 días', icon: 'undo', time: r.date } : null,
            ].filter(Boolean),
          )}"></sami-timeline>`;
        $in(root, '#pg-d-refund').disabled = r.state !== 'Aprobado';
        d.show();
      };
      t.addEventListener('samiRowClick', ev => detail(ev.detail));
      $in(root, '#pg-d-refund').addEventListener('click', async () => {
        if (!current) return;
        const yes = await window.sami.confirm({
          title: `¿Reembolsar ${money(current.amount)}?`,
          message: `Se devolverá el importe completo a ${current.customer.name}. La comisión no se recupera.`,
          confirmLabel: 'Reembolsar',
          tone: 'danger',
        });
        if (!yes) return;
        current.state = 'Reembolsado';
        data = data.slice();
        show();
        d.close();
        ok('Reembolso creado', `${money(current.amount)} · ${current.customer.name}`);
      });
      $in(root, '#pg-d-receipt').addEventListener('click', () => ok('Recibo descargado', `recibo-${current ? current.id : ''}.pdf`));
      $in(root, '#pg-export').addEventListener('click', () => ok('CSV exportado', `${data.length} transacciones`));
      $in(root, '#pg-sk-eye').addEventListener('samiChange', ev => ($in(root, '#pg-sk').type = ev.detail ? 'text' : 'password'));
      $in(root, '#pg-roll').addEventListener('click', async () => {
        const yes = await window.sami.confirm({ title: '¿Regenerar la clave secreta?', message: 'La clave actual deja de funcionar en 24 horas. Actualiza tu servidor antes.', confirmLabel: 'Regenerar', tone: 'warning' });
        if (yes) ok('Clave regenerada', 'La anterior caduca mañana a esta hora.');
      });
      $in(root, '#pg-ping').addEventListener('click', () => {
        info('Evento enviado', 'payment.succeeded → 2 webhooks');
        setTimeout(() => fail('Un webhook no respondió', 'erp.casanorte.example devolvió 502. Se reintentará en 5 minutos.'), 900);
      });
      const ld = $in(root, '#pg-link-d');
      $in(root, '#pg-l-cur').options = [
        { value: 'USD', label: 'Dólares (USD)' },
        { value: 'PEN', label: 'Soles (PEN)' },
      ];
      const methods = $in(root, '#pg-l-methods');
      methods.options = ['Tarjeta', 'Billetera móvil', 'Transferencia', 'Efectivo'];
      methods.value = ['Tarjeta', 'Billetera móvil'];
      $in(root, '#pg-link').addEventListener('click', () => ld.show());
      $in(root, '#pg-l-cancel').addEventListener('click', () => ld.close());
      $in(root, '#pg-l-save').addEventListener('click', () => {
        const title = $in(root, '#pg-l-title');
        const amount = $in(root, '#pg-l-amount');
        title.error = (title.value || '').trim() ? undefined : 'Escribe el concepto';
        amount.error = Number(amount.value) > 0 ? undefined : 'Escribe un importe mayor que 0';
        if (title.error || amount.error) return;
        const slug = title.value
          .normalize('NFD')
          .replace(/[̀-ͯ]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const i = $in(root, '#pg-links').children.length;
        $in(root, '#pg-links').insertAdjacentHTML(
          'afterbegin',
          `<li><div><strong>${esc(title.value)}</strong><span class="sami-text-muted">${window.sami.formatValue(Number(amount.value), 'currency', { currency: $in(root, '#pg-l-cur').value })} · nuevo</span></div><code id="pg-l${i}">pay.casanorte.example/${esc(slug)}</code><sami-copy-button size="sm" variant="ghost" icon-only target="#pg-l${i}" label="Copiar el enlace"></sami-copy-button></li>`,
        );
        ld.close();
        ok('Enlace creado', `pay.casanorte.example/${slug}`);
      });
    },
  };
}

/* ===================================================== FORMULARIO DE PAGO */
const TEST_CARDS = [
  ['4242 4242 4242 4242', 'Visa · se aprueba'],
  ['4000 0000 0000 3220', 'Visa · pide 3-D Secure (código 123456)'],
  ['4000 0000 0000 0002', 'Visa · el banco la rechaza'],
  ['5555 5555 5555 4444', 'Mastercard · se aprueba'],
  ['3782 822463 10005', 'American Express · se aprueba'],
];
function checkoutPago() {
  const total = 147.25;
  return {
    html:
      header('Formulario de pago', 'Así se ve el pago de la pasarela dentro de tu tienda, hecho con componentes SAMI. Prueba las tarjetas de prueba de abajo.') +
      `${cols([5, 7],
        `<aside class="sami-panel sami-vstack sami-gap-4" aria-label="Resumen de la compra">
          <p class="sami-eyebrow">Casa Norte</p>
          <p class="sami-display-4 sami-tabular-nums sami-m-0">${money(total)}</p>
          <ul class="sami-list-unstyled sami-divide-y sami-small">
            <li class="sami-hstack sami-justify-between sami-py-2"><span>Mochila urbana 22 L</span><span class="sami-tabular-nums">89,00 US$</span></li>
            <li class="sami-hstack sami-justify-between sami-py-2"><span>Botella térmica 750 ml × 2</span><span class="sami-tabular-nums">58,00 US$</span></li>
            <li class="sami-hstack sami-justify-between sami-py-2"><span>Envío estándar</span><span class="sami-tabular-nums">6,00 US$</span></li>
            <li class="sami-hstack sami-justify-between sami-py-2 sami-text-success"><span>Cupón NAVIDAD15</span><span class="sami-tabular-nums">−5,75 US$</span></li>
          </ul>
          <sami-collapse label="Tarjetas de prueba" label-open="Ocultar tarjetas de prueba">
            <ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-mt-2">${TEST_CARDS.map(
              ([n, d], i) => `<li class="sami-hstack sami-flex-wrap sami-gap-2"><code class="sami-code" id="tc${i}">${n}</code><span class="sami-small sami-text-muted sami-flex-grow-1">${esc(d)}</span><sami-button size="sm" variant="ghost" data-fill="${n}" label="Usar"></sami-button></li>`,
            ).join('')}</ul>
          </sami-collapse>
          <p class="sami-hstack sami-gap-2 sami-text-muted sami-small sami-m-0"><sami-icon name="lock" size="14"></sami-icon> Pago cifrado. Casa Norte no ve ni guarda el número de tu tarjeta.</p>
        </aside>`,
        `<section class="sami-panel sami-vstack sami-gap-4" id="cp-pane" aria-labelledby="cp-h">
          <h2 class="sami-panel__title" id="cp-h">Paga ${money(total)}</h2>
          <sami-tabs id="cp-tabs" label="Forma de pago" value="card"></sami-tabs>
          <div data-pane="card">
            <div class="sami-hstack sami-justify-center sami-my-4" id="cp-preview"><sami-payment-card id="cp-card" bank="Banco Andino" label="Vista previa de la tarjeta"></sami-payment-card></div>
            <form class="sami-grid-fit sami-mb-4" id="cp-form" novalidate>
              <sami-text-field id="cp-num" class="sami-g-col-full" label="Número de tarjeta" autocomplete="cc-number" placeholder="1234 1234 1234 1234" icon="credit-card" required></sami-text-field>
              <sami-text-field id="cp-exp" label="Vencimiento" autocomplete="cc-exp" placeholder="MM/AA" required></sami-text-field>
              <sami-text-field id="cp-cvc" label="Código de seguridad" autocomplete="cc-csc" placeholder="CVC" required hint="3 dígitos detrás (4 delante en Amex)."></sami-text-field>
              <sami-text-field id="cp-name" class="sami-g-col-full" label="Nombre del titular" autocomplete="cc-name" placeholder="Como aparece en la tarjeta" required></sami-text-field>
              <sami-select id="cp-inst" class="sami-g-col-full" label="Cuotas" value="1"></sami-select>
              <sami-checkbox id="cp-save" class="sami-g-col-full" label="Guardar la tarjeta para la próxima compra" checked></sami-checkbox>
              <sami-button block class="sami-g-col-full" type="submit" variant="primary" icon="lock" id="cp-pay" label="Pagar ${money(total)}"></sami-button>
            </form>
          </div>
          <div data-pane="wallet" hidden>
            <div class="sami-hstack sami-flex-wrap sami-items-start sami-gap-4">
              <sami-qr-code value="${esc(`https://pagos.casanorte.example/qr?monto=${total.toFixed(2)}&moneda=USD&ref=CN-${Math.round(total * 100)}`)}" size="148" margin="2" label="Código QR para pagar con la billetera móvil"></sami-qr-code>
              <ol class="sami-small sami-text-ink-2 sami-lh-loose">
                <li>Abre tu billetera móvil y elige «Escanear QR».</li>
                <li>Confirma el pago de <strong>${money(total)}</strong> a Casa Norte.</li>
                <li>Esta página se actualiza sola al recibir el pago.</li>
              </ol>
            </div>
            <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-spinner size="sm" label="Esperando el pago" show-label></sami-spinner><sami-button size="sm" variant="ghost" id="cp-wallet-sim" label="Simular pago recibido"></sami-button></div>
          </div>
          <div data-pane="cash" hidden>
            <p class="sami-text-muted">Paga en efectivo en cualquier agente o banca por internet con este código. Vence en 48 horas.</p>
            <div class="sami-hstack sami-gap-2 sami-my-3"><code class="sami-code sami-fs-lg sami-fw-semibold sami-px-3 sami-py-2" id="cp-cip">CIP 4821 7736</code><sami-copy-button size="sm" target="#cp-cip" label="Copiar el código"></sami-copy-button></div>
            ${dl([
              ['Importe', money(total)],
              ['Vence', '14 de diciembre de 2026, 23:59'],
            ])}
          </div>
        </section>`,
      )}
      <sami-modal id="cp-3ds" heading="Verifica que eres tú" description="Banco Andino envió un código de 6 dígitos al +51 ••• ••• 482." size="sm">
        <div class="sami-hstack sami-justify-center sami-py-2"><sami-otp-input id="cp-otp" label="Código de verificación" length="6" hint="En modo de prueba: 123456"></sami-otp-input></div>
        <div slot="footer" style="display: contents"><sami-button id="cp-3ds-cancel" label="Cancelar el pago"></sami-button><sami-button variant="primary" id="cp-3ds-ok" label="Verificar"></sami-button></div>
      </sami-modal>
      <div class="sami-pos-fixed sami-inset-0 sami-d-grid sami-place-items-center sami-z-modal" style="background: var(--sami-overlay)" id="cp-paying" hidden role="status"><sami-spinner size="lg" label="Procesando el pago" show-label></sami-spinner></div>`,
    init(root, reload) {
      const tabs = $in(root, '#cp-tabs');
      tabs.items = [
        { value: 'card', label: 'Tarjeta', icon: 'credit-card' },
        { value: 'wallet', label: 'Billetera móvil', icon: 'phone' },
        { value: 'cash', label: 'Efectivo', icon: 'receipt' },
      ];
      tabs.addEventListener('samiChange', ev => root.querySelectorAll('[data-pane]').forEach(p => (p.hidden = p.dataset.pane !== ev.detail)));
      const num = $in(root, '#cp-num');
      const exp = $in(root, '#cp-exp');
      const cvc = $in(root, '#cp-cvc');
      const name = $in(root, '#cp-name');
      const inst = $in(root, '#cp-inst');
      const plan = n => (n === 1 ? 'Sin cuotas' : `${n} cuotas de ${money(Math.round((total / n) * 100) / 100)}${n <= 3 ? ' · sin intereses' : ''}`);
      inst.options = [1, 3, 6, 12].map(n => ({ value: String(n), label: plan(n), description: n > 3 ? 'Tu banco aplica intereses' : undefined }));
      const st = { flip: false };
      const preview = () => {
        const digits = (num.value || '').replace(/\D/g, '');
        const brand = brandOf(digits);
        const shown = groupChars(digits.slice(0, 19).padEnd(brand === 'amex' ? 15 : 16, '•'), brand);
        Object.assign($in(root, '#cp-card'), {
          brand: brand || 'other',
          holder: (name.value || 'NOMBRE APELLIDO').toUpperCase(),
          expiry: exp.value || 'MM/AA',
          number: shown,
          reveal: true,
          last4: digits.slice(-4),
          cvc: cvc.value || '',
          flipped: st.flip,
          theme: brand === 'mastercard' ? 'dark' : brand === 'amex' ? 'green' : 'blue',
        });
        inst.disabled = brand === '' && digits.length > 0;
      };
      const fmtNum = () => {
        const brand = brandOf(num.value);
        const g = groupNum(num.value, brand);
        if (g !== num.value) num.value = g;
        num.hint = brand ? BRAND[brand] : undefined;
      };
      const fmtExp = () => {
        const d = (exp.value || '').replace(/\D/g, '').slice(0, 4);
        const v = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
        if (v !== exp.value) exp.value = v;
      };
      num.addEventListener('samiInput', () => (fmtNum(), (num.error = undefined), preview()));
      exp.addEventListener('samiInput', () => (fmtExp(), (exp.error = undefined), preview()));
      name.addEventListener('samiInput', () => ((name.error = undefined), preview()));
      cvc.addEventListener('samiInput', () => {
        const v = (cvc.value || '').replace(/\D/g, '').slice(0, 4);
        if (v !== cvc.value) cvc.value = v;
        cvc.error = undefined;
        preview();
      });
      // La tarjeta se da la vuelta mientras escribes el código de seguridad
      cvc.addEventListener('focusin', () => ((st.flip = true), preview()));
      cvc.addEventListener('focusout', () => ((st.flip = false), preview()));
      root.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('[data-fill]');
        if (!b) return;
        num.value = b.dataset.fill;
        exp.value = '12/29';
        cvc.value = brandOf(b.dataset.fill) === 'amex' ? '1234' : '123';
        name.value = 'Ana Torres';
        fmtNum();
        [num, exp, cvc, name].forEach(f => (f.error = undefined));
        preview();
        info('Tarjeta de prueba cargada', b.dataset.fill);
      });
      const validate = () => {
        const digits = (num.value || '').replace(/\D/g, '');
        const brand = brandOf(digits);
        num.error = !digits ? 'Escribe el número de la tarjeta' : !luhn(digits) ? 'El número no es válido: revisa los dígitos' : undefined;
        const m = /^(\d{2})\/(\d{2})$/.exec(exp.value || '');
        const month = m ? Number(m[1]) : 0;
        const expired = m && new Date(2000 + Number(m[2]), month, 1) <= new Date(2026, 11, 1);
        exp.error = !m || month < 1 || month > 12 ? 'Usa el formato MM/AA' : expired ? 'La tarjeta está vencida' : undefined;
        const need = brand === 'amex' ? 4 : 3;
        cvc.error = (cvc.value || '').length !== need ? `Escribe los ${need} dígitos` : undefined;
        name.error = (name.value || '').trim().length < 3 ? 'Escribe el nombre del titular' : undefined;
        const bad = [num, exp, cvc, name].find(f => f.error);
        if (bad) bad.setFocus();
        return !bad;
      };
      const modal = $in(root, '#cp-3ds');
      const paying = $in(root, '#cp-paying');
      const success = method => {
        modal.close();
        const op = `OP-${String(Date.now()).slice(-8)}`;
        $in(root, '#cp-pane').innerHTML = `<sami-empty-state icon="check-circle" heading="Pago aprobado" description="Te enviamos el comprobante a ana.torres@nortelabs.example.">
            <div class="sami-hstack sami-flex-wrap sami-row-gap-2"><span>Operación <strong id="cp-op">${op}</strong></span><sami-copy-button size="sm" target="#cp-op" label="Copiar"></sami-copy-button><sami-button icon="download" id="cp-receipt" label="Descargar comprobante"></sami-button></div>
          </sami-empty-state>${dl([
            ['Importe', money(total)],
            ['Método', esc(method)],
            ['Fecha', new Date().toLocaleString('es', { dateStyle: 'long', timeStyle: 'short' })],
          ])}<div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-justify-center"><sami-button variant="ghost" id="cp-again" label="Hacer otro pago de prueba"></sami-button></div>`;
        ok('Pago aprobado', `${money(total)} · ${op}`);
        $in(root, '#cp-receipt').addEventListener('click', () => ok('Comprobante descargado', `${op}.pdf`));
        $in(root, '#cp-again').addEventListener('click', () => reload());
      };
      $in(root, '#cp-form').addEventListener('submit', ev => {
        ev.preventDefault();
        if (!validate()) return fail('Revisa los datos de la tarjeta');
        const digits = num.value.replace(/\D/g, '');
        paying.hidden = false;
        setTimeout(() => {
          paying.hidden = true;
          if (digits === '4000000000000002') {
            num.error = 'Tu banco rechazó el pago (fondos insuficientes). Prueba con otra tarjeta.';
            num.setFocus();
            fail('Pago rechazado', 'Fondos insuficientes · código 51');
          } else if (digits === '4000000000003220') {
            modal.show();
            setTimeout(() => $in(root, '#cp-otp').setFocus(), 120);
          } else success(`${BRAND[brandOf(digits)]} ···· ${digits.slice(-4)}${inst.value !== '1' ? ` · ${inst.value} cuotas` : ''}`);
        }, 1300);
      });
      const verify = () => {
        const o = $in(root, '#cp-otp');
        if (o.value === '123456') success(`Visa ···· 3220 · verificada con 3-D Secure`);
        else o.error = 'El código no coincide. En modo de prueba es 123456.';
      };
      $in(root, '#cp-3ds-ok').addEventListener('click', verify);
      $in(root, '#cp-otp').addEventListener('samiComplete', verify);
      $in(root, '#cp-3ds-cancel').addEventListener('click', () => {
        modal.close();
        fail('Pago cancelado', 'No se cobró nada.');
      });
      $in(root, '#cp-wallet-sim').addEventListener('click', () => success('Billetera móvil'));
      preview();
    },
  };
}

/* ============================================================== TARJETAS */
const SAVED = [
  { id: 'c1', brand: 'visa', last4: '4242', exp: '08/28', holder: 'ANA TORRES', theme: 'blue', bank: 'Banco Andino', def: true },
  { id: 'c2', brand: 'mastercard', last4: '5454', exp: '03/27', holder: 'ANA TORRES', theme: 'dark', bank: 'Banco del Pacífico' },
  { id: 'c3', brand: 'amex', last4: '0005', exp: '11/29', holder: 'ANA TORRES', theme: 'green', bank: 'American Express' },
];
const VIRTUAL = [
  { id: 'v1', who: 'Lucía Paredes', use: 'Publicidad digital', last4: '7731', limit: 3000, spent: 2140, frozen: false, theme: 'violet' },
  { id: 'v2', who: 'Mateo Quispe', use: 'Software y suscripciones', last4: '1182', limit: 1500, spent: 1430, frozen: false, theme: 'blue' },
  { id: 'v3', who: 'Diego Ramos', use: 'Viajes', last4: '9046', limit: 5000, spent: 620, frozen: true, theme: 'dark' },
];
function tarjetas() {
  return {
    html:
      header(
        'Tarjetas',
        'Tus tarjetas guardadas y las tarjetas virtuales del equipo, con límite propio y congelado al instante.',
        `<sami-button icon="plus" id="tj-add" label="Añadir tarjeta"></sami-button><sami-button variant="primary" icon="sparkles" id="tj-new" label="Nueva tarjeta virtual"></sami-button>`,
      ) +
      `<section aria-labelledby="tj-saved-h">
        <h2 class="sami-section-title" id="tj-saved-h">Tarjetas guardadas</h2>
        <p class="sami-section-sub">La predeterminada se usa en las suscripciones y compras con un clic.</p>
        <div class="sami-grid-fit sami-mt-4" id="tj-saved"></div>
      </section>
      <section class="sami-mt-10" aria-labelledby="tj-virt-h">
        <h2 class="sami-section-title" id="tj-virt-h">Tarjetas virtuales del equipo</h2>
        <p class="sami-section-sub">Una tarjeta por persona y uso. Congélala si no la reconoces: ningún cobro pasará hasta que la reactives.</p>
        <div class="sami-grid-fit sami-mt-4" id="tj-virtual"></div>
      </section>` +
      grid(
        panel(
          'Últimos cargos',
          'Movimientos de todas las tarjetas.',
          `<sami-list-group label="Últimos cargos" items="${j([
            { id: 'm1', label: 'Anuncios en buscadores', description: 'Virtual ···· 7731 · Lucía Paredes', icon: 'globe', meta: '−420,00 US$' },
            { id: 'm2', label: 'Licencias de diseño', description: 'Virtual ···· 1182 · Mateo Quispe', icon: 'layers', meta: '−79,00 US$' },
            { id: 'm3', label: 'Reembolso de hotel', description: 'Virtual ···· 9046 · Diego Ramos', icon: 'undo', meta: '+135,00 US$', badge: 'Reembolso', badgeTone: 'success' },
            { id: 'm4', label: 'Suscripción SAMI Suite', description: 'Visa ···· 4242 · Ana Torres', icon: 'repeat', meta: '−249,00 US$' },
            { id: 'm5', label: 'Intento bloqueado', description: 'Virtual ···· 9046 · tarjeta congelada', icon: 'shield', meta: '−58,00 US$', badge: 'Bloqueado', badgeTone: 'danger' },
          ])}"></sami-list-group>`,
          8,
        ),
        panel(
          'Gasto del mes',
          'Por tarjeta virtual, frente a su límite.',
          chart({ type: 'donut', label: 'Gasto del mes por tarjeta', format: 'currency', height: 220, data: { labels: VIRTUAL.map(v => v.use), series: [{ name: 'Gasto', values: VIRTUAL.map(v => v.spent) }] } }),
          4,
        ),
      ) +
      drawer(
        'tj-add-d',
        'Añadir tarjeta',
        `<div class="sami-vstack sami-gap-4">
          <sami-text-field id="tj-num" label="Número de tarjeta" icon="credit-card" placeholder="1234 1234 1234 1234" required></sami-text-field>
          <div class="sami-grid-fit">
            <sami-text-field id="tj-exp" label="Vencimiento" placeholder="MM/AA" required></sami-text-field>
            <sami-text-field id="tj-cvc" label="CVC" required></sami-text-field>
          </div>
          <sami-checkbox id="tj-def" label="Usar como predeterminada"></sami-checkbox>
        </div>`,
        `<div slot="footer" style="display: contents"><sami-button id="tj-add-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="tj-add-save" label="Guardar tarjeta"></sami-button></div>`,
      ) +
      drawer(
        'tj-new-d',
        'Nueva tarjeta virtual',
        `<div class="sami-vstack sami-gap-4">
          <sami-combobox id="tj-who" label="Para" required placeholder="Busca a una persona"></sami-combobox>
          <sami-text-field id="tj-use" label="Uso" required placeholder="Por ejemplo: Publicidad digital"></sami-text-field>
          <sami-range id="tj-limit" label="Límite mensual" min="100" max="10000" step="100" value="2000" value-format="currency"></sami-range>
          <sami-date-picker id="tj-until" type="month" label="Válida hasta" min="2027-01" max="2031-12" value="2028-12"></sami-date-picker>
          <sami-chip-group id="tj-cats" label="Comercios permitidos" show-label multiple></sami-chip-group>
        </div>`,
        `<div slot="footer" style="display: contents"><sami-button id="tj-new-cancel" label="Cancelar"></sami-button><sami-button variant="primary" id="tj-new-save" label="Crear tarjeta"></sami-button></div>`,
      ),
    init(root) {
      const saved = SAVED.map(c => ({ ...c }));
      const virtual = VIRTUAL.map(v => ({ ...v }));
      const renderSaved = () => {
        $in(root, '#tj-saved').innerHTML = saved
          .map(
            c => `<article class="sami-panel sami-vstack sami-gap-4" data-card="${c.id}">
            <div class="sami-hstack sami-justify-center" style="--sami-pcard-width: 100%">${ccard(c)}</div>
            <div class="sami-hstack sami-flex-wrap sami-gap-2">
              <div class="sami-vstack sami-flex-grow-1 sami-min-w-0"><strong>${BRAND[c.brand]} ···· ${c.last4}</strong><span class="sami-text-muted sami-small">Vence ${c.exp}</span></div>
              ${c.def ? `<sami-badge tone="accent" dot>Predeterminada</sami-badge>` : `<sami-button size="sm" variant="ghost" data-def="${c.id}" label="Hacer predeterminada"></sami-button>`}
              <sami-tooltip text="Eliminar"><sami-close-button size="sm" label="Eliminar ${BRAND[c.brand]} ···· ${c.last4}" data-del="${c.id}"></sami-close-button></sami-tooltip>
            </div>
          </article>`,
          )
          .join('');
      };
      const renderVirtual = () => {
        $in(root, '#tj-virtual').innerHTML = virtual
          .map(v => {
            const pct = Math.round((v.spent / v.limit) * 100);
            return `<article class="sami-panel sami-vstack sami-gap-4" data-v="${v.id}">
            <div class="sami-hstack sami-justify-center" style="--sami-pcard-width: 100%">${ccard({ brand: 'visa', last4: v.last4, exp: '12/28', holder: v.who.toUpperCase(), theme: v.theme, bank: 'Norte Labs · Virtual', hidden: !v.reveal, number: `4815 9302 6617 ${v.last4}`, frozen: v.frozen })}</div>
            <div class="sami-vstack sami-gap-3">
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-avatar name="${esc(v.who)}" size="28" decorative></sami-avatar><div><strong>${esc(v.who)}</strong><br /><span class="sami-text-muted">${esc(v.use)}</span></div></div>
              <sami-progress label="Gastado este mes" value="${v.spent}" max="${v.limit}" tone="${pct >= 90 ? 'danger' : pct >= 70 ? 'warning' : 'accent'}" value-text="${money(v.spent)} de ${money(v.limit)}"></sami-progress>
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
                <sami-switch label="Congelar" ${v.frozen ? 'checked' : ''} data-freeze="${v.id}"></sami-switch>
                <sami-toggle-button class="sami-ms-auto" size="sm" icon="eye" icon-pressed="eye-off" label="Ver número" label-pressed="Ocultar" ${v.reveal ? 'pressed' : ''} data-reveal="${v.id}"></sami-toggle-button>
              </div>
            </div>
          </article>`;
          })
          .join('');
      };
      root.addEventListener('click', async ev => {
        const el = ev.target.closest && ev.target.closest('[data-def],[data-del]');
        if (!el) return;
        if (el.dataset.def) {
          saved.forEach(c => (c.def = c.id === el.dataset.def));
          renderSaved();
          ok('Tarjeta predeterminada cambiada');
        } else {
          const c = saved.find(x => x.id === el.dataset.del);
          if (c.def) return fail('No puedes eliminar la predeterminada', 'Elige otra como predeterminada primero.');
          const yes = await window.sami.confirm({ title: `¿Eliminar ${BRAND[c.brand]} ···· ${c.last4}?`, message: 'Tendrás que volver a escribir sus datos para usarla.', confirmLabel: 'Eliminar', tone: 'danger' });
          if (!yes) return;
          saved.splice(saved.indexOf(c), 1);
          renderSaved();
          ok('Tarjeta eliminada');
        }
      });
      root.addEventListener('samiChange', ev => {
        const ds = ev.target.dataset || {};
        if (ds.freeze) {
          const v = virtual.find(x => x.id === ds.freeze);
          v.frozen = ev.detail;
          renderVirtual();
          (ev.detail ? info : ok)(ev.detail ? 'Tarjeta congelada' : 'Tarjeta reactivada', `···· ${v.last4} · ${v.who}`);
        } else if (ds.reveal) {
          const v = virtual.find(x => x.id === ds.reveal);
          v.reveal = ev.detail;
          renderVirtual();
          if (ev.detail) setTimeout(() => ((v.reveal = false), renderVirtual()), 15000);
        }
      });
      // Añadir tarjeta
      const ad = $in(root, '#tj-add-d');
      const n = $in(root, '#tj-num');
      n.addEventListener('samiInput', () => {
        const g = groupNum(n.value, brandOf(n.value));
        if (g !== n.value) n.value = g;
        n.hint = brandOf(n.value) ? BRAND[brandOf(n.value)] : undefined;
      });
      $in(root, '#tj-add').addEventListener('click', () => ad.show());
      $in(root, '#tj-add-cancel').addEventListener('click', () => ad.close());
      $in(root, '#tj-add-save').addEventListener('click', () => {
        const digits = (n.value || '').replace(/\D/g, '');
        const e = $in(root, '#tj-exp');
        const c = $in(root, '#tj-cvc');
        n.error = luhn(digits) ? undefined : 'El número no es válido';
        e.error = /^\d{2}\/\d{2}$/.test(e.value || '') ? undefined : 'Usa el formato MM/AA';
        c.error = /^\d{3,4}$/.test(c.value || '') ? undefined : 'Escribe el código';
        if (n.error || e.error || c.error) return;
        const def = $in(root, '#tj-def').checked;
        if (def) saved.forEach(x => (x.def = false));
        const brand = brandOf(digits);
        saved.push({ id: `c${Date.now()}`, brand, last4: digits.slice(-4), exp: e.value, holder: 'ANA TORRES', theme: brand === 'mastercard' ? 'dark' : brand === 'amex' ? 'green' : 'violet', bank: 'Nueva tarjeta', def });
        renderSaved();
        ad.close();
        ok('Tarjeta guardada', `${BRAND[brand]} ···· ${digits.slice(-4)}`);
      });
      // Nueva virtual
      const nd = $in(root, '#tj-new-d');
      $in(root, '#tj-who').options = PEOPLE.map(p => ({ value: p, label: p }));
      const cats = $in(root, '#tj-cats');
      cats.options = ['Publicidad', 'Software', 'Viajes', 'Restaurantes', 'Suministros'];
      cats.value = ['Software'];
      $in(root, '#tj-new').addEventListener('click', () => nd.show());
      $in(root, '#tj-new-cancel').addEventListener('click', () => nd.close());
      $in(root, '#tj-new-save').addEventListener('click', () => {
        const who = $in(root, '#tj-who');
        const use = $in(root, '#tj-use');
        who.error = who.value ? undefined : 'Elige a la persona';
        use.error = (use.value || '').trim() ? undefined : 'Describe el uso';
        if (who.error || use.error) return;
        const last4 = String(1000 + Math.floor(Math.random() * 8999));
        virtual.unshift({ id: `v${Date.now()}`, who: who.value, use: use.value, last4, limit: Number($in(root, '#tj-limit').value), spent: 0, frozen: false, theme: 'violet' });
        renderVirtual();
        nd.close();
        ok('Tarjeta virtual creada', `···· ${last4} · ${who.value}`);
      });
      renderSaved();
      renderVirtual();
    },
  };
}

export const PAYMENT_PAGES = {
  '#/pagos': pasarela,
  '#/pagos/checkout': checkoutPago,
  '#/pagos/tarjetas': tarjetas,
};
