/*
  Referencia para desarrolladores: catálogo de iconos y funciones de la librería.
  Viven en la galería (demo/iconos.html y demo/components-personalizar.html#sami-docs-functions):
  son material de consulta, no pantallas de la app. Usan window.sami, que el script
  global de SAMI publica para HTML plano.
*/
import { esc, ok, info, panel, grid, $in } from './kit.js';
import { tr } from './i18n.js';

const code = s => `<pre class="sami-pre sami-pre"><code>${esc(s.trim())}</code></pre>`;

/* ============================================================== ICONOS */
/** Categorías del catálogo: la primera expresión que casa con el nombre gana. */
const ICON_CATS = [
  ['Flechas y dirección', 'arrow-right', /^(arrow|chevron|corner|move|redo|undo|repeat|rotate|refresh|shuffle|expand|shrink|maximize|minimize|external-link|log-in|log-out|download|upload)/],
  ['Texto y edición', 'type', /^(bold|italic|underline|strikethrough|type|heading|align|quote|highlighter|eraser|remove-formatting|list-ordered|space|pipette|paintbrush|palette|crop|scissors|distribute|flip|spline|shapes|wand|laser|captions|pencil|contrast)/],
  ['Gráficos y estado', 'bar-chart', /^(activity|area-chart|bar-chart|line-chart|pie-chart|trending|gauge|target|alert|octagon|shield|check-circle|x-circle|zap|battery|star|flame|sparkles|info|help-circle|circle-slash|ban)/],
  ['Comercio y finanzas', 'shopping-cart', /^(shopping|store|credit|wallet|coins|receipt|tag|ticket|gift|percent|package|truck|landmark|scale|diamond|hand-coins|barcode|qr-code)/],
  ['Tiempo', 'clock', /^(calendar|clock|timer|hourglass|history)/],
  ['Mapas y viajes', 'map', /^(map|locate|compass|route|plane|car|bus|ship|bed|bath|home|building|mountain|palmtree|tent|tree|leaf|snowflake|waves|sun|moon|square-parking|utensils|coffee|cigarette|dumbbell|paw|washing|life-buoy|globe)/],
  ['Multimedia', 'play', /^(play|pause|skip|volume|music|list-music|film|video|camera|image|picture|headphones|disc|tv|monitor|smartphone|presentation|mic)/],
  ['Archivos y datos', 'folder', /^(file|folder|archive|clipboard|database|server|cloud|code|square-code|git|cpu|scan|printer|paperclip|inbox|sticky|newspaper|book|workflow|kanban)/],
  ['Comunicación', 'message-square', /^(mail|message|phone|send|bell|megaphone|share|languages|wifi|link)/],
  ['Personas', 'users', /^(user|users|baby|hand|accessibility|smile|thumbs|award|heart|briefcase|key)/],
  ['Salud y ciencia', 'stethoscope', /^(stethoscope|pill|flask)/],
];
const iconCat = n => {
  for (let i = 0; i < ICON_CATS.length; i++) if (ICON_CATS[i][2].test(n)) return ICON_CATS[i][0];
  return 'Interfaz';
};

function iconos() {
  return {
    html:
      `<section class="sami-panel sami-hstack sami-flex-wrap sami-justify-between sami-gap-3" aria-label="Opciones de la vista">
        <sami-text-field id="ic-q" type="search" icon="search" label="Buscar un icono" hide-label placeholder="Buscar: flecha, usuario, carrito…"></sami-text-field>
        <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
          ${'<span class="sami-small sami-fw-medium sami-m-0 sami-text-muted">Tamaño</span>'}<sami-segmented id="ic-size" label="Tamaño" value="24"></sami-segmented>
          <sami-range id="ic-stroke" label="Grosor" min="1" max="3" step="0.25" value="2" show-limits="false"></sami-range>
          <sami-button icon="download" id="ic-copy-all" label="Copiar la lista"></sami-button>
        </div>
      </section>
      <nav aria-label="Categorías de iconos"><ul class="sami-docs-pills sami-docs-ic-cats" id="ic-cats"></ul></nav>
      <p class="sami-text-muted" id="ic-count" aria-live="polite"></p>
      <div class="sami-docs-ic">
        <ul class="sami-docs-ic__grid" id="ic-grid" aria-label="Iconos"></ul>
        <aside class="sami-docs-ic__detail sami-panel" id="ic-detail" aria-live="polite">
          <div class="sami-docs-ic__hero"><sami-icon id="ic-d-icon" name="home" size="56"></sami-icon></div>
          <p class="sami-docs-ic__name"><code id="ic-d-name" translate="no">home</code><sami-copy-button id="ic-d-copy" size="sm" variant="ghost" icon-only text="home" label="Copiar el nombre"></sami-copy-button></p>
          <p class="sami-docs-ic__cat" id="ic-d-cat"></p>
          <div class="sami-docs-ic__sizes" aria-hidden="true" id="ic-d-sizes"></div>
          <sami-segmented id="ic-d-format" label="Formato" value="html" size="sm"></sami-segmented>
          <sami-code-snippet id="ic-d-code" hide-heading language="html"></sami-code-snippet>
        </aside>
      </div>
      <div id="ic-empty" hidden><sami-empty-state icon="search" heading="Ningún icono se llama así" description="Prueba con otra palabra o en inglés: los nombres siguen a Lucide."></sami-empty-state></div>` +
      grid(
        panel(
          'Usar un icono',
          'En HTML, en un botón o como icono de un campo.',
          code(`
<sami-icon name="shopping-cart" size="20"></sami-icon>
<sami-icon name="heart" label="Favorito"></sami-icon>   <!-- con nombre accesible -->
<sami-button icon="download" label="Exportar"></sami-button>
<sami-text-field icon="search" label="Buscar"></sami-text-field>`),
          6,
        ),
        panel(
          'Registrar iconos propios',
          'Añade trazos SVG (viewBox 0 0 24 24) y úsalos como cualquier otro.',
          code(`
window.sami.registerIcons({
  llama: '<path d="M12 3c-3 4-6 6-6 10a6 6 0 0 0 12 0c0-4-3-6-6-10Z"/>'
});`) + `<div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-button id="ic-register" icon="plus" label="Registrar «llama»"></sami-button><span id="ic-registered" hidden><span class="sami-hstack sami-flex-wrap sami-row-gap-2"><sami-icon name="llama" size="28"></sami-icon> ¡Ya está en el catálogo!</span></span></div>`,
          6,
        ),
      ),
    init(root) {
      const st = { q: '', size: 24, stroke: 2, cat: '', sel: '', format: 'html' };
      $in(root, '#ic-size').options = ['16', '20', '24', '32', '48', '64'].map(v => ({ value: v, label: `${v} px` }));
      $in(root, '#ic-d-format').options = [
        { value: 'html', label: 'HTML' },
        { value: 'jsx', label: 'JSX' },
        { value: 'button', label: tr('Botón') },
        { value: 'field', label: tr('Campo') },
      ];
      const snippet = n =>
        st.format === 'jsx'
          ? `<SamiIcon name="${n}" size={${st.size}} />`
          : st.format === 'button'
          ? `<sami-button icon="${n}" label="${tr('Guardar')}"></sami-button>\n<sami-button icon="${n}" icon-only label="${tr('Guardar')}"></sami-button>`
          : st.format === 'field'
          ? `<sami-text-field icon="${n}" label="${tr('Buscar')}"></sami-text-field>`
          : `<sami-icon name="${n}" size="${st.size}"${st.stroke !== 2 ? ` stroke-width="${st.stroke}"` : ''}></sami-icon>\n<!-- ${tr('Con nombre accesible (si no hay texto al lado)')} -->\n<sami-icon name="${n}" label="${n}"></sami-icon>`;
      const detail = () => {
        const n = st.sel;
        if (!n) return;
        $in(root, '#ic-d-icon').name = n;
        $in(root, '#ic-d-icon').strokeWidth = st.stroke;
        $in(root, '#ic-d-name').textContent = n;
        $in(root, '#ic-d-copy').text = n;
        $in(root, '#ic-d-cat').textContent = tr(iconCat(n));
        $in(root, '#ic-d-sizes').innerHTML = [16, 20, 24, 32, 48, 64].map(s => `<span><sami-icon name="${esc(n)}" size="${s}" stroke-width="${st.stroke}"></sami-icon><small>${s}</small></span>`).join('');
        const c = $in(root, '#ic-d-code');
        c.language = st.format === 'jsx' ? 'jsx' : 'html';
        c.code = snippet(n);
        root.querySelectorAll('#ic-grid [data-name]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.name === n)));
      };
      const cats = () => {
        const all = window.sami.iconNames();
        const counts = {};
        all.forEach(n => (counts[iconCat(n)] = (counts[iconCat(n)] || 0) + 1));
        const names = ICON_CATS.map(c => [c[0], c[1]]).concat([['Interfaz', 'layout-grid']]).filter(c => counts[c[0]]);
        const pill = (value, label, icon, n) =>
          `<li><button type="button" class="sami-docs-pill" data-cat="${esc(value)}" aria-pressed="${String(st.cat === value)}">${icon ? `<sami-icon name="${icon}" size="14"></sami-icon> ` : ''}${esc(label)} <span>${n}</span></button></li>`;
        $in(root, '#ic-cats').innerHTML = pill('', tr('Todos'), 'layout-grid', all.length) + names.map(c => pill(c[0], tr(c[0]), c[1], counts[c[0]])).join('');
      };
      const render = () => {
        const all = window.sami.iconNames();
        const q = st.q.trim().toLowerCase();
        const list = all.filter(n => (!q || n.includes(q)) && (!st.cat || iconCat(n) === st.cat));
        $in(root, '#ic-count').textContent = (list.length < all.length ? tr('{n} de {t} iconos') : tr('{t} iconos')).replace('{n}', list.length).replace('{t}', all.length);
        $in(root, '#ic-empty').hidden = list.length > 0;
        if (list.length && list.indexOf(st.sel) < 0) st.sel = list[0];
        $in(root, '#ic-grid').innerHTML = list
          .map(
            n => `<li><button type="button" class="sami-docs-ic__item" data-name="${esc(n)}" aria-pressed="${String(n === st.sel)}" title="${esc(n)}">
            <sami-icon name="${esc(n)}" size="${st.size}" stroke-width="${st.stroke}"></sami-icon><span>${esc(n)}</span></button></li>`,
          )
          .join('');
        detail();
      };
      $in(root, '#ic-q').addEventListener('samiInput', ev => {
        st.q = ev.detail || '';
        render();
      });
      $in(root, '#ic-size').addEventListener('samiChange', ev => {
        st.size = Number(ev.detail);
        render();
      });
      $in(root, '#ic-stroke').addEventListener('samiInput', ev => {
        st.stroke = Number(ev.detail);
        root.querySelectorAll('#ic-grid sami-icon, #ic-d-sizes sami-icon').forEach(i => (i.strokeWidth = st.stroke));
        detail();
      });
      $in(root, '#ic-d-format').addEventListener('samiChange', ev => {
        st.format = ev.detail;
        detail();
      });
      $in(root, '#ic-cats').addEventListener('click', ev => {
        const b = ev.target.closest('[data-cat]');
        if (!b) return;
        st.cat = b.dataset.cat;
        cats();
        render();
      });
      $in(root, '#ic-grid').addEventListener('click', ev => {
        const b = ev.target.closest('[data-name]');
        if (!b) return;
        st.sel = b.dataset.name;
        detail();
        // En pantallas estrechas el detalle queda debajo de la lista: se lleva a la vista
        const d = $in(root, '#ic-detail');
        if (d.getBoundingClientRect().top > window.innerHeight) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      const copy = async (text, msg) => {
        try {
          await navigator.clipboard.writeText(text);
          ok(tr(msg), text.length > 60 ? undefined : text);
        } catch (e) {
          info(tr('No se pudo copiar'), tr('El navegador no dio permiso para usar el portapapeles.'));
        }
      };
      $in(root, '#ic-copy-all').addEventListener('click', () => copy(window.sami.iconNames().join('\n'), 'Lista de iconos copiada'));
      $in(root, '#ic-register').addEventListener('click', () => {
        window.sami.registerIcons({ llama: '<path d="M12 3c-3 4-6 6-6 10a6 6 0 0 0 12 0c0-4-3-6-6-10Z"/><path d="M12 13c-1 1.4-2 2.2-2 3.5a2 2 0 0 0 4 0c0-1.3-1-2.1-2-3.5Z"/>' });
        $in(root, '#ic-registered').hidden = false;
        $in(root, '#ic-register').disabled = true;
        st.sel = 'llama';
        cats();
        render();
      });
      // Al cambiar de idioma: categorías y código del detalle
      const lang = document.getElementById('sami-gallery-lang');
      if (lang) lang.addEventListener('samiChange', () => setTimeout(() => (cats(), detail()), 0));
      cats();
      render();
    },
  };
}

/* ============================================================ FUNCIONES */
function funciones() {
  return {
    html:
      `<sami-alert tone="info" heading="Dos formas de usarlas">Con un bundler: <code>import { toast, formatValue } from '@jersson-arrivasplata-rojas/sami'</code>. En HTML plano, tras cargar SAMI: <code>window.sami.toast('Hola')</code>.</sami-alert>` +
      grid(
        panel(
          'Avisos · toast',
          'Mensajes breves que no interrumpen. Se apilan, se pausan al pasar el ratón y se anuncian a lectores de pantalla.',
          `<div class="sami-hstack sami-flex-wrap sami-row-gap-2">
            <sami-button id="fn-t1" label="Neutro"></sami-button>
            <sami-button id="fn-t2" icon="check-circle" label="Éxito"></sami-button>
            <sami-button id="fn-t3" icon="alert-triangle" label="Aviso"></sami-button>
            <sami-button id="fn-t4" icon="x-circle" label="Error"></sami-button>
            <sami-button id="fn-t5" icon="undo" label="Con acción"></sami-button>
          </div>` +
            code(`
sami.toast('Informe guardado');
sami.toast.success('Pago recibido', { description: 'Factura F-0193' });
sami.toast('Producto archivado', {
  action: { label: 'Deshacer', onClick: () => restaurar() }
});`),
          6,
        ),
        panel(
          'Diálogos · confirm y alert',
          'Devuelven una promesa: true si la persona acepta. Con tone="danger" usan role="alertdialog".',
          `<div class="sami-hstack sami-flex-wrap sami-row-gap-2">
            <sami-button id="fn-c1" variant="danger" icon="trash" label="Eliminar cliente"></sami-button>
            <sami-button id="fn-c2" icon="info" label="Mostrar aviso"></sami-button>
            <span class="sami-text-muted" id="fn-c-out" aria-live="polite"></span>
          </div>` +
            code(`
const yes = await sami.confirm({
  title: '¿Eliminar a Rumbo Logística?',
  message: 'Se borrarán sus 12 facturas.',
  confirmLabel: 'Eliminar', tone: 'danger'
});`),
          6,
        ),
        panel(
          'Números · formatValue',
          'Un solo formato por rol del dato, en el idioma de la página.',
          `<div class="sami-grid-fit sami-mb-4">
            <sami-text-field id="fn-n" label="Valor" type="number" value="1284567.5"></sami-text-field>
            <sami-select id="fn-cur" label="Moneda" value="USD"></sami-select>
          </div>
          <dl class="sami-dl sami-tabular-nums sami-my-4" id="fn-n-out"></dl>` + code(`sami.formatValue(1284567.5, 'compact')            // "1,3 M"\nsami.formatValue(12.5, 'percent')                  // "12,5 %"\nsami.formatValue(99, 'currency', { currency: 'PEN' })`),
          6,
        ),
        panel(
          'Fechas y textos · relativeTime, plural, initials',
          'Textos que cambian con el número o con el tiempo.',
          `<div class="sami-grid-fit sami-mb-4">
            <sami-range id="fn-h" label="Hace cuántas horas" min="0" max="2000" step="1" value="26" suffix=" h"></sami-range>
            <sami-text-field id="fn-name" label="Nombre" value="Lucía Paredes"></sami-text-field>
          </div>
          <dl class="sami-dl sami-tabular-nums sami-my-4" id="fn-t-out"></dl>` + code(`sami.relativeTime(fecha)              // "hace 2 días"\nsami.plural(3, 'pedido', 'pedidos')   // "3 pedidos"\nsami.initials('Lucía Paredes')        // "LP"\nsami.formatDelta(-4.2)                // "−4,2 %"`),
          6,
        ),
        panel(
          'Contraseñas · passwordStrength',
          'Puntúa de 0 a 4 sin enviar nada a ningún servidor. Es lo que usa sami-password-field.',
          `<sami-text-field id="fn-pw" label="Prueba una contraseña" type="password" value="norte2026"></sami-text-field>
          <div class="sami-mt-4"><sami-progress id="fn-pw-bar" label="Fuerza" max="4"></sami-progress></div>` + code(`sami.passwordStrength('norte2026')   // 0 a 4`),
          6,
        ),
        panel(
          'Horas · parseTime',
          'Entiende cómo escribe la gente la hora y devuelve minutos desde las 00:00.',
          `<sami-text-field id="fn-time" label="Escribe una hora" value="9 pm" hint="Prueba 930, 21h, 9:30 am, 18.45…"></sami-text-field>
          <p class="sami-mt-3 sami-mb-0" id="fn-time-out" aria-live="polite"></p>` + code(`sami.parseTime('9 pm')    // 1260  (21:00)\nsami.parseTime('930')     // 570   (09:30)`),
          6,
        ),
        panel(
          'HTML seguro · sanitizeHtml',
          'Limpia HTML de terceros antes de pintarlo: quita scripts, eventos y enlaces javascript:.',
          `<sami-textarea id="fn-html" label="HTML de entrada" rows="4" value="${esc('<p onclick="robar()">Hola <b>equipo</b> <img src=x onerror="alert(1)"><a href="javascript:alert(1)">pulsa</a> <script>alert(1)</script></p>')}"></sami-textarea>
          <p class="sami-d-block sami-mb-2 sami-small sami-fw-medium sami-mt-4">Resultado</p>
          <pre class="sami-pre sami-pre" id="fn-html-out"></pre>`,
          6,
        ),
        panel(
          'Color · contrastRatio y readableInk',
          'Comprueba si un texto se lee sobre un color y elige tinta clara u oscura.',
          `<sami-color-picker id="fn-color" label="Color de fondo" value="#2f6bea" show-contrast></sami-color-picker>
          <div class="sami-vstack sami-gap-1 sami-mt-4 sami-p-4 sami-rounded-md sami-fs-sm" id="fn-color-out"></div>` + code(`sami.readableInk('#2f6bea')               // "#ffffff"\nsami.contrastRatio('#2f6bea', '#ffffff')  // 4.8`),
          6,
        ),
        panel(
          'Portapapeles · copyText y copyFrom',
          'Copian con o sin la Clipboard API (también en http) y pueden mostrar el aviso «Copiado».',
          `<div class="sami-vstack sami-gap-3">
            <sami-text-field id="fn-copy-field" label="RUC" value="20999000123"></sami-text-field>
            <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
              <sami-button id="fn-copy-1" icon="copy" label="Copiar el RUC"></sami-button>
              <sami-button id="fn-copy-2" variant="secondary" icon="copy" label="Copiar texto fijo"></sami-button>
              <span class="sami-text-muted" id="fn-copy-out" aria-live="polite"></span>
            </div>
          </div>` + code(`await sami.copyFrom('#ruc', { toast: true });     // valor del campo
await sami.copyText('20999000123', { toast: 'RUC copiado' });`),
          6,
        ),
        panel(
          'Dispositivo · isMobile, isTouch y deviceInfo',
          'Para lo que el CSS no hace: abrir otra app, cambiar un atajo o decir «Toca» en vez de «Haz clic». Se actualiza al cambiar el tamaño de la ventana.',
          `<dl class="sami-dl sami-tabular-nums sami-my-0" id="fn-dev-out"></dl>` + code(`if (sami.isMobile()) abrirApp();
const stop = sami.onMedia('(max-width: 768px)', narrow => …);
sami.browserName(navigator.userAgent)   // "Chrome 131"`),
          6,
        ),
        panel(
          'Hora y fechas · zoneTime, isoWeek, periodProgress y formatDuration',
          'Las funciones de los widgets de hora: la hora en otra zona, la semana ISO, cuánto ha pasado del día y del año, y duraciones. Se actualiza cada segundo.',
          `<sami-select id="fn-zone" label="Zona horaria" value="Asia/Tokyo"></sami-select>
          <dl class="sami-dl sami-tabular-nums sami-my-4" id="fn-clock-out"></dl>` +
            code(`sami.zoneTime(new Date(), { zone: 'Asia/Tokyo' })   // "08:30"
sami.zoneDate(new Date(), 'long')                     // "12 de diciembre de 2026"
sami.isoWeek(new Date())                              // 50
sami.periodProgress(new Date(), 'day').value          // 0.75
sami.formatDuration(3723000)                          // "1:02:03"`),
          6,
        ),
        panel(
          'Filtrar · filterElements',
          'Muestra solo los elementos que contienen el texto, sin distinguir tildes ni mayúsculas, y devuelve cuántos quedan.',
          `<sami-text-field id="fn-filter" label="Buscar producto" placeholder="cafe, te, frio…" icon="search"></sami-text-field>
          <ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-mt-3 sami-mb-2" id="fn-filter-list">
            <li class="sami-p-2 sami-rounded-md sami-bg-surface-2" data-tags="bebida caliente">Café de Norte · 250 g</li>
            <li class="sami-p-2 sami-rounded-md sami-bg-surface-2" data-tags="bebida fria">Café helado Norte</li>
            <li class="sami-p-2 sami-rounded-md sami-bg-surface-2" data-tags="bebida caliente">Té verde Norte Andino</li>
            <li class="sami-p-2 sami-rounded-md sami-bg-surface-2" data-tags="postre">Alfajor de manjar</li>
          </ul>
          <p class="sami-small sami-text-muted sami-m-0" aria-live="polite">Productos visibles: <strong class="sami-tabular-nums" id="fn-filter-out"></strong></p>` + code(`const { shown } = sami.filterElements('#productos li', 'cafe');
sami.filterElements('#productos li', 'fria', { by: 'data-tags' });`),
          6,
        ),
        panel(
          'Descargas · downloadCanvas, downloadText y downloadElementImage',
          'Guardan un canvas como PNG o un texto como archivo. Para capturar HTML registra un motor (por ejemplo html2canvas) con registerCaptureRenderer.',
          `<canvas id="fn-canvas" width="320" height="120" class="sami-d-block sami-rounded-md sami-mw-100" role="img" aria-label="Tarjeta de ejemplo de Norte Labs"></canvas>
          <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-3">
            <sami-button id="fn-dl-png" icon="download" label="Descargar PNG"></sami-button>
            <sami-button id="fn-dl-txt" variant="secondary" icon="file-text" label="Descargar .txt"></sami-button>
            <sami-button id="fn-dl-el" variant="secondary" icon="image" label="Capturar este panel"></sami-button>
          </div>
          <p class="sami-small sami-text-muted sami-mt-2 sami-mb-0" id="fn-dl-out" aria-live="polite"></p>` + code(`await sami.downloadCanvas(canvas, 'tarjeta.png');
sami.downloadText('RUC 20999000123', 'ruc.txt');
sami.registerCaptureRenderer((el, o) => html2canvas(el, { scale: o.scale }));
await sami.downloadElementImage(recibo, 'recibo.png');`),
          6,
        ),
        panel(
          'Compartir · openShare, nativeShare y registerShareNetwork',
          'Ventana emergente centrada para cada red, menú del sistema con respaldo y redes propias que también aparecen en sami-share.',
          `<div class="sami-hstack sami-flex-wrap sami-row-gap-2">
            <sami-button id="fn-sh-native" icon="share" label="Menú del sistema"></sami-button>
            <sami-button id="fn-sh-li" variant="secondary" icon="briefcase" label="LinkedIn"></sami-button>
            <sami-button id="fn-sh-wa" variant="secondary" icon="message-square" label="WhatsApp"></sami-button>
            <sami-button id="fn-sh-copy" variant="secondary" icon="link" label="Copiar enlace"></sami-button>
          </div>
          <p class="sami-small sami-text-muted sami-mt-2 sami-mb-3" id="fn-sh-out" aria-live="polite"></p>
          <sami-share id="fn-share" variant="buttons" url="https://norte.example/blog/cierre-2026" text="Cierre contable 2026" networks="whatsapp,linkedin,copy"></sami-share>` + code(`sami.openShare('linkedin', url);
await sami.nativeShare({ url, title }, 'copy');   // sin menú → copia
sami.registerShareNetwork('nortesocial', {
  label: 'Norte Social', icon: 'globe',
  build: (url, text) => 'https://social.norte.example/share?u=' + encodeURIComponent(url)
});`),
          6,
        ),
        panel(
          'Código · highlight y highlightAll',
          'Resalta los bloques pre > code con class="language-…", como highlight.js pero sin dependencias. El código se escapa: nunca se ejecuta.',
          `<pre class="sami-pre sami-mb-3" translate="no"><code id="fn-hl" class="language-js">// Total con IGV
const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
console.log('Total', total * 1.18);</code></pre>
          <sami-button id="fn-hl-btn" icon="sparkles" label="Resaltar"></sami-button>` + code(`sami.highlightAll();                 // pre code[class*="language-"]
sami.registerLanguage('sql', code => [...]);`),
          6,
        ),
      ),
    init(root) {
      const s = window.sami;
      $in(root, '#fn-t1').addEventListener('click', () => s.toast(tr('Informe guardado')));
      $in(root, '#fn-t2').addEventListener('click', () => s.toast.success(tr('Pago recibido'), { description: tr('Factura F-0193 · 18.400 US$') }));
      $in(root, '#fn-t3').addEventListener('click', () => s.toast.warning(tr('Quedan 5 unidades'), { description: tr('Mochila urbana 22 L') }));
      $in(root, '#fn-t4').addEventListener('click', () => s.toast.error(tr('No se pudo exportar'), { description: tr('Vuelve a intentarlo en unos minutos.') }));
      $in(root, '#fn-t5').addEventListener('click', () => s.toast(tr('Producto archivado'), { description: tr('Lámpara de pie Arco'), action: { label: tr('Deshacer'), onClick: () => s.toast.success(tr('Producto restaurado')) } }));
      $in(root, '#fn-c1').addEventListener('click', async () => {
        const yes = await s.confirm({ title: tr('¿Eliminar a Rumbo Logística?'), message: tr('Se borrarán sus 12 facturas y su historial. No se puede deshacer.'), confirmLabel: tr('Eliminar'), tone: 'danger' });
        $in(root, '#fn-c-out').textContent = `${tr('Devolvió')} ${yes}`;
      });
      $in(root, '#fn-c2').addEventListener('click', async () => {
        await s.alert({ title: tr('Mantenimiento programado'), message: tr('El domingo de 02:00 a 04:00 la exportación estará en pausa.'), confirmLabel: tr('Entendido') });
        $in(root, '#fn-c-out').textContent = tr('Aviso cerrado');
      });

      const cur = $in(root, '#fn-cur');
      cur.options = [
        { value: 'USD', label: tr('Dólar (USD)') },
        { value: 'PEN', label: tr('Sol (PEN)') },
        { value: 'EUR', label: tr('Euro (EUR)') },
        { value: 'MXN', label: tr('Peso mexicano (MXN)') },
      ];
      const nums = () => {
        const v = Number($in(root, '#fn-n').value);
        const c = cur.value;
        $in(root, '#fn-n-out').innerHTML = [
          ['number', s.formatValue(v, 'number')],
          ['compact', s.formatValue(v, 'compact')],
          ['currency', s.formatValue(v, 'currency', { currency: c })],
          ['decimal', s.formatValue(v, 'decimal')],
          ['percent (÷ 10 000)', s.formatValue(v / 10000, 'percent')],
        ]
          .map(([k, out]) => `<dt><code>${k}</code></dt><dd>${esc(out)}</dd>`)
          .join('');
      };
      $in(root, '#fn-n').addEventListener('samiInput', nums);
      cur.addEventListener('samiChange', nums);
      nums();

      const texts = () => {
        const h = Number($in(root, '#fn-h').value);
        const name = $in(root, '#fn-name').value || '';
        const n = Math.round(h / 24);
        $in(root, '#fn-t-out').innerHTML = [
          ['relativeTime', s.relativeTime(new Date(Date.now() - h * 3600 * 1000))],
          ['plural', s.plural(n, tr('día'), tr('días')).replace(/^/, `${n} → `)],
          ['initials', `<sami-avatar name="${esc(name)}" size="24" decorative></sami-avatar> ${esc(s.initials(name))}`],
          ['formatDelta', `${esc(s.formatDelta(4.2))} · ${esc(s.formatDelta(-1.5, ' pp'))}`],
        ]
          .map(([k, out]) => `<dt><code>${k}</code></dt><dd>${k === 'initials' || k === 'formatDelta' ? out : esc(out)}</dd>`)
          .join('');
      };
      $in(root, '#fn-h').addEventListener('samiInput', texts);
      $in(root, '#fn-name').addEventListener('samiInput', texts);
      texts();

      const words = ['Muy débil', 'Muy débil', 'Débil', 'Aceptable', 'Fuerte'].map(w => tr(w));
      const pw = () => {
        const v = $in(root, '#fn-pw').value || '';
        const score = s.passwordStrength(v);
        const bar = $in(root, '#fn-pw-bar');
        bar.value = v ? Math.max(1, score) : 0;
        bar.tone = score >= 4 ? 'success' : score >= 3 ? 'accent' : score >= 2 ? 'warning' : 'danger';
        bar.valueText = v ? `${tr('{n} de 4').replace('{n}', score)} · ${words[score]}` : tr('Sin contraseña');
      };
      $in(root, '#fn-pw').addEventListener('samiInput', pw);
      pw();

      const pad = n => String(n).padStart(2, '0');
      const tm = () => {
        const raw = $in(root, '#fn-time').value || '';
        const m = s.parseTime(raw);
        $in(root, '#fn-time-out').innerHTML =
          m === null ? `<sami-badge tone="danger" dot>${tr('No es una hora')}</sami-badge>` : `<code>${m}</code> ${tr('minutos')} → <strong>${pad(Math.floor(m / 60))}:${pad(m % 60)}</strong>`;
      };
      $in(root, '#fn-time').addEventListener('samiInput', tm);
      tm();

      const html = () => ($in(root, '#fn-html-out').textContent = s.sanitizeHtml($in(root, '#fn-html').value || ''));
      $in(root, '#fn-html').addEventListener('samiInput', html);
      html();

      const color = () => {
        const bg = $in(root, '#fn-color').value || '#2f6bea';
        const ink = s.readableInk(bg);
        const ratio = s.contrastRatio(bg, ink);
        const out = $in(root, '#fn-color-out');
        out.style.background = bg;
        out.style.color = ink;
        const dec = s.formatValue(ratio, 'decimal', { maximumFractionDigits: 1 });
        out.innerHTML = `<strong>${tr('Texto de ejemplo')}</strong><span>${tr('Tinta')} ${esc(ink)} · ${tr('contraste')} ${esc(dec)} : 1 ${ratio >= 4.5 ? '✓ AA' : tr('✗ menos de 4,5')}</span>`;
      };
      $in(root, '#fn-color').addEventListener('samiChange', color);
      color();

      // Portapapeles
      const copyOut = $in(root, '#fn-copy-out');
      $in(root, '#fn-copy-1').addEventListener('click', async () => {
        const done = await s.copyFrom($in(root, '#fn-copy-field'), { toast: true });
        copyOut.textContent = `→ ${done}`;
      });
      $in(root, '#fn-copy-2').addEventListener('click', async () => {
        const done = await s.copyText('Norte Labs S.A.C. · RUC 20999000123', { toast: tr('Datos de la empresa copiados') });
        copyOut.textContent = `→ ${done}`;
      });

      // Dispositivo
      const yesNo = v => tr(v ? 'Sí' : 'No');
      // Sin limpieza al cambiar de página: el oyente se quita solo cuando el panel ya no está
      let stopMedia = () => undefined;
      const dev = () => {
        if (!root.isConnected) {
          stopMedia();
          window.removeEventListener('resize', dev);
          return;
        }
        const d = s.deviceInfo();
        $in(root, '#fn-dev-out').innerHTML = [
          ['isMobile()', yesNo(d.mobile)],
          ['isTouch()', yesNo(d.touch)],
          ['isIOS() · isAndroid()', `${yesNo(d.ios)} · ${yesNo(d.android)}`],
          ['width × height', `${d.width} × ${d.height} px`],
          ['pixelRatio', String(d.pixelRatio)],
          ['reducedMotion · dark', `${yesNo(d.reducedMotion)} · ${yesNo(d.dark)}`],
          ['browserName() · osName()', `${s.browserName ? s.browserName(navigator.userAgent) || '—' : '—'} · ${s.osName ? s.osName(navigator.userAgent) || '—' : '—'}`],
        ]
          .map(([k, v]) => `<dt><code>${k}</code></dt><dd>${esc(v)}</dd>`)
          .join('');
      };
      stopMedia = s.onMedia('(min-width: 768px)', dev);
      window.addEventListener('resize', dev);

      // Hora y fechas
      const zone = $in(root, '#fn-zone');
      if (zone && s.zoneTime) {
        zone.options = ['America/Lima', 'America/Mexico_City', 'America/Sao_Paulo', 'Europe/Madrid', 'Asia/Tokyo', 'UTC'].map(z => ({ value: z, label: z }));
        const started = Date.now();
        const pct = v => s.formatValue(v * 100, 'percent', { maximumFractionDigits: 1 });
        const clock = () => {
          if (!root.isConnected) return clearInterval(timer);
          const now = new Date();
          const z = zone.value || 'UTC';
          $in(root, '#fn-clock-out').innerHTML = [
            [`zoneTime(now, { zone: '${z}' })`, s.zoneTime(now, { zone: z, seconds: true })],
            [`zoneDate(now, 'long', { zone })`, s.zoneDate(now, 'long', { zone: z })],
            ['localTimeZone()', s.localTimeZone()],
            ['isoWeek(now)', String(s.isoWeek(now))],
            [`periodProgress(now, 'day')`, pct(s.periodProgress(now, 'day').value)],
            [`periodProgress(now, 'year')`, pct(s.periodProgress(now, 'year').value)],
            ['formatDuration(Date.now() - start)', s.formatDuration(Date.now() - started)],
          ]
            .map(([k, v]) => `<dt><code>${esc(k)}</code></dt><dd>${esc(v)}</dd>`)
            .join('');
        };
        const timer = setInterval(clock, 1000);
        zone.addEventListener('samiChange', clock);
        clock();
      }

      // Filtrar
      const filter = () => {
        const r = s.filterElements('#fn-filter-list li', $in(root, '#fn-filter').value || '', { root, by: el => `${el.textContent} ${el.getAttribute('data-tags')}` });
        $in(root, '#fn-filter-out').textContent = `${r.shown} / ${r.total}`;
      };
      $in(root, '#fn-filter').addEventListener('samiInput', filter);
      filter();

      // Descargas: el canvas usa los colores del tema
      const canvas = $in(root, '#fn-canvas');
      const paint = () => {
        const css = getComputedStyle(document.documentElement);
        const tok = n => css.getPropertyValue(n).trim();
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = tok('--sami-accent');
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = tok('--sami-accent-ink') || tok('--sami-surface');
        ctx.font = '600 22px system-ui, sans-serif';
        ctx.fillText('Norte Labs S.A.C.', 20, 52);
        ctx.font = '15px system-ui, sans-serif';
        ctx.fillText('RUC 20999000123', 20, 84);
      };
      paint();
      const dlOut = $in(root, '#fn-dl-out');
      $in(root, '#fn-dl-png').addEventListener('click', async () => {
        await s.downloadCanvas(canvas, 'norte-labs.png');
        dlOut.textContent = `${tr('Se descargó')} norte-labs.png`;
      });
      $in(root, '#fn-dl-txt').addEventListener('click', () => {
        s.downloadText('Norte Labs S.A.C.\nRUC 20999000123\n', 'norte-labs.txt');
        dlOut.textContent = `${tr('Se descargó')} norte-labs.txt`;
      });
      $in(root, '#fn-dl-el').addEventListener('click', async () => {
        if (!s.hasCaptureRenderer()) {
          dlOut.textContent = tr('Sin motor de captura: carga html2canvas o usa registerCaptureRenderer().');
          return;
        }
        await s.downloadElementImage(canvas.closest('section') || canvas.parentElement, 'panel.png');
        dlOut.textContent = `${tr('Se descargó')} panel.png`;
      });

      // Compartir
      s.registerShareNetwork('nortesocial', {
        label: 'Norte Social',
        icon: 'globe',
        build: url => 'https://social.norte.example/share?u=' + encodeURIComponent(url),
      });
      // La red propia aparece en sami-share en cuanto se nombra
      $in(root, '#fn-share').networks = 'whatsapp,linkedin,nortesocial,copy';
      const shUrl = 'https://norte.example/blog/cierre-2026';
      const shOut = $in(root, '#fn-sh-out');
      $in(root, '#fn-sh-native').addEventListener('click', async () => {
        const how = await s.nativeShare({ url: shUrl, title: 'Cierre contable 2026' }, 'copy');
        shOut.textContent = `→ ${how}`;
      });
      $in(root, '#fn-sh-li').addEventListener('click', () => s.openShare('linkedin', shUrl));
      $in(root, '#fn-sh-wa').addEventListener('click', () => s.openShare('whatsapp', shUrl, 'Cierre contable 2026'));
      $in(root, '#fn-sh-copy').addEventListener('click', () => s.openShare('copy', shUrl));

      // Código
      $in(root, '#fn-hl-btn').addEventListener('click', () => {
        const n = s.highlightAll('#fn-hl', root);
        info(tr(n ? 'Bloque resaltado' : 'Ya estaba resaltado'));
      });
    },
  };
}

/* Tema de la interfaz: el editor cambia los tokens de toda la demo; a la derecha, una pantalla de ejemplo */
/** Secciones de referencia que monta la galería (docs.js). */
export const DEV_SECTIONS = {
  'sami-docs-icons-body': iconos,
  'sami-docs-functions-body': funciones,
};
