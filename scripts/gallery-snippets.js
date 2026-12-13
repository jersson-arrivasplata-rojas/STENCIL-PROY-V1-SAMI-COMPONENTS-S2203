#!/usr/bin/env node
/**
 * Genera el cuadro «Cómo usarlo» (<sami-code-snippet>) de cada tarjeta de la galería
 * (src/demo/components*.html, una página por grupo de la guía y por categoría) a
 * partir de su propio HTML, para copiar y pegar. Escribe además
 * src/demo/gallery-map.js: el orden de las páginas, sus títulos, cuántas tarjetas
 * tiene cada categoría y en qué página está cada sección y cada tarjeta (lo usan
 * la navegación lateral y los enlaces antiguos a components.html#…).
 *
 * - Quita el título de la tarjeta, los textos de ayuda y las salidas de la demo.
 * - Desenvuelve los contenedores de maquetación de la galería (.sami-gallery-row…).
 * - Añade una pestaña JavaScript: la que trae la tarjeta en <template data-snippet-js> o,
 *   si no trae ninguna, la que se deduce de las propiedades que la galería asigna por
 *   código (listas, fechas, funciones) y los eventos que escucha.
 * - <template data-snippet-html> sustituye el HTML deducido de la demo (pantallas en un iframe).
 *
 * Mantiene también lo que cada página necesita sin JavaScript (navegadores antiguos o
 * de texto y buscadores que no ejecutan scripts): metadatos de compatibilidad,
 * og/twitter con el título y la descripción de la página, datos estructurados
 * (JSON-LD con migas) y un paginador estático con el índice de todas las páginas.
 *
 * Es idempotente: vuelve a generar los cuadros cada vez.
 *   node scripts/gallery-snippets.js
 */
const fs = require('fs');
const path = require('path');
const { importDemo } = require('./import-demo.js');

const DEMO = path.join(__dirname, '..', 'src', 'demo');
/** Versión del paquete: la barra lateral de cada página la muestra (site.js, stampVersion). */
const VERSION = require(path.join(__dirname, '..', 'package.json')).version;
/**
 * Páginas de la galería, en el orden de lectura. Una categoría nueva se añade aquí.
 * Las de la guía van primero; las categorías de componentes se reconocen por su cabecera
 * (sami-gallery-cat) y la sección de cada página de la guía la dice src/demo/site.js.
 */
const PAGES = [
  'components.html',
  'components-css.html',
  'components-marca.html',
  'components-personalizar.html',
  'components-skills.html',
  'components-proyecto.html',
  // Desde aquí, las categorías de componentes (el paginador no mezcla la guía con ellas)
  'components-diseno.html',
  'components-botones.html',
  'components-identidad.html',
  'components-formularios.html',
  'components-fechas.html',
  'components-widgets.html',
  'components-navegacion.html',
  'components-busqueda.html',
  'components-alertas.html',
  'components-capas.html',
  'components-tablas.html',
  'components-listas.html',
  'components-graficos.html',
  'components-tarjetas.html',
  'components-medios.html',
  'components-mapas.html',
  'components-comercio.html',
  'components-documentos.html',
  'components-colaboracion.html',
  'components-herramientas.html',
  'components-sitios.html',
  'components-referencia.html',
  'components-turismo.html',
  'components-movil.html',
];
/** Datos de ejemplo de las tarjetas (de ahí salen las propiedades y eventos de la pestaña JavaScript). */
const SCRIPT = path.join(DEMO, 'gallery-demo.js');
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TOKEN = /<!--[\s\S]*?-->|<\/[a-zA-Z][\w-]*\s*>|<[a-zA-Z][\w-]*(?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>|[^<]+|</g;

const attr = (tag, name) => {
  const m = new RegExp('\\s' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\')').exec(tag);
  return m ? (m[2] !== undefined ? m[2] : m[3]) : null;
};
const hasAttr = (tag, name) => new RegExp('\\s' + name + '(\\s|=|>|/)').test(tag);
const tagName = tok => (/^<\/?([a-zA-Z][\w-]*)/.exec(tok) || [])[1].toLowerCase();

/** Qué hacer con cada elemento de la tarjeta. */
function action(tok) {
  const cls = (attr(tok, 'class') || '').split(/\s+/);
  const id = attr(tok, 'id') || '';
  if (cls.indexOf('sami-gallery-card__title') >= 0) return 'drop';
  if (cls.indexOf('sami-gallery-code') >= 0) return 'drop';
  // Texto de ayuda de la tarjeta (explica el ejemplo): no va en el código para copiar
  if (cls.indexOf('sami-gallery-help') >= 0) return 'drop';
  if (cls.indexOf('sami-gallery-sub') >= 0) return 'comment';
  if (cls.indexOf('sami-gallery-panel') >= 0 || /-out$/.test(id) || hasAttr(tok, 'aria-live') && /^(p|div|output|span)$/.test(tagName(tok))) return 'drop';
  if (cls.some(c => /^sami-gallery-/.test(c))) return 'unwrap';
  return 'keep';
}

/** HTML de ejemplo de una tarjeta, reindentado. */
function snippetHtml(inner) {
  const toks = inner.match(TOKEN) || [];
  const out = [];
  const stack = [];
  let depth = 0;
  let dropDepth = 0;
  let commentText = null;
  let pendingNl = false;
  const emit = (text, d) => {
    if (pendingNl || !out.length) {
      out.push('\n' + '  '.repeat(Math.max(0, d)));
      pendingNl = false;
    }
    out.push(text);
  };
  toks.forEach(tok => {
    if (tok.startsWith('<!--')) return;
    if (tok.startsWith('</')) {
      const name = tagName(tok);
      // Cierra hasta el elemento correspondiente
      let top = stack.pop();
      while (top && top.name !== name) top = stack.pop();
      if (!top) return;
      if (top.act === 'drop') {
        dropDepth--;
        return;
      }
      if (top.act === 'comment') {
        dropDepth--;
        if (!dropDepth) {
          pendingNl = true;
          emit('<!-- ' + commentText.replace(/\s+/g, ' ').trim() + ' -->', depth);
          pendingNl = true;
        }
        commentText = null;
        return;
      }
      if (dropDepth) return;
      if (top.act === 'unwrap') return;
      depth--;
      emit(tok, depth);
      return;
    }
    if (tok[0] === '<' && tok.length > 1) {
      const name = tagName(tok);
      const selfClose = VOID.has(name) || /\/>$/.test(tok);
      if (dropDepth) {
        if (!selfClose) stack.push({ name, act: 'inner' });
        return;
      }
      const act = action(tok);
      if (act === 'drop' || act === 'comment') {
        if (!selfClose) {
          stack.push({ name, act });
          dropDepth++;
          if (act === 'comment') commentText = '';
        }
        return;
      }
      if (act === 'unwrap') {
        if (!selfClose) stack.push({ name, act });
        return;
      }
      emit(tok.replace(/\s+/g, ' ').replace(/ >$/, '>'), depth);
      if (!selfClose) {
        stack.push({ name, act: 'keep' });
        depth++;
      }
      return;
    }
    // Texto
    if (dropDepth) {
      if (commentText !== null) commentText += tok;
      return;
    }
    if (!tok.trim()) {
      if (/\n/.test(tok)) pendingNl = true;
      else if (out.length && !pendingNl) out.push(' ');
      return;
    }
    if (/^\s*\n/.test(tok)) pendingNl = true;
    const lead = !pendingNl && /^\s/.test(tok) && out.length ? ' ' : '';
    emit(lead + tok.trim().replace(/\s*\n\s*/g, ' '), depth);
    if (/\n\s*$/.test(tok)) pendingNl = true;
    else if (/\s$/.test(tok)) out.push(' ');
  });
  return out.join('').replace(/^\n/, '').replace(/[ \t]+\n/g, '\n');
}

/** Expresión desde `start` hasta el «;» (o salto de línea) de profundidad 0, reindentada. */
function statement(script, start) {
  let depth = 0;
  let quote = null;
  let i = start;
  for (; i < script.length; i++) {
    const c = script[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') quote = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (!depth && (c === ';' || c === '\n')) break;
    if (depth < 0) break;
  }
  const raw = script.slice(start, script[i] === ';' ? i + 1 : i).trim();
  // Reindenta las líneas siguientes a la primera
  const lines = raw.split('\n');
  if (lines.length === 1) return raw;
  const rest = lines.slice(1);
  const min = Math.min.apply(null, rest.filter(l => l.trim()).map(l => /^ */.exec(l)[0].length));
  const last = /^ */.exec(rest[rest.length - 1])[0].length;
  const base = Math.min(min, last);
  return [lines[0]].concat(rest.map(l => l.slice(base))).join('\n');
}

/** Quita las líneas en blanco de los extremos y la sangría común. */
function dedent(s) {
  const lines = s.replace(/^\s*\n|\n\s*$/g, '').split('\n');
  const min = Math.min.apply(null, lines.filter(l => l.trim()).map(l => /^ */.exec(l)[0].length));
  return lines.map(l => l.slice(min)).join('\n');
}

/** Propiedades asignadas y eventos escuchados en el script de la galería para los ids dados. */
function snippetJs(ids, script) {
  const lines = [];
  const seen = new Set();
  ids.forEach(id => {
    const esc = id.replace(/[-]/g, '\\-');
    const ref = `(?:\\$\\('#?${esc}'\\)|document\\.getElementById\\('${esc}'\\)|document\\.querySelector\\('#${esc}'\\))`;
    const sel = `document.querySelector('#${id}')`;
    const propRe = new RegExp(ref + '\\.(\\w+)\\s*=(?!=)\\s*', 'g');
    let m;
    while ((m = propRe.exec(script))) {
      const key = id + '.' + m[1];
      if (seen.has(key)) continue;
      seen.add(key);
      let value = statement(script, propRe.lastIndex);
      // Asignaciones dentro de manejadores (dependen del evento): no son configuración
      if (/\be?v?\.detail\b/.test(value)) continue;
      const balanced = str => {
        let n = 0;
        for (const c of str) n += '([{'.includes(c) ? 1 : ')]}'.includes(c) ? -1 : 0;
        return n === 0;
      };
      const literal = /^(\[|\{|'|"|-?\d|true\b|false\b|null\b)/.test(value) && !/function|=>|\.map\(|\$\(|\b(iso|day|promoCheck|setActive)\(/.test(value);
      if (!/;$/.test(value) || !balanced(value) || value.length > 2400 || !literal) {
        const kind = /^\[/.test(value)
          ? '[ /* … */ ]'
          : /^\{/.test(value)
          ? '{ /* … */ }'
          : /function|=>|promoCheck/.test(value)
          ? 'value => true /* tu validación */'
          : /iso\(|day\(|Date/.test(value)
          ? "'2026-12-31T18:00:00Z'"
          : /^'|^"/.test(value)
          ? "'…'"
          : 'null /* tu valor */';
        value = kind + ';';
      }
      lines.push(`${sel}.${m[1]} = ${value}`);
    }
    const evRe = new RegExp(ref + "\\.addEventListener\\('(\\w+)'", 'g');
    while ((m = evRe.exec(script))) {
      const key = id + ':' + m[1];
      if (seen.has(key)) continue;
      seen.add(key);
      lines.push(`${sel}.addEventListener('${m[1]}', e => console.log(e.detail));`);
    }
  });
  return lines.join('\n');
}

function runPage(file, script) {
  let src = fs.readFileSync(file, 'utf8');
  // Quita los cuadros generados antes
  // Hasta el cierre con la misma sangría: el ejemplo puede llevar su propio </sami-code-snippet> dentro
  src = src.replace(/\n([ \t]*)<sami-code-snippet class="sami-gallery-code"[\s\S]*?\n\1<\/sami-code-snippet>/g, '');
  const scriptStart = src.length;
  let count = 0;
  const OPEN = '<section class="sami-gallery-card';
  let pos = 0;
  let result = '';
  for (;;) {
    const a = src.indexOf(OPEN, pos);
    if (a < 0 || a > scriptStart) break;
    // Cierre correspondiente (las tarjetas no anidan <section>, pero se cuenta por si acaso)
    let depth = 0;
    let i = a;
    let end = -1;
    const re = /<section\b|<\/section>/g;
    re.lastIndex = a;
    let m;
    while ((m = re.exec(src))) {
      depth += m[0] === '</section>' ? -1 : 1;
      if (!depth) {
        end = m.index;
        break;
      }
    }
    if (end < 0) break;
    i = src.indexOf('>', a) + 1;
    const inner = src.slice(i, end);
    // <template data-snippet-js>: la tarjeta trae escrita su pestaña JavaScript (cómo se usa de verdad);
    // sin ella, se deduce de gallery-demo.js (propiedades asignadas y eventos escuchados)
    const own = /<template data-snippet-js>([\s\S]*?)<\/template>/.exec(inner);
    // <template data-snippet-html>: el HTML para copiar cuando la demo no es el código que se usa
    // (p. ej. una pantalla completa mostrada en un iframe)
    const ownHtml = /<template data-snippet-html>([\s\S]*?)<\/template>/.exec(inner);
    const html = ownHtml ? dedent(ownHtml[1]) : snippetHtml(inner.replace(/\s*<template data-snippet-(js|html)>[\s\S]*?<\/template>/g, ''));
    const ids = [];
    inner.replace(/\sid="([^"]+)"/g, (_, id) => ids.push(id));
    const js = own ? dedent(own[1]) : snippetJs(ids, script);
    const indent = (/\n([ \t]*)<\/section>$/.exec(src.slice(0, end + 10)) || [, '        '])[1] || '        ';
    const pad = indent + '  ';
    const safe = s => s.replace(/<\/script/gi, '<\\/script');
    const block =
      `\n${pad}<sami-code-snippet class="sami-gallery-code" collapsible>` +
      `\n${pad}  <script type="text/plain" data-language="html">\n${safe(html)
        .split('\n')
        .map(l => (l ? pad + '    ' + l : l))
        .join('\n')}\n${pad}  </script>` +
      (js ? `\n${pad}  <script type="text/plain" data-language="js">\n${safe(js).split('\n').map(l => pad + '    ' + l).join('\n')}\n${pad}  </script>` : '') +
      `\n${pad}</sami-code-snippet>`;
    // Inserta antes del espacio en blanco que precede a </section>
    let ins = end;
    while (ins > i && /[ \t\n]/.test(src[ins - 1])) ins--;
    result += src.slice(pos, ins) + block;
    pos = ins;
    count++;
    void depth;
  }
  result += src.slice(pos);
  if (result !== fs.readFileSync(file, 'utf8')) fs.writeFileSync(file, result);
  return { count, html: result };
}

/** Datos de una página para la navegación: título, icono, tarjetas e ids de secciones y tarjetas. */
function pageInfo(file, html) {
  const noCode = html.replace(/<script type="text\/plain"[\s\S]*?<\/script>/g, '');
  const title = (/<body[^>]*\sdata-page-title="([^"]*)"/.exec(noCode) || [])[1] || '';
  const cat = /<section class="sami-gallery-cat" id="sami-gallery-cat-([\w-]+)" data-icon="([^"]+)"/.exec(noCode);
  const ids = [];
  noCode.replace(/<(?:section|h1|h2|h3)\b[^>]*\sid="([^"]+)"/g, (_, id) => ids.push(id));
  const info = { file, title };
  if (cat) Object.assign(info, { cat: cat[1], icon: cat[2], cards: (noCode.match(/<section class="sami-gallery-card[\s"]/g) || []).length });
  return { info, ids };
}

const AUTHOR = 'Jersson G. Arrivasplata Rojas';
const escAttr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escText = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const metaContent = (html, re) => {
  const m = re.exec(html);
  return m ? m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&') : '';
};

/** Inserta `line` después de la etiqueta que casa con `after` si `has` no está ya en la página. */
function ensureHead(html, has, after, line) {
  if (has.test(html)) return html;
  return html.replace(after, m => `${m}\n  ${line}`);
}

/** Nombre de la página en el paginador y en las migas. */
const navTitle = p => (p.file === 'components.html' ? 'Guía' : p.title);

/** Lo que la página necesita sin JavaScript: metadatos, JSON-LD y paginador estático. */
function staticPage(name, pages) {
  const file = path.join(DEMO, name);
  let html = fs.readFileSync(file, 'utf8');
  const page = pages.find(p => p.file === name);
  // El paginador recorre solo su grupo: la guía (en orden de lectura) o las categorías de componentes
  const inGuide = !page.cat;
  const group = pages.filter(p => !p.cat === inGuide);
  const i = group.findIndex(p => p.file === name);
  const desc = metaContent(html, /<meta name="description" content="([^"]*)"/);
  const title = metaContent(html, /<title>([^<]*)<\/title>/);

  // Compatibilidad: modo estándar en IE/Edge antiguo y motor WebKit/Blink en los navegadores de doble motor (360, QQ, Sogou…)
  html = ensureHead(html, /http-equiv="X-UA-Compatible"/, /<meta charset="utf-8" \/>/, '<meta http-equiv="X-UA-Compatible" content="IE=edge" />');
  html = ensureHead(html, /name="renderer"/, /<meta http-equiv="X-UA-Compatible"[^>]*>/, '<meta name="renderer" content="webkit" />');
  html = ensureHead(html, /name="author"/, /<meta name="description"[^>]*>/, `<meta name="author" content="${AUTHOR}" />`);
  html = ensureHead(html, /rel="author"/, /<meta name="author"[^>]*>/, '<link rel="author" href="https://jerssonarrivasplata.com" />');
  // Iconos (npm run brand): favicon.ico para navegadores sin favicon SVG, delante del SVG; el de iPhone después
  html = ensureHead(html, /favicon\.ico/, /<link rel="alternate" hreflang="x-default"[^>]*>/, '<link rel="icon" href="../favicon.ico" sizes="32x32" />');
  html = ensureHead(html, /rel="apple-touch-icon"/, /<link rel="icon" href="img\/sami-mark\.svg"[^>]*>/, '<link rel="apple-touch-icon" href="img/sami-mark-180.png" />');
  // Redes sociales y buscadores con IA: el título y la descripción de esta página
  html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escAttr(desc)}$2`);
  html = ensureHead(html, /name="twitter:title"/, /<meta name="twitter:card"[^>]*>/, '<meta name="twitter:title" content="" />');
  html = ensureHead(html, /name="twitter:description"/, /<meta name="twitter:title"[^>]*>/, '<meta name="twitter:description" content="" />');
  html = html.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escAttr(title)}$2`);
  html = html.replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${escAttr(desc)}$2`);

  // Datos estructurados (la portada tiene los suyos): artículo técnico + migas
  if (name !== 'components.html') {
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          headline: page.title,
          description: desc,
          inLanguage: 'es',
          url: name,
          isPartOf: { '@type': 'WebSite', name: 'SAMI Components', url: 'components.html' },
          author: { '@type': 'Person', name: AUTHOR, url: 'https://jerssonarrivasplata.com' },
          about: { '@type': 'SoftwareSourceCode', name: 'SAMI Components', programmingLanguage: ['TypeScript', 'HTML', 'CSS'], license: 'https://opensource.org/licenses/MIT' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SAMI Components', item: 'components.html' },
            { '@type': 'ListItem', position: 2, name: page.title, item: name },
          ],
        },
      ],
    };
    const block = `<script type="application/ld+json" data-sami-page>\n${JSON.stringify(ld, null, 2).replace(/<\//g, '<\\/')}\n  </script>`;
    if (/<script type="application\/ld\+json" data-sami-page>[\s\S]*?<\/script>/.test(html)) {
      html = html.replace(/<script type="application\/ld\+json" data-sami-page>[\s\S]*?<\/script>/, () => block);
    } else {
      html = html.replace(/(<meta name="twitter:image"[^>]*>)/, m => `${m}\n  ${block}`);
    }
  }

  // Paginador (sami-pager): anterior / siguiente y el índice completo, en atributos JSON.
  // docs.js traduce los títulos al cambiar de idioma; sin JavaScript, el prerender lo deja pintado.
  const jsonAttr = v => JSON.stringify(v).replace(/&/g, '&amp;').replace(/'/g, '&#39;');
  const end = p => (p ? ` ${p === group[i - 1] ? 'prev' : 'next'}='${jsonAttr({ title: navTitle(p), href: p.file })}'` : '');
  const all = group.map(p => (p.file === name ? { label: navTitle(p), href: p.file, current: true } : { label: navTitle(p), href: p.file }));
  const pager =
    `<sami-pager id="sami-docs-pager" class="sami-docs-pager" label="Páginas de la documentación"${end(group[i - 1])}${end(group[i + 1])}` +
    ` pages-label="${inGuide ? 'Todas las páginas de la guía' : 'Todas las categorías'}" pages='${jsonAttr(all)}'></sami-pager>`;
  html = html.replace(/<nav class="sami-docs-pager" id="sami-docs-pager"[^>]*>[\s\S]*?<\/nav>|<sami-pager id="sami-docs-pager"[^>]*><\/sami-pager>/, () => pager);

  // Barra superior y sección de la página: de src/demo/site.js (una sola definición)
  const section = page.cat ? 'componentes' : SITE_MOD.sectionOf(name);
  html = SITE_MOD.siteChrome(html, section, VERSION);
  html = html.replace(/<body class="sami-body"( data-docs-section="[^"]*")?/, `<body class="sami-body" data-docs-section="${section}"`);

  if (html !== fs.readFileSync(file, 'utf8')) fs.writeFileSync(file, html);
}

/** src/demo/site.js (módulo ES): secciones del sitio y marcado de la barra superior. */
let SITE_MOD;

async function run() {
  SITE_MOD = await importDemo('site.js');
  const script = fs.readFileSync(SCRIPT, 'utf8');
  let total = 0;
  const pages = [];
  const where = {};
  PAGES.forEach(name => {
    const file = path.join(DEMO, name);
    if (!fs.existsSync(file)) throw new Error('Falta la página ' + name + ' (o quítala de PAGES)');
    const { count, html } = runPage(file, script);
    total += count;
    const { info, ids } = pageInfo(name, html);
    pages.push(info);
    ids.forEach(id => {
      if (!where[id]) where[id] = name;
    });
  });
  const first = pages.find(p => p.cat);
  if (first) where['sami-gallery-cats'] = first.file;
  const map =
    '/* Generado por scripts/gallery-snippets.js a partir de las páginas de la galería: no lo edites a mano. */\n' +
    '/** Páginas en el orden de la navegación (`cat`, `icon` y `cards` solo en las categorías). */\n' +
    `export const GALLERY_PAGES = ${JSON.stringify(pages, null, 2)};\n\n` +
    '/** En qué página está cada sección y cada tarjeta (para enlaces entre páginas y enlaces antiguos). */\n' +
    `export const GALLERY_IDS = ${JSON.stringify(where, null, 2)};\n`;
  PAGES.forEach(name => staticPage(name, pages));
  const out = path.join(DEMO, 'gallery-map.js');
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== map) fs.writeFileSync(out, map);
  console.log(`cuadros «Cómo usarlo»: ${total} en ${pages.length} páginas`);
}

run().catch(e => {
  console.error(e);
  process.exit(1);
});
