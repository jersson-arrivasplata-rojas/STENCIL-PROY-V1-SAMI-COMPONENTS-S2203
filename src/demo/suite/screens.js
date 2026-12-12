/*
  Pantallas sueltas: acceso (11 tipos × 2 estilos), precios, búsqueda, historial,
  próximamente, mantenimiento y errores. Se muestran dentro de un marco con vista
  de escritorio o móvil, para verlas tal como las vería alguien fuera del panel.
*/
import { esc, j, ok, info, fail, header, labeled, $in } from '../kit.js';
import { PEOPLE } from './data.js';

const LOGO = `<svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--sami-accent)" /><rect x="8" y="16" width="4" height="8" rx="2" fill="#fff" opacity=".55" /><rect x="14" y="11" width="4" height="13" rx="2" fill="#fff" opacity=".8" /><rect x="20" y="7" width="4" height="17" rx="2" fill="#fff" /></svg>`;
const mailOk = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '');

/** Marco con barra de navegador y conmutadores de estilo y vista. */
function framed(slug, title, desc, inner, o = {}) {
  return (
    header(title, desc) +
    `<div class="demo-frame-tools">
      ${o.styles ? labeled('Estilo', `<sami-segmented id="sc-style" label="Estilo" value="card"></sami-segmented>`) : ''}
      ${labeled('Vista', `<sami-segmented id="sc-device" label="Vista" value="desktop"></sami-segmented>`)}
      ${o.tools || ''}
    </div>
    <div class="demo-frame" id="sc-frame" data-device="desktop">
      <div class="demo-frame__bar" aria-hidden="true"><i></i><i></i><i></i><span class="demo-frame__url">app.samisuite.example/${esc(slug)}</span></div>
      <div class="demo-frame__view">${inner}</div>
    </div>`
  );
}
function wireFrame(root) {
  const dev = $in(root, '#sc-device');
  dev.options = [
    { value: 'desktop', label: 'Escritorio', icon: 'monitor' },
    { value: 'mobile', label: 'Móvil', icon: 'smartphone' },
  ];
  dev.addEventListener('samiChange', ev => ($in(root, '#sc-frame').dataset.device = ev.detail));
  const st = $in(root, '#sc-style');
  if (st) {
    st.options = [
      { value: 'card', label: 'Tarjeta' },
      { value: 'split', label: 'Dividida' },
    ];
    st.addEventListener('samiChange', ev => ($in(root, '#sc-auth').className = `demo-authx demo-authx--${ev.detail}`));
  }
}

/* ================================================================ acceso */
const aside = `<aside class="demo-authx__aside" aria-hidden="true">
  <div class="demo-authx__brand">${LOGO}<strong>SAMI Suite</strong></div>
  <blockquote>«Pasamos de cinco hojas de cálculo a un solo panel. Cerramos el mes en dos días.»<footer>— Valeria Soto, Finanzas en Norte Labs</footer></blockquote>
  <ul><li><sami-icon name="check" size="16"></sami-icon>Informes en tiempo real</li><li><sami-icon name="check" size="16"></sami-icon>Facturación y pagos</li><li><sami-icon name="check" size="16"></sami-icon>Accesible y en español</li></ul>
</aside>`;
const authShell = (head, body, foot = '') => `<div class="demo-authx demo-authx--card" id="sc-auth">${aside}
  <div class="demo-authx__main"><article class="demo-authx__card">
    <div class="demo-authx__head">${LOGO}${head}</div>
    ${body}
  </article>${foot ? `<p class="demo-authx__foot">${foot}</p>` : ''}</div></div>`;
const h1 = (t, sub) => `<h1 class="demo-authx__title">${esc(t)}</h1>${sub ? `<p class="demo-authx__sub">${sub}</p>` : ''}`;
const legal = '<a href="#/terminos">Términos</a> · <a href="#/privacidad">Privacidad</a> · <a href="#/ayuda">Ayuda</a>';
const btn = (id, label, variant = 'primary', extra = '') => `<sami-button class="demo-authx__btn" id="${id}" variant="${variant}" label="${esc(label)}"${extra}></sami-button>`;
const or = '<div class="demo-authx__or"><span>o</span></div>';
const sso = `${btn('sc-google', 'Continuar con Google', 'secondary', ' icon="globe"')}${btn('sc-sso-btn', 'Entrar con SSO de tu empresa', 'secondary', ' icon="key" href="#/pantallas/sso"')}`;

const AUTH = {
  acceso: {
    title: 'Inicio de sesión',
    desc: 'La entrada habitual: correo y contraseña, recordar sesión, SSO y enlace a registro.',
    html: () =>
      authShell(
        h1('Te damos la bienvenida', 'Entra para seguir con tu trabajo.'),
        `<form id="sc-form" class="demo-stack" novalidate>
          <sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>
          <sami-password-field id="sc-pass" label="Contraseña" autocomplete="current-password" show-strength="false" min-length="6" required></sami-password-field>
          <div class="demo-row demo-authx__row"><sami-checkbox label="Mantener la sesión iniciada" checked></sami-checkbox><a href="#/pantallas/olvido">¿Olvidaste tu contraseña?</a></div>
          ${btn('sc-submit', 'Entrar')}
        </form>${or}${sso}
        <p class="demo-authx__alt">¿No tienes cuenta? <a href="#/pantallas/registro">Crea una gratis</a></p>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const m = $in(root, '#sc-mail');
        const p = $in(root, '#sc-pass');
        m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido, como nombre@empresa.com';
        p.error = (p.value || '').length >= 6 ? undefined : 'La contraseña tiene al menos 6 caracteres';
        if (m.error) return m.setFocus && m.setFocus();
        if (p.error) return;
        ok('Datos correctos', 'Falta el segundo paso');
        location.hash = '#/pantallas/dos-pasos';
      });
      $in(root, '#sc-google').addEventListener('click', () => info('Abriendo Google', 'En una app real se abre la ventana del proveedor.'));
    },
  },
  registro: {
    title: 'Registro',
    desc: 'Crear cuenta con nombre, correo, empresa y contraseña con indicador de seguridad.',
    html: () =>
      authShell(
        h1('Crea tu cuenta', '14 días gratis. Sin tarjeta.'),
        `<form id="sc-form" class="demo-stack" novalidate>
          <div class="demo-form demo-form--two"><sami-text-field id="sc-first" label="Nombre" autocomplete="given-name" required></sami-text-field><sami-text-field id="sc-last" label="Apellido" autocomplete="family-name"></sami-text-field></div>
          <sami-text-field id="sc-mail" label="Correo de trabajo" type="email" autocomplete="email" required></sami-text-field>
          <sami-text-field id="sc-company" label="Empresa" autocomplete="organization"></sami-text-field>
          <sami-password-field id="sc-pass" label="Contraseña" autocomplete="new-password" required></sami-password-field>
          <sami-checkbox id="sc-terms" label="Acepto los términos y la política de privacidad" required></sami-checkbox>
          ${btn('sc-submit', 'Crear cuenta')}
        </form>${or}${btn('sc-google', 'Registrarme con Google', 'secondary', ' icon="globe"')}
        <p class="demo-authx__alt">¿Ya tienes cuenta? <a href="#/pantallas/acceso">Entra</a></p>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const f = $in(root, '#sc-first');
        const m = $in(root, '#sc-mail');
        const p = $in(root, '#sc-pass');
        const t = $in(root, '#sc-terms');
        f.error = (f.value || '').trim() ? undefined : 'Escribe tu nombre';
        m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido';
        p.error = (p.value || '').length >= 8 ? undefined : 'Usa al menos 8 caracteres';
        t.error = t.checked ? undefined : 'Necesitas aceptar los términos para seguir';
        const bad = [f, m, p, t].find(x => x.error);
        if (bad) return bad.setFocus && bad.setFocus();
        location.hash = '#/pantallas/verificar-correo';
      });
      $in(root, '#sc-google').addEventListener('click', () => info('Abriendo Google'));
    },
  },
  olvido: {
    title: 'Contraseña olvidada',
    desc: 'Pide un enlace para crear otra contraseña. Muestra el estado «enviado».',
    html: () =>
      authShell(
        h1('¿Olvidaste tu contraseña?', 'Te enviamos un enlace para crear otra.'),
        `<form id="sc-form" class="demo-stack" novalidate><sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>${btn('sc-submit', 'Enviar enlace')}</form>
        <div id="sc-sent" hidden><sami-alert tone="success" heading="Revisa tu correo">Si existe una cuenta con ese correo, te llegará un enlace en unos minutos. <a href="#/pantallas/restablecer">Abrir el enlace de ejemplo</a></sami-alert></div>
        <p class="demo-authx__alt"><a href="#/pantallas/acceso">← Volver a entrar</a></p>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const m = $in(root, '#sc-mail');
        m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido';
        if (m.error) return;
        $in(root, '#sc-form').hidden = true;
        $in(root, '#sc-sent').hidden = false;
      });
    },
  },
  restablecer: {
    title: 'Nueva contraseña',
    desc: 'Crear la contraseña nueva desde el enlace del correo, con confirmación.',
    html: () =>
      authShell(
        h1('Crea una contraseña nueva', 'Para ana.torres@nortelabs.example'),
        `<form id="sc-form" class="demo-stack" novalidate><sami-password-field id="sc-pass" label="Contraseña nueva" autocomplete="new-password" required></sami-password-field><sami-password-field id="sc-pass2" label="Repite la contraseña" autocomplete="new-password" show-strength="false" required></sami-password-field>${btn('sc-submit', 'Guardar y entrar')}</form>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const a = $in(root, '#sc-pass');
        const b = $in(root, '#sc-pass2');
        a.error = (a.value || '').length >= 8 ? undefined : 'Usa al menos 8 caracteres';
        b.error = !a.error && a.value !== b.value ? 'Las contraseñas no coinciden' : undefined;
        if (a.error || b.error) return;
        ok('Contraseña cambiada', 'Ya puedes entrar');
        location.hash = '#/pantallas/acceso';
      });
    },
  },
  bloqueo: {
    title: 'Pantalla bloqueada',
    desc: 'Tras un rato sin actividad: se mantiene la sesión y solo pide la contraseña.',
    html: () =>
      authShell(
        `<sami-avatar name="Ana Torres" size="64"></sami-avatar>${h1('Hola de nuevo, Ana', 'Bloqueamos la pantalla tras 15 minutos sin actividad.')}`,
        `<form id="sc-form" class="demo-stack" novalidate><sami-password-field id="sc-pass" label="Contraseña" autocomplete="current-password" show-strength="false" required></sami-password-field>${btn('sc-submit', 'Desbloquear')}</form>
        <p class="demo-authx__alt">¿No eres Ana? <a href="#/pantallas/acceso">Entra con otra cuenta</a></p>`,
      ),
    init(root) {
      submitOn(root, () => {
        const p = $in(root, '#sc-pass');
        p.error = (p.value || '').length >= 6 ? undefined : 'Escribe tu contraseña';
        if (!p.error) (ok('Pantalla desbloqueada'), (location.hash = '#/panel/general'));
      });
    },
  },
  'dos-pasos': {
    title: 'Verificación en dos pasos',
    desc: 'Código de 6 cifras de la app de autenticación, con alternativa por SMS.',
    html: () =>
      authShell(
        h1('Confirma que eres tú', 'Escribe el código de 6 cifras de tu app de autenticación. Prueba con 123456.'),
        `<form id="sc-form" class="demo-stack" novalidate><sami-otp-input id="sc-otp" label="Código de verificación" length="6"></sami-otp-input><sami-checkbox label="Confiar en este dispositivo 30 días"></sami-checkbox>${btn('sc-submit', 'Verificar')}</form>
        <p class="demo-authx__alt">¿No tienes el móvil? <a href="#" id="sc-sms">Enviar un SMS</a> · <a href="#" id="sc-codes">Usar un código de respaldo</a></p>`,
        legal,
      ),
    init(root) {
      const o = $in(root, '#sc-otp');
      const check = () => {
        if ((o.value || '').length < 6) return (o.error = 'Faltan cifras');
        if (o.value !== '123456') return (o.error = 'El código no es correcto. Te quedan 4 intentos.');
        o.error = undefined;
        ok('Verificado', 'Bienvenida, Ana');
        location.hash = '#/panel/general';
      };
      submitOn(root, check);
      o.addEventListener('samiComplete', check);
      $in(root, '#sc-sms').addEventListener('click', ev => (ev.preventDefault(), info('SMS enviado', 'Al número terminado en 42')));
      $in(root, '#sc-codes').addEventListener('click', ev => (ev.preventDefault(), info('Códigos de respaldo', 'Escribe uno de los 10 códigos que guardaste.')));
    },
  },
  'verificar-correo': {
    title: 'Verificar correo',
    desc: 'Después de registrarse: abrir el correo o reenviarlo con cuenta atrás.',
    html: () =>
      authShell(
        `<span class="demo-authx__icon"><sami-icon name="mail" size="28"></sami-icon></span>${h1('Revisa tu correo', 'Enviamos un enlace a <strong>ana.torres@nortelabs.example</strong>. Ábrelo para activar tu cuenta.')}`,
        `<div class="demo-stack">${btn('sc-open', 'Abrir mi correo', 'primary', ' icon="external-link"')}${btn('sc-resend', 'Reenviar el correo', 'secondary')}</div>
        <p class="demo-authx__alt">¿Correo equivocado? <a href="#/pantallas/registro">Cámbialo</a></p>`,
        legal,
      ),
    init(root) {
      const b = $in(root, '#sc-resend');
      let left = 0;
      let t;
      b.addEventListener('click', () => {
        if (left) return;
        ok('Correo reenviado');
        left = 30;
        b.disabled = true;
        t = setInterval(() => {
          left -= 1;
          b.label = left ? `Reenviar en ${left} s` : 'Reenviar el correo';
          if (!left || !root.isConnected) (clearInterval(t), (b.disabled = false));
        }, 1000);
      });
      $in(root, '#sc-open').addEventListener('click', () => info('Abriendo tu correo'));
    },
  },
  'enlace-magico': {
    title: 'Enlace mágico',
    desc: 'Entrar sin contraseña: se envía un enlace de un solo uso al correo.',
    html: () =>
      authShell(
        h1('Entra sin contraseña', 'Te enviamos un enlace que sirve una vez y caduca en 15 minutos.'),
        `<form id="sc-form" class="demo-stack" novalidate><sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>${btn('sc-submit', 'Enviarme el enlace', 'primary', ' icon="send"')}</form>
        <div id="sc-sent" hidden><sami-alert tone="success" heading="Enlace enviado">Abre el correo desde este mismo dispositivo.</sami-alert></div>
        <p class="demo-authx__alt"><a href="#/pantallas/acceso">Prefiero usar contraseña</a></p>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const m = $in(root, '#sc-mail');
        m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido';
        if (!m.error) (($in(root, '#sc-form').hidden = true), ($in(root, '#sc-sent').hidden = false));
      });
    },
  },
  sso: {
    title: 'Inicio de sesión único (SSO)',
    desc: 'Entrar con el proveedor de identidad de la empresa a partir del dominio.',
    html: () =>
      authShell(
        h1('Entra con tu empresa', 'Usa la cuenta de trabajo que te dio tu organización.'),
        `<form id="sc-form" class="demo-stack" novalidate><sami-text-field id="sc-domain" label="Dominio de la empresa" placeholder="nortelabs.example" hint="Lo que va después de la @ en tu correo" required></sami-text-field>${btn('sc-submit', 'Continuar', 'primary', ' icon="key"')}</form>
        <p class="demo-authx__alt"><a href="#/pantallas/acceso">← Otras formas de entrar</a></p>`,
        legal,
      ),
    init(root) {
      submitOn(root, () => {
        const d = $in(root, '#sc-domain');
        const v = (d.value || '').trim().toLowerCase();
        d.error = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v) ? undefined : 'Escribe un dominio, como empresa.com';
        if (d.error) return;
        if (v !== 'nortelabs.example') return (d.error = 'Ese dominio no tiene SSO activado. Prueba con nortelabs.example');
        info('Redirigiendo a tu proveedor', 'Norte Labs · identidad corporativa');
      });
    },
  },
  'sesion-caducada': {
    title: 'Sesión caducada',
    desc: 'Cuando la sesión vence: explica qué pasó y conserva el trabajo sin guardar.',
    html: () =>
      authShell(
        `<span class="demo-authx__icon demo-authx__icon--warn"><sami-icon name="clock" size="28"></sami-icon></span>${h1('Tu sesión caducó', 'Por seguridad, cerramos la sesión tras 8 horas. Guardamos un borrador de lo que estabas escribiendo.')}`,
        `<div class="demo-stack">${btn('sc-again', 'Volver a entrar', 'primary', ' href="#/pantallas/acceso"')}${btn('sc-home', 'Ir a la página principal', 'ghost', ' href="#/panel/general"')}</div>`,
        legal,
      ),
    init() {},
  },
  'cuenta-suspendida': {
    title: 'Cuenta suspendida',
    desc: 'Cuando no se puede entrar: motivo, qué hacer y contacto con soporte.',
    html: () =>
      authShell(
        `<span class="demo-authx__icon demo-authx__icon--danger"><sami-icon name="lock" size="28"></sami-icon></span>${h1('Tu cuenta está suspendida', 'No puedes entrar por ahora.')}`,
        `<sami-alert tone="danger" heading="Pago pendiente desde el 2 de diciembre">Actualiza el método de pago o escribe a soporte. Tus datos están a salvo durante 30 días.</sami-alert>
        <div class="demo-stack demo-mt">${btn('sc-pay', 'Actualizar el pago', 'primary', ' href="#/pagos/tarjetas"')}${btn('sc-help', 'Hablar con soporte', 'secondary', ' icon="life-buoy" href="#/ayuda"')}</div>`,
        legal,
      ),
    init() {},
  },
};
function submitOn(root, fn) {
  const f = $in(root, '#sc-form');
  const b = $in(root, '#sc-submit');
  if (b) b.addEventListener('click', fn);
  if (f) f.addEventListener('submit', ev => (ev.preventDefault(), fn()));
}
const authPage = key => () => {
  const a = AUTH[key];
  return {
    html: framed(`${key}`, a.title, a.desc, a.html(), { styles: true }),
    init(root) {
      wireFrame(root);
      a.init(root);
    },
  };
};

/* ================================================================ precios */
const TIERS = [
  { id: 'starter', name: 'Starter', m: 0, y: 0, desc: 'Para empezar a ordenar tu negocio.', feats: ['1 persona', 'Informes básicos', '100 facturas al mes', 'Soporte por correo'] },
  { id: 'growth', name: 'Growth', m: 29, y: 24, desc: 'Para equipos que crecen.', feats: ['Hasta 10 personas', 'Informes y alertas', 'Facturas ilimitadas', 'Pasarela de pagos', 'Soporte por chat'], best: true },
  { id: 'business', name: 'Business', m: 79, y: 66, desc: 'Para empresas con varias sedes.', feats: ['Personas ilimitadas', 'Agentes de IA', 'Roles y permisos', 'SSO y auditoría', 'Soporte prioritario'] },
];
function precios() {
  const card = t => `<article class="demo-tier${t.best ? ' demo-tier--best' : ''}">
    ${t.best ? '<sami-badge tone="accent">El más elegido</sami-badge>' : ''}
    <h2 class="demo-tier__name">${t.name}</h2><p class="demo-muted">${t.desc}</p>
    <p class="demo-tier__price"><strong data-m="${t.m}" data-y="${t.y}">${t.m ? `US$ ${t.m}` : 'Gratis'}</strong>${t.m ? '<span>por persona al mes</span>' : ''}</p>
    <sami-button class="demo-authx__btn" variant="${t.best ? 'primary' : 'secondary'}" data-plan="${t.name}" label="${t.m ? `Elegir ${t.name}` : 'Empezar gratis'}"></sami-button>
    <ul>${t.feats.map(f => `<li><sami-icon name="check" size="16"></sami-icon>${f}</li>`).join('')}</ul>
  </article>`;
  const inner = `<div class="demo-scr">
    <div class="demo-scr__hero"><h1>Precios simples, sin sorpresas</h1><p class="demo-muted">Cambia de plan cuando quieras. Precios sin impuestos.</p>
    ${labeled('Facturación', '<sami-segmented id="pr-cycle" label="Facturación" value="m"></sami-segmented>')}</div>
    <div class="demo-tiers">${TIERS.map(card).join('')}</div>
    <h2 class="sami-section-title demo-mt">Comparar planes</h2>
    <sami-data-table caption="Comparar planes" searchable="false" page-size="0" density="compact" columns="${j([{ key: 'f', label: 'Función' }, { key: 's', label: 'Starter' }, { key: 'g', label: 'Growth' }, { key: 'b', label: 'Business' }])}" rows="${j([
      { id: 1, f: 'Personas', s: '1', g: '10', b: 'Ilimitadas' },
      { id: 2, f: 'Facturas al mes', s: '100', g: 'Ilimitadas', b: 'Ilimitadas' },
      { id: 3, f: 'Agentes de IA', s: '—', g: '—', b: 'Incluidos' },
      { id: 4, f: 'SSO', s: '—', g: '—', b: 'Sí' },
      { id: 5, f: 'Soporte', s: 'Correo', g: 'Chat', b: 'Prioritario' },
    ])}"></sami-data-table>
    <h2 class="sami-section-title demo-mt">Preguntas frecuentes</h2>
    <sami-accordion label="Preguntas frecuentes"><sami-accordion-item heading="¿Puedo cambiar de plan?"><p>Sí, cuando quieras. Se prorratea lo que ya pagaste.</p></sami-accordion-item><sami-accordion-item heading="¿Necesito tarjeta para probar?"><p>No. Los 14 días de prueba no piden tarjeta.</p></sami-accordion-item><sami-accordion-item heading="¿Hay descuento para ONG?"><p>Sí, un 50 % en cualquier plan.</p></sami-accordion-item></sami-accordion>
  </div>`;
  return {
    html: framed('precios', 'Planes y precios', 'Página pública de precios: ciclo mensual o anual, tarjetas de planes, comparación y preguntas.', inner),
    init(root) {
      wireFrame(root);
      const c = $in(root, '#pr-cycle');
      c.options = [
        { value: 'm', label: 'Mensual' },
        { value: 'y', label: 'Anual (−17 %)' },
      ];
      c.addEventListener('samiChange', ev => root.querySelectorAll('[data-m]').forEach(s => (s.textContent = Number(s.dataset[ev.detail]) ? `US$ ${s.dataset[ev.detail]}` : 'Gratis')));
      root.querySelectorAll('[data-plan]').forEach(b => b.addEventListener('click', () => ok(`Plan ${b.dataset.plan}`, 'Te llevamos al pago')));
    },
  };
}

/* ============================================================== búsqueda */
const RESULTS = [
  { kind: 'Clientes', icon: 'users', title: 'Norte Labs', text: 'Cliente desde 2021 · plan Business · Lima', href: '#/clientes/empresas' },
  { kind: 'Facturas', icon: 'file-text', title: 'Factura FAC-2041 · Norte Labs', text: 'US$ 4.820 · vence el 20 de diciembre', href: '#/facturacion/facturas' },
  { kind: 'Artículos', icon: 'newspaper', title: 'Cómo conectar Norte Labs con tu contabilidad', text: 'Guía paso a paso para sincronizar facturas…', href: '#/conocimiento' },
  { kind: 'Clientes', icon: 'user', title: 'Lucía Paredes (Norte Labs)', text: 'Contacto principal · lucia.paredes@nortelabs.example', href: '#/clientes/personas' },
  { kind: 'Facturas', icon: 'file-text', title: 'Factura FAC-1988 · Norte Labs', text: 'US$ 1.240 · pagada', href: '#/facturacion/facturas' },
  { kind: 'Artículos', icon: 'newspaper', title: 'Novedades de Norte Labs en 2026', text: 'Todo lo que lanzamos este año…', href: '#/marketing/blog' },
];
function busqueda() {
  const inner = `<div class="demo-scr">
    <form id="sr-form" class="demo-row" role="search"><sami-text-field id="sr-q" label="Buscar" hide-label icon="search" value="norte" class="demo-grow"></sami-text-field><sami-button type="submit" variant="primary" label="Buscar"></sami-button></form>
    <sami-tabs id="sr-tabs" label="Tipo de resultado" value="all" class="demo-mt"></sami-tabs>
    <div class="demo-search">
      <aside class="demo-search__filters" aria-label="Filtros"><h2 class="sami-section-title">Filtros</h2><div class="demo-stack"><sami-checkbox label="Solo este año" checked></sami-checkbox><sami-checkbox label="Incluir archivados"></sami-checkbox><sami-select id="sr-sort" label="Ordenar por" value="rel" size="sm"></sami-select></div></aside>
      <div><p class="demo-muted" id="sr-count" role="status"></p><ul class="demo-results" id="sr-list"></ul></div>
    </div></div>`;
  return {
    html: framed('buscar?q=norte', 'Resultados de búsqueda', 'Buscador global con pestañas por tipo, filtros, resaltado del término y estado sin resultados.', inner),
    init(root) {
      wireFrame(root);
      const tabs = $in(root, '#sr-tabs');
      const q = $in(root, '#sr-q');
      $in(root, '#sr-sort').options = [
        { value: 'rel', label: 'Relevancia' },
        { value: 'new', label: 'Más recientes' },
      ];
      const draw = () => {
        const term = (q.value || '').trim().toLowerCase();
        const tab = tabs.value || 'all';
        const list = RESULTS.filter(r => (tab === 'all' || r.kind === tab) && term && (r.title + r.text).toLowerCase().includes(term));
        const mark = s => (term ? esc(s).replace(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>') : esc(s));
        $in(root, '#sr-count').textContent = list.length ? `${list.length} resultado${list.length === 1 ? '' : 's'} para «${q.value}»` : '';
        $in(root, '#sr-list').innerHTML = list.length
          ? list.map(r => `<li><sami-icon name="${r.icon}" size="20"></sami-icon><div><a class="demo-link" href="${r.href}">${mark(r.title)}</a><p>${mark(r.text)}</p><span class="demo-muted">${r.kind}</span></div></li>`).join('')
          : `<li class="demo-results__empty"><sami-empty-state icon="search" heading="Sin resultados para «${esc(q.value || '')}»" description="Revisa cómo está escrito o prueba con otra palabra."></sami-empty-state></li>`;
      };
      tabs.items = [
        { value: 'all', label: 'Todo' },
        { value: 'Clientes', label: 'Clientes' },
        { value: 'Facturas', label: 'Facturas' },
        { value: 'Artículos', label: 'Artículos' },
      ];
      tabs.addEventListener('samiChange', draw);
      $in(root, '#sr-form').addEventListener('submit', ev => (ev.preventDefault(), draw()));
      q.addEventListener('samiInput', draw);
      draw();
    },
  };
}

/* ============================================================== historial */
function historial() {
  const day = (label, items) => `<section class="demo-histday"><h2 class="sami-section-title">${label}</h2><sami-timeline items="${j(items)}"></sami-timeline></section>`;
  const inner = `<div class="demo-scr">
    <div class="demo-row">${labeled('Mostrar', '<sami-segmented id="hs-f" label="Mostrar" value="all"></sami-segmented>')}</div>
    <div id="hs-feed">${day('Hoy', [
      { title: 'Pagaste la factura FAC-2041', description: 'US$ 4.820 con Visa ···· 4242', icon: 'credit-card', tone: 'success', time: new Date(Date.now() - 3600e3).toISOString(), kind: 'pagos' },
      { title: 'Lucía Paredes comentó en «Cierre de mes»', description: '«Ya están los números de noviembre.»', user: PEOPLE[0], time: new Date(Date.now() - 7200e3).toISOString(), kind: 'equipo' },
      { title: 'Iniciaste sesión desde un dispositivo nuevo', description: 'Chrome en Windows · Lima', icon: 'shield', tone: 'warning', time: new Date(Date.now() - 4 * 3600e3).toISOString(), kind: 'seguridad' },
    ])}${day('Ayer', [
      { title: 'Exportaste 1.284 clientes', description: 'CSV · 312 KB', icon: 'download', time: new Date(Date.now() - 26 * 3600e3).toISOString(), kind: 'equipo' },
      { title: 'Cambiaste la contraseña', icon: 'lock', tone: 'info', time: new Date(Date.now() - 30 * 3600e3).toISOString(), kind: 'seguridad' },
      { title: 'Reembolso de US$ 89 aprobado', description: 'Pedido PED-10482', icon: 'refresh', time: new Date(Date.now() - 33 * 3600e3).toISOString(), kind: 'pagos' },
    ])}</div>
  </div>`;
  return {
    html: framed('historial', 'Historial de actividad', 'Lo que pasó en tu cuenta, agrupado por día y filtrable por tipo.', inner),
    init(root) {
      wireFrame(root);
      const f = $in(root, '#hs-f');
      f.options = [
        { value: 'all', label: 'Todo' },
        { value: 'pagos', label: 'Pagos' },
        { value: 'equipo', label: 'Equipo' },
        { value: 'seguridad', label: 'Seguridad' },
      ];
      const tls = [...root.querySelectorAll('#hs-feed sami-timeline')];
      const orig = tls.map(t => JSON.parse(t.getAttribute('items')));
      f.addEventListener('samiChange', ev => tls.forEach((t, k) => ((t.items = orig[k].filter(x => ev.detail === 'all' || x.kind === ev.detail)), (t.closest('section').hidden = !t.items.length))));
    },
  };
}

/* ========================================================== próximamente */
function countdown(root, id, target) {
  const el = $in(root, id);
  const draw = () => {
    if (!root.isConnected) return clearInterval(t);
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    s -= m * 60;
    el.innerHTML = [
      [d, 'días'],
      [h, 'horas'],
      [m, 'minutos'],
      [s, 'segundos'],
    ].map(([v, l]) => `<div><strong>${String(v).padStart(2, '0')}</strong><span>${l}</span></div>`).join('');
    el.setAttribute('aria-label', `Faltan ${d} días, ${h} horas y ${m} minutos`);
  };
  draw();
  const t = setInterval(draw, 1000);
}
const subscribe = `<form id="cs-form" class="demo-row demo-scr__sub" novalidate><sami-text-field id="cs-mail" label="Tu correo" hide-label type="email" placeholder="nombre@empresa.com" class="demo-grow"></sami-text-field><sami-button type="submit" variant="primary" label="Avisarme"></sami-button></form>`;
const wireSubscribe = root =>
  $in(root, '#cs-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const m = $in(root, '#cs-mail');
    m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido';
    if (!m.error) (ok('¡Listo! Te avisaremos'), (m.value = ''));
  });
function proximamente() {
  const inner = `<div class="demo-scr demo-scr--center"><span class="demo-authx__icon"><sami-icon name="sparkles" size="28"></sami-icon></span><h1>Algo nuevo llega a SAMI Suite</h1><p class="demo-muted">Estamos terminando la app móvil. Déjanos tu correo y te avisamos el día del lanzamiento.</p><div class="demo-countdown" id="cs-count" role="timer"></div>${subscribe}</div>`;
  return { html: framed('pronto', 'Próximamente (cuenta atrás)', 'Pantalla de espera con cuenta atrás en vivo y suscripción.', inner), init: root => (wireFrame(root), countdown(root, '#cs-count', Date.now() + 12 * 864e5 + 5 * 36e5), wireSubscribe(root)) };
}
function lanzamiento() {
  const inner = `<div class="demo-scr demo-scr--split"><div><sami-badge tone="accent">En construcción</sami-badge><h1>Portal de clientes</h1><p class="demo-muted">Tus clientes podrán ver sus facturas, pagar y abrir tickets sin escribirte.</p>
    ${prog('Avance del proyecto', 72)}
    <ul class="demo-checklist"><li class="is-done"><sami-icon name="check-circle" size="16"></sami-icon>Facturas y pagos</li><li class="is-done"><sami-icon name="check-circle" size="16"></sami-icon>Tickets</li><li><sami-icon name="clock" size="16"></sami-icon>Documentos compartidos</li><li><sami-icon name="clock" size="16"></sami-icon>App móvil</li></ul>${subscribe}</div>
    <div class="demo-scr__art" aria-hidden="true"><sami-icon name="layers" size="64"></sami-icon></div></div>`;
  return { html: framed('portal', 'Próximamente (avance)', 'Variante con avance del proyecto, lista de lo que ya está y suscripción.', inner), init: root => (wireFrame(root), wireSubscribe(root)) };
}
const prog = (label, v) => `<sami-progress label="${label}" value="${v}" max="100" show-value></sami-progress>`;

function mantenimiento() {
  const inner = `<div class="demo-scr demo-scr--center"><span class="demo-authx__icon demo-authx__icon--warn"><sami-icon name="wrench" size="28"></sami-icon></span><h1>Estamos haciendo mejoras</h1><p class="demo-muted">SAMI Suite vuelve hoy a las 03:00 (hora de Lima). Tus datos están a salvo.</p>${prog('Avance del mantenimiento', 64)}<div class="demo-row demo-row--center demo-mt"><sami-button href="#/sistema/estado" icon="activity" label="Ver estado del servicio"></sami-button><sami-button variant="ghost" href="#/sistema/mantenimientos" label="Calendario de mantenimientos"></sami-button></div></div>`;
  return { html: framed('mantenimiento', 'Mantenimiento', 'Aviso de parada planificada con hora de vuelta y avance.', inner), init: wireFrame };
}
function err404() {
  const inner = `<div class="demo-scr demo-scr--center"><p class="demo-errcode" aria-hidden="true">404</p><h1>No encontramos esta página</h1><p class="demo-muted">Puede que el enlace esté roto o que la página se haya movido.</p><form id="e4-form" class="demo-row demo-scr__sub" role="search"><sami-text-field id="e4-q" label="Buscar en SAMI Suite" hide-label icon="search" placeholder="Buscar en SAMI Suite" class="demo-grow"></sami-text-field><sami-button type="submit" label="Buscar"></sami-button></form>
    <ul class="demo-errlinks"><li><a class="demo-link" href="#/panel/general">Panel general</a></li><li><a class="demo-link" href="#/ayuda">Centro de ayuda</a></li><li><a class="demo-link" href="#/tickets">Contactar a soporte</a></li></ul></div>`;
  return {
    html: framed('esta-pagina-no-existe', 'Error 404', 'Página no encontrada: qué pasó, buscador y enlaces útiles.', inner),
    init(root) {
      wireFrame(root);
      $in(root, '#e4-form').addEventListener('submit', ev => (ev.preventDefault(), (location.hash = '#/pantallas/busqueda')));
    },
  };
}
function err500() {
  const inner = `<div class="demo-scr demo-scr--center"><p class="demo-errcode demo-errcode--danger" aria-hidden="true">500</p><h1>Algo falló de nuestro lado</h1><p class="demo-muted">No es tu culpa. Ya avisamos al equipo técnico. Prueba de nuevo en unos minutos.</p><p class="demo-muted">Código del error: <code>ERR-7F3A-21</code> <sami-copy-button text="ERR-7F3A-21" label="Copiar código" icon-only size="sm" variant="ghost"></sami-copy-button></p><div class="demo-row demo-row--center"><sami-button variant="primary" id="e5-retry" icon="refresh" label="Reintentar"></sami-button><sami-button href="#/sistema/estado" label="Estado del servicio"></sami-button></div></div>`;
  return {
    html: framed('error', 'Error 500', 'Error del servidor: disculpa, código para soporte y reintento.', inner),
    init(root) {
      wireFrame(root);
      $in(root, '#e5-retry').addEventListener('click', () => fail('Sigue sin responder', 'Inténtalo en un minuto'));
    },
  };
}

export const AUTH_KINDS = Object.keys(AUTH).map(k => ({ key: k, title: AUTH[k].title }));
export const SCREEN_PAGES = {
  ...Object.fromEntries(Object.keys(AUTH).map(k => [`#/pantallas/${k}`, authPage(k)])),
  '#/pantallas/precios': precios,
  '#/pantallas/busqueda': busqueda,
  '#/pantallas/historial': historial,
  '#/pantallas/proximamente': proximamente,
  '#/pantallas/lanzamiento': lanzamiento,
  '#/pantallas/mantenimiento': mantenimiento,
  '#/pantallas/404': err404,
  '#/pantallas/500': err500,
};
