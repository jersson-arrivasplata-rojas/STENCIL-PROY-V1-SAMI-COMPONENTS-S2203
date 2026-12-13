/*
  Páginas para desarrolladores: catálogo de iconos y funciones de la librería.
  Usan window.sami, que el script global de SAMI publica para HTML plano.
*/
import { esc, ok, info, header, panel, grid, $in } from './kit.js';
import { tr } from './i18n.js';

const code = s => `<pre class="sami-pre sami-pre"><code>${esc(s.trim())}</code></pre>`;

/* ============================================================== ICONOS */
function iconos() {
  return {
    html:
      header(
        'Iconos',
        'El set de iconos de SAMI: línea de 2 px, esquinas redondeadas y el mismo tamaño óptico. Pulsa uno para copiar su código.',
        `<sami-button icon="download" id="ic-copy-all" label="Copiar la lista"></sami-button>`,
      ) +
      `<section class="sami-panel sami-hstack sami-flex-wrap sami-justify-between sami-gap-3" aria-label="Opciones de la vista">
        <sami-text-field id="ic-q" type="search" icon="search" label="Buscar un icono" hide-label placeholder="Buscar: flecha, usuario, carrito…"></sami-text-field>
        <div class="sami-hstack sami-flex-wrap sami-row-gap-2">
          ${'<span class="sami-small sami-fw-medium sami-m-0 sami-text-muted">Tamaño</span>'}<sami-segmented id="ic-size" label="Tamaño" value="24"></sami-segmented>
          <sami-range id="ic-stroke" label="Grosor" min="1" max="3" step="0.25" value="2" show-limits="false"></sami-range>
          <sami-select id="ic-copy" label="Copiar como" label-position="inline" value="html"></sami-select>
        </div>
      </section>
      <p class="sami-text-muted" id="ic-count" aria-live="polite"></p>
      <ul class="sami-list-unstyled sami-m-0 sami-grid-fit" style="--sami-min: 118px; --sami-gap: var(--sami-space-2)" id="ic-grid" aria-label="Iconos"></ul>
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
});`) + `<div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4"><sami-button id="ic-register" icon="plus" label="Registrar «llama»"></sami-button><span id="ic-registered" class="sami-hstack sami-flex-wrap sami-row-gap-2" hidden><sami-icon name="llama" size="28"></sami-icon> ¡Ya está en el catálogo!</span></div>`,
          6,
        ),
      ),
    init(root) {
      const st = { q: '', size: 24, stroke: 2, copy: 'html' };
      $in(root, '#ic-size').options = ['16', '20', '24', '32'].map(v => ({ value: v, label: `${v} px` }));
      $in(root, '#ic-copy').options = [
        { value: 'html', label: 'HTML', description: '<sami-icon name="…">' },
        { value: 'name', label: 'Solo el nombre' },
        { value: 'jsx', label: 'JSX', description: '<SamiIcon name="…" />' },
      ];
      const snippet = n => (st.copy === 'name' ? n : st.copy === 'jsx' ? `<SamiIcon name="${n}" />` : `<sami-icon name="${n}"></sami-icon>`);
      const render = () => {
        const all = window.sami.iconNames();
        const q = st.q.trim().toLowerCase();
        const list = all.filter(n => !q || n.includes(q));
        $in(root, '#ic-count').textContent = q ? `${list.length} de ${all.length} iconos` : `${all.length} iconos`;
        $in(root, '#ic-empty').hidden = list.length > 0;
        $in(root, '#ic-grid').innerHTML = list
          .map(
            n => `<li><button type="button" class="sami-panel sami-panel--interactive sami-vstack sami-items-center sami-justify-center sami-gap-2 sami-w-100 sami-px-2 sami-py-3 sami-text-ink sami-cursor-pointer" style="min-height: 104px; font: inherit" data-name="${esc(n)}" title="Copiar ${esc(n)}">
            <sami-icon name="${esc(n)}" size="${st.size}" stroke-width="${st.stroke}"></sami-icon><span class="sami-truncate sami-mw-100 sami-text-muted sami-fs-xs">${esc(n)}</span></button></li>`,
          )
          .join('');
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
        root.querySelectorAll('#ic-grid sami-icon').forEach(i => (i.strokeWidth = st.stroke));
      });
      $in(root, '#ic-copy').addEventListener('samiChange', ev => (st.copy = ev.detail));
      const copy = async (text, msg) => {
        try {
          await navigator.clipboard.writeText(text);
          ok(msg, text.length > 60 ? undefined : text);
        } catch (e) {
          info('No se pudo copiar', 'El navegador no dio permiso para usar el portapapeles.');
        }
      };
      $in(root, '#ic-grid').addEventListener('click', ev => {
        const b = ev.target.closest('[data-name]');
        if (b) copy(snippet(b.dataset.name), 'Copiado');
      });
      $in(root, '#ic-copy-all').addEventListener('click', () => copy(window.sami.iconNames().join('\n'), 'Lista de iconos copiada'));
      $in(root, '#ic-register').addEventListener('click', () => {
        window.sami.registerIcons({ llama: '<path d="M12 3c-3 4-6 6-6 10a6 6 0 0 0 12 0c0-4-3-6-6-10Z"/><path d="M12 13c-1 1.4-2 2.2-2 3.5a2 2 0 0 0 4 0c0-1.3-1-2.1-2-3.5Z"/>' });
        $in(root, '#ic-registered').hidden = false;
        $in(root, '#ic-register').disabled = true;
        render();
      });
      render();
    },
  };
}

/* ============================================================ FUNCIONES */
function funciones() {
  return {
    html:
      header(
        'Funciones',
        'Utilidades que trae la librería, listas para usar desde JavaScript o desde HTML plano con window.sami. Prueba cada una aquí mismo.',
        `<sami-button icon="layers" href="demo/components.html" label="Galería de componentes"></sami-button>`,
      ) +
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
const stop = sami.onMedia('(max-width: 768px)', narrow => …);`),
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
      $in(root, '#fn-t1').addEventListener('click', () => s.toast('Informe guardado'));
      $in(root, '#fn-t2').addEventListener('click', () => s.toast.success('Pago recibido', { description: 'Factura F-0193 · 18.400 US$' }));
      $in(root, '#fn-t3').addEventListener('click', () => s.toast.warning('Quedan 5 unidades', { description: 'Mochila urbana 22 L' }));
      $in(root, '#fn-t4').addEventListener('click', () => s.toast.error('No se pudo exportar', { description: 'Vuelve a intentarlo en unos minutos.' }));
      $in(root, '#fn-t5').addEventListener('click', () => s.toast('Producto archivado', { description: 'Lámpara de pie Arco', action: { label: 'Deshacer', onClick: () => s.toast.success('Producto restaurado') } }));
      $in(root, '#fn-c1').addEventListener('click', async () => {
        const yes = await s.confirm({ title: '¿Eliminar a Rumbo Logística?', message: 'Se borrarán sus 12 facturas y su historial. No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' });
        $in(root, '#fn-c-out').textContent = `Devolvió ${yes}`;
      });
      $in(root, '#fn-c2').addEventListener('click', async () => {
        await s.alert({ title: 'Mantenimiento programado', message: 'El domingo de 02:00 a 04:00 la exportación estará en pausa.', confirmLabel: 'Entendido' });
        $in(root, '#fn-c-out').textContent = 'Aviso cerrado';
      });

      const cur = $in(root, '#fn-cur');
      cur.options = [
        { value: 'USD', label: 'Dólar (USD)' },
        { value: 'PEN', label: 'Sol (PEN)' },
        { value: 'EUR', label: 'Euro (EUR)' },
        { value: 'MXN', label: 'Peso mexicano (MXN)' },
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
          ['plural', s.plural(n, 'día', 'días').replace(/^/, `${n} → `)],
          ['initials', `<sami-avatar name="${esc(name)}" size="24" decorative></sami-avatar> ${esc(s.initials(name))}`],
          ['formatDelta', `${esc(s.formatDelta(4.2))} · ${esc(s.formatDelta(-1.5, ' pp'))}`],
        ]
          .map(([k, out]) => `<dt><code>${k}</code></dt><dd>${k === 'initials' || k === 'formatDelta' ? out : esc(out)}</dd>`)
          .join('');
      };
      $in(root, '#fn-h').addEventListener('samiInput', texts);
      $in(root, '#fn-name').addEventListener('samiInput', texts);
      texts();

      const words = ['Muy débil', 'Muy débil', 'Débil', 'Aceptable', 'Fuerte'];
      const pw = () => {
        const v = $in(root, '#fn-pw').value || '';
        const score = s.passwordStrength(v);
        const bar = $in(root, '#fn-pw-bar');
        bar.value = v ? Math.max(1, score) : 0;
        bar.tone = score >= 4 ? 'success' : score >= 3 ? 'accent' : score >= 2 ? 'warning' : 'danger';
        bar.valueText = v ? `${score} de 4 · ${words[score]}` : 'Sin contraseña';
      };
      $in(root, '#fn-pw').addEventListener('samiInput', pw);
      pw();

      const pad = n => String(n).padStart(2, '0');
      const tm = () => {
        const raw = $in(root, '#fn-time').value || '';
        const m = s.parseTime(raw);
        $in(root, '#fn-time-out').innerHTML =
          m === null ? `<sami-badge tone="danger" dot>No es una hora</sami-badge>` : `<code>${m}</code> minutos → <strong>${pad(Math.floor(m / 60))}:${pad(m % 60)}</strong>`;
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
        out.innerHTML = `<strong>Texto de ejemplo</strong><span>Tinta ${esc(ink)} · contraste ${ratio.toFixed(1).replace('.', ',')} : 1 ${ratio >= 4.5 ? '✓ AA' : '✗ menos de 4,5'}</span>`;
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
        ]
          .map(([k, v]) => `<dt><code>${k}</code></dt><dd>${esc(v)}</dd>`)
          .join('');
      };
      stopMedia = s.onMedia('(min-width: 768px)', dev);
      window.addEventListener('resize', dev);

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
function tema() {
  const rows = [
    { id: 'F-0193', cliente: 'Rumbo Logística', total: 18400, estado: 'Pagada' },
    { id: 'F-0194', cliente: 'Norte Labs S.A.C.', total: 7250, estado: 'Pendiente' },
    { id: 'F-0195', cliente: 'Delta SAC', total: 2310, estado: 'Vencida' },
  ];
  const tone = { Pagada: 'success', Pendiente: 'warning', Vencida: 'danger' };
  return {
    html:
      header(
        'Tema de la interfaz',
        'Cambia colores, tipografía, radios, bordes, sombras y densidad: toda la demo se actualiza al momento y el tema se guarda en este navegador. Al terminar, expórtalo.',
        `<sami-button icon="layers" variant="secondary" href="demo/components.html#sami-docs-uitheme" label="Ver en la galería"></sami-button>`,
      ) +
      `<div class="sami-grid sami-items-start sami-mt-4">
        <div class="sami-g-col-12 sami-g-col-xl-5 sami-min-w-0">
          <sami-theme-editor id="tema-editor" persist="sami-demo-theme"></sami-theme-editor>
        </div>
        <div class="sami-g-col-12 sami-g-col-xl-7 sami-min-w-0">
          <div class="sami-vstack sami-gap-4" style="position: sticky; top: calc(var(--sami-topbar-height) + 16px)">
            <p class="sami-small sami-text-muted sami-m-0">Vista de ejemplo: se ve igual que el resto de la demo con el tema actual.</p>
            <div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-3">
              <sami-stat label="Ventas del mes" value="S/ 84 200" delta="12.4" period="vs. mes anterior"></sami-stat>
              <sami-stat label="Pedidos" value="1 284" delta="-3.1" period="vs. mes anterior"></sami-stat>
              <sami-stat label="Clientes nuevos" value="96" delta="8" period="vs. mes anterior"></sami-stat>
            </div>
            <article class="sami-panel">
              <header class="sami-panel__head"><div><h3 class="sami-panel__title">Nueva factura</h3><p class="sami-panel__sub">Norte Labs S.A.C. · RUC 20999000123</p></div><sami-badge tone="accent">Borrador</sami-badge></header>
              <div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2">
                <sami-text-field label="Cliente" value="Rumbo Logística"></sami-text-field>
                <sami-select label="Moneda" value="PEN" options='[{"value":"PEN","label":"Sol (PEN)"},{"value":"USD","label":"Dólar (USD)"}]'></sami-select>
              </div>
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4">
                <sami-switch label="Enviar por correo" checked></sami-switch>
                <sami-checkbox label="Recordar cliente" checked></sami-checkbox>
              </div>
              <div class="sami-mt-4"><sami-progress label="Límite de crédito usado" value="64"></sami-progress></div>
              <div class="sami-hstack sami-flex-wrap sami-row-gap-2 sami-mt-4">
                <sami-button variant="primary" icon="check" label="Emitir factura"></sami-button>
                <sami-button variant="secondary" label="Guardar borrador"></sami-button>
                <sami-button variant="ghost" label="Cancelar"></sami-button>
              </div>
            </article>
            <div class="sami-grid sami-grid-cols-1 sami-grid-cols-sm-2">
              <sami-alert tone="success" heading="Pago recibido">F-0193 · S/ 18 400</sami-alert>
              <sami-alert tone="warning" heading="Stock bajo">Quedan 5 unidades.</sami-alert>
              <sami-alert tone="danger" heading="Factura vencida">F-0195 venció hace 3 días.</sami-alert>
              <sami-alert tone="info" heading="Mantenimiento">Domingo de 02:00 a 04:00.</sami-alert>
            </div>
            <article class="sami-panel">
              <header class="sami-panel__head"><div><h3 class="sami-panel__title">Últimas facturas</h3></div></header>
              <ul class="sami-list-unstyled sami-vstack sami-gap-2 sami-m-0">
                ${rows
                  .map(
                    r => `<li class="sami-hstack sami-justify-between sami-gap-3 sami-p-3 sami-rounded-md sami-bg-surface-2"><span><strong>${esc(r.id)}</strong> · ${esc(r.cliente)}</span><span class="sami-hstack sami-gap-3"><span class="sami-tabular-nums">S/ ${r.total.toLocaleString('es-PE')}</span><sami-badge tone="${tone[r.estado]}" dot>${esc(r.estado)}</sami-badge></span></li>`,
                  )
                  .join('')}
              </ul>
            </article>
          </div>
        </div>
      </div>`,
    init(root) {
      $in(root, '#tema-editor').addEventListener('samiThemeChange', ev => {
        const n = Object.keys(ev.detail.changes).length;
        root.querySelector('#tema-editor').dataset.changes = String(n);
      });
    },
  };
}

export const DEV_PAGES = {
  '#/iconos': iconos,
  '#/funciones': funciones,
  '#/tema': tema,
};
