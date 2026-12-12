/*
  Páginas para desarrolladores: catálogo de iconos y funciones de la librería.
  Usan window.sami, que el script global de SAMI publica para HTML plano.
*/
import { esc, ok, info, header, panel, grid, $in } from './kit.js';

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
    },
  };
}

export const DEV_PAGES = {
  '#/iconos': iconos,
  '#/funciones': funciones,
};
