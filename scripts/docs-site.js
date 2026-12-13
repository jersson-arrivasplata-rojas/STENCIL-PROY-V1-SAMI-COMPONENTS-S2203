#!/usr/bin/env node
/**
 * Sitio de documentación al estilo de las grandes librerías: además de la guía y de
 * las páginas por categoría (components*.html), genera
 *
 * - src/demo/componente-<nombre>.html: una página por componente con ejemplos en vivo
 *   (las tarjetas de la galería donde más se usa), cómo instalarlo, su API completa
 *   (propiedades, eventos, métodos y slots, leída de path/to/docs.json), notas de uso,
 *   componentes relacionados, anterior / siguiente e índice «En esta página».
 * - src/demo/componentes.html: índice de todos los componentes por categoría, con filtro.
 * - src/demo/suite/catalog.js: lo que la portada de Ejemplos (SAMI Suite, demo/ejemplos.html)
 *   muestra fuera del panel: apps, plantillas por sector y composiciones de la galería. En
 *   ejemplos.html solo actualiza la barra superior y su versión sin JavaScript.
 * - src/demo/iconos.html: catálogo de iconos con búsqueda, categorías y detalle.
 * - src/demo/docs-map.js: datos para la navegación lateral y el buscador.
 * - src/demo/i18n-docs.js: textos de estas páginas y nombres de los componentes en en/pt.
 *
 * La barra superior de todas las páginas sale de src/demo/site.js (una sola definición).
 * Usa como plantilla la cabecera y el armazón de components-proyecto.html. Ejecútalo
 * después de `node scripts/gallery-snippets.js` (copia las tarjetas con su «Cómo usarlo»)
 * y de `npm run build` o del build de docs (lee path/to/docs.json):
 *   node scripts/docs-site.js
 */
const fs = require('fs');
const path = require('path');
const { NAMES, NAMES_I18N, CATEGORY } = require('./docs-names.js');
const { collectInstances, focused, prettyCode } = require('./docs-examples.js');
const { mobileInfo, I18N: MOBILE_I18N } = require('./mobile-info.js');
const { importDemo } = require('./import-demo.js');

const ROOT = path.join(__dirname, '..');
const DEMO = path.join(ROOT, 'src', 'demo');
/** Versión del paquete: la barra lateral de cada página la muestra (site.js, stampVersion). */
const VERSION = require(path.join(ROOT, 'package.json')).version;
const DOCS = require(path.join(ROOT, 'path', 'to', 'docs.json'));
const REPO = 'https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203';
const PKG = '@jersson-arrivasplata-rojas/sami';
const AUTHOR = 'Jersson G. Arrivasplata Rojas';
/** Componentes que salen en casi todas las tarjetas: no cuentan para elegir ejemplos de otros. */
const IGNORE = new Set(['sami-icon', 'sami-code-snippet']);
const MAX_EXAMPLES = 4;
/**
 * Tarjetas preferidas (por id del título) para los componentes que la puntuación no encuentra
 * bien: los modales y paneles de la galería viven fuera de las tarjetas y se abren con botones.
 */
const PREFER = {
  button: ['sami-gallery-title-btn'],
  modal: ['sami-gallery-title-modals', 'sami-gallery-title-tur-add'],
  drawer: ['sami-gallery-title-modals', 'sami-gallery-title-x-drawer-left', 'sami-gallery-title-x-drawer-form', 'sami-gallery-title-x-drawer-top'],
  badge: ['sami-gallery-title-tur-states', 'sami-gallery-title-btn', 'sami-gallery-title-cards'],
  // La carga de la página tiene varias tarjetas propias: todas en su ficha (pasan de MAX_EXAMPLES)
  // sami-icon no puntúa (está en todas las tarjetas): sus ejemplos van fijos
  icon: ['sami-gallery-title-x-icon-sizes', 'sami-gallery-title-x-icon-a11y', 'sami-gallery-title-x-icon-tones'],
  'page-loader': ['sami-gallery-title-pageloader', 'sami-gallery-title-pl-look', 'sami-gallery-title-pl-panel', 'sami-gallery-title-pl-route'],
  // sami-code-snippet tampoco puntúa (es el «Cómo usarlo» de cada tarjeta)
  'code-snippet': ['sami-gallery-title-x-code-run', 'sami-gallery-title-x-code-lines', 'sami-gallery-title-x-code-tabs'],
  // Comparten tarjeta con muchos otros componentes: la puntuación se queda corta
  'theme-editor': ['sami-gallery-title-x-theme-preview', 'sami-gallery-title-x-theme-zone', 'sami-gallery-title-x-theme-export'],
  'command-palette': ['sami-gallery-title-cmdk', 'sami-gallery-title-x-cmd-actions', 'sami-gallery-title-x-cmd-clients'],
  // Fichas solo con código (CODE_ONLY): sus tarjetas de la galería, fijas
  'app-shell': ['sami-gallery-title-x-shell-frame', 'sami-gallery-title-x-shell-phone'],
  'cookie-consent': ['sami-gallery-title-x-cookies-bar', 'sami-gallery-title-x-cookies-card', 'sami-gallery-title-x-cookies-open'],
  'language-switcher': ['sami-gallery-title-x-lang-names', 'sami-gallery-title-x-lang-two', 'sami-gallery-title-x-lang-footer'],
};

/* ------------------------------------------------------------- utilidades */

const escText = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = v => escText(v).replace(/"/g, '&quot;');
/** JSON dentro de un atributo con comillas simples. */
const jsonAttr = v => JSON.stringify(v).replace(/&/g, '&amp;').replace(/'/g, '&#39;');
const safeScript = s => s.replace(/<\/script/gi, '<\\/script');
/** Lee un archivo con saltos de línea \n (con core.autocrlf las páginas llegan en CRLF). */
const readText = p => fs.readFileSync(p, 'utf8').replace(/\r\n?/g, '\n');
const short = tag => tag.replace(/^sami-/, '');
const fileOf = tag => 'componente-' + short(tag) + '.html';
const write = (file, text) => {
  const p = path.join(DEMO, file);
  if (!fs.existsSync(p) || readText(p) !== text) fs.writeFileSync(p, text);
};

/** Texto en línea con `código`, **negrita** y [enlaces](url). */
function inline(text) {
  return escText(text)
    .replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+|[\w./#-]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
}

const plain = text => String(text || '').replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\s+/g, ' ').trim();

/** Markdown sencillo (párrafos, listas, títulos y bloques de código) a HTML. */
function md(text, indent) {
  const pad = indent || '';
  const out = [];
  const parts = String(text || '').split(/```(\w*)\n([\s\S]*?)```/g);
  for (let i = 0; i < parts.length; i++) {
    if (i % 3 === 1) {
      const lang = parts[i] || 'text';
      const code = parts[i + 1].replace(/\s+$/, '');
      out.push(`${pad}<sami-code-snippet hide-heading>\n${pad}  <script type="text/plain" data-language="${escAttr(lang)}">\n${safeScript(code)}\n${pad}  </script>\n${pad}</sami-code-snippet>`);
      i++;
      continue;
    }
    const blocks = parts[i].split(/\n\s*\n/);
    blocks.forEach(b => {
      const lines = b.split('\n').filter(l => l.trim());
      if (!lines.length) return;
      if (lines.every(l => /^\s*[-*]\s+/.test(l) || /^\s{2,}\S/.test(l))) {
        const items = [];
        lines.forEach(l => (/^\s*[-*]\s+/.test(l) ? items.push(l.replace(/^\s*[-*]\s+/, '')) : (items[items.length - 1] += ' ' + l.trim())));
        out.push(`${pad}<ul class="sami-docs-list">${items.map(t => `<li>${inline(t)}</li>`).join('')}</ul>`);
      } else if (/^#{1,6}\s/.test(lines[0]) && lines.length === 1) {
        out.push(`${pad}<h4 class="sami-docs-h4">${inline(lines[0].replace(/^#+\s*/, ''))}</h4>`);
      } else {
        out.push(`${pad}<p>${inline(lines.join(' '))}</p>`);
      }
    });
  }
  return out.join('\n');
}

/* ---------------------------------------------------------- galería */

const MAP_SRC = readText(path.join(DEMO, 'gallery-map.js'));
const PAGES = JSON.parse(/GALLERY_PAGES = (\[[\s\S]*?\]);/.exec(MAP_SRC)[1]);
const CATS = PAGES.filter(p => p.cat).map(p => {
  const html = readText(path.join(DEMO, p.file));
  // La descripción de la categoría: en sami-page-header (description) o, si lleva marcado, en su <p>
  const desc = (/<sami-page-header class="sami-gallery-cat__head"[^>]*\sdescription="([^"]*)"/.exec(html) || /<p class="sami-gallery-cat__desc">([\s\S]*?)<\/p>/.exec(html) || [])[1] || '';
  return Object.assign({}, p, { desc: desc.replace(/\s+/g, ' ').trim() });
});
const CAT = {};
CATS.forEach(c => (CAT[c.cat] = c));
// Se conserva el id «heredados» para no romper los enlaces (componentes.html#sami-docs-idx-heredados)
const LEGACY_CAT = { cat: 'heredados', title: 'Deprecados (v0)', icon: 'ban', desc: 'Componentes de la primera versión, deprecados: no los uses en proyectos nuevos. Siguen funcionando por compatibilidad, avisan en la consola y se retirarán en la próxima versión mayor. Cada uno indica el componente que lo sustituye.' };

const TAGS = new Set(DOCS.components.map(c => c.tag));
const DOCS_BY_TAG = {};
DOCS.components.forEach(c => (DOCS_BY_TAG[c.tag] = c));
/** Apariciones sueltas de cada componente en las tarjetas (se llena en run). */
let INST = {};

/** Tarjetas de cada página de categoría, con cuánto pesa cada componente en ellas. */
function readCards() {
  const cards = [];
  CATS.forEach(c => {
    const html = readText(path.join(DEMO, c.file));
    // La última: un ejemplo de la galería puede llevar su propio </sami-app-shell> en el código
    const shellEnd = html.lastIndexOf('</sami-app-shell>');
    const overlays = shellEnd > 0 ? html.slice(shellEnd + '</sami-app-shell>'.length, html.indexOf('<sami-toaster')).trim() : '';
    const OPEN = '<section class="sami-gallery-card';
    let pos = 0;
    for (;;) {
      const a = html.indexOf(OPEN, pos);
      if (a < 0 || (shellEnd > 0 && a > shellEnd)) break;
      const re = /<section\b|<\/section>/g;
      re.lastIndex = a;
      let depth = 0;
      let end = -1;
      let m;
      while ((m = re.exec(html))) {
        depth += m[0] === '</section>' ? -1 : 1;
        if (!depth) {
          end = m.index + m[0].length;
          break;
        }
      }
      if (end < 0) break;
      const raw = html.slice(a, end);
      pos = end;
      const id = (/aria-labelledby="([^"]+)"/.exec(raw) || [])[1] || '';
      const title = ((/<h3 class="sami-gallery-card__title"[^>]*>([\s\S]*?)<\/h3>/.exec(raw) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const body = raw.replace(/<sami-code-snippet[\s\S]*?<\/sami-code-snippet>/g, '');
      const counts = {};
      (body.match(/<sami-[a-z-]+/g) || []).forEach(t => {
        t = t.slice(1);
        if (TAGS.has(t) && !IGNORE.has(t)) counts[t] = (counts[t] || 0) + 1;
      });
      const total = Object.keys(counts).reduce((s, k) => s + counts[k], 0) || 1;
      // Primera etiqueta de cada componente en el código de ejemplo (para el uso básico)
      const code = (/<script type="text\/plain" data-language="html">([\s\S]*?)<\/script>/.exec(raw) || [])[1] || '';
      cards.push({ page: c.file, cat: c.cat, id, title, raw, counts, total, code, overlays });
    }
  });
  return cards;
}

/** Quita la sangría común de un bloque copiado. */
function dedent(text, pad) {
  const lines = text.split('\n');
  const rest = lines.slice(1).filter(l => l.trim());
  // La última línea (</section>) marca la sangría de la tarjeta; el resto se mueve lo mismo
  const last = lines[lines.length - 1];
  const base = rest.length ? Math.min(/^ */.exec(last)[0].length, Math.min.apply(null, rest.map(l => /^ */.exec(l)[0].length))) : 0;
  return lines.map((l, i) => (i === 0 ? pad + l.trim() : l.trim() ? pad + l.slice(Math.min(base, /^ */.exec(l)[0].length)) : '')).join('\n');
}

/* --------------------------------------------------------- componentes */

function buildComponents(cards) {
  const list = DOCS.components.map(c => {
    const s = short(c.tag);
    const uses = cards.filter(k => k.counts[c.tag]).map(k => ({ card: k, score: k.counts[c.tag] / k.total, n: k.counts[c.tag] }));
    uses.sort((a, b) => b.score - a.score || b.n - a.n);
    // Deprecados: los que llevan @deprecated en su JSDoc («Usa `sami-…`.» da el sustituto)
    const deprecated = (c.docsTags || []).find(tg => tg.name === 'deprecated');
    const legacy = !!deprecated;
    const replacement = deprecated ? ((deprecated.text || '').match(/`sami-([a-z0-9-]+)`/) || [])[1] || null : null;
    const cat = legacy ? 'heredados' : CATEGORY[s] || (uses.length ? uses[0].card.cat : '');
    // Primero las tarjetas de su propia categoría
    uses.sort((a, b) => (b.card.cat === cat) - (a.card.cat === cat) || b.score - a.score || b.n - a.n);
    if (!cat) throw new Error('Sin categoría: ' + c.tag + ' (añádelo a CATEGORY en scripts/docs-names.js)');
    if (!NAMES[s]) throw new Error('Sin nombre: ' + c.tag + ' (añádelo a NAMES en scripts/docs-names.js)');
    let best = uses.filter((u, i) => i === 0 || u.score >= 0.2);
    if (PREFER[s]) {
      const pref = PREFER[s].map(id => cards.find(k => k.id === id)).filter(Boolean).map(card => ({ card }));
      best = pref.concat(best.filter(u => PREFER[s].indexOf(u.card.id) < 0));
    }
    best = best.slice(0, Math.max(MAX_EXAMPLES, PREFER[s] ? PREFER[s].length : 0));
    // Primer párrafo (el JSDoc llega partido en líneas): la entradilla; el resto, debajo
    const paras = String(c.docs || '').split(/\n\s*\n/);
    const first = paras[0].split('\n');
    // Líneas de lista o de «Estados: …» después de la primera frase pasan al cuerpo
    let cut = first.findIndex((l, i) => i > 0 && (/^\s*[-*]\s/.test(l) || /^[A-ZÁÉÍÓÚ][\wáéíóúñ ]{2,30}:\s/.test(l)));
    if (cut < 0) cut = first.length;
    let lead = first.slice(0, cut).join(' ').replace(/\s+/g, ' ').trim();
    // «Área ordenable: cualquier componente…» repite el nombre del título
    const nm = NAMES[s].replace(/\s*\(.*\)$/, '').toLowerCase();
    const pre = /^([^:]{1,48}):\s+(.+)$/.exec(lead);
    if (pre && (pre[1].toLowerCase() === nm || pre[1].toLowerCase() === s || pre[1].toLowerCase() === c.tag)) lead = pre[2].charAt(0).toUpperCase() + pre[2].slice(1);
    return {
      tag: c.tag,
      slug: s,
      file: fileOf(c.tag),
      name: NAMES[s],
      en: (NAMES_I18N[s] || [])[0] || NAMES[s],
      pt: (NAMES_I18N[s] || [])[1] || NAMES[s],
      cat,
      legacy,
      replacement,
      lead,
      more: first.slice(cut).join('\n') + (paras.length > 1 ? '\n\n' + paras.slice(1).join('\n\n') : ''),
      // Deprecados: en el índice, en lugar de su descripción, el componente que lo sustituye
      desc: legacy ? (replacement && NAMES[replacement] ? `Usa en su lugar ${NAMES[replacement]} (sami-${replacement}).` : 'Usa en su lugar el elemento HTML nativo con las clases de SAMI.') : plain(lead),
      examples: best.map(u => u.card),
      uses,
      gallery: best.length ? best[0] && best[0].card : null,
      doc: c,
    };
  });
  const order = CATS.map(c => c.cat).concat(['heredados']);
  list.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.name.localeCompare(b.name, 'es'));
  return list;
}

/* ------------------------------------------------------- ejemplos de respaldo */

/** Ejemplo en vivo de los componentes que no salen en ninguna tarjeta. */
const LIVE = {
  icon: `<div class="sami-gallery-row">
  <sami-icon name="home" size="24"></sami-icon>
  <sami-icon name="shopping-cart" size="24"></sami-icon>
  <sami-icon name="calendar" size="24"></sami-icon>
  <sami-icon name="heart" size="24" label="Favorito"></sami-icon>
  <sami-icon name="settings" size="32" stroke-width="1.5"></sami-icon>
</div>`,
  'code-snippet': `<sami-code-snippet heading="Instalar SAMI">
  <script type="text/plain" data-language="bash" data-label="npm">npm install ${PKG}</script>
  <script type="text/plain" data-language="html" data-label="HTML"><sami-button variant="primary" label="Guardar"></sami-button></script>
</sami-code-snippet>`,
  pagination: `<sami-pagination total="128" page-size="10" page="3"></sami-pagination>`,
  'theme-toggle': `<div class="sami-gallery-row">
  <sami-theme-toggle></sami-theme-toggle>
  <sami-theme-toggle size="sm"></sami-theme-toggle>
</div>`,
  topbar: `<div class="sami-docs-frame">
  <sami-topbar menu-label="Menú">
    <strong>Norte Labs</strong>
  </sami-topbar>
</div>`,
  'event-form': `<sami-event-form step="15" default-duration="45"></sami-event-form>`,
};

/** Solo código (el componente ocupa la pantalla o cambia toda la página). */
const CODE_ONLY = {
  'app-shell': 'Ocupa toda la pantalla: esta misma documentación está hecha con él (barra lateral, barra superior y contenido).',
  drawer: 'Se abre sobre la página. Pruébalo en la galería de capas, con filtros y una hoja inferior.',
  toaster: 'Esta página ya tiene uno: los avisos de la galería (copiar, guardar…) salen en él.',
  'cookie-consent': 'Se muestra fijo al pie de la página la primera vez y recuerda la elección.',
  'language-switcher': 'Es el selector de idioma de la barra superior de esta documentación.',
  'theme-editor': 'Pruébalo en «Tema completo de la interfaz», en Marca y diseño.',
};

const CODE = {
  'app-shell': null, // usa su readme
  drawer: `<sami-button id="abrir-filtros" icon="filter" label="Filtros"></sami-button>
<sami-drawer id="filtros" heading="Filtros" placement="end">
  <p>Contenido del panel.</p>
  <sami-button slot="footer" variant="primary" label="Aplicar"></sami-button>
</sami-drawer>
<script>
  document.getElementById('abrir-filtros').addEventListener('click', () => {
    document.getElementById('filtros').open = true;
  });
</script>`,
  toaster: `<sami-toaster></sami-toaster>
<script type="module">
  // window.samiToast lo publica sami-toaster
  samiToast.success('Factura guardada', { description: 'Norte Labs S.A.C.' });
</script>`,
  'cookie-consent': `<sami-cookie-consent policy-href="/privacidad"></sami-cookie-consent>`,
  'language-switcher': `<sami-language-switcher storage-key="mi-app-idioma"></sami-language-switcher>`,
  'theme-editor': `<sami-theme-editor persist="mi-app-tema"></sami-theme-editor>`,
};


/* ------------------------------------------------------------ plantilla */

const TEMPLATE = readText(path.join(DEMO, 'components-proyecto.html'));
const T_HEAD = TEMPLATE.slice(0, TEMPLATE.indexOf('<body'));
const T_SHELL = TEMPLATE.slice(TEMPLATE.indexOf('<body'), TEMPLATE.indexOf('<div class="sami-gallery-wrap">'))
  // El enlace del pie de la barra lateral apunta a la página del proyecto desde cualquier página
  .replace('"href":"#sami-docs-contribute"', '"href":"components-proyecto.html#sami-docs-contribute"');
const T_TAIL = TEMPLATE.slice(TEMPLATE.indexOf('    <sami-fab kind="top"'));

function head(file, title, desc, crumbs) {
  const d = escAttr(desc);
  const t = escAttr(title + ' · SAMI');
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: title,
        description: desc,
        inLanguage: 'es',
        url: file,
        isPartOf: { '@type': 'WebSite', name: 'SAMI Components', url: 'components.html' },
        author: { '@type': 'Person', name: AUTHOR, url: 'https://jerssonarrivasplata.com' },
        about: { '@type': 'SoftwareSourceCode', name: 'SAMI Components', programmingLanguage: ['TypeScript', 'HTML', 'CSS'], license: 'https://opensource.org/licenses/MIT' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'SAMI Components', item: 'components.html' }].concat(crumbs).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
      },
    ],
  };
  return T_HEAD.replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`)
    .replace(/components-proyecto\.html/g, file)
    .replace(/<script type="application\/ld\+json" data-sami-page>[\s\S]*?<\/script>/, () => `<script type="application/ld+json" data-sami-page>\n${JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/')}\n  </script>`);
}

function page(file, title, desc, crumbs, body, opts) {
  const o = opts || {};
  const shell0 = T_SHELL.replace(/data-page-title="[^"]*"/, `data-page-title="${escAttr(title)}"`);
  const chrome = SITE_MOD.siteChrome(shell0, o.section || '', VERSION);
  const tail = o.overlays ? T_TAIL.replace('</sami-app-shell>\n', `</sami-app-shell>\n\n  <!-- Capas de los ejemplos (modales, paneles…) -->\n  ${o.overlays}\n`) : T_TAIL;
  return `${head(file, title, desc, crumbs)}<body class="sami-body" data-page-title="${escAttr(title)}"${o.section ? ` data-docs-section="${o.section}"` : ''}>${chrome.slice(chrome.indexOf('>') + 1)}<div class="sami-gallery-wrap${o.wide ? ' sami-docs-wrap--wide' : ''}">\n${body}\n${tail}`;
}

const crumbsAttr = (items, slot) => `<sami-breadcrumbs${slot ? ` slot="${slot}"` : ''} class="sami-docs-crumbs" items='${jsonAttr(items)}'></sami-breadcrumbs>`;

/** Cabecera de una página del sitio (sami-page-header), con migas y el hueco de acciones (vista móvil). */
const pageHeader = (crumbs, heading, desc) => `    <sami-page-header class="sami-docs-head" size="md" heading="${escAttr(heading)}" description="${escAttr(desc)}">
      ${crumbsAttr(crumbs, 'breadcrumbs')}
      <div slot="actions" class="sami-docs-head-actions"></div>
    </sami-page-header>`;

/* ----------------------------------------------------- página de componente */

/** Interfaces y alias de los componentes (docs.json → typeLibrary), por id «ruta::Nombre». */
const TYPE_LIB = DOCS.typeLibrary || {};
const typeName = id => id.split('::')[1];

/**
 * Tipos propios que usa la API de un componente (propiedades, eventos y métodos) y los que
 * estos nombran a su vez (p. ej. SidebarMenuItem dentro de otro tipo), en orden de aparición.
 */
function apiTypes(c) {
  const ids = [];
  const add = id => {
    if (id && TYPE_LIB[id] && ids.indexOf(id) < 0) ids.push(id);
  };
  const refs = ct => Object.keys((ct && ct.references) || {}).forEach(k => add(ct.references[k].id));
  c.props.filter(x => !x.internal).forEach(x => refs(x.complexType));
  c.events.forEach(x => refs(x.complexType));
  c.methods.forEach(x => refs(x.complexType));
  for (let i = 0; i < ids.length; i++) {
    const own = TYPE_LIB[ids[i]];
    (own.declaration.match(/\b[A-Z]\w+\b/g) || []).forEach(name => {
      const same = Object.keys(TYPE_LIB).filter(id => typeName(id) === name);
      // Mismo archivo primero; si no, solo si el nombre no es ambiguo
      add(same.find(id => TYPE_LIB[id].path === own.path) || (same.length === 1 ? same[0] : null));
    });
  }
  return ids;
}

/** Enlaza en un tipo ya escapado los nombres que tienen su ficha en «Tipos de datos». */
function linkTypes(html, names) {
  return names.length ? html.replace(new RegExp('\\b(' + names.join('|') + ')\\b', 'g'), '<a href="#sami-docs-t-$1">$1</a>') : html;
}

function typesHtml(ids) {
  const items = ids
    .map(id => {
      const t = TYPE_LIB[id];
      const name = typeName(id);
      return `        <h4 class="sami-docs-h4" id="sami-docs-t-${name}"><code translate="no">${escText(name)}</code></h4>
        ${t.docstring ? `<p><span lang="es">${inline(t.docstring.replace(/\s*\n\s*/g, ' '))}</span></p>` : ''}
        <sami-code-snippet hide-heading>
          <script type="text/plain" data-language="ts">
${safeScript(t.declaration)}
          </script>
        </sami-code-snippet>`;
    })
    .join('\n');
  return `        <p>Forma de las listas y objetos que acepta. Asígnalos por JavaScript o, si el tipo admite texto, como JSON en el atributo.</p>
${items}`;
}

function propsTable(props, names = []) {
  const rows = props
    .map(p => {
      const name = `<code translate="no">${escText(p.name)}</code>${p.attr && p.attr !== p.name ? `<br><code class="sami-docs-attr" translate="no">${escText(p.attr)}</code>` : ''}${p.required ? ' <sami-badge size="sm" tone="danger">Obligatoria</sami-badge>' : ''}${p.mutable ? ' <sami-badge size="sm">Cambia sola</sami-badge>' : ''}`;
      const type = `<code translate="no">${linkTypes(escText(p.type), names)}</code>`;
      const def = p.default !== undefined ? `<code translate="no">${escText(p.default)}</code>` : '<span class="sami-text-muted">—</span>';
      const deprecated = (p.docsTags || []).find(t => t.name === 'deprecated');
      const docs = `<span lang="es">${inline(plain(p.docs) ? p.docs.replace(/\s*\n\s*/g, ' ') : '')}</span>${deprecated ? ` <sami-badge size="sm" tone="warning">Obsoleta</sami-badge>` : ''}`;
      return `            <tr><th scope="row">${name}</th><td>${docs}</td><td>${type}</td><td>${def}</td></tr>`;
    })
    .join('\n');
  return `        <div class="sami-tbl-wrap sami-docs-api">
          <table class="sami-tbl">
            <thead><tr><th scope="col">Propiedad / atributo</th><th scope="col">Descripción</th><th scope="col">Tipo</th><th scope="col">Por defecto</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

function eventsTable(events, names = []) {
  const rows = events
    .map(e => `            <tr><th scope="row"><code translate="no">${escText(e.event)}</code></th><td><span lang="es">${inline((e.docs || '').replace(/\s*\n\s*/g, ' '))}</span></td><td><code translate="no">CustomEvent&lt;${linkTypes(escText(e.detail), names)}&gt;</code></td></tr>`)
    .join('\n');
  return `        <div class="sami-tbl-wrap sami-docs-api">
          <table class="sami-tbl">
            <thead><tr><th scope="col">Evento</th><th scope="col">Descripción</th><th scope="col">Detalle</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

function methodsTable(methods, names = []) {
  const rows = methods
    .map(m => `            <tr><th scope="row"><code translate="no">${escText(m.name)}</code></th><td><span lang="es">${inline((m.docs || '').replace(/\s*\n\s*/g, ' '))}</span></td><td><code translate="no">${linkTypes(escText(m.signature), names)}</code></td></tr>`)
    .join('\n');
  return `        <div class="sami-tbl-wrap sami-docs-api">
          <table class="sami-tbl">
            <thead><tr><th scope="col">Método</th><th scope="col">Descripción</th><th scope="col">Firma</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

function slotsTable(slots) {
  const rows = slots
    .map(s => `            <tr><th scope="row">${s.name ? `<code translate="no">${escText(s.name)}</code>` : 'Por defecto'}</th><td><span lang="es">${inline((s.docs || '').replace(/^-\s*/, '').replace(/\s*\n\s*/g, ' '))}</span></td></tr>`)
    .join('\n');
  return `        <div class="sami-tbl-wrap sami-docs-api">
          <table class="sami-tbl">
            <thead><tr><th scope="col">Slot</th><th scope="col">Descripción</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
        </div>`;
}

/** Etiqueta de apertura del componente tal como sale en su primer ejemplo. */
function basicTag(comp) {
  for (const card of comp.examples.concat(comp.gallery ? [comp.gallery] : [])) {
    const m = new RegExp('<' + comp.tag + '(\\s[^>]*)?>').exec(card.code);
    if (m) return m[0].replace(/\s(id|slot)="[^"]*"/g, '').replace(/\s+/g, ' ');
  }
  return `<${comp.tag}>`;
}

function chipLinks(tags, byTag) {
  return tags
    .filter(t => byTag[t])
    .map(t => `<li><a class="sami-docs-chip" href="${byTag[t].file}"><span>${escText(byTag[t].name)}</span><code translate="no">${t}</code></a></li>`)
    .join('');
}

/**
 * Pestañas de «Instalar y usar»: HTML, JavaScript (propiedades, eventos y métodos), npm,
 * solo este componente, React, Vue y Angular. Todo sale de docs.json y del ejemplo básico.
 */
function usageTabs(comp, c, tag, usageHtml) {
  const pascal = comp.tag.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase());
  const ev = (c.events || [])[0];
  const methods = (c.methods || []).slice(0, 2);
  // Atributos JSON del ejemplo básico: en JavaScript van como propiedad
  const jsonProps = [];
  const re = /\s([\w-]+)='([\[{][^']*)'/g;
  let m;
  while ((m = re.exec(tag))) {
    const attr = m[1];
    const prop = (c.props || []).find(p => p.attr === attr);
    if (!prop) continue;
    let v;
    try {
      v = JSON.parse(m[2].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    } catch (e) {
      continue;
    }
    const list = Array.isArray(v) ? v.slice(0, 3) : v;
    jsonProps.push({ name: prop.name, value: list, cut: Array.isArray(v) && v.length > 3 });
  }
  const sel = `document.querySelector('${comp.tag}')`;
  const js = [];
  if (jsonProps.length || ev || methods.length) {
    js.push(`const el = ${sel};`);
    if (jsonProps.length) {
      js.push('', '// Listas y objetos: también como propiedad, sin JSON en el HTML');
      jsonProps.forEach(p => {
        const text = JSON.stringify(p.value, null, 2);
        js.push(`el.${p.name} = ${p.cut ? text.replace(/\n\]$/, ',\n  // …\n]') : text};`);
      });
    }
    if (ev) {
      js.push('', `// ${plain(ev.docs) || 'Evento'}`);
      js.push(`el.addEventListener('${ev.event}', event => {`, `  console.log(event.detail); // ${ev.detail}`, '});');
      if (c.events.length > 1) js.push(`// Más eventos: ${c.events.slice(1).map(e => e.event).join(', ')}`);
    }
    if (methods.length) {
      js.push('', '// Métodos (devuelven una promesa)');
      methods.forEach(mt => js.push(`await el.${mt.name}(${(mt.parameters || []).map(p => p.name).join(', ')}); // ${plain(mt.docs).split('. ')[0].replace(/\.$/, '') || mt.signature}`));
    }
  }
  // Marcado para los frameworks: el ejemplo básico si es corto y no lleva class/style, si no la etiqueta
  const simple = usageHtml.length < 400 && !/\s(class|style|for)=/.test(usageHtml) && !/<script/.test(usageHtml);
  const close = `</${comp.tag}>`;
  const markup = simple ? usageHtml : `${tag}${close}`;
  // Con evento, el atributo del evento va en su propia línea (__EV__ marca dónde) y cada atributo en la suya
  const withAttr = attr => {
    if (!ev) return prettyCode(markup);
    const pretty = prettyCode(markup.replace(/^(<[\w-]+)/, '$1 __EV__'), 70);
    return pretty.replace('__EV__', attr);
  };
  const jsx = withAttr(`on${ev ? ev.event : ''}={e => console.log(e.detail)}`);
  // Sin contenido: etiqueta que se cierra sola (en una línea o con un atributo por línea)
  const jsxSelf = jsx.replace(new RegExp(`(\\n\\s*)?>${close}$`), (m, nl) => (nl ? nl + '/>' : ' />'));
  const vue = withAttr(`@${ev ? ev.event : ''}="onChange"`);
  const ng = withAttr(`(${ev ? ev.event : ''})="onChange($event.detail)"`);
  const ind = (s, pad) => s.split('\n').map(l => (l ? pad + l : l)).join('\n');
  const tabs = [];
  tabs.push(['html', 'HTML', `<link rel="stylesheet" href="https://unpkg.com/${PKG}/dist/sami/sami.css" />
<script type="module" src="https://unpkg.com/${PKG}/dist/sami/sami.esm.js"><\\/script>

${safeScript(prettyCode(usageHtml))}`]);
  if (js.length) tabs.push(['js', 'JavaScript', js.join('\n')]);
  tabs.push(['bash', 'npm', `npm install ${PKG}`]);
  tabs.push(['js', 'Solo este componente', `import '${PKG}/dist/sami/sami.css';
import { defineCustomElement } from '${PKG}/dist/components/${comp.tag}';

defineCustomElement(); // registra <${comp.tag}> y los componentes que usa`]);
  tabs.push(['tsx', 'React', `// React 19: la etiqueta tal cual${ev ? `; on${ev.event} escucha el evento ${ev.event}` : ''}.
// React 16–18: envoltorios <${pascal}${ev ? ` on${ev.event[0].toUpperCase()}${ev.event.slice(1)}` : ''}> (ver la guía por framework).
// Tipos: HTML${pascal}Element en ${PKG}
export function Ejemplo() {
  return (
${ind(safeScript(jsxSelf), '    ')}
  );
}`]);
  tabs.push(['vue', 'Vue', `<!-- vite.config: vue({ template: { compilerOptions: { isCustomElement: tag => tag.startsWith('sami-') } } }) -->
<template>
${ind(safeScript(vue), '  ')}
</template>${ev ? `

<script setup>
const onChange = event => console.log(event.detail);
<\\/script>` : ''}`]);
  tabs.push(['angular', 'Angular', `<!-- En el componente: schemas: [CUSTOM_ELEMENTS_SCHEMA] -->
${safeScript(ng)}`]);
  return tabs.map(([lang, label, code]) => `        <script type="text/plain" data-language="${lang}" data-label="${label}">\n${code}\n        </script>`).join('\n');
}

/**
 * Argumentos de ejemplo de los métodos con parámetros obligatorios (datos ficticios). Los
 * métodos que no están aquí y piden algo (un archivo, un id de la página…) solo salen en el código.
 */
const METHOD_ARGS = {
  'sami-app-sidebar.setWidth': [320],
  'sami-carousel.goTo': [1],
  'sami-chat.addMessage': [{ id: 'm-demo', author: 'Norte Labs', text: 'Mensaje de prueba enviado con addMessage()', time: '2026-03-02T10:30:00', mine: true, status: 'sent' }],
  'sami-comments.addComment': ['Comentario de prueba desde addComment()'],
  'sami-image-zoom.setZoom': [2],
  'sami-map.flyTo': [-12.0464, -77.0428, 13],
  'sami-media-player.seek': [10],
  'sami-sheet.setBreakpoint': [0.5],
  'sami-toaster.present': [{ title: 'Guardado', description: 'Aviso de prueba desde present()', tone: 'success' }],
  'sami-whiteboard.insertTemplate': ['kanban'],
  'sami-whiteboard.importText': ['flowchart LR\n  A[Pedido] --> B[Factura]'],
  'sami-wizard.goTo': [1],
};
/** Argumentos que se muestran en el código aunque sean opcionales (ayudan a entender el método). */
const METHOD_SHOW = {
  'sami-accordion-item.toggle': [true],
  'sami-image-cropper.rotate': [90],
  'sami-image-zoom.show': [0],
  'sami-item-sliding.open': ['end'],
  'sami-lightbox.show': [0],
  'sami-tour.start': [0],
  'sami-image-cropper.toBlob': ['image/png'],
  'sami-image-cropper.toDataURL': ['image/jpeg', 0.9],
  'sami-signature-pad.toDataUrl': ['image/png'],
  'sami-theme-editor.getCss': [true],
};
/** Métodos sin botón: descargan, piden la cámara, instalan o necesitan datos de la página. */
const METHOD_NO_RUN = new Set(['sami-export-button.exportAs', 'sami-barcode-scanner.start', 'sami-barcode-scanner.scanImage', 'sami-install-banner.install', 'sami-file-converter.addFiles', 'sami-whiteboard.importFile', 'sami-whiteboard.setElements']);

/** Bloque «Probar sus métodos»: un botón por método sobre el primer ejemplo de la página y el código para copiar. */
function methodsDemo(comp, c) {
  const methods = c.methods || [];
  if (!methods.length) return null;
  const required = m => (m.parameters || []).filter(p => !new RegExp('\\b' + p.name + '\\?:').test(m.signature));
  const fmt = args => args.map(a => JSON.stringify(a)).join(', ');
  // En el botón, los objetos y listas se abrevian: el código completo está debajo
  const short = args => args.map(a => (a && typeof a === 'object' ? (Array.isArray(a) ? '[…]' : '{…}') : JSON.stringify(a))).join(', ');
  const live = !comp.legacy;
  const buttons = [];
  const js = [`const el = document.querySelector('${comp.tag}');`];
  methods.forEach(m => {
    const key = comp.tag + '.' + m.name;
    const req = required(m);
    const sample = METHOD_ARGS[key] || (req.length ? null : METHOD_SHOW[key] || []);
    const argsCode = sample ? fmt(sample) : (m.parameters || []).map(p => p.name).join(', ');
    const doc = plain(m.docs).split(/\.\s/)[0].replace(/\.$/, '');
    const ret = /=>\s*Promise<(.+)>$/.exec(m.signature);
    const gives = ret && ret[1] !== 'void' ? ` // → ${ret[1]}` : '';
    js.push('', `// ${doc || m.name}`, `${gives ? 'const r = ' : ''}await el.${m.name}(${argsCode});${gives}`);
    if (live && sample && !METHOD_NO_RUN.has(key)) {
      buttons.push(`<sami-button size="sm" variant="secondary" data-sami-method="${escAttr(m.name)}" data-sami-args="${escAttr(JSON.stringify(sample))}" label="${escAttr(m.name + '(' + short(sample) + ')')}" translate="no"></sami-button>`);
    }
  });
  const body = buttons.length
    ? `      <p>Cada botón llama al método sobre el primer <code translate="no">&lt;${comp.tag}&gt;</code> de los ejemplos de arriba; el resultado sale debajo. Todos devuelven una promesa: usa <code translate="no">await</code>.</p>
      <div class="sami-docs-methods" data-sami-methods="${comp.tag}">
        <div class="sami-gallery-row">${buttons.join('')}</div>
        <pre class="sami-docs-methods__out" aria-live="polite" translate="no"></pre>
      </div>`
    : `      <p>Todos los métodos devuelven una promesa: usa <code translate="no">await</code>. Estos se prueban mejor en tu propia página, porque necesitan datos de ella (un archivo, un identificador) o descargan algo.</p>`;
  return {
    toc: { id: 'sami-docs-c-try', label: 'Probar sus métodos', level: 2 },
    html: `    <section class="sami-docs-block" aria-labelledby="sami-docs-c-try">
      <h2 id="sami-docs-c-try">Probar sus métodos</h2>
${body}
      <sami-code-snippet heading="Métodos">
        <script type="text/plain" data-language="js" data-label="JavaScript">
${safeScript(js.join('\n'))}
        </script>
      </sami-code-snippet>
    </section>`,
  };
}

function componentPage(comp, i, all, byTag) {
  const c = comp.doc;
  const cat = comp.cat === 'heredados' ? LEGACY_CAT : CAT[comp.cat];
  const toc = [];
  const parts = [];
  const overlays = [];

  // Cabecera
  const gallery = comp.gallery ? `${comp.gallery.page}#${comp.gallery.id}` : cat.file || null;
  const links = [
    gallery ? `<sami-button size="sm" variant="secondary" icon="layout-grid" href="${gallery}" label="Ver en la galería"></sami-button>` : '',
    `<sami-button size="sm" variant="ghost" icon="code" href="${REPO}/blob/master/${c.filePath.replace(/^\.\//, '')}" target="_blank" label="Código fuente"></sami-button>`,
    `<sami-button size="sm" variant="ghost" icon="file-text" href="${REPO}/blob/master/${path.posix.dirname(c.filePath.replace(/^\.\//, ''))}/readme.md" target="_blank" label="Readme"></sami-button>`,
  ].filter(Boolean);
  const crumbs = [
    { label: SITE_MOD.SITE[0].label, href: 'components.html' },
    { label: 'Componentes', href: 'componentes.html' },
    { label: cat.title, href: cat.file || 'componentes.html#sami-docs-idx-' + cat.cat },
    { label: comp.name },
  ];
  const legacyNote = comp.legacy
    ? `\n      <sami-alert tone="danger" heading="Componente deprecado (v0)"><span>No lo uses en proyectos nuevos: se mantiene solo por compatibilidad, avisa en la consola y se retirará en la próxima versión mayor.</span> ${
        comp.replacement && byTag['sami-' + comp.replacement]
          ? `<span>Usa en su lugar</span> <a href="${byTag['sami-' + comp.replacement].file}">${escText(byTag['sami-' + comp.replacement].name)}</a>.`
          : '<span>Usa en su lugar el elemento HTML nativo con las clases de SAMI.</span>'
      }</sami-alert>`
    : '';
  parts.push(`    <sami-page-header class="sami-docs-head sami-docs-comp-head" heading="${escAttr(comp.name)}" eyebrow="${escAttr(cat.title)}" eyebrow-icon="${cat.icon}">
      ${crumbsAttr(crumbs, 'breadcrumbs')}
      ${comp.lead ? `<p class="sami-docs-page-lead" lang="es">${inline(comp.lead)}</p>` : ''}
      ${plain(comp.more) ? `<div class="sami-docs-comp-more" lang="es">\n${md(comp.more, '        ')}\n      </div>` : ''}
      <div class="sami-docs-comp-meta">
        <code class="sami-docs-tag" translate="no">&lt;${comp.tag}&gt;</code>
        <sami-copy-button size="sm" variant="ghost" icon-only text="${escAttr(`<${comp.tag}></${comp.tag}>`)}" label="Copiar la etiqueta"></sami-copy-button>
        <span class="sami-docs-comp-links">${links.join('')}</span>
      </div>${legacyNote}
    </sami-page-header>`);

  // En el teléfono: qué pasa con el componente en pantallas estrechas y en apps híbridas
  const mob = mobileInfo(comp.tag);
  const MOB_TONE = { mobile: 'success', adapts: 'success', reflow: 'info', scroll: 'warning', desktop: 'danger' };
  const MOB_ICON = { mobile: 'smartphone', adapts: 'smartphone', reflow: 'smartphone', scroll: 'more-horizontal', desktop: 'monitor' };
  const mobText = {
    mobile: 'Diseñado para la pantalla táctil.',
    adapts: 'Se ajusta al ancho de la pantalla; no hace falta nada.',
    reflow: '',
    scroll: '',
    desktop: '',
  }[mob.kind];
  const mobLines = (mob.kind === 'desktop'
    ? [mob.why, `<strong>Alternativa:</strong> <span>${escText(plain(mob.alt))}</span>`]
    : [mobText, mob.note]
  ).filter(Boolean).map(t => (t.startsWith('<strong>') ? t : `<span>${escText(plain(t))}</span>`));
  if (!comp.legacy) {
    parts.push(`    <section class="sami-docs-block sami-docs-mobile is-${mob.kind}" aria-labelledby="sami-docs-c-mobile">
      <h2 id="sami-docs-c-mobile">En el teléfono</h2>
      <sami-alert tone="${MOB_TONE[mob.kind]}" icon="${MOB_ICON[mob.kind]}" heading="${mob.kind === 'desktop' ? 'No lo uses en teléfonos' : escAttr(mob.label)}">${mobLines.join(' ')}</sami-alert>
      <p class="sami-docs-note"><span>Funciona en apps híbridas (Capacitor, Cordova o PWA): es un Web Component dentro de la vista web.</span> <span>Pulsa «Vista móvil» en cualquier ejemplo para verlo a 390 px.</span> <a href="components-movil.html#sami-gallery-support">Qué pasa con cada componente en el teléfono</a></p>
    </section>`);
  }

  // Ejemplos
  const exHtml = [];
  const focus = comp.legacy || CODE_ONLY[comp.slug] ? null : focused(comp, INST, DOCS_BY_TAG, comp.uses);
  if (focus) {
    exHtml.push(focus.html.split('\n').map(l => (l.trim() ? '      ' + l : '')).join('\n'));
    focus.toc.forEach(t => toc.push(t));
  } else if (comp.examples.length) {
    comp.examples.forEach(card => {
      exHtml.push(dedent(card.raw, '      '));
      if (card.title) toc.push({ id: card.id, label: card.title, level: 3 });
      if (card.overlays && overlays.indexOf(card.overlays) < 0) overlays.push(card.overlays);
    });
  } else if (LIVE[comp.slug]) {
    const live = LIVE[comp.slug];
    exHtml.push(`      <section class="sami-gallery-card" aria-labelledby="sami-docs-c-live-h">
        <h3 class="sami-gallery-card__title" id="sami-docs-c-live-h">Ejemplo básico</h3>
${live.split('\n').map(l => '        ' + l).join('\n')}
        <sami-code-snippet class="sami-gallery-code" collapsible>
          <script type="text/plain" data-language="html">
${safeScript(live.replace(/<div class="sami-gallery-row">\n|<div class="sami-docs-frame">\n/, '').replace(/\n<\/div>$/, '').split('\n').map(l => '            ' + l.replace(/^  /, '')).join('\n'))}
          </script>
        </sami-code-snippet>
      </section>`);
    toc.push({ id: 'sami-docs-c-live-h', label: 'Ejemplo básico', level: 3 });
  } else if (CODE_ONLY[comp.slug] || comp.legacy) {
    const code = CODE[comp.slug] || (c.usage && Object.values(c.usage)[0] ? null : `<${comp.tag}></${comp.tag}>`);
    exHtml.push(`      <p class="sami-docs-note">${escText(CODE_ONLY[comp.slug] || 'Sin ejemplo en vivo: es un componente deprecado de la primera versión. Su uso queda abajo solo como referencia para proyectos antiguos.')}</p>` +
      (code ? `\n      <sami-code-snippet heading="Ejemplo">\n        <script type="text/plain" data-language="html">\n${safeScript(code)}\n        </script>\n      </sami-code-snippet>` : ''));
  }
  if (exHtml.length) {
    toc.unshift({ id: 'sami-docs-c-examples', label: 'Ejemplos', level: 2 });
    parts.push(`    <section class="sami-docs-block" aria-labelledby="sami-docs-c-examples">
      <h2 id="sami-docs-c-examples">Ejemplos</h2>
      <div class="sami-docs-examples">
${exHtml.join('\n')}
      </div>
    </section>`);
  }

  // Métodos: probarlos en vivo y su código
  const demo = methodsDemo(comp, c);
  if (demo) {
    parts.push(demo.html);
    toc.push(demo.toc);
  }

  // Uso
  const tag = focus ? focus.basicOpen.replace(/\s(id|slot)="[^"]*"/g, '').replace(/\s+/g, ' ') : basicTag(comp);
  const usageHtml = focus && focus.basic.length < 700 ? focus.basic.replace(/^(<[^>]*?)\sid="[^"]*"/, '$1') : `${tag}</${comp.tag}>`;
  toc.push({ id: 'sami-docs-c-usage', label: 'Uso', level: 2 });
  const usage = c.usage || {};
  const notes = Object.keys(usage)
    .map(k => `      <h3 class="sami-docs-h3" id="sami-docs-c-notes-${escAttr(k)}">${k === 'html' ? 'Notas de uso' : `Uso (${escText(k)})`}</h3>\n      <div class="sami-docs-md" lang="es">\n${md(usage[k], '        ')}\n      </div>`)
    .join('\n');
  Object.keys(usage).forEach(k => toc.push({ id: 'sami-docs-c-notes-' + k, label: k === 'html' ? 'Notas de uso' : `Uso (${k})`, level: 3 }));
  parts.push(`    <section class="sami-docs-block" aria-labelledby="sami-docs-c-usage">
      <h2 id="sami-docs-c-usage">Uso</h2>
      <p>Con SAMI cargado en la página, la etiqueta funciona en HTML y en cualquier framework. Si tu proyecto usa un empaquetador, importa solo este componente.</p>
      <sami-code-snippet heading="Instalar y usar">
${usageTabs(comp, c, tag, usageHtml)}
      </sami-code-snippet>
      <p class="sami-docs-note">Svelte, Solid y los demás, y los detalles de cada framework: <a href="components.html#sami-docs-install">guía de instalación</a> · <a href="${REPO}/blob/master/docs/frameworks.md" target="_blank" rel="noopener">guía por framework</a>.</p>
${notes}
    </section>`);

  // API
  const api = [];
  const add = (id, label, html) => {
    api.push(`      <h3 class="sami-docs-h3" id="${id}">${label}</h3>\n${html}`);
    toc.push({ id, label, level: 3 });
  };
  const props = c.props.filter(p => !p.internal);
  const types = apiTypes(c);
  const names = types.map(typeName);
  if (props.length) add('sami-docs-c-props', 'Propiedades', propsTable(props, names));
  if (c.events.length) add('sami-docs-c-events', 'Eventos', eventsTable(c.events, names));
  if (c.methods.length) add('sami-docs-c-methods', 'Métodos', methodsTable(c.methods, names));
  if (types.length) add('sami-docs-c-types', 'Tipos de datos', typesHtml(types));
  if (c.slots.length) add('sami-docs-c-slots', 'Slots', slotsTable(c.slots));
  if (c.parts && c.parts.length) add('sami-docs-c-parts', 'Partes CSS', slotsTable(c.parts));
  if (c.styles && c.styles.length) add('sami-docs-c-styles', 'Variables CSS', slotsTable(c.styles.map(s => ({ name: s.name, docs: s.docs }))));
  const tokens = `<p class="sami-docs-note">Colores, radios, espacios y tipografía salen de los tokens <code translate="no">--sami-*</code>: <a href="components-personalizar.html#sami-docs-tokens">estilos desde un solo lugar</a>.</p>`;
  const apiIdx = toc.findIndex(t => t.id === 'sami-docs-c-props' || t.id === 'sami-docs-c-events' || t.id === 'sami-docs-c-methods' || t.id === 'sami-docs-c-slots');
  toc.splice(apiIdx < 0 ? toc.length : apiIdx, 0, { id: 'sami-docs-c-api', label: 'API', level: 2 });
  parts.push(`    <section class="sami-docs-block" aria-labelledby="sami-docs-c-api">
      <h2 id="sami-docs-c-api">API</h2>
      ${api.length ? '' : '<p>No tiene propiedades, eventos, métodos ni slots propios.</p>'}
${api.join('\n')}
      ${tokens}
    </section>`);

  // Relacionados
  const deps = (c.dependencies || []).filter(t => byTag[t] && t !== 'sami-icon');
  const users = (c.dependents || []).filter(t => byTag[t]);
  const same = all.filter(x => x.cat === comp.cat && x.tag !== comp.tag).map(x => x.tag);
  const rel = [];
  if (deps.length) rel.push(`      <h3 class="sami-docs-h3">Usa</h3>\n      <ul class="sami-docs-chips">${chipLinks(deps, byTag)}</ul>`);
  if (users.length) rel.push(`      <h3 class="sami-docs-h3">Lo usan</h3>\n      <ul class="sami-docs-chips">${chipLinks(users.slice(0, 24), byTag)}</ul>`);
  if (same.length) rel.push(`      <h3 class="sami-docs-h3">En ${escText(cat.title)}</h3>\n      <ul class="sami-docs-chips">${chipLinks(same, byTag)}</ul>`);
  if (rel.length) {
    toc.push({ id: 'sami-docs-c-related', label: 'Relacionados', level: 2 });
    parts.push(`    <section class="sami-docs-block" aria-labelledby="sami-docs-c-related">
      <h2 id="sami-docs-c-related">Relacionados</h2>
${rel.join('\n')}
    </section>`);
  }

  // Anterior / siguiente (en el orden del índice)
  const prev = all[i - 1];
  const next = all[i + 1];
  const pl = (p, kind) => (p ? ` ${kind}='${jsonAttr({ title: p.name, href: p.file })}'` : '');
  parts.push(`    <sami-pager id="sami-docs-pager" class="sami-docs-pager" label="Componentes"${pl(prev, 'prev')}${pl(next, 'next')}></sami-pager>`);

  if (!comp.legacy) toc.unshift({ id: 'sami-docs-c-mobile', label: 'En el teléfono', level: 2 });
  const body = `  <div class="sami-docs-layout">
  <article class="sami-docs-article" id="sami-docs-article">
${parts.join('\n')}
  </article>
  <aside class="sami-docs-toc" aria-label="En esta página">
    <sami-scrollspy label="En esta página" sticky offset="88" items='${jsonAttr(toc)}'></sami-scrollspy>
  </aside>
  </div>`;
  const desc = plain(comp.lead) ? plain(comp.lead).slice(0, 180) : `${comp.name} (${comp.tag}): ejemplos, uso y API.`;
  return page(comp.file, comp.name, desc, [{ name: 'Componentes', item: 'componentes.html' }, { name: comp.name, item: comp.file }], body, { section: 'componentes', overlays: overlays.join('\n  ') });
}

/* ------------------------------------------------------- índice de componentes */

function indexPage(all) {
  const groups = CATS.concat([LEGACY_CAT]).map(cat => {
    const items = all.filter(x => x.cat === cat.cat);
    if (!items.length) return '';
    const lis = items
      .map(x => `          <li data-q="${escAttr([x.tag, x.name, x.en, x.pt, x.desc].join(' ').toLowerCase())}"><a class="sami-docs-idx-item" href="${x.file}"><span class="sami-docs-idx-item__name">${escText(x.name)}${x.legacy ? ' <sami-badge tone="danger" size="sm" icon="ban">Deprecado</sami-badge>' : ''}</span><code translate="no">${x.tag}</code>${x.desc ? `<span class="sami-docs-idx-item__desc" lang="es">${escText(x.desc.length > 110 ? x.desc.slice(0, 108).replace(/\s+\S*$/, '') + '…' : x.desc)}</span>` : ''}</a></li>`)
      .join('\n');
    return `    <section class="sami-docs-idx-group" id="sami-docs-idx-${cat.cat}" aria-labelledby="sami-docs-idx-${cat.cat}-h">
      <header class="sami-docs-idx-group__head">
        <h2 id="sami-docs-idx-${cat.cat}-h"><sami-icon name="${cat.icon}" size="20"></sami-icon> ${escText(cat.title)} <span class="sami-docs-idx-count">${items.length}</span></h2>
        <p>${escText(cat.desc)}</p>
        ${cat.file ? `<a class="sami-docs-more" href="${cat.file}">Ver los ejemplos de la categoría <sami-icon name="arrow-right" size="14"></sami-icon></a>` : ''}
      </header>
      <ul class="sami-docs-idx-grid">
${lis}
      </ul>
    </section>`;
  });
  const pills = CATS.concat([LEGACY_CAT])
    .map(c => `<li><a class="sami-docs-pill" href="#sami-docs-idx-${c.cat}"><sami-icon name="${c.icon}" size="14"></sami-icon> ${escText(c.title)} <span>${all.filter(x => x.cat === c.cat).length}</span></a></li>`)
    .join('');
  const body = `${pageHeader(
    [{ label: SITE_MOD.SITE[0].label, href: 'components.html' }, { label: 'Componentes' }],
    'Componentes',
    `Los ${all.length} componentes de SAMI. Cada uno tiene su página con ejemplos en vivo, cómo usarlo y su API completa: propiedades, eventos, métodos y slots.`,
  )}
    <div class="sami-docs-idx-tools">
      <sami-text-field id="sami-docs-idx-q" type="search" icon="search" label="Filtrar componentes" hide-label placeholder="Filtra por nombre o etiqueta: fecha, tabla, sami-chart…"></sami-text-field>
      <p class="sami-docs-idx-status" id="sami-docs-idx-status" aria-live="polite"></p>
    </div>
    <nav aria-label="Categorías"><ul class="sami-docs-pills">${pills}</ul></nav>
    <div id="sami-docs-idx-empty" hidden><sami-empty-state icon="search" heading="Ningún componente coincide" description="Prueba con otra palabra o con el nombre de la etiqueta."></sami-empty-state></div>
${groups.join('\n')}`;
  return page('componentes.html', 'Componentes', `Los ${all.length} componentes de SAMI por categoría, con ejemplos, uso y API.`, [{ name: 'Componentes', item: 'componentes.html' }], body, { section: 'componentes' });
}

/* --------------------------------------------------------------- ejemplos */
/*
  Ejemplos (demo/ejemplos.html) es SAMI Suite dentro del sitio: su menú lateral, su portada
  (#/inicio, suite/inicio.js) y más de cien pantallas. La página se edita a mano; aquí solo se
  genera lo que sale de otras fuentes: el catálogo de la portada, la versión sin JavaScript y
  la barra superior.
*/
/** src/demo/site.js (módulo ES): secciones del sitio. Se carga en run(). */
let SITE_MOD;

const APPS = [
  // La primera es la propia página de Ejemplos (la suite): la portada no la repite
  { href: 'ejemplos.html#/inicio', icon: 'layout-dashboard', title: 'SAMI Suite (dashboard)', desc: 'Más de cien pantallas de gestión: paneles, CRM, tienda, facturación, proyectos, soporte e IA. Con menú, buscador, temas e idiomas.', tag: 'Aplicación' },
  { href: 'movil.html', icon: 'smartphone', title: 'App móvil de ejemplo', desc: 'Una app híbrida completa: pestañas inferiores, pilas de pantallas, gestos, hojas y avisos sin conexión.', tag: 'Móvil' },
  { href: 'sitio.html', icon: 'globe', title: 'Sitio web de ejemplo', desc: 'Un sitio institucional de una sola página: portada, servicios, precios, testimonios, blog y pie.', tag: 'Sitio web' },
];
const SECTORS = ['referencia', 'turismo', 'sitios', 'movil'];

function exCard(href, icon, title, desc, tag) {
  return `        <li><a class="sami-docs-ex" href="${href}">
          <span class="sami-docs-ex__thumb" aria-hidden="true"><span class="sami-docs-ex__icon"><sami-icon name="${icon}" size="28"></sami-icon></span><span></span><span></span><span></span></span>
          <span class="sami-docs-ex__body">${tag ? `<span class="sami-docs-ex__tag">${escText(tag)}</span>` : ''}<strong>${escText(title)}</strong><span>${escText(desc)}</span></span>
        </a></li>`;
}

const slugify = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Enlaces (hojas) de un elemento del menú de SAMI Suite. */
const leavesOf = it => (it.children && it.children.length ? it.children.reduce((all, c) => all.concat(leavesOf(c)), []) : it.href ? [it] : []);

/** Pantalla de la suite: una ruta #/… que no es la portada (igual que la cuenta de #/inicio). */
const isScreen = l => l.href.indexOf('#/') === 0 && l.href !== '#/inicio';

/**
 * Todas las pantallas del dashboard, con las mismas áreas, el mismo orden y los mismos textos
 * que su menú y su portada (NAV y NAV_KINDS de demo/suite/registry.js).
 */
function screensHtml(nav, kinds) {
  // Las rutas #/… son de la propia página (Ejemplos es la suite); el resto, páginas de demo/
  const href = h => h;
  const link = (it, icon) => `<a href="${escAttr(href(it.href))}">${icon ? `<sami-icon name="${escAttr(icon)}" size="16"></sami-icon>` : ''}<span>${escText(it.label)}</span></a>`;
  const item = it =>
    it.children && it.children.length
      ? `<li class="has-children"><span class="sami-docs-screens__sub">${it.icon ? `<sami-icon name="${escAttr(it.icon)}" size="16"></sami-icon>` : ''}<span>${escText(it.label)}</span></span><ul>${it.children.map(c => (c.children ? item(c) : `<li>${link(c)}</li>`)).join('')}</ul></li>`
      : `<li>${link(it, it.icon)}</li>`;
  const group = g => {
    const id = 'sami-docs-scr-' + slugify(g.heading);
    const links = g.items.reduce((all, it) => all.concat(leavesOf(it)), []).filter(isScreen);
    const first = links[0];
    return `        <section class="sami-docs-screens__group" aria-labelledby="${id}">
          <h4 id="${id}">${g.icon ? `<sami-icon name="${escAttr(g.icon)}" size="16"></sami-icon>` : ''}<span>${escText(g.heading)}</span> <span class="sami-docs-idx-count">${links.length}</span></h4>
          ${g.desc ? `<p class="sami-docs-screens__desc">${escText(g.desc)}</p>` : ''}
          <ul>${g.items.filter(it => it.href !== '#/inicio').map(item).join('')}</ul>
          ${first ? `<p class="sami-docs-screens__open"><a href="${escAttr(href(first.href))}">Abrir en SAMI Suite</a></p>` : ''}
        </section>`;
  };
  return kinds
    .map(k => {
      const groups = nav.filter(g => g.kind === k.kind);
      if (!groups.length) return '';
      return `      <div class="sami-docs-kind">
        <h3 id="sami-docs-kind-${k.kind}" data-toc>${escText(k.title)}</h3>
        <p>${escText(k.desc)}</p>
        <div class="sami-docs-screens">
${groups.map(group).join('\n')}
        </div>
      </div>`;
    })
    .join('\n');
}

/** Cada tarjeta (composición) de la galería, por categoría. */
function cardsHtml(cards) {
  return CATS.map(c => {
    const list = cards.filter(k => k.page === c.file && k.id && k.title);
    if (!list.length) return '';
    const id = 'sami-docs-cards-' + c.cat;
    return `        <section class="sami-docs-screens__group" aria-labelledby="${id}">
          <h3 id="${id}"><a href="${c.file}"><sami-icon name="${c.icon}" size="16"></sami-icon> ${escText(c.title)}</a> <span class="sami-docs-idx-count">${list.length}</span></h3>
          <ul>${list.map(k => `<li><a href="${k.page}#${k.id}"><span>${escText(k.title)}</span></a></li>`).join('')}</ul>
        </section>`;
  })
    .filter(Boolean)
    .join('\n');
}

/** Datos de la portada de Ejemplos que viven fuera de la suite (los lee suite/inicio.js). */
function catalogFile(cards) {
  const apps = APPS.slice(1).map(x => ({ href: x.href, icon: x.icon, title: x.title, desc: x.desc, tag: x.tag }));
  const sectors = SECTORS.map(k => CAT[k])
    .filter(Boolean)
    .map(c => ({ href: c.file, icon: c.icon, title: c.title, desc: c.desc, count: c.cards }));
  const compositions = CATS.map(c => ({
    href: c.file,
    icon: c.icon,
    title: c.title,
    items: cards.filter(k => k.page === c.file && k.id && k.title).map(k => ({ href: `${k.page}#${k.id}`, title: k.title })),
  })).filter(c => c.items.length);
  return (
    '/* Generado por scripts/docs-site.js: no lo edites a mano. */\n' +
    '/** Apps de ejemplo fuera del panel (móvil, sitio web). */\n' +
    `export const EXAMPLE_APPS = ${JSON.stringify(apps, null, 2)};\n\n` +
    '/** Plantillas por sector: páginas de la galería con composiciones de sitios y apps reales. */\n' +
    `export const EXAMPLE_SECTORS = ${JSON.stringify(sectors, null, 2)};\n\n` +
    '/** Composiciones de la galería (tarjetas que combinan varios componentes), por categoría. */\n' +
    `export const GALLERY_COMPOSITIONS = ${JSON.stringify(compositions)};\n`
  );
}

/** Lo que leen los buscadores y los navegadores sin JavaScript en Ejemplos: pantallas, apps y composiciones. */
function examplesStatic(nav, kinds, cards) {
  const sectors = SECTORS.map(k => CAT[k]).filter(Boolean);
  const list = items => `<ul>${items.map(x => `<li><a href="${escAttr(x.href)}">${escText(x.title)}</a>: ${escText(x.desc)}</li>`).join('')}</ul>`;
  return [
    '<h2>Pantallas de SAMI Suite</h2>',
    screensHtml(nav, kinds),
    '<h2>Aplicaciones completas</h2>',
    list(APPS.slice(1)),
    '<h2>Plantillas por sector</h2>',
    list(sectors.map(c => ({ href: c.file, title: c.title, desc: c.desc }))),
    '<h2>Composiciones de la galería</h2>',
    cardsHtml(cards),
  ].join('\n');
}

/** Actualiza en ejemplos.html la barra superior y la versión sin JavaScript (entre sus marcas). */
function updateExamplesPage(nav, kinds, cards) {
  const file = path.join(DEMO, 'ejemplos.html');
  const html = readText(file);
  const OPEN = '<!-- ejemplos:estatico -->';
  const CLOSE = '<!-- /ejemplos:estatico -->';
  const a = html.indexOf(OPEN);
  const b = html.indexOf(CLOSE);
  if (a < 0 || b < a) throw new Error('ejemplos.html: faltan las marcas ' + OPEN + ' … ' + CLOSE);
  const next = (html.slice(0, a + OPEN.length) + '\n' + examplesStatic(nav, kinds, cards) + '\n      ' + html.slice(b));
  const done = SITE_MOD.siteChrome(next, 'ejemplos', VERSION);
  if (done !== html) fs.writeFileSync(file, done);
}

/* ----------------------------------------------------------------- iconos */

function iconsPage() {
  const body = `${pageHeader(
    [{ label: 'Diseño', href: 'components-marca.html' }, { label: 'Iconos' }],
    'Iconos',
    'Iconos de trazo incluidos en SAMI, sin peticiones externas. Busca, filtra por categoría y elige uno para ver cómo usarlo en HTML, JSX, botones y campos.',
  )}
    <section class="sami-docs-block sami-docs-dev" id="sami-docs-icons" aria-label="Catálogo de iconos">
      <div id="sami-docs-icons-body"></div>
    </section>
    <section class="sami-docs-block" aria-labelledby="sami-docs-icons-api">
      <h2 id="sami-docs-icons-api">Componente</h2>
      <p>Los iconos se pintan con <a href="componente-icon.html"><code translate="no">sami-icon</code></a>: tamaño, grosor del trazo y nombre accesible. Los botones, campos y menús aceptan el nombre de un icono en su atributo <code translate="no">icon</code>.</p>
    </section>`;
  return page('iconos.html', 'Iconos', 'Catálogo de iconos de SAMI con búsqueda, categorías y código para copiar.', [{ name: 'Iconos', item: 'iconos.html' }], body, { section: 'diseno' });
}

/* --------------------------------------------------------- textos (en / pt) */

const CHROME = [
  ['Documentación', 'Documentation', 'Documentação'],
  ['Componentes', 'Components', 'Componentes'],
  ['Ejemplos', 'Examples', 'Exemplos'],
  ['Iconos', 'Icons', 'Ícones'],
  ['Secciones del sitio', 'Site sections', 'Seções do site'],
  ['Buscar en la documentación', 'Search the docs', 'Buscar na documentação'],
  ['Busca componentes, guías, ejemplos e iconos…', 'Search components, guides, examples and icons…', 'Busque componentes, guias, exemplos e ícones…'],
  ['Código en GitHub', 'Code on GitHub', 'Código no GitHub'],
  ['SAMI en GitHub', 'SAMI on GitHub', 'SAMI no GitHub'],
  ['Guía SAMI', 'SAMI guide', 'Guia SAMI'],
  ['En esta página', 'On this page', 'Nesta página'],
  ['Ver en la galería', 'View in the gallery', 'Ver na galeria'],
  ['Código fuente', 'Source code', 'Código-fonte'],
  ['Readme', 'Readme', 'Readme'],
  ['Copiar la etiqueta', 'Copy the tag', 'Copiar a tag'],
  ['Uso', 'Usage', 'Uso'],
  ['API', 'API', 'API'],
  ['Propiedades', 'Properties', 'Propriedades'],
  ['Eventos', 'Events', 'Eventos'],
  ['Métodos', 'Methods', 'Métodos'],
  ['Slots', 'Slots', 'Slots'],
  ['Tipos de datos', 'Data types', 'Tipos de dados'],
  ['Forma de las listas y objetos que acepta. Asígnalos por JavaScript o, si el tipo admite texto, como JSON en el atributo.', 'Shape of the lists and objects it accepts. Set them from JavaScript or, if the type allows a string, as JSON in the attribute.', 'Formato das listas e objetos que aceita. Atribua-os por JavaScript ou, se o tipo aceitar texto, como JSON no atributo.'],
  ['Partes CSS', 'CSS parts', 'Partes CSS'],
  ['Variables CSS', 'CSS variables', 'Variáveis CSS'],
  ['Relacionados', 'Related', 'Relacionados'],
  ['Usa', 'Uses', 'Usa'],
  ['Lo usan', 'Used by', 'Usado por'],
  ['Propiedad / atributo', 'Property / attribute', 'Propriedade / atributo'],
  ['Descripción', 'Description', 'Descrição'],
  ['Tipo', 'Type', 'Tipo'],
  ['Por defecto', 'Default', 'Padrão'],
  ['Evento', 'Event', 'Evento'],
  ['Detalle', 'Detail', 'Detalhe'],
  ['Método', 'Method', 'Método'],
  ['Firma', 'Signature', 'Assinatura'],
  ['Slot', 'Slot', 'Slot'],
  ['Obligatoria', 'Required', 'Obrigatória'],
  ['Cambia sola', 'Mutable', 'Mutável'],
  ['Obsoleta', 'Deprecated', 'Obsoleta'],
  ['Ejemplo', 'Example', 'Exemplo'],
  ['Ejemplo básico', 'Basic example', 'Exemplo básico'],
  ['Notas de uso', 'Usage notes', 'Notas de uso'],
  ['Instalar y usar', 'Install and use', 'Instalar e usar'],
  ['Solo este componente', 'Only this component', 'Só este componente'],
  ['Con SAMI cargado en la página, la etiqueta funciona en HTML y en cualquier framework. Si tu proyecto usa un empaquetador, importa solo este componente.', 'With SAMI loaded on the page, the tag works in HTML and in any framework. If your project uses a bundler, import just this component.', 'Com o SAMI carregado na página, a tag funciona em HTML e em qualquer framework. Se o seu projeto usa um empacotador, importe só este componente.'],
  ['Angular, Vue, Svelte y los demás:', 'Angular, Vue, Svelte and the rest:', 'Angular, Vue, Svelte e os demais:'],
  ['guía de instalación', 'installation guide', 'guia de instalação'],
  ['guía por framework', 'framework guide', 'guia por framework'],
  ['No tiene propiedades, eventos, métodos ni slots propios.', 'It has no properties, events, methods or slots of its own.', 'Não tem propriedades, eventos, métodos nem slots próprios.'],
  ['Colores, radios, espacios y tipografía salen de los tokens', 'Colors, radii, spacing and typography come from the', 'Cores, raios, espaçamentos e tipografia vêm dos tokens'],
  ['estilos desde un solo lugar', 'styles from a single place', 'estilos em um só lugar'],
  ['Componente deprecado (v0)', 'Deprecated component (v0)', 'Componente obsoleto (v0)'],
  ['No lo uses en proyectos nuevos: se mantiene solo por compatibilidad, avisa en la consola y se retirará en la próxima versión mayor.', "Don't use it in new projects: it's kept only for compatibility, warns in the console and will be removed in the next major version.", 'Não o use em projetos novos: é mantido só por compatibilidade, avisa no console e será removido na próxima versão principal.'],
  ['Usa en su lugar', 'Use instead', 'Use no lugar'],
  ['Usa en su lugar el elemento HTML nativo con las clases de SAMI.', 'Use the native HTML element with the SAMI classes instead.', 'Use no lugar o elemento HTML nativo com as classes do SAMI.'],
  ['Sin ejemplo en vivo: es un componente deprecado de la primera versión. Su uso queda abajo solo como referencia para proyectos antiguos.', 'No live example: this is a deprecated first-version component. Its usage is kept below only as a reference for older projects.', 'Sem exemplo ao vivo: é um componente obsoleto da primeira versão. O uso fica abaixo só como referência para projetos antigos.'],
  ['Deprecados (v0)', 'Deprecated (v0)', 'Obsoletos (v0)'],
  [LEGACY_CAT.desc, "First-version components, deprecated: don't use them in new projects. They still work for compatibility, warn in the console and will be removed in the next major version. Each one names the component that replaces it.", 'Componentes da primeira versão, obsoletos: não os use em projetos novos. Continuam funcionando por compatibilidade, avisam no console e serão removidos na próxima versão principal. Cada um indica o componente que o substitui.'],
  ['Deprecado', 'Deprecated', 'Obsoleto'],
  [CODE_ONLY['app-shell'], 'It fills the whole screen: these docs are built with it (sidebar, top bar and content).', 'Ocupa a tela toda: esta documentação é feita com ele (barra lateral, barra superior e conteúdo).'],
  [CODE_ONLY.drawer, 'It opens over the page. Try it in the overlays gallery, with filters and a bottom sheet.', 'Abre sobre a página. Experimente na galeria de camadas, com filtros e uma folha inferior.'],
  [CODE_ONLY.toaster, 'This page already has one: the gallery notices (copy, save…) show up in it.', 'Esta página já tem um: os avisos da galeria (copiar, salvar…) aparecem nele.'],
  [CODE_ONLY['cookie-consent'], 'It shows pinned to the bottom of the page the first time and remembers the choice.', 'Aparece fixo no rodapé da página na primeira vez e lembra a escolha.'],
  [CODE_ONLY['language-switcher'], 'It is the language picker in the top bar of these docs.', 'É o seletor de idioma da barra superior desta documentação.'],
  [CODE_ONLY['theme-editor'], 'Try it in “Full interface theme”, under Brand and design.', 'Experimente em “Tema completo da interface”, em Marca e design.'],
  ['Anterior', 'Previous', 'Anterior'],
  ['Siguiente', 'Next', 'Próximo'],
  // Ejemplos de cada componente y página de ejemplos
  ["Básico", "Basic", "Básico"],
  ["Variantes", "Variants", "Variantes"],
  ["Tamaños", "Sizes", "Tamanhos"],
  ["Tonos", "Tones", "Tons"],
  ["Formas", "Shapes", "Formas"],
  ["Estado", "Status", "Status"],
  ["Orientación", "Orientation", "Orientação"],
  ["Alineación", "Alignment", "Alinhamento"],
  ["Disposición", "Layout", "Disposição"],
  ["Densidad", "Density", "Densidade"],
  ["Espaciado", "Spacing", "Espaçamento"],
  ["Tono de la insignia", "Badge tone", "Tom do selo"],
  ["Tono del cambio", "Change tone", "Tom da variação"],
  ["Estados", "States", "Estados"],
  ["(por defecto)", "(default)", "(padrão)"],
  ["Más ejemplos", "More examples", "Mais exemplos"],
  ["En contexto", "In context", "Em contexto"],
  ["Composiciones de la galería que lo combinan con otros componentes.", "Gallery compositions that combine it with other components.", "Composições da galeria que o combinam com outros componentes."],
  ["Con", "With", "Com"],
  ["y", "and", "e"],
  ["Otro ejemplo", "Another example", "Outro exemplo"],
  ["De la tarjeta", "From the card", "Do cartão"],
  ["Dentro de", "Inside", "Dentro de"],
  [", su contenedor.", ", its container.", ", seu contêiner."],
  ["Revisa este dato.", "Check this value.", "Verifique este dado."],
  ["Pantallas destacadas", "Featured screens", "Telas em destaque"],
  ["Todas las pantallas", "All screens", "Todas as telas"],
  ["Composiciones de la galería", "Gallery compositions", "Composições da galeria"],
  ["Las", "All", "As"],
  ["pantallas de SAMI Suite, agrupadas como en su menú: paneles, CRM, tienda, facturación, inicio de sesión y registro, páginas de error, estados y más.", "SAMI Suite screens, grouped as in its menu: dashboards, CRM, store, billing, sign-in and sign-up, error pages, states and more.", "telas do SAMI Suite, agrupadas como no menu: painéis, CRM, loja, faturamento, login e cadastro, páginas de erro, estados e mais."],
  ["tarjetas de la galería que combinan varios componentes (formularios, cabeceras, tarjetas de producto…), por categoría. Cada una tiene su código para copiar.", "gallery cards that combine several components (forms, headers, product cards…), by category. Each one has its code to copy.", "cartões da galeria que combinam vários componentes (formulários, cabeçalhos, cartões de produto…), por categoria. Cada um tem seu código para copiar."],
  ["Inicio de sesión", "Sign in", "Login"],
  ["Acceso con correo y contraseña, recordarme y otros proveedores.", "Email and password access, remember me and other providers.", "Acesso com e-mail e senha, lembrar-me e outros provedores."],
  ["Registro", "Sign up", "Cadastro"],
  ["Alta de cuenta con validación de cada campo.", "Account sign-up with validation on every field.", "Criação de conta com validação de cada campo."],
  ["CRM: leads", "CRM: leads", "CRM: leads"],
  ["Prospectos con filtros, estados y responsables.", "Prospects with filters, statuses and owners.", "Prospects com filtros, status e responsáveis."],
  // Índice
  ['Filtrar componentes', 'Filter components', 'Filtrar componentes'],
  ['Filtra por nombre o etiqueta: fecha, tabla, sami-chart…', 'Filter by name or tag: date, table, sami-chart…', 'Filtre por nome ou tag: data, tabela, sami-chart…'],
  ['Ningún componente coincide', 'No component matches', 'Nenhum componente corresponde'],
  ['Prueba con otra palabra o con el nombre de la etiqueta.', 'Try another word or the tag name.', 'Tente outra palavra ou o nome da tag.'],
  ['Ver los ejemplos de la categoría', 'See the category examples', 'Ver os exemplos da categoria'],
  ['Categorías', 'Categories', 'Categorias'],
  ['{n} de {t} componentes', '{n} of {t} components', '{n} de {t} componentes'],
  ['{t} componentes', '{t} components', '{t} componentes'],
  ['Todos los componentes', 'All components', 'Todos os componentes'],
  ['Ejemplos de la categoría', 'Category examples', 'Exemplos da categoria'],
  ['Guías', 'Guides', 'Guias'],
  ['Secciones', 'Sections', 'Seções'],
  ['Recursos', 'Resources', 'Recursos'],
  // Ejemplos
  ['Aplicaciones completas, pantallas listas para copiar, plantillas por sector y fragmentos de cada categoría. Todo está hecho solo con SAMI y datos de ejemplo.', 'Complete apps, ready-to-copy screens, industry templates and snippets from every category. Everything is built only with SAMI and sample data.', 'Aplicativos completos, telas prontas para copiar, modelos por setor e fragmentos de cada categoria. Tudo é feito só com o SAMI e dados de exemplo.'],
  ['Aplicaciones completas', 'Complete apps', 'Aplicativos completos'],
  ['Proyectos de principio a fin: navegación, estados vacíos, formularios con validación, temas e idiomas.', 'End-to-end projects: navigation, empty states, validated forms, themes and languages.', 'Projetos do início ao fim: navegação, estados vazios, formulários com validação, temas e idiomas.'],
  ['Pantallas del dashboard', 'Dashboard screens', 'Telas do dashboard'],
  ['Cada una abre la pantalla dentro de SAMI Suite. Úsalas como punto de partida para tu panel.', 'Each one opens the screen inside SAMI Suite. Use them as a starting point for your dashboard.', 'Cada uma abre a tela dentro do SAMI Suite. Use-as como ponto de partida para o seu painel.'],
  ['Plantillas por sector', 'Industry templates', 'Modelos por setor'],
  ['Composiciones de sitios y apps reales: turismo, sitios institucionales, referencias y móvil.', 'Compositions of real sites and apps: travel, company sites, references and mobile.', 'Composições de sites e apps reais: turismo, sites institucionais, referências e mobile.'],
  ['Fragmentos por categoría', 'Snippets by category', 'Fragmentos por categoria'],
  ['Bloques pequeños con su código para copiar y pegar, agrupados como en el índice de componentes.', 'Small blocks with their code to copy and paste, grouped as in the components index.', 'Blocos pequenos com o código para copiar e colar, agrupados como no índice de componentes.'],
  ['Aplicación', 'App', 'Aplicativo'],
  ['Móvil', 'Mobile', 'Mobile'],
  ['Sitio web', 'Website', 'Site'],
  ['Pantalla', 'Screen', 'Tela'],
  ['SAMI Suite (dashboard)', 'SAMI Suite (dashboard)', 'SAMI Suite (dashboard)'],
  ['App móvil de ejemplo', 'Sample mobile app', 'App mobile de exemplo'],
  ['Sitio web de ejemplo', 'Sample website', 'Site de exemplo'],
  [APPS[0].desc, 'Over a hundred management screens: dashboards, CRM, store, billing, projects, support and AI. With menu, search, themes and languages.', 'Mais de cem telas de gestão: painéis, CRM, loja, faturamento, projetos, suporte e IA. Com menu, busca, temas e idiomas.'],
  [APPS[1].desc, 'A complete hybrid app: bottom tabs, screen stacks, gestures, sheets and offline notices.', 'Um app híbrido completo: abas inferiores, pilhas de telas, gestos, folhas e avisos sem conexão.'],
  [APPS[2].desc, 'A one-page company website: hero, services, pricing, testimonials, blog and footer.', 'Um site institucional de uma página: capa, serviços, preços, depoimentos, blog e rodapé.'],
  ['Panel general', 'Overview dashboard', 'Painel geral'],
  ['Cifras clave, gráficos y actividad reciente.', 'Key figures, charts and recent activity.', 'Números-chave, gráficos e atividade recente.'],
  ['Panel de ventas', 'Sales dashboard', 'Painel de vendas'],
  ['Embudo, metas y ventas por canal.', 'Funnel, goals and sales by channel.', 'Funil, metas e vendas por canal.'],
  ['Panel de finanzas', 'Finance dashboard', 'Painel de finanças'],
  ['Ingresos, gastos y flujo de caja.', 'Income, expenses and cash flow.', 'Receitas, despesas e fluxo de caixa.'],
  ['Tiempo real', 'Real time', 'Tempo real'],
  ['Indicadores que se actualizan solos.', 'Indicators that update on their own.', 'Indicadores que se atualizam sozinhos.'],
  ['Pacientes, citas y signos vitales.', 'Patients, appointments and vital signs.', 'Pacientes, consultas e sinais vitais.'],
  ['Panel de viajes', 'Travel dashboard', 'Painel de viagens'],
  ['Reservas, ocupación y destinos.', 'Bookings, occupancy and destinations.', 'Reservas, ocupação e destinos.'],
  ['Eventos por día, semana y mes.', 'Events by day, week and month.', 'Eventos por dia, semana e mês.'],
  ['Listas, prioridades y fechas.', 'Lists, priorities and dates.', 'Listas, prioridades e datas.'],
  ['Pipeline comercial', 'Sales pipeline', 'Pipeline comercial'],
  ['Oportunidades en un tablero kanban.', 'Opportunities on a kanban board.', 'Oportunidades em um quadro kanban.'],
  ['Tienda', 'Store', 'Loja'],
  ['Catálogo, pedidos e inventario.', 'Catalog, orders and inventory.', 'Catálogo, pedidos e estoque.'],
  ['Facturas', 'Invoices', 'Faturas'],
  ['Comprobantes, vencimientos y cobros.', 'Receipts, due dates and collections.', 'Comprovantes, vencimentos e cobranças.'],
  ['Mesa de ayuda', 'Help desk', 'Central de ajuda'],
  ['Tickets, estados y respuestas.', 'Tickets, statuses and replies.', 'Tickets, status e respostas.'],
  ['Agentes de IA', 'AI agents', 'Agentes de IA'],
  ['Asistentes, herramientas y conversaciones.', 'Assistants, tools and conversations.', 'Assistentes, ferramentas e conversas.'],
  ['Estado del sistema', 'System status', 'Status do sistema'],
  ['Servicios, incidentes y disponibilidad.', 'Services, incidents and uptime.', 'Serviços, incidentes e disponibilidade.'],
  ['Vista móvil', 'Mobile view', 'Visualização mobile'],
  ['La suite en pantallas pequeñas.', 'The suite on small screens.', 'A suíte em telas pequenas.'],
  ['{n} ejemplos', '{n} examples', '{n} exemplos'],
  // Iconos
  ['Iconos de trazo incluidos en SAMI, sin peticiones externas. Busca, filtra por categoría y elige uno para ver cómo usarlo en HTML, JSX, botones y campos.', 'Stroke icons bundled with SAMI, with no external requests. Search, filter by category and pick one to see how to use it in HTML, JSX, buttons and fields.', 'Ícones de traço incluídos no SAMI, sem requisições externas. Busque, filtre por categoria e escolha um para ver como usá-lo em HTML, JSX, botões e campos.'],
  ['Catálogo de iconos', 'Icon catalog', 'Catálogo de ícones'],
  ['Componente', 'Component', 'Componente'],
  ['Los iconos se pintan con', 'Icons are drawn with', 'Os ícones são desenhados com'],
  [': tamaño, grosor del trazo y nombre accesible. Los botones, campos y menús aceptan el nombre de un icono en su atributo', ': size, stroke width and accessible name. Buttons, fields and menus take an icon name in their', ': tamanho, espessura do traço e nome acessível. Botões, campos e menus aceitam o nome de um ícone no atributo'],
  ['Catálogo de iconos de SAMI con búsqueda, categorías y código para copiar.', 'SAMI icon catalog with search, categories and code to copy.', 'Catálogo de ícones do SAMI com busca, categorias e código para copiar.'],
  ['Aplicaciones completas, pantallas, plantillas por sector y fragmentos hechos con SAMI.', 'Complete apps, screens, industry templates and snippets built with SAMI.', 'Aplicativos completos, telas, modelos por setor e fragmentos feitos com o SAMI.'],
  // Catálogo de iconos (dev.js)
  ['Formato', 'Format', 'Formato'],
  ['Campo', 'Field', 'Campo'],
  ['Guardar', 'Save', 'Salvar'],
  ['Copiar el nombre', 'Copy the name', 'Copiar o nome'],
  ['Con nombre accesible (si no hay texto al lado)', 'With an accessible name (when there is no text next to it)', 'Com nome acessível (quando não há texto ao lado)'],
  ['Categorías de iconos', 'Icon categories', 'Categorias de ícones'],
  ['Flechas y dirección', 'Arrows and direction', 'Setas e direção'],
  ['Texto y edición', 'Text and editing', 'Texto e edição'],
  ['Gráficos y estado', 'Charts and status', 'Gráficos e status'],
  ['Comercio y finanzas', 'Commerce and finance', 'Comércio e finanças'],
  ['Tiempo', 'Time', 'Tempo'],
  ['Mapas y viajes', 'Maps and travel', 'Mapas e viagens'],
  ['Multimedia', 'Media', 'Multimídia'],
  ['Archivos y datos', 'Files and data', 'Arquivos e dados'],
  ['Comunicación', 'Communication', 'Comunicação'],
  ['Personas', 'People', 'Pessoas'],
  ['Salud y ciencia', 'Health and science', 'Saúde e ciência'],
  // Portada (index.html)
  ['Saltar al contenido', 'Skip to content', 'Pular para o conteúdo'],
  ['SAMI Components, inicio', 'SAMI Components, home', 'SAMI Components, início'],
  ['SAMI Components · Web Components accesibles en tres idiomas', 'SAMI Components · Accessible Web Components in three languages', 'SAMI Components · Web Components acessíveis em três idiomas'],
  ['SAMI Components: librería de Web Components accesible y en tres idiomas (español, inglés y portugués) para paneles, sitios, tiendas, reservas y formularios. Funciona en HTML y en cualquier framework.', 'SAMI Components: an accessible Web Components library in three languages (Spanish, English and Portuguese) for dashboards, websites, stores, bookings and forms. Works in HTML and in any framework.', 'SAMI Components: biblioteca de Web Components acessível e em três idiomas (espanhol, inglês e português) para painéis, sites, lojas, reservas e formulários. Funciona em HTML e em qualquer framework.'],
  ['Interfaces accesibles, en tres idiomas, con Web Components', 'Accessible interfaces, in three languages, with Web Components', 'Interfaces acessíveis, em três idiomas, com Web Components'],
  ['SAMI reúne', 'SAMI brings together', 'O SAMI reúne'],
  ['componentes para paneles, sitios, tiendas, reservas y formularios. Escribe una etiqueta y funciona en HTML, React, Angular, Vue o el framework que uses.', 'components for dashboards, websites, stores, bookings and forms. Write a tag and it works in HTML, React, Angular, Vue or whatever framework you use.', 'componentes para painéis, sites, lojas, reservas e formulários. Escreva uma tag e ela funciona em HTML, React, Angular, Vue ou no framework que você usa.'],
  ['Empezar', 'Get started', 'Começar'],
  ['Ver componentes', 'Browse components', 'Ver componentes'],
  ['Versión 1.0.0 · Licencia MIT · Español, inglés y portugués', 'Version 1.0.0 · MIT license · Spanish, English and Portuguese', 'Versão 1.0.0 · Licença MIT · Espanhol, inglês e português'],
  ['SAMI en cifras', 'SAMI in numbers', 'SAMI em números'],
  ['componentes', 'components', 'componentes'],
  ['categorías', 'categories', 'categorias'],
  ['iconos', 'icons', 'ícones'],
  ['idiomas', 'languages', 'idiomas'],
  ['Explora la documentación', 'Explore the docs', 'Explore a documentação'],
  ['Instalación, carga parcial, solo el CSS, marca, tokens, idiomas, validación y microfrontends.', 'Installation, partial loading, CSS only, brand, tokens, languages, validation and micro-frontends.', 'Instalação, carregamento parcial, só o CSS, marca, tokens, idiomas, validação e microfrontends.'],
  ['Una página por componente: ejemplos en vivo, cómo usarlo y su API completa.', 'One page per component: live examples, how to use it and its full API.', 'Uma página por componente: exemplos ao vivo, como usá-lo e sua API completa.'],
  ['Un dashboard completo, una app móvil, un sitio web, plantillas por sector y fragmentos.', 'A complete dashboard, a mobile app, a website, industry templates and snippets.', 'Um dashboard completo, um app mobile, um site, modelos por setor e fragmentos.'],
  ['Catálogo con búsqueda y categorías, listo para copiar en HTML, JSX, botones y campos.', 'A searchable catalog with categories, ready to copy into HTML, JSX, buttons and fields.', 'Catálogo com busca e categorias, pronto para copiar em HTML, JSX, botões e campos.'],
  ['Empieza en un minuto', 'Start in a minute', 'Comece em um minuto'],
  ['Instala SAMI, carga sus estilos y usa cualquier etiqueta: en HTML, con un empaquetador o en tu framework. Elige el tuyo en las pestañas.', 'Install SAMI, load its styles and use any tag: in HTML, with a bundler or in your framework. Pick yours in the tabs.', 'Instale o SAMI, carregue os estilos e use qualquer tag: em HTML, com um empacotador ou no seu framework. Escolha o seu nas abas.'],
  ['Guía de instalación', 'Installation guide', 'Guia de instalação'],
  ['Instalar SAMI', 'Install SAMI', 'Instalar o SAMI'],
  ['Solo algunos', 'Only some', 'Só alguns'],
  ['Pensado para equipos que publican en serio', 'Built for teams that ship for real', 'Pensado para equipes que publicam de verdade'],
  ['Accesible', 'Accessible', 'Acessível'],
  ['Teclado, lectores de pantalla, foco visible y contraste cuidado en claro y oscuro.', 'Keyboard, screen readers, visible focus and careful contrast in light and dark.', 'Teclado, leitores de tela, foco visível e contraste cuidado no claro e no escuro.'],
  ['Tres idiomas', 'Three languages', 'Três idiomas'],
  ['Los textos internos siguen el idioma de la página y cambian en vivo.', 'Built-in texts follow the page language and switch live.', 'Os textos internos seguem o idioma da página e mudam ao vivo.'],
  ['Tu marca en una línea', 'Your brand in one line', 'Sua marca em uma linha'],
  ['Un color genera toda la paleta; los tokens cambian el resto desde un solo lugar.', 'One color generates the whole palette; tokens change the rest from a single place.', 'Uma cor gera a paleta inteira; os tokens mudam o resto em um só lugar.'],
  ['Cualquier framework', 'Any framework', 'Qualquer framework'],
  ['Web Components estándar: HTML puro, React, Angular, Vue, Svelte y más.', 'Standard Web Components: plain HTML, React, Angular, Vue, Svelte and more.', 'Web Components padrão: HTML puro, React, Angular, Vue, Svelte e mais.'],
  ['Móvil e híbridas', 'Mobile and hybrid', 'Mobile e híbridos'],
  ['Hojas, pantallas apiladas, gestos y áreas seguras para Android e iOS.', 'Sheets, stacked screens, gestures and safe areas for Android and iOS.', 'Folhas, telas empilhadas, gestos e áreas seguras para Android e iOS.'],
  ['Seguro', 'Secure', 'Seguro'],
  ['Funciona con una política de seguridad de contenido (CSP) estricta y pinta los textos como texto, nunca como HTML.', 'Works with a strict Content Security Policy (CSP) and renders text as text, never as HTML.', 'Funciona com uma política de segurança de conteúdo (CSP) rígida e mostra os textos como texto, nunca como HTML.'],
  ['Míralo en una aplicación real', 'See it in a real app', 'Veja em um aplicativo real'],
  ['SAMI Suite es un dashboard de gestión hecho solo con SAMI: más de cien pantallas con datos de ejemplo de Norte Labs S.A.C.', 'SAMI Suite is a management dashboard built only with SAMI: over a hundred screens with sample data from Norte Labs S.A.C.', 'O SAMI Suite é um dashboard de gestão feito só com o SAMI: mais de cem telas com dados de exemplo da Norte Labs S.A.C.'],
  ['Abrir SAMI Suite', 'Open SAMI Suite', 'Abrir o SAMI Suite'],
  ['Todos los ejemplos', 'All examples', 'Todos os exemplos'],
  ['SAMI Components · Licencia MIT · Creado por', 'SAMI Components · MIT license · Created by', 'SAMI Components · Licença MIT · Criado por'],
  ['Enlaces del pie', 'Footer links', 'Links do rodapé'],
  ['Cómo aportar', 'How to contribute', 'Como contribuir'],
  // Ejemplos escritos a mano (docs-extra.js)
  ['Clave copiada', 'Key copied', 'Chave copiada'],
  ['Copiado: pégalo abajo', 'Copied: paste it below', 'Copiado: cole abaixo'],
  ['Copiar RUC', 'Copy tax ID', 'Copiar CNPJ'],
  ['Copiar clave', 'Copy key', 'Copiar chave'],
  ['Copiar enlace de pago', 'Copy payment link', 'Copiar link de pagamento'],
  ['Copiar número de factura', 'Copy invoice number', 'Copiar número da fatura'],
  ['Pega aquí (Ctrl + V o mantén pulsado)', 'Paste here (Ctrl + V or press and hold)', 'Cole aqui (Ctrl + V ou mantenha pressionado)'],
  ['Comprueba lo copiado', 'Check what was copied', 'Confira o que foi copiado'],
  ['Desde otro elemento (target)', 'From another element (target)', 'De outro elemento (target)'],
  ['Solo icono', 'Icon only', 'Só ícone'],
  // Ejemplos: pantallas de SAMI Suite por áreas
  ['Abrir en SAMI Suite', 'Open in SAMI Suite', 'Abrir no SAMI Suite'],
  ['pantallas de SAMI Suite, con las mismas áreas, el mismo orden y las mismas descripciones que su menú y su portada.', 'SAMI Suite screens, with the same areas, order and descriptions as its menu and home page.', 'telas do SAMI Suite, com as mesmas áreas, a mesma ordem e as mesmas descrições do menu e da página inicial.'],
  ['Abrir la portada de SAMI Suite', 'Open the SAMI Suite home page', 'Abrir a página inicial do SAMI Suite'],
  ['Un punto de partida rápido: cada una abre la pantalla dentro de SAMI Suite.', 'A quick starting point: each one opens the screen inside SAMI Suite.', 'Um ponto de partida rápido: cada uma abre a tela dentro do SAMI Suite.'],
  // Probar sus métodos (fichas de componentes)
  ['Probar sus métodos', 'Try its methods', 'Testar seus métodos'],
  ['Cada botón llama al método sobre el primer', 'Each button calls the method on the first', 'Cada botão chama o método no primeiro'],
  ['de los ejemplos de arriba; el resultado sale debajo. Todos devuelven una promesa: usa', 'in the examples above; the result appears below. They all return a promise: use', 'dos exemplos acima; o resultado aparece abaixo. Todos devolvem uma promessa: use'],
  ['Todos los métodos devuelven una promesa: usa', 'Every method returns a promise: use', 'Todos os métodos devolvem uma promessa: use'],
  ['. Estos se prueban mejor en tu propia página, porque necesitan datos de ella (un archivo, un identificador) o descargan algo.', '. These are best tried on your own page, because they need data from it (a file, an identifier) or download something.', '. Estes são mais bem testados na sua própria página, porque precisam de dados dela (um arquivo, um identificador) ou baixam algo.'],
  ['Hecho', 'Done', 'Feito'],
  ['No hay un ejemplo en vivo de este componente en la página.', 'There is no live example of this component on the page.', 'Não há um exemplo ao vivo deste componente na página.'],
];

function i18nFile(all) {
  const rows = CHROME.concat(MOBILE_I18N.filter(r => !CHROME.some(c => c[0] === r[0])));
  const seen = new Set(rows.map(r => r[0]));
  all.forEach(x => {
    if (!seen.has(x.name)) {
      rows.push([x.name, x.en, x.pt]);
      seen.add(x.name);
    }
  });
  // Página índice y títulos que llevan el número de componentes
  const n = all.length;
  [[`Los ${n} componentes de SAMI. Cada uno tiene su página con ejemplos en vivo, cómo usarlo y su API completa: propiedades, eventos, métodos y slots.`, `All ${n} SAMI components. Each one has its own page with live examples, how to use it and its full API: properties, events, methods and slots.`, `Os ${n} componentes do SAMI. Cada um tem sua página com exemplos ao vivo, como usá-lo e sua API completa: propriedades, eventos, métodos e slots.`],
   [`Los ${n} componentes de SAMI por categoría, con ejemplos, uso y API.`, `All ${n} SAMI components by category, with examples, usage and API.`, `Os ${n} componentes do SAMI por categoria, com exemplos, uso e API.`]].forEach(r => rows.push(r));
  CATS.forEach(c => [c.cards + ' ejemplos'].forEach(s => !seen.has(s) && (rows.push([s, c.cards + ' examples', c.cards + ' exemplos']), seen.add(s))));
  return '/* Generado por scripts/docs-site.js: no lo edites a mano. */\n' +
    '/** Textos de las páginas de componentes, ejemplos e iconos y nombres de los componentes: [español, inglés, portugués]. */\n' +
    'export const DOCS_DICT = [\n' + rows.map(r => '  ' + JSON.stringify(r) + ',').join('\n') + '\n];\n';
}

/* ------------------------------------------------------------------ inicio */

/** Menú de SAMI Suite (src/demo/suite/registry.js es un módulo del navegador). */
function loadNav() {
  globalThis.window = globalThis.window || globalThis;
  globalThis.document = globalThis.document || { documentElement: { getAttribute: () => 'es' } };
  return importDemo('suite/registry.js');
}

async function run() {
  SITE_MOD = await importDemo('site.js');
  const cards = readCards();
  INST = collectInstances(cards, new Set([...TAGS].filter(t => !IGNORE.has(t))));
  const all = buildComponents(cards);
  const byTag = {};
  all.forEach(x => (byTag[x.tag] = x));

  // Quita las páginas de componentes que ya no existen
  const keep = new Set(all.map(x => x.file));
  fs.readdirSync(DEMO)
    .filter(f => /^componente-[\w-]+\.html$/.test(f) && !keep.has(f))
    .forEach(f => fs.unlinkSync(path.join(DEMO, f)));

  all.forEach((x, i) => write(x.file, componentPage(x, i, all, byTag)));
  write('componentes.html', indexPage(all));
  const suite = await loadNav();
  updateExamplesPage(suite.NAV, suite.NAV_KINDS, cards);
  write('suite/catalog.js', catalogFile(cards));
  write('iconos.html', iconsPage());

  const cats = CATS.map(c => ({ cat: c.cat, title: c.title, icon: c.icon, file: c.file })).concat([{ cat: LEGACY_CAT.cat, title: LEGACY_CAT.title, icon: LEGACY_CAT.icon, file: 'componentes.html#sami-docs-idx-heredados' }]);
  const comps = all.map(x => ({ tag: x.tag, file: x.file, name: x.name, en: x.en, pt: x.pt, cat: x.cat }));
  write(
    'docs-map.js',
    '/* Generado por scripts/docs-site.js: no lo edites a mano. */\n' +
      '/** Categorías de componentes en el orden del índice (la última, los heredados v0). */\n' +
      `export const DOC_CATEGORIES = ${JSON.stringify(cats, null, 2)};\n\n` +
      '/** Una página por componente: etiqueta, archivo, nombre (es, en, pt) y categoría. */\n' +
      `export const DOC_COMPONENTS = ${JSON.stringify(comps)};\n`,
  );
  write('i18n-docs.js', i18nFile(all));

  // Cifras de la portada (index.html)
  const icons = (fs.readFileSync(path.join(ROOT, 'src', 'utils', 'icons.ts'), 'utf8').match(/^\s+'?[a-z0-9-]+'?:/gm) || []).length;
  const counts = { components: all.length, categories: CATS.length, icons };
  const home = path.join(ROOT, 'src', 'index.html');
  const html = fs.readFileSync(home, 'utf8');
  const next = html.replace(/(data-landing-count="(\w+)">)\d+/g, (m, a, k) => a + (counts[k] != null ? counts[k] : m.slice(a.length)));
  // «Empieza en un minuto» de la portada: el mismo cuadro «Instalación y uso» (y su aviso) de la Guía,
  // copiado entre las marcas <!-- instalacion --> … <!-- /instalacion -->. Una sola fuente: components.html.
  const install = /<section[^>]*id="sami-docs-install"[\s\S]*?(<sami-code-snippet heading="Instalación y uso">[\s\S]*?<\/sami-code-snippet>\s*<sami-alert[\s\S]*?<\/sami-alert>)/.exec(readText(path.join(DEMO, 'components.html')));
  if (!install) throw new Error('components.html: no encuentro el cuadro «Instalación y uso» de #sami-docs-install');
  const block = install[1].replace(/^ {6}/gm, '      ');
  const MARKS = /(<!-- instalacion:[^>]*-->)[\s\S]*?(<!-- \/instalacion -->)/;
  if (!MARKS.test(next)) throw new Error('index.html: faltan las marcas <!-- instalacion --> … <!-- /instalacion -->');
  const homed = next.replace(MARKS, (m, a, z) => `${a}\n      ${block.trim()}\n      ${z}`);
  if (homed !== html) fs.writeFileSync(home, homed);

  // Las mismas cifras en «SAMI en cifras» de la introducción (sami-facts de components.html)
  const guide = path.join(DEMO, 'components.html');
  const ghtml = fs.readFileSync(guide, 'utf8');
  const BY_LABEL = { componentes: counts.components, 'categorías': counts.categories, iconos: counts.icons };
  const gnext = ghtml.replace(/(<sami-facts class="sami-docs-stats"[^>]*\sitems=')([^']*)(')/, (m, a, json, z) => {
    const items = JSON.parse(json.replace(/&#39;/g, "'").replace(/&amp;/g, '&'));
    items.forEach(it => BY_LABEL[it.label] != null && (it.value = String(BY_LABEL[it.label])));
    return a + jsonAttr(items) + z;
  });
  if (gnext !== ghtml) fs.writeFileSync(guide, gnext);

  const noExample = all.filter(x => !x.examples.length && !LIVE[x.slug]).map(x => x.slug);
  console.log(`páginas de componentes: ${all.length} (con ejemplos de la galería: ${all.filter(x => x.examples.length).length}; sin ejemplo en vivo: ${noExample.length})`);
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
