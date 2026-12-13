#!/usr/bin/env node
/**
 * Tabla «¿Funciona en una app híbrida?» de todos los componentes.
 *
 * Para cada etiqueta de src/components.d.ts dice:
 *   - en qué página de la galería se ve (la primera categoría donde aparece);
 *   - si tiene ejemplo en teléfono: la categoría «Móvil e híbridas» o la app de ejemplo
 *     (src/demo/movil.html);
 *   - que funciona en una app híbrida (todos: son Web Components dentro de la vista web);
 *   - cómo se comporta en el teléfono y sus notas (scripts/mobile-info.js).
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

const { MOBILE, mobileInfo, LABEL } = require('./mobile-info.js');

/** Componentes básicos que se usan en casi todas las páginas: dónde está su demostración. */
const PREFER = {
  'sami-button': 'components-botones.html',
  'sami-modal': 'components-capas.html',
  'sami-drawer': 'components-capas.html',
  'sami-tooltip': 'components-capas.html',
  'sami-switch': 'components-formularios.html',
  'sami-code-snippet': 'components.html',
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
    // Título: el heading de sami-page-header (o el primer h1 escrito a mano)
    const h1 = /<sami-page-header\b[^>]*\sheading="([^"]*)"/.exec(html) || /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html);
    const title = h1 ? h1[1].replace(/<[^>]+>/g, '').trim() : file;
    // Sin el marco común de la galería (barra superior y lateral, paginador, «volver arriba»,
    // avisos), sin los cuadros «Cómo usarlo» y sin los scripts: solo lo que enseña la página
    const CHROME = [/<sami-topbar[\s\S]*?<\/sami-topbar>/, /<sami-app-sidebar[\s\S]*?<\/sami-app-sidebar>/, /<nav class="sami-docs-pager"[\s\S]*?<\/nav>/, /<sami-pager id="sami-docs-pager"[^>]*><\/sami-pager>/, /<sami-page-loader\b[^>]*><\/sami-page-loader>/, /<sami-fab kind="top"[^>]*>/, /<sami-toaster[^>]*>/, /<sami-app-shell[^>]*>/];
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
    if (prefer) return { tag, page: prefer, phone: phoneOf(tag), mobile: MOBILE.has(tag), info: mobileInfo(tag), readme: docs[tag] };
    // La página con más tarjetas que lo usan (la categoría «Móvil» solo para los componentes móviles)
    let own = null;
    for (const p of pgs) {
      if (p.guide || !p.cards[tag] || (p.file === 'components-movil.html' && !MOBILE.has(tag))) continue;
      if (!own || p.cards[tag] > own.cards[tag]) own = p;
    }
    const page = own || pgs.find(p => !p.guide && p.file !== 'components-movil.html' && p.used.has(tag)) || (movil && movil.used.has(tag) ? movil : null) || pgs.find(p => p.used.has(tag)) || pgs.find(p => p.chrome.has(tag));
    return { tag, page, phone: phoneOf(tag), mobile: MOBILE.has(tag), info: mobileInfo(tag), readme: docs[tag] };
  });
}

function counts(rows) {
  const by = k => rows.filter(r => r.info.kind === k);
  return { mobile: by('mobile'), adapts: by('adapts'), reflow: by('reflow'), scroll: by('scroll'), desktop: by('desktop') };
}

/** Texto de la columna «Notas» (sin el tipo, que va en su propia columna). */
function noteOf(r) {
  const i = r.info;
  if (i.kind === 'desktop') return [i.why, 'Alternativa: ' + i.alt, i.note].filter(Boolean).join(' ');
  return i.note || '';
}

function markdown(rows) {
  const n = rows.length;
  const withPhone = rows.filter(r => r.phone.length).length;
  const k = counts(rows);
  const lines = [
    START,
    '',
    `${n} componentes. **Todos funcionan en una app híbrida**: son Web Components y la app es una vista web con la misma página. ${withPhone} tienen ejemplo en teléfono; en la documentación, cada ejemplo tiene además el botón **Vista móvil**, que lo muestra a 390 px.`,
    '',
    'Qué pasa en el teléfono con cada uno (columna «En el teléfono»):',
    '',
    `- **${LABEL.mobile}** (${k.mobile.length}): diseñados para la pantalla táctil.`,
    `- **${LABEL.adapts}** (${k.adapts.length}): no hace falta nada; se revisaron a 390 px sin desbordes.`,
    `- **${LABEL.reflow}** (${k.reflow.length}): en pantallas estrechas pasan a panel, pantalla completa o una columna (la nota dice cómo).`,
    `- **${LABEL.scroll}** (${k.scroll.length}): conservan su ancho y se desplazan dentro de su caja; la nota dice qué usar si molesta.`,
    `- **${LABEL.desktop}** (${k.desktop.length}): funcionan, pero **no los uses en teléfonos**; la nota da la alternativa.`,
    '',
    '### No usar en teléfonos',
    '',
    '| Componente | Por qué | Alternativa en el teléfono |',
    '|---|---|---|',
    ...k.desktop.map(r => `| \`${r.tag}\` | ${r.info.why} | ${r.info.alt} |`),
    '',
    '### Todos los componentes',
    '',
    '| Componente | Dónde verlo | Ejemplo en teléfono | ¿En app híbrida? | En el teléfono | Notas |',
    '|---|---|---|---|---|---|',
  ];
  for (const r of rows) {
    const where = r.page ? `[${r.page.title}](../src/demo/${r.page.file})` : r.readme ? `Sin demo: [su readme](${r.readme})` : 'Sin demo';
    const phone = r.phone.length ? r.phone.map(p => (p === 'app' ? '[App de ejemplo](../src/demo/movil.html)' : '[Móvil e híbridas](../src/demo/components-movil.html)')).join(' · ') : 'No';
    const name = r.mobile ? `**\`${r.tag}\`**` : `\`${r.tag}\``;
    const kind = r.info.kind === 'desktop' ? `**${r.info.label}**` : r.info.label;
    lines.push(`| ${name} | ${where} | ${phone} | Sí | ${kind} | ${noteOf(r).trim() || '—'} |`);
  }
  lines.push('', END);
  return lines.join('\n');
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Texto de una nota con `código` como <code>. */
const rich = s => esc(s.replace(/`([^`]+)`/g, "$1"));
const TONE = { mobile: 'success', adapts: 'neutral', reflow: 'info', scroll: 'warning', desktop: 'danger' };

function html(rows, indent) {
  const n = rows.length;
  const withPhone = rows.filter(r => r.phone.length).length;
  const k = counts(rows);
  const p = indent;
  const out = [
    START,
    `${p}<section class="sami-gallery-support" id="sami-gallery-support" aria-labelledby="sami-gallery-support-h">`,
    `${p}  <h2 id="sami-gallery-support-h">¿Y los demás componentes?</h2>`,
    `${p}  <p class="sami-text-muted">Todos los componentes de SAMI funcionan en una app híbrida: son Web Components y la app es una vista web con la misma página. Los de esta categoría están hechos para el teléfono; del resto, la columna «En el teléfono» dice qué pasa con cada uno. En la documentación, cada ejemplo tiene el botón «Vista móvil», que lo muestra a 390 px.</p>`,
    `${p}  <ul class="sami-text-muted">`,
    `${p}    <li><strong>${LABEL.mobile}</strong> <span>(${k.mobile.length}).</span> <span>Diseñados para la pantalla táctil.</span></li>`,
    `${p}    <li><strong>${LABEL.adapts}</strong> <span>(${k.adapts.length}).</span> <span>No hace falta nada: se revisaron a 390 px sin desbordes.</span></li>`,
    `${p}    <li><strong>${LABEL.reflow}</strong> <span>(${k.reflow.length}).</span> <span>En pantallas estrechas pasan a panel, pantalla completa o una columna.</span></li>`,
    `${p}    <li><strong>${LABEL.scroll}</strong> <span>(${k.scroll.length}).</span> <span>Conservan su ancho y se desplazan dentro de su caja.</span></li>`,
    `${p}    <li><strong>${LABEL.desktop}</strong> <span>(${k.desktop.length}).</span> <span>Funcionan, pero no los uses en teléfonos.</span></li>`,
    `${p}  </ul>`,
    `${p}  <sami-alert tone="danger" heading="No usar en teléfonos">`,
    `${p}    <ul class="sami-gallery-support__desk">`,
    ...k.desktop.map(r => `${p}      <li><code>${r.tag}</code>: <span>${rich(r.info.why)}</span> <strong>Alternativa:</strong> <span>${rich(r.info.alt)}</span></li>`),
    `${p}    </ul>`,
    `${p}  </sami-alert>`,
    `${p}  <p class="sami-small sami-text-muted"><strong>${n}</strong> <span>componentes</span> · <strong>${withPhone}</strong> <span>con ejemplo en teléfono</span></p>`,
    `${p}  <div class="sami-tbl-wrap">`,
    `${p}    <table class="sami-tbl sami-tbl--striped">`,
    `${p}      <caption class="sami-visually-hidden">Componentes de SAMI en el teléfono y en apps híbridas</caption>`,
    `${p}      <thead><tr><th scope="col">Componente</th><th scope="col">Dónde verlo</th><th scope="col">Ejemplo en teléfono</th><th scope="col">¿En app híbrida?</th><th scope="col">En el teléfono</th><th scope="col">Notas</th></tr></thead>`,
    `${p}      <tbody>`,
  ];
  for (const r of rows) {
    const where = r.page ? `<a href="${r.page.file}">${esc(r.page.title)}</a>` : 'Sin demo: ver su readme';
    const phone = r.phone.length ? r.phone.map(x => (x === 'app' ? '<a href="movil.html">App de ejemplo</a>' : '<a href="#sami-gallery-cat-movil">Esta página</a>')).join(' · ') : 'No';
    // Cada frase en su <span>, para que la demo la traduzca entera
    const i = r.info;
    const spans = i.kind === 'desktop' ? [`<span>${rich(i.why)}</span>`, `<strong>Alternativa:</strong> <span>${rich(i.alt)}</span>`] : i.note ? [`<span>${rich(i.note)}</span>`] : [];
    const note = spans.length ? spans.join(' ') : '—';
    const name = r.mobile ? `<strong><code>${r.tag}</code></strong>` : `<code>${r.tag}</code>`;
    const kind = `<sami-badge tone="${TONE[r.info.kind]}">${esc(r.info.label)}</sami-badge>`;
    out.push(`${p}        <tr><th scope="row">${name}</th><td>${where}</td><td>${phone}</td><td>Sí</td><td>${kind}</td><td>${note}</td></tr>`);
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
