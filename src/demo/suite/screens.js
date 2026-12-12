/*
  Pantallas sueltas: acceso (11 tipos × 2 estilos), precios, búsqueda, historial,
  próximamente, mantenimiento y errores. Se muestran dentro de sami-preview-frame
  (escritorio o móvil), para verlas tal como las vería alguien fuera del panel.
  Todo se arma con componentes y clases de SAMI: sami-auth-layout, sami-divider,
  sami-countdown, sami-panel, sami-vstack/hstack, sami-grid-fit…
*/
import { esc, j, ok, info, fail, header, labeled, $in } from '../kit.js';
import { PEOPLE } from './data.js';

const LOGO = `<svg slot="logo" width="40" height="40" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--sami-accent)" /><rect x="8" y="16" width="4" height="8" rx="2" fill="#fff" opacity=".55" /><rect x="14" y="11" width="4" height="13" rx="2" fill="#fff" opacity=".8" /><rect x="20" y="7" width="4" height="17" rx="2" fill="#fff" /></svg>`;
const mailOk = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '');

/** Vista previa con conmutadores de estilo (tarjeta/dividida) y dispositivo. */
function framed(slug, title, desc, inner, o = {}) {
  return (
    header(title, desc) +
    `<div class="sami-hstack sami-flex-wrap sami-items-end sami-gap-4 sami-my-4">
      ${o.styles ? labeled('Estilo', `<sami-segmented id="sc-style" label="Estilo" value="card"></sami-segmented>`) : ''}
      ${labeled('Vista', `<sami-segmented id="sc-device" label="Vista" value="desktop"></sami-segmented>`)}
    </div>
    <sami-preview-frame id="sc-frame" url="app.samisuite.example/${esc(slug)}" label="Vista previa: ${esc(title)}">${inner}</sami-preview-frame>`
  );
}
function wireFrame(root) {
  const dev = $in(root, '#sc-device');
  dev.options = [
    { value: 'desktop', label: 'Escritorio', icon: 'monitor' },
    { value: 'mobile', label: 'Móvil', icon: 'smartphone' },
  ];
  dev.addEventListener('samiChange', ev => ($in(root, '#sc-frame').device = ev.detail));
  const st = $in(root, '#sc-style');
  if (st) {
    st.options = [
      { value: 'card', label: 'Tarjeta' },
      { value: 'split', label: 'Dividida' },
    ];
    st.addEventListener('samiChange', ev => ($in(root, '#sc-auth').variant = ev.detail));
  }
}

/* ================================================================ acceso */
const aside = `<div slot="aside" class="sami-vstack sami-gap-6">
  <blockquote class="sami-blockquote"><p>«Pasamos de cinco hojas de cálculo a un solo panel. Cerramos el mes en dos días.»</p><footer>— Valeria Soto, Finanzas en Norte Labs</footer></blockquote>
  <ul class="sami-list-unstyled sami-vstack sami-gap-2">${['Informes en tiempo real', 'Facturación y pagos', 'Accesible y en español']
    .map(t => `<li class="sami-hstack sami-gap-2"><sami-icon name="check" size="16"></sami-icon>${t}</li>`)
    .join('')}</ul>
</div>`;
const legal = `<nav slot="footer" aria-label="Enlaces legales" class="sami-hstack sami-gap-4"><a href="#/terminos">Términos</a><a href="#/privacidad">Privacidad</a><a href="#/ayuda">Ayuda</a></nav>`;

/** Pantalla de acceso con sami-auth-layout. */
const auth = o =>
  `<sami-auth-layout id="sc-auth" brand="SAMI Suite" heading="${esc(o.heading)}"${o.description ? ` description="${esc(o.description)}"` : ''}${
    o.icon ? ` icon="${o.icon}" tone="${o.tone || 'accent'}"` : ''
  }>${o.logo || LOGO}${aside}${o.body}${o.footer === false ? '' : legal}</sami-auth-layout>`;

const btn = (id, label, variant = 'primary', extra = '') => `<sami-button block id="${id}" variant="${variant}" label="${esc(label)}"${extra}></sami-button>`;
const form = inner => `<form id="sc-form" class="sami-vstack sami-gap-4" novalidate>${inner}</form>`;
const alt = html => `<p class="sami-text-center">${html}</p>`;
const or = '<sami-divider label="o" spacing="none"></sami-divider>';
const sso = `<div class="sami-vstack sami-gap-2">${btn('sc-google', 'Continuar con Google', 'secondary', ' icon="globe"')}${btn(
  'sc-sso-btn',
  'Entrar con SSO de tu empresa',
  'secondary',
  ' icon="key" href="#/pantallas/sso"',
)}</div>`;

const AUTH = {
  acceso: {
    title: 'Inicio de sesión',
    desc: 'La entrada habitual: correo y contraseña, recordar sesión, SSO y enlace a registro.',
    html: () =>
      auth({
        heading: 'Te damos la bienvenida',
        description: 'Entra para seguir con tu trabajo.',
        body:
          form(`<sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>
          <sami-password-field id="sc-pass" label="Contraseña" autocomplete="current-password" show-strength="false" min-length="6" required></sami-password-field>
          <div class="sami-hstack sami-flex-wrap sami-justify-between sami-gap-2"><sami-checkbox label="Mantener la sesión iniciada" checked></sami-checkbox><a href="#/pantallas/olvido">¿Olvidaste tu contraseña?</a></div>
          ${btn('sc-submit', 'Entrar', 'primary', ' type="submit"')}`) +
          or +
          sso +
          alt('¿No tienes cuenta? <a href="#/pantallas/registro">Crea una gratis</a>'),
      }),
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
      auth({
        heading: 'Crea tu cuenta',
        description: '14 días gratis. Sin tarjeta.',
        body:
          form(`<div class="sami-grid-fit" style="--sami-min: 150px"><sami-text-field id="sc-first" label="Nombre" autocomplete="given-name" required></sami-text-field><sami-text-field id="sc-last" label="Apellido" autocomplete="family-name"></sami-text-field></div>
          <sami-text-field id="sc-mail" label="Correo de trabajo" type="email" autocomplete="email" required></sami-text-field>
          <sami-text-field id="sc-company" label="Empresa" autocomplete="organization"></sami-text-field>
          <sami-password-field id="sc-pass" label="Contraseña" autocomplete="new-password" required></sami-password-field>
          <sami-checkbox id="sc-terms" label="Acepto los términos y la política de privacidad" required></sami-checkbox>
          ${btn('sc-submit', 'Crear cuenta', 'primary', ' type="submit"')}`) +
          or +
          btn('sc-google', 'Registrarme con Google', 'secondary', ' icon="globe"') +
          alt('¿Ya tienes cuenta? <a href="#/pantallas/acceso">Entra</a>'),
      }),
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
      auth({
        heading: '¿Olvidaste tu contraseña?',
        description: 'Te enviamos un enlace para crear otra.',
        body:
          form(`<sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>${btn('sc-submit', 'Enviar enlace', 'primary', ' type="submit"')}`) +
          `<sami-alert id="sc-sent" hidden tone="success" heading="Revisa tu correo">Si existe una cuenta con ese correo, te llegará un enlace en unos minutos. <a href="#/pantallas/restablecer">Abrir el enlace de ejemplo</a></sami-alert>` +
          alt('<a href="#/pantallas/acceso">← Volver a entrar</a>'),
      }),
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
      auth({
        heading: 'Crea una contraseña nueva',
        description: 'Para ana.torres@nortelabs.example',
        body: form(
          `<sami-password-field id="sc-pass" label="Contraseña nueva" autocomplete="new-password" required></sami-password-field><sami-password-field id="sc-pass2" label="Repite la contraseña" autocomplete="new-password" show-strength="false" required></sami-password-field>${btn(
            'sc-submit',
            'Guardar y entrar',
            'primary',
            ' type="submit"',
          )}`,
        ),
      }),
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
      auth({
        heading: 'Hola de nuevo, Ana',
        description: 'Bloqueamos la pantalla tras 15 minutos sin actividad.',
        logo: '<sami-avatar slot="logo" name="Ana Torres" size="64"></sami-avatar>',
        footer: false,
        body:
          form(`<sami-password-field id="sc-pass" label="Contraseña" autocomplete="current-password" show-strength="false" required></sami-password-field>${btn('sc-submit', 'Desbloquear', 'primary', ' type="submit"')}`) +
          alt('¿No eres Ana? <a href="#/pantallas/acceso">Entra con otra cuenta</a>'),
      }),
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
      auth({
        heading: 'Confirma que eres tú',
        description: 'Escribe el código de 6 cifras de tu app de autenticación. Prueba con 123456.',
        icon: 'shield',
        body:
          form(`<sami-otp-input id="sc-otp" label="Código de verificación" length="6"></sami-otp-input><sami-checkbox label="Confiar en este dispositivo 30 días"></sami-checkbox>${btn('sc-submit', 'Verificar', 'primary', ' type="submit"')}`) +
          alt('¿No tienes el móvil? <a href="#" id="sc-sms">Enviar un SMS</a> · <a href="#" id="sc-codes">Usar un código de respaldo</a>'),
      }),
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
      auth({
        heading: 'Revisa tu correo',
        description: 'Enviamos un enlace a ana.torres@nortelabs.example. Ábrelo para activar tu cuenta.',
        icon: 'mail',
        body:
          `<div class="sami-vstack sami-gap-2">${btn('sc-open', 'Abrir mi correo', 'primary', ' icon="external-link"')}${btn('sc-resend', 'Reenviar el correo', 'secondary')}</div>` +
          alt('¿Correo equivocado? <a href="#/pantallas/registro">Cámbialo</a>'),
      }),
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
      auth({
        heading: 'Entra sin contraseña',
        description: 'Te enviamos un enlace que sirve una vez y caduca en 15 minutos.',
        body:
          form(`<sami-text-field id="sc-mail" label="Correo" type="email" autocomplete="email" required></sami-text-field>${btn('sc-submit', 'Enviarme el enlace', 'primary', ' type="submit" icon="send"')}`) +
          `<sami-alert id="sc-sent" hidden tone="success" heading="Enlace enviado">Abre el correo desde este mismo dispositivo.</sami-alert>` +
          alt('<a href="#/pantallas/acceso">Prefiero usar contraseña</a>'),
      }),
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
      auth({
        heading: 'Entra con tu empresa',
        description: 'Usa la cuenta de trabajo que te dio tu organización.',
        body:
          form(
            `<sami-text-field id="sc-domain" label="Dominio de la empresa" placeholder="nortelabs.example" hint="Lo que va después de la @ en tu correo" required></sami-text-field>${btn(
              'sc-submit',
              'Continuar',
              'primary',
              ' type="submit" icon="key"',
            )}`,
          ) + alt('<a href="#/pantallas/acceso">← Otras formas de entrar</a>'),
      }),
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
      auth({
        heading: 'Tu sesión caducó',
        description: 'Por seguridad, cerramos la sesión tras 8 horas. Guardamos un borrador de lo que estabas escribiendo.',
        icon: 'clock',
        tone: 'warning',
        body: `<div class="sami-vstack sami-gap-2">${btn('sc-again', 'Volver a entrar', 'primary', ' href="#/pantallas/acceso"')}${btn('sc-home', 'Ir a la página principal', 'ghost', ' href="#/panel/general"')}</div>`,
      }),
    init() {},
  },
  'cuenta-suspendida': {
    title: 'Cuenta suspendida',
    desc: 'Cuando no se puede entrar: motivo, qué hacer y contacto con soporte.',
    html: () =>
      auth({
        heading: 'Tu cuenta está suspendida',
        description: 'No puedes entrar por ahora.',
        icon: 'lock',
        tone: 'danger',
        body: `<sami-alert tone="danger" heading="Pago pendiente desde el 2 de diciembre">Actualiza el método de pago o escribe a soporte. Tus datos están a salvo durante 30 días.</sami-alert>
        <div class="sami-vstack sami-gap-2">${btn('sc-pay', 'Actualizar el pago', 'primary', ' href="#/pagos/tarjetas"')}${btn('sc-help', 'Hablar con soporte', 'secondary', ' icon="life-buoy" href="#/ayuda"')}</div>`,
      }),
    init() {},
  },
};
function submitOn(root, fn) {
  const f = $in(root, '#sc-form');
  // sami-button type="submit" envía el formulario (también con Intro)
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

/* ===================================================== piezas de pantalla */
/** Pantalla pública: contenedor centrado con relleno. */
const screen = (inner, size = 'lg') => `<div class="sami-container-${size} sami-py-10 sami-vstack sami-gap-6">${inner}</div>`;
/** Bloque centrado: icono o cifra, titular, texto y acciones. */
const centered = inner => `<div class="sami-container-sm sami-py-10 sami-vstack sami-items-center sami-text-center sami-gap-4">${inner}</div>`;
const statusIcon = (name, tone = 'accent') =>
  `<span class="sami-d-inline-grid sami-place-items-center sami-rounded-circle sami-bg-${tone}-soft sami-text-${tone === 'accent' ? 'accent' : tone}" style="width: 64px; height: 64px" aria-hidden="true"><sami-icon name="${name}" size="28"></sami-icon></span>`;
const lead = t => `<p class="sami-lead sami-text-muted">${t}</p>`;
const row = (inner, cls = '') => `<div class="sami-hstack sami-flex-wrap sami-gap-2 ${cls}">${inner}</div>`;

/* ================================================================ precios */
const TIERS = [
  { id: 'starter', name: 'Starter', m: 0, y: 0, desc: 'Para empezar a ordenar tu negocio.', feats: ['1 persona', 'Informes básicos', '100 facturas al mes', 'Soporte por correo'] },
  { id: 'growth', name: 'Growth', m: 29, y: 24, desc: 'Para equipos que crecen.', feats: ['Hasta 10 personas', 'Informes y alertas', 'Facturas ilimitadas', 'Pasarela de pagos', 'Soporte por chat'], best: true },
  { id: 'business', name: 'Business', m: 79, y: 66, desc: 'Para empresas con varias sedes.', feats: ['Personas ilimitadas', 'Agentes de IA', 'Roles y permisos', 'SSO y auditoría', 'Soporte prioritario'] },
];
function precios() {
  const card = t => `<article class="sami-panel sami-vstack sami-gap-4${t.best ? ' sami-panel--selected sami-shadow' : ''}">
    <div class="sami-hstack sami-justify-between sami-gap-2"><h2 class="sami-heading-4">${t.name}</h2>${t.best ? '<sami-badge tone="accent">El más elegido</sami-badge>' : ''}</div>
    <p class="sami-text-muted sami-m-0">${t.desc}</p>
    <p class="sami-m-0 sami-hstack sami-items-baseline sami-gap-2"><span class="sami-display-4" data-m="${t.m}" data-y="${t.y}">${t.m ? `US$ ${t.m}` : 'Gratis'}</span>${
      t.m ? '<span class="sami-small sami-text-muted">por persona al mes</span>' : ''
    }</p>
    <sami-button block variant="${t.best ? 'primary' : 'secondary'}" data-plan="${t.name}" label="${t.m ? `Elegir ${t.name}` : 'Empezar gratis'}"></sami-button>
    <sami-divider spacing="none"></sami-divider>
    <ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-small">${t.feats.map(f => `<li class="sami-hstack sami-gap-2"><sami-icon class="sami-text-success" name="check" size="16"></sami-icon>${f}</li>`).join('')}</ul>
  </article>`;
  const inner = screen(`<div class="sami-vstack sami-items-center sami-text-center sami-gap-3"><h1 class="sami-display-4">Precios simples, sin sorpresas</h1>${lead('Cambia de plan cuando quieras. Precios sin impuestos.')}
    <sami-segmented id="pr-cycle" label="Facturación" value="m"></sami-segmented></div>
    <div class="sami-grid-fit" style="--sami-min: 220px">${TIERS.map(card).join('')}</div>
    <h2 class="sami-heading-4 sami-mt-4">Comparar planes</h2>
    <sami-data-table caption="Comparar planes" searchable="false" page-size="0" density="compact" columns="${j([
      { key: 'f', label: 'Función' },
      { key: 's', label: 'Starter' },
      { key: 'g', label: 'Growth' },
      { key: 'b', label: 'Business' },
    ])}" rows="${j([
      { id: 1, f: 'Personas', s: '1', g: '10', b: 'Ilimitadas' },
      { id: 2, f: 'Facturas al mes', s: '100', g: 'Ilimitadas', b: 'Ilimitadas' },
      { id: 3, f: 'Agentes de IA', s: '—', g: '—', b: 'Incluidos' },
      { id: 4, f: 'SSO', s: '—', g: '—', b: 'Sí' },
      { id: 5, f: 'Soporte', s: 'Correo', g: 'Chat', b: 'Prioritario' },
    ])}"></sami-data-table>
    <h2 class="sami-heading-4 sami-mt-4">Preguntas frecuentes</h2>
    <sami-accordion label="Preguntas frecuentes"><sami-accordion-item heading="¿Puedo cambiar de plan?"><p>Sí, cuando quieras. Se prorratea lo que ya pagaste.</p></sami-accordion-item><sami-accordion-item heading="¿Necesito tarjeta para probar?"><p>No. Los 14 días de prueba no piden tarjeta.</p></sami-accordion-item><sami-accordion-item heading="¿Hay descuento para ONG?"><p>Sí, un 50 % en cualquier plan.</p></sami-accordion-item></sami-accordion>`);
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
  const inner = screen(`<form id="sr-form" class="sami-hstack sami-items-end sami-gap-2" role="search"><sami-text-field id="sr-q" label="Buscar" hide-label icon="search" value="norte" class="sami-flex-grow-1 sami-min-w-0"></sami-text-field><sami-button type="submit" variant="primary" label="Buscar"></sami-button></form>
    <sami-tabs id="sr-tabs" label="Tipo de resultado" value="all"></sami-tabs>
    <div class="sami-hstack sami-flex-wrap sami-items-end sami-gap-4" role="group" aria-label="Filtros"><sami-checkbox label="Solo este año" checked></sami-checkbox><sami-checkbox label="Incluir archivados"></sami-checkbox><sami-select id="sr-sort" label="Ordenar por" value="rel" size="sm"></sami-select></div>
    <div class="sami-vstack sami-gap-2"><p class="sami-text-muted sami-small sami-m-0" id="sr-count" role="status"></p><ul class="sami-list-unstyled sami-divide-y" id="sr-list"></ul></div>`, 'md');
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
        const mark = s => (term ? esc(s).replace(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark class="sami-mark">$1</mark>') : esc(s));
        $in(root, '#sr-count').textContent = list.length ? `${list.length} resultado${list.length === 1 ? '' : 's'} para «${q.value}»` : '';
        $in(root, '#sr-list').innerHTML = list.length
          ? list
              .map(
                r => `<li class="sami-hstack sami-items-start sami-gap-3 sami-py-3"><sami-icon class="sami-text-muted sami-mt-1" name="${r.icon}" size="20"></sami-icon><div class="sami-vstack sami-gap-1 sami-min-w-0"><a href="${r.href}" class="sami-fw-semibold">${mark(
                  r.title,
                )}</a><p class="sami-m-0 sami-small">${mark(r.text)}</p><span class="sami-text-muted sami-fs-xs">${r.kind}</span></div></li>`,
              )
              .join('')
          : `<li><sami-empty-state icon="search" heading="Sin resultados para «${esc(q.value || '')}»" description="Revisa cómo está escrito o prueba con otra palabra."></sami-empty-state></li>`;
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
  const day = (label, items) => `<section class="sami-vstack sami-gap-3"><h2 class="sami-heading-5">${label}</h2><sami-timeline items="${j(items)}"></sami-timeline></section>`;
  const inner = screen(`<sami-segmented id="hs-f" label="Mostrar" value="all"></sami-segmented>
    <div id="hs-feed" class="sami-vstack sami-gap-8">${day('Hoy', [
      { title: 'Pagaste la factura FAC-2041', description: 'US$ 4.820 con Visa ···· 4242', icon: 'credit-card', tone: 'success', time: new Date(Date.now() - 3600e3).toISOString(), kind: 'pagos' },
      { title: 'Lucía Paredes comentó en «Cierre de mes»', description: '«Ya están los números de noviembre.»', user: PEOPLE[0], time: new Date(Date.now() - 7200e3).toISOString(), kind: 'equipo' },
      { title: 'Iniciaste sesión desde un dispositivo nuevo', description: 'Chrome en Windows · Lima', icon: 'shield', tone: 'warning', time: new Date(Date.now() - 4 * 3600e3).toISOString(), kind: 'seguridad' },
    ])}${day('Ayer', [
      { title: 'Exportaste 1.284 clientes', description: 'CSV · 312 KB', icon: 'download', time: new Date(Date.now() - 26 * 3600e3).toISOString(), kind: 'equipo' },
      { title: 'Cambiaste la contraseña', icon: 'lock', tone: 'info', time: new Date(Date.now() - 30 * 3600e3).toISOString(), kind: 'seguridad' },
      { title: 'Reembolso de US$ 89 aprobado', description: 'Pedido PED-10482', icon: 'refresh', time: new Date(Date.now() - 33 * 3600e3).toISOString(), kind: 'pagos' },
    ])}</div>`, 'md');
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
const subscribe = `<form id="cs-form" class="sami-hstack sami-items-start sami-gap-2 sami-w-100" style="max-width: 440px" novalidate><sami-text-field id="cs-mail" label="Tu correo" hide-label type="email" placeholder="nombre@empresa.com" class="sami-flex-grow-1 sami-min-w-0"></sami-text-field><sami-button type="submit" variant="primary" label="Avisarme"></sami-button></form>`;
const wireSubscribe = root => {
  const send = ev => {
    ev.preventDefault();
    const m = $in(root, '#cs-mail');
    m.error = mailOk(m.value) ? undefined : 'Escribe un correo válido';
    if (!m.error) (ok('¡Listo! Te avisaremos'), (m.value = ''));
  };
  $in(root, '#cs-form').addEventListener('submit', send);
};
function proximamente() {
  const target = Date.now() + 12 * 864e5 + 5 * 36e5;
  const inner = centered(
    `${statusIcon('sparkles')}<h1 class="sami-display-4">Algo nuevo llega a SAMI Suite</h1>${lead(
      'Estamos terminando la app móvil. Déjanos tu correo y te avisamos el día del lanzamiento.',
    )}<sami-countdown target="${target}" label="Faltan para el lanzamiento" size="lg"></sami-countdown>${subscribe}`,
  );
  return { html: framed('pronto', 'Próximamente (cuenta atrás)', 'Pantalla de espera con cuenta atrás en vivo y suscripción.', inner), init: root => (wireFrame(root), wireSubscribe(root)) };
}
function lanzamiento() {
  const step = (done, t) =>
    `<li class="sami-hstack sami-gap-2${done ? '' : ' sami-text-muted'}"><sami-icon class="${done ? 'sami-text-success' : ''}" name="${done ? 'check-circle' : 'clock'}" size="16"></sami-icon>${t}${
      done ? '<span class="sami-visually-hidden">(listo)</span>' : '<span class="sami-visually-hidden">(pendiente)</span>'
    }</li>`;
  const inner = screen(`<div class="sami-grid-fit sami-items-center" style="--sami-min: 280px; --sami-gap: var(--sami-space-10)">
    <div class="sami-vstack sami-items-start sami-gap-4"><sami-badge tone="accent">En construcción</sami-badge><h1 class="sami-display-4">Portal de clientes</h1>${lead(
      'Tus clientes podrán ver sus facturas, pagar y abrir tickets sin escribirte.',
    )}
      <sami-progress class="sami-w-100" label="Avance del proyecto" value="72" max="100" show-value></sami-progress>
      <ul class="sami-list-unstyled sami-vstack sami-gap-2">${step(true, 'Facturas y pagos')}${step(true, 'Tickets')}${step(false, 'Documentos compartidos')}${step(false, 'App móvil')}</ul>${subscribe}</div>
    <div class="sami-ratio sami-ratio-1x1 sami-rounded-lg sami-bg-accent-soft sami-text-accent" aria-hidden="true"><div class="sami-d-grid sami-place-items-center"><sami-icon name="layers" size="72"></sami-icon></div></div></div>`);
  return { html: framed('portal', 'Próximamente (avance)', 'Variante con avance del proyecto, lista de lo que ya está y suscripción.', inner), init: root => (wireFrame(root), wireSubscribe(root)) };
}

function mantenimiento() {
  const inner = centered(
    `${statusIcon('wrench', 'warning')}<h1 class="sami-display-4">Estamos haciendo mejoras</h1>${lead(
      'SAMI Suite vuelve hoy a las 03:00 (hora de Lima). Tus datos están a salvo.',
    )}<sami-progress class="sami-w-100" label="Avance del mantenimiento" value="64" max="100" show-value></sami-progress>${row(
      '<sami-button href="#/sistema/estado" icon="activity" label="Ver estado del servicio"></sami-button><sami-button variant="ghost" href="#/sistema/mantenimientos" label="Calendario de mantenimientos"></sami-button>',
      'sami-justify-center',
    )}`,
  );
  return { html: framed('mantenimiento', 'Mantenimiento', 'Aviso de parada planificada con hora de vuelta y avance.', inner), init: wireFrame };
}
function err404() {
  const inner = centered(`<p class="sami-display-1 sami-text-accent sami-m-0" aria-hidden="true">404</p><h1 class="sami-heading-2">No encontramos esta página</h1>${lead('Puede que el enlace esté roto o que la página se haya movido.')}
    <form id="e4-form" class="sami-hstack sami-gap-2 sami-w-100" style="max-width: 440px" role="search"><sami-text-field id="e4-q" label="Buscar en SAMI Suite" hide-label icon="search" placeholder="Buscar en SAMI Suite" class="sami-flex-grow-1 sami-min-w-0"></sami-text-field><sami-button type="submit" label="Buscar"></sami-button></form>
    <ul class="sami-list-inline sami-justify-center"><li><a href="#/panel/general">Panel general</a></li><li><a href="#/ayuda">Centro de ayuda</a></li><li><a href="#/tickets">Contactar a soporte</a></li></ul>`);
  return {
    html: framed('esta-pagina-no-existe', 'Error 404', 'Página no encontrada: qué pasó, buscador y enlaces útiles.', inner),
    init(root) {
      wireFrame(root);
      const go = ev => (ev.preventDefault(), (location.hash = '#/pantallas/busqueda'));
      $in(root, '#e4-form').addEventListener('submit', go);
    },
  };
}
function err500() {
  const inner = centered(`<p class="sami-display-1 sami-text-danger sami-m-0" aria-hidden="true">500</p><h1 class="sami-heading-2">Algo falló de nuestro lado</h1>${lead(
    'No es tu culpa. Ya avisamos al equipo técnico. Prueba de nuevo en unos minutos.',
  )}<p class="sami-hstack sami-gap-2 sami-text-muted sami-m-0">Código del error: <code class="sami-code">ERR-7F3A-21</code> <sami-copy-button text="ERR-7F3A-21" label="Copiar código" icon-only size="sm" variant="ghost"></sami-copy-button></p>${row(
    '<sami-button variant="primary" id="e5-retry" icon="refresh" label="Reintentar"></sami-button><sami-button href="#/sistema/estado" label="Estado del servicio"></sami-button>',
    'sami-justify-center',
  )}`);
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
