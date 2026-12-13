#!/usr/bin/env node
/**
 * Tabla «¿Funciona en una app híbrida?» de todos los componentes.
 *
 * Para cada etiqueta de src/components.d.ts dice:
 *   - en qué página de la galería se ve (la primera categoría donde aparece);
 *   - si tiene ejemplo en teléfono: la categoría «Móvil e híbridas» o la app de ejemplo
 *     (src/demo/movil.html);
 *   - que funciona en una app híbrida (todos: son Web Components dentro de la vista web);
 *   - notas táctiles comprobadas en el código (NOTES, abajo).
 *
 * Escribe la tabla entre los marcadores <!-- mobile-support:start --> y
 * <!-- mobile-support:end --> de docs/mobile.md y de src/demo/components-movil.html.
 * Es idempotente:
 *   node scripts/mobile-support.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DEMO = path.join(ROOT, 'src', 'demo');
const START = '<!-- mobile-support:start -->';
const END = '<!-- mobile-support:end -->';

/** Componentes hechos para el teléfono (fases 1 a 3 de docs/mobile.md). */
const MOBILE = new Set([
  'sami-action-sheet',
  'sami-refresher',
  'sami-infinite-scroll',
  'sami-item-sliding',
  'sami-sheet',
  'sami-wheel-picker',
  'sami-datetime-button',
  'sami-nav-stack',
  'sami-toolbar',
  'sami-loading',
  'sami-barcode-scanner',
  'sami-signature-pad',
  'sami-onboarding',
  'sami-offline-banner',
  'sami-install-banner',
]);

/** Componentes básicos que se usan en casi todas las páginas: dónde está su demostración. */
const PREFER = {
  'sami-button': 'components-botones.html',
  'sami-modal': 'components-capas.html',
  'sami-drawer': 'components-capas.html',
  'sami-tooltip': 'components-capas.html',
  'sami-switch': 'components-formularios.html',
  'sami-code-snippet': 'components.html',
};

/** Notas táctiles: solo lo que hace el código (CSS de mobile.scss, touch-action, press-delay…). */
const AREA = 'Área táctil ampliada en pantallas táctiles.';
const DRAG = 'Se arrastra con el dedo dentro de su área.';
const FAST = 'Toques rápidos, sin zoom por doble toque.';
const WIDE = 'Si no cabe, se desplaza en horizontal.';
const NOTES = {
  'sami-bottom-nav': 'Barra inferior pensada para el teléfono; respeta la barra de gestos.',
  'sami-select': 'Con interface="action-sheet" abre una hoja de acciones; con native, el selector del sistema.',
  'sami-drawer': 'Con side="bottom" sube desde abajo, como una hoja.',
  'sami-tooltip': 'En táctil aparece al tocar o enfocar; no guardes en la pista nada imprescindible.',
  'sami-chart': 'Toca un punto o una barra para ver su valor.',
  'sami-sortable': 'Mantén pulsado (press-delay, 300 ms) para arrastrar; la página sigue desplazándose.',
  'sami-kanban': 'Mantén pulsado (press-delay, 300 ms) para mover tarjetas. ' + AREA,
  'sami-combobox': AREA,
  'sami-breadcrumbs': AREA,
  'sami-weekly-hours': AREA,
  'sami-media-player': 'Barra de avance más alta en pantallas táctiles.',
  'sami-map': DRAG + ' ' + AREA,
  'sami-whiteboard': DRAG,
  'sami-image-cropper': DRAG,
  'sami-image-zoom': DRAG,
  'sami-color-picker': DRAG,
  'sami-number-field': FAST,
  'sami-calculator': FAST,
  'sami-pin-pad': FAST,
  'sami-virtual-keyboard': FAST,
  'sami-data-table': WIDE,
  'sami-invoice': WIDE,
  'sami-seat-map': WIDE,
  'sami-time-slots': WIDE,
  'sami-tabs': WIDE,
  'sami-segmented': WIDE,
  'sami-category-nav': WIDE,
  'sami-wizard': WIDE,
};

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function tags() {
  const src = read(path.join(ROOT, 'src', 'components.d.ts'));
  const map = /interface HTMLElementTagNameMap \{([\s\S]*?)\n\s*\}/.exec(src);
  const out = new Set();
  (map ? map[1] : src).replace(/"(sami-[a-z0-9-]+)":/g, (_, t) => out.add(t));
  return [...out].sort();
}

/** HTML de cada tarjeta (<section class="sami-gallery-card…"> … su </section>). */
function cardsOf(html) {
  const out = [];
  const OPEN = '<section class="sami-gallery-card';
  let pos = html.indexOf(OPEN);
  while (pos >= 0) {
    const re = /<section\b|<\/section>/g;
    re.lastIndex = pos;
    let depth = 0;
    let m;
    let end = html.length;
    while ((m = re.exec(html))) {
      depth += m[0] === '</section>' ? -1 : 1;
      if (!depth) {
        end = m.index;
        break;
      }
    }
    out.push(html.slice(pos, end));
    pos = html.indexOf(OPEN, end);
  }
  return out;
}

/** Páginas de la galería en orden y su título (la lista de PAGES de gallery-snippets.js). */
function pages() {
  const gs = read(path.join(__dirname, 'gallery-snippets.js'));
  const list = /const PAGES = \[([\s\S]*?)\];/.exec(gs)[1].match(/'[^']+'/g).map(s => s.slice(1, -1));
  return list.map(file => {
    const html = read(path.join(DEMO, file));
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    const title = h1 ? h1[1].replace(/<[^>]+>/g, '').trim() : file;
    // Sin el marco común de la galería (barra superior y lateral, paginador, «volver arriba»,
    // avisos), sin los cuadros «Cómo usarlo» y sin los scripts: solo lo que enseña la página
    const CHROME = [/<sami-topbar[\s\S]*?<\/sami-topbar>/, /<sami-app-sidebar[\s\S]*?<\/sami-app-sidebar>/, /<nav class="sami-docs-pager"[\s\S]*?<\/nav>/, /<sami-fab kind="top"[^>]*>/, /<sami-toaster[^>]*>/, /<sami-app-shell[^>]*>/];
    let main = html.slice(html.indexOf('<body'));
    const chrome = new Set();
    for (const re of CHROME) {
      main = main.replace(re, m => {
        m.replace(/<(sami-[a-z0-9-]+)/g, (_, t) => chrome.add(t));
        return '';
      });
    }
    const body = main
      .replace(/<sami-code-snippet[\s\S]*?<\/sami-code-snippet>/g, '')
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(new RegExp(START + '[\\s\\S]*?' + END), '');
    const used = new Set();
    body.replace(/<(sami-[a-z0-9-]+)/g, (_, t) => used.add(t));
    // Cuántas tarjetas de la página usan cada componente (para elegir dónde verlo)
    const cards = {};
    cardsOf(main).forEach(card => {
      new Set((card.replace(/<sami-code-snippet[\s\S]*?<\/sami-code-snippet>/g, '').match(/<sami-[a-z0-9-]+/g) || []).map(x => x.slice(1))).forEach(t => (cards[t] = (cards[t] || 0) + 1));
    });
    // El propio cuadro «Cómo usarlo» (sami-code-snippet) solo aparece en lo quitado
    if (/<sami-code-snippet/.test(html)) used.add('sami-code-snippet');
    const ids = new Set();
    html.replace(/\sid="([^"]+)"/g, (_, id) => ids.add(id));
    return { file, title, used, cards, ids, chrome, guide: /^components(-marca|-personalizar|-proyecto)?\.html$/.test(file) };
  });
}

/** Etiquetas de la app de ejemplo: en el HTML, creadas por código o abiertas con sami.*(). */
function appTags() {
  const html = read(path.join(DEMO, 'movil.html'));
  const used = new Set();
  html.replace(/<(sami-[a-z0-9-]+)/g, (_, t) => used.add(t));
  html.replace(/createElement\('(sami-[a-z0-9-]+)'\)/g, (_, t) => used.add(t));
  if (/sami\.actionSheet\(/.test(html)) used.add('sami-action-sheet');
  if (/sami\.loading\(/.test(html)) used.add('sami-loading');
  if (/sami\.toast\(/.test(html)) used.add('sami-toaster');
  return used;
}

/** Componentes que gallery-demo.js crea al pulsar un botón de una tarjeta: van a la página de ese botón. */
function created(pgs) {
  const js = read(path.join(DEMO, 'gallery-demo.js'));
  const re = /createElement\('(sami-[a-z0-9-]+)'\)/g;
  let m;
  while ((m = re.exec(js))) {
    const before = js.slice(Math.max(0, m.index - 600), m.index);
    const ids = [...before.matchAll(/(?:\$|getElementById)\('#?([^']+)'\)/g)].map(x => x[1]).reverse();
    const page = pgs.find(p => ids.some(id => p.ids.has(id)));
    if (page) page.used.add(m[1]);
  }
}

/** Readme de cada etiqueta (output/components/…/readme.md). */
function readmes() {
  const out = {};
  const walk = dir => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name === 'readme.md') {
        const m = /^# (sami-[a-z0-9-]+)/.exec(read(f));
        if (m) out[m[1]] = path.relative(path.join(ROOT, 'docs'), f).split(path.sep).join('/');
      }
    }
  };
  const base = path.join(ROOT, 'output', 'components');
  if (fs.existsSync(base)) walk(base);
  return out;
}

function build() {
  const all = tags();
  const pgs = pages();
  created(pgs);
  const docs = readmes();
  const app = appTags();
  const movil = pgs.find(p => p.file === 'components-movil.html');
  const phoneOf = tag => [movil && movil.used.has(tag) ? 'gallery' : '', app.has(tag) ? 'app' : ''].filter(Boolean);
  return all.map(tag => {
    // Primero las categorías; las páginas de la guía, si no está en ninguna
    // Componentes básicos que salen en casi todas las páginas: su página propia
    const prefer = PREFER[tag] && pgs.find(p => p.file === PREFER[tag] && (p.used.has(tag) || p.chrome.has(tag)));
    if (prefer) return { tag, page: prefer, phone: phoneOf(tag), mobile: MOBILE.has(tag), note: NOTES[tag] || '', readme: docs[tag] };
    // La página con más tarjetas que lo usan (la categoría «Móvil» solo para los componentes móviles)
    let own = null;
    for (const p of pgs) {
      if (p.guide || !p.cards[tag] || (p.file === 'components-movil.html' && !MOBILE.has(tag))) continue;
      if (!own || p.cards[tag] > own.cards[tag]) own = p;
    }
    const page = own || pgs.find(p => !p.guide && p.file !== 'components-movil.html' && p.used.has(tag)) || (movil && movil.used.has(tag) ? movil : null) || pgs.find(p => p.used.has(tag)) || pgs.find(p => p.chrome.has(tag));
    return { tag, page, phone: phoneOf(tag), mobile: MOBILE.has(tag), note: NOTES[tag] || '', readme: docs[tag] };
  });
}

function markdown(rows) {
  const n = rows.length;
  const withPhone = rows.filter(r => r.phone.length).length;
  const lines = [
    START,
    '',
    `${n} componentes. **Todos funcionan en una app híbrida.** ${withPhone} tienen ejemplo en teléfono; el resto se ve en su página de la galería, que es responsiva y se revisó a 360 px de ancho.`,
    '',
    '| Componente | Dónde verlo | Ejemplo en teléfono | ¿En app híbrida? | Notas táctiles |',
    '|---|---|---|---|---|',
  ];
  for (const r of rows) {
    const where = r.page ? `[${r.page.title}](../src/demo/${r.page.file})` : r.readme ? `Sin demo: [su readme](${r.readme})` : 'Sin demo';
    const phone = r.phone.length ? r.phone.map(p => (p === 'app' ? '[App de ejemplo](../src/demo/movil.html)' : '[Móvil e híbridas](../src/demo/components-movil.html)')).join(' · ') : 'No (responsivo)';
    const name = r.mobile ? `**\`${r.tag}\`**` : `\`${r.tag}\``;
    const note = (r.mobile ? 'Hecho para el teléfono. ' : '') + r.note;
    lines.push(`| ${name} | ${where} | ${phone} | Sí | ${note.trim() || '—'} |`);
  }
  lines.push('', END);
  return lines.join('\n');
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function html(rows, indent) {
  const n = rows.length;
  const withPhone = rows.filter(r => r.phone.length).length;
  const p = indent;
  const out = [
    START,
    `${p}<section class="sami-gallery-support" id="sami-gallery-support" aria-labelledby="sami-gallery-support-h">`,
    `${p}  <h2 id="sami-gallery-support-h">¿Y los demás componentes?</h2>`,
    `${p}  <p class="sami-text-muted">Todos los componentes de SAMI funcionan en una app híbrida: son Web Components y la app es una vista web con la misma página. Los de esta categoría están hechos para el teléfono; el resto es responsivo y se revisó a 360 px de ancho, aunque su ejemplo esté en su página de la galería.</p>`,
    `${p}  <ul class="sami-text-muted">`,
    `${p}    <li><strong>Ejemplo en teléfono.</strong> Aparece en esta página o en la app de ejemplo.</li>`,
    `${p}    <li><strong>No (responsivo).</strong> Sin ejemplo en teléfono, pero se usa igual en la app.</li>`,
    `${p}    <li><strong>Notas táctiles.</strong> Lo que cambia con el dedo, cuando cambia algo.</li>`,
    `${p}  </ul>`,
    `${p}  <p class="sami-small sami-text-muted"><strong>${n}</strong> <span>componentes</span> · <strong>${withPhone}</strong> <span>con ejemplo en teléfono</span></p>`,
    `${p}  <div class="sami-tbl-wrap">`,
    `${p}    <table class="sami-tbl sami-tbl--striped">`,
    `${p}      <caption class="sami-visually-hidden">Componentes de SAMI en apps híbridas</caption>`,
    `${p}      <thead><tr><th scope="col">Componente</th><th scope="col">Dónde verlo</th><th scope="col">Ejemplo en teléfono</th><th scope="col">¿En app híbrida?</th><th scope="col">Notas táctiles</th></tr></thead>`,
    `${p}      <tbody>`,
  ];
  for (const r of rows) {
    const where = r.page ? `<a href="${r.page.file}">${esc(r.page.title)}</a>` : 'Sin demo: ver su readme';
    const phone = r.phone.length ? r.phone.map(x => (x === 'app' ? '<a href="movil.html">App de ejemplo</a>' : '<a href="#sami-gallery-cat-movil">Esta página</a>')).join(' · ') : 'No (responsivo)';
    const notes = [r.mobile ? 'Hecho para el teléfono.' : '', r.note].filter(Boolean);
    const note = notes.length ? notes.map(t => `<span>${esc(t)}</span>`).join(' ') : '—';
    const name = r.mobile ? `<strong><code>${r.tag}</code></strong>` : `<code>${r.tag}</code>`;
    out.push(`${p}        <tr><th scope="row">${name}</th><td>${where}</td><td>${phone}</td><td>Sí</td><td>${note}</td></tr>`);
  }
  out.push(`${p}      </tbody>`, `${p}    </table>`, `${p}  </div>`, `${p}</section>`, `${p}${END}`);
  return out.join('\n');
}

function replaceBetween(file, block) {
  const src = read(file);
  const a = src.indexOf(START);
  const b = src.indexOf(END);
  if (a < 0 || b < 0) throw new Error(`Faltan los marcadores ${START} … ${END} en ${file}`);
  fs.writeFileSync(file, src.slice(0, a) + block + src.slice(b + END.length));
}

const rows = build();
replaceBetween(path.join(ROOT, 'docs', 'mobile.md'), markdown(rows));
const gal = path.join(DEMO, 'components-movil.html');
const indent = (/\n([ \t]*)<!-- mobile-support:start -->/.exec(read(gal)) || [, '        '])[1];
replaceBetween(gal, html(rows, indent));
const missing = rows.filter(r => !r.page).map(r => r.tag);
console.log(`${rows.length} componentes · ${rows.filter(r => r.phone.length).length} con ejemplo en teléfono · sin página de galería: ${missing.length ? missing.join(', ') : 'ninguno'}`);
