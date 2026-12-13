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
 * - Añade una pestaña JavaScript con las propiedades que la galería asigna por
 *   código (listas, fechas, funciones) y los eventos que escucha.
 *
 * Es idempotente: vuelve a generar los cuadros cada vez.
 *   node scripts/gallery-snippets.js
 */
const fs = require('fs');
const path = require('path');

const DEMO = path.join(__dirname, '..', 'src', 'demo');
/** Páginas de la galería, en el orden de la navegación. Una categoría nueva se añade aquí. */
const PAGES = [
  'components.html',
  'components-marca.html',
  'components-personalizar.html',
  'components-proyecto.html',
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
  src = src.replace(/\n[ \t]*<sami-code-snippet class="sami-gallery-code"[\s\S]*?<\/sami-code-snippet>/g, '');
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
    const html = snippetHtml(inner);
    const ids = [];
    inner.replace(/\sid="([^"]+)"/g, (_, id) => ids.push(id));
    const js = snippetJs(ids, script);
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
  noCode.replace(/<(?:section|h2|h3)\b[^>]*\sid="([^"]+)"/g, (_, id) => ids.push(id));
  const info = { file, title };
  if (cat) Object.assign(info, { cat: cat[1], icon: cat[2], cards: (noCode.match(/<section class="sami-gallery-card[\s"]/g) || []).length });
  return { info, ids };
}

function run() {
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
  const out = path.join(DEMO, 'gallery-map.js');
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== map) fs.writeFileSync(out, map);
  console.log(`cuadros «Cómo usarlo»: ${total} en ${pages.length} páginas`);
}

run();
