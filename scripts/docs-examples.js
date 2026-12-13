/**
 * Ejemplos centrados en un componente para su página de documentación
 * (src/demo/componente-<tag>.html), a partir de las tarjetas de la galería.
 *
 * Las tarjetas de la galería combinan varios componentes (un formulario con campos,
 * chips y un botón). En la página de un componente solo debe verse ese componente:
 * aquí se sacan sus apariciones sueltas de todas las tarjetas y se ordenan en
 *
 * - Básico: la aparición más sencilla.
 * - Variantes, tamaños, tonos…: una copia por cada valor de sus propiedades de estilo.
 * - Estados: deshabilitado, solo lectura, cargando, obligatorio, con error…
 * - Más ejemplos: otras apariciones que usan propiedades distintas.
 * - En contexto: enlaces a las tarjetas de la galería que lo combinan con otros.
 *
 * Lo usa scripts/docs-site.js.
 */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const TAG_RE = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>\/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g;
const ATTR_RE = /([^\s=>\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;

/** Atributos que no distinguen un ejemplo de otro (identidad, texto o colocación). */
const NEUTRAL = new Set(['id', 'slot', 'class', 'style', 'label', 'heading', 'text', 'value', 'name', 'placeholder', 'hint', 'description', 'title', 'aria-label', 'subheading', 'caption', 'alt', 'src', 'href', 'brand', 'initials', 'eyebrow']);

/** Propiedades de estilo que se muestran con una copia por valor, con su título. */
const VARIANT_PROPS = {
  variant: 'Variantes',
  size: 'Tamaños',
  tone: 'Tonos',
  shape: 'Formas',
  status: 'Estado',
  orientation: 'Orientación',
  align: 'Alineación',
  layout: 'Disposición',
  density: 'Densidad',
  spacing: 'Espaciado',
  'badge-tone': 'Tono de la insignia',
  'change-tone': 'Tono del cambio',
};
/** Atributos booleanos que se muestran como estados. */
const STATE_PROPS = ['disabled', 'readonly', 'loading', 'required', 'checked', 'indeterminate', 'pressed', 'compact', 'bordered', 'striped', 'dismissible', 'clearable'];
const SIZE_ORDER = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
/** Atributos cuyo valor apunta a otro elemento de la tarjeta. */
const REF_ATTRS = /^(for|target|anchor|controls|aria-controls|aria-describedby|aria-labelledby|trigger|scope|form|list|container|data-open|data-target)$/;
const MAX_MORE = 6;
const EXTRA = require('./docs-extra.js');
/** Capas (modales, hojas…): sueltas no se ven; la página muestra la tarjeta con su botón. */
const OVERLAY = new Set(['sami-modal', 'sami-sheet', 'sami-action-sheet', 'sami-alert-dialog', 'sami-drawer', 'sami-tour', 'sami-command-palette', 'sami-loading', 'sami-onboarding', 'sami-toaster', 'sami-cookie-consent', 'sami-page-loader']);
const MAX_SYNTH_LEN = 900;
/** Componentes fijos a la ventana (position: fixed): se ven dentro de una «pantalla». */
const FRAMED = new Set(['sami-fab', 'sami-bottom-nav', 'sami-install-banner', 'sami-offline-banner', 'sami-nav-stack']);
/** Componente que se está generando (para card y grid). */
let cur = { tag: '' };

function parseAttrs(str) {
  const out = [];
  let m;
  ATTR_RE.lastIndex = 0;
  while ((m = ATTR_RE.exec(str || ''))) {
    const v = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
    out.push([m[1].toLowerCase(), v === undefined ? null : v]);
  }
  return out;
}

/** Elementos del HTML con su posición y su padre (sin entrar en script, style ni comentarios). */
function parseElements(html) {
  const els = [];
  const stack = [];
  TAG_RE.lastIndex = 0;
  let m;
  while ((m = TAG_RE.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const close = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (!close) {
      const el = { tag, start: m.index, openEnd: m.index + m[0].length, end: -1, attrStr: m[3] || '', parent: stack.length ? stack[stack.length - 1] : null, open: m[0] };
      els.push(el);
      if (tag === 'script' || tag === 'style') {
        const endIdx = html.indexOf('</' + tag, el.openEnd);
        const stop = endIdx < 0 ? html.length : html.indexOf('>', endIdx) + 1;
        el.end = stop;
        TAG_RE.lastIndex = stop;
        continue;
      }
      if (VOID.has(tag) || m[4] === '/') {
        el.end = el.openEnd;
        continue;
      }
      stack.push(el);
    } else {
      // Cierra hasta su apertura (tolera etiquetas sin cerrar)
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          while (stack.length > i + 1) stack.pop().end = m.index;
          stack.pop().end = m.index + m[0].length;
          break;
        }
      }
    }
  }
  stack.forEach(el => (el.end = html.length));
  return els;
}

/** Quita la sangría común (la primera línea no la lleva). */
function dedentBlock(text) {
  const lines = text.replace(/\s+$/, '').split('\n');
  if (lines.length < 2) return text.trim();
  const rest = lines.slice(1).filter(l => l.trim());
  const base = rest.length ? Math.min.apply(null, rest.map(l => /^ */.exec(l)[0].length)) : 0;
  // La última línea (la etiqueta de cierre) va a la altura de la primera
  const last = lines[lines.length - 1];
  const lastPad = /^ */.exec(last)[0].length;
  const shift = Math.min(base, lastPad);
  return [lines[0].trim()].concat(lines.slice(1).map(l => (l.trim() ? l.slice(Math.min(shift, /^ */.exec(l)[0].length)) : ''))).join('\n');
}

const indent = (text, pad) => text.split('\n').map(l => (l.trim() ? pad + l : '')).join('\n');
const escText = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const safeScript = s => s.replace(/<\/script/gi, '<\\/script');

/** Sentencias del código JavaScript de una tarjeta que nombran un id. */
function jsFor(js, id) {
  if (!js || !id) return '';
  const lines = dedentBlock('\n' + js).split('\n').filter((l, i) => i > 0 || l.trim());
  const stmts = [];
  let cur = null;
  lines.forEach(l => {
    if (!l.trim()) return;
    if (!/^\s/.test(l) && !/^[\]})]/.test(l)) {
      cur = [l];
      stmts.push(cur);
    } else if (cur) cur.push(l);
  });
  const re = new RegExp(`#${id.replace(/[-]/g, '\\-')}['"\\]\\s]|getElementById\\(['"]${id.replace(/[-]/g, '\\-')}['"]`);
  return stmts
    .map(s => s.join('\n'))
    .filter(s => re.test(s))
    .join('\n');
}

/** Cambia o añade un atributo en la etiqueta de apertura. */
function setAttr(open, name, value) {
  const re = new RegExp(`\\s${name}(?:\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s"'>]+))?(?=[\\s/>])`);
  const piece = value === true ? ` ${name}` : ` ${name}="${String(value).replace(/"/g, '&quot;')}"`;
  if (re.test(open)) return open.replace(re, piece);
  return open.replace(/\s*(\/?)>$/, `${piece}$1>`);
}
const removeAttr = (open, name) => open.replace(new RegExp(`\\s${name}(?:\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s"'>]+))?(?=[\\s/>])`, 'g'), '');

/**
 * Apariciones de cada componente en las tarjetas: { tag, html, attrs, card, parent, refs }.
 * `refs` indica que apunta a otro elemento de la tarjeta (for, target…), y entonces no
 * se muestra suelto.
 */
function collectInstances(cards, tags) {
  const byTag = {};
  cards.forEach(card => {
    const body = card.raw.replace(/<sami-code-snippet[\s\S]*?<\/sami-code-snippet>/g, '');
    const js = (/<script type="text\/plain" data-language="js">([\s\S]*?)<\/script>/.exec(card.raw) || [])[1] || '';
    card.js = js;
    const els = parseElements(body);
    const ids = new Set();
    els.forEach(el => parseAttrs(el.attrStr).forEach(([k, v]) => k === 'id' && v && ids.add(v)));
    els.forEach(el => {
      if (!tags.has(el.tag)) return;
      let p = el.parent;
      while (p && !tags.has(p.tag)) p = p.parent;
      const attrs = parseAttrs(el.attrStr);
      const html = body.slice(el.start, el.end);
      const own = new Set();
      parseElements(html).forEach(x => parseAttrs(x.attrStr).forEach(([k, v]) => k === 'id' && v && own.add(v)));
      const refs = attrs.some(([k, v]) => v && REF_ATTRS.test(k) && v.replace(/^#/, '').split(/\s+/).some(r => ids.has(r) && !own.has(r)));
      const inst = { tag: el.tag, html: dedentBlock(html), attrs, card, parent: p ? p.tag : null, refs, id: (attrs.find(a => a[0] === 'id') || [])[1] || '' };
      (byTag[el.tag] = byTag[el.tag] || []).push(inst);
    });
  });
  return byTag;
}

const keyOf = inst => inst.html.replace(/\s(id|slot)="[^"]*"/g, '').replace(/\s+/g, ' ').trim();
const significant = inst => inst.attrs.filter(([k]) => !NEUTRAL.has(k));

/** Quita id/slot del ejemplo (el id se queda si el código de la galería lo usa). */
function clean(inst, usedIds) {
  let html = inst.html;
  const open0 = /^<[^>]*>/.exec(html)[0];
  let open = removeAttr(open0, 'slot');
  const js = inst.card ? jsFor(inst.card.js, inst.id) : '';
  let keepId = !!js && !usedIds.has(inst.id);
  if (!keepId) open = removeAttr(open, 'id');
  else usedIds.add(inst.id);
  html = open + html.slice(open0.length);
  return { html, js: keepId ? js : '' };
}

function propsByAttr(doc) {
  const m = {};
  (doc.props || []).forEach(p => p.attr && (m[p.attr] = p));
  return m;
}

/**
 * Elige y arma los ejemplos de un componente. Devuelve null si no hay apariciones
 * sueltas que mostrar (entonces la página usa las tarjetas completas).
 */
function focused(comp, byTagInst, docsByTag, uses) {
  const doc = comp.doc;
  cur = { tag: comp.tag };
  const extra = EXTRA[comp.tag] || {};
  if (OVERLAY.has(comp.tag) && !extra.basic) return null;
  let list = (byTagInst[comp.tag] || []).slice();
  if (!list.length && !extra.basic && !(extra.examples || []).length) return null;
  // Hijos que solo tienen sentido dentro de su contenedor (sami-accordion-item…)
  let inParent = null;
  if (list.length && !extra.basic && list.every(i => i.parent)) {
    const counts = {};
    list.forEach(i => (counts[i.parent] = (counts[i.parent] || 0) + 1));
    const P = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const pdoc = docsByTag[P];
    const linked = (pdoc && (pdoc.docs || '').indexOf(comp.tag) >= 0) || (doc.docs || '').indexOf(P) >= 0 || (pdoc && (pdoc.slots || []).some(s => (s.docs || '').indexOf(comp.tag) >= 0));
    if (linked) {
      inParent = P;
      list = (byTagInst[P] || []).filter(i => i.html.indexOf('<' + comp.tag) >= 0);
    }
  }
  // Primero las tarjetas de su categoría y las que más lo usan
  const rank = new Map(uses.map((u, i) => [u.card, i]));
  list = list.filter(i => !i.refs);
  list.sort((a, b) => (b.card.cat === comp.cat) - (a.card.cat === comp.cat) || (rank.has(a.card) ? rank.get(a.card) : 999) - (rank.has(b.card) ? rank.get(b.card) : 999));
  const seen = new Set();
  list = list.filter(i => {
    const k = keyOf(i);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  if (!list.length && !extra.basic) {
    if (!(extra.examples || []).length) return null;
    extra.basic = extra.examples[0].html;
  }

  // Básico: el más sencillo de los primeros (pocos atributos de estilo, poco código)
  const pool = list.slice(0, 12);
  const basic = extra.basic
    ? { tag: comp.tag, html: extra.basic, attrs: parseAttrs(/^<[\w-]+([^>]*)>/.exec(extra.basic)[1]), card: null, id: '' }
    : pool.slice().sort((a, b) => significant(a).length - significant(b).length || a.html.length - b.html.length)[0];
  const usedIds = new Set();
  const sections = [];
  const toc = [];
  const add = (id, title, html) => {
    sections.push(html);
    toc.push({ id, label: title, level: 3 });
  };

  const b = clean(basic, usedIds);
  const wide = (html => html.indexOf('\n') >= 0 || html.length > 240)(b.html);
  add('sami-docs-c-basic', 'Básico', card('sami-docs-c-basic', 'Básico', inParent ? `Dentro de <code translate="no">&lt;${inParent}&gt;</code>, su contenedor.` : '', `<div class="sami-docs-demo">\n${indent(b.html, '  ')}\n</div>`, b.html, b.js));

  // Copias por valor de cada propiedad de estilo y por estado
  const props = propsByAttr(doc);
  const canSynth = !inParent && !b.js && (b.html.indexOf('\n') < 0 ? b.html.length <= 4000 : b.html.length <= MAX_SYNTH_LEN);
  const covered = new Set(basic.attrs.map(a => a[0]));
  if (canSynth) {
    const open0 = /^<[^>]*>/.exec(b.html)[0];
    const rest = b.html.slice(open0.length);
    Object.keys(VARIANT_PROPS).forEach(attr => {
      const p = props[attr];
      if (!p) return;
      let vals = (p.values || []).filter(v => v.type === 'string' && v.value).map(v => v.value);
      if (vals.length < 2 || vals.length > 8) return;
      if (attr === 'size') vals.sort((x, y) => SIZE_ORDER.indexOf(x) - SIZE_ORDER.indexOf(y));
      const def = String(p.default || '').replace(/^['"]|['"]$/g, '');
      const cur0 = (basic.attrs.find(a => a[0] === attr) || [])[1] || def;
      const quoted = v => `${attr}=&quot;${v}&quot;`;
      const relabel = (open, v) => (cur0 ? open.split(quoted(cur0)).join(quoted(v)) : open);
      const items = vals.map(v => ({ html: setAttr(relabel(open0, v), attr, v) + rest, cap: `${attr}="${v}"`, def: v === def }));
      covered.add(attr);
      const id = 'sami-docs-c-v-' + attr;
      add(id, VARIANT_PROPS[attr], grid(id, VARIANT_PROPS[attr], items, wide));
    });
    const states = STATE_PROPS.filter(s => props[s] && props[s].type === 'boolean' && !basic.attrs.some(a => a[0] === s));
    const err = props.error && /string/.test(props.error.type) && !basic.attrs.some(a => a[0] === 'error');
    if (states.length || err) {
      const items = [{ html: b.html, cap: 'Por defecto', plain: true }]
        .concat(states.map(s => ({ html: setAttr(open0, s, true) + rest, cap: s })))
        .concat(err ? [{ html: setAttr(open0, 'error', 'Revisa este dato.') + rest, cap: 'error="…"' }] : []);
      states.forEach(s => covered.add(s));
      if (err) covered.add('error');
      add('sami-docs-c-states', 'Estados', grid('sami-docs-c-states', 'Estados', items, wide));
    }
  }

  // Más ejemplos: las apariciones que añaden propiedades nuevas
  const more = [];
  const rest = list.filter(i => i !== basic);
  const sig = i => significant(i).map(a => a[0]);
  const pick = () => {
    let best = null;
    let score = 0;
    rest.forEach(i => {
      if (more.indexOf(i) >= 0) return;
      const s = sig(i).filter(k => !covered.has(k)).length;
      if (s > score) (best = i), (score = s);
    });
    return best;
  };
  const extras = (extra.examples || []).filter(x => x.html !== extra.basic);
  extras.forEach(x => parseAttrs(/^<[\w-]+([^>]*)>/.exec(x.html)[1]).forEach(([k]) => covered.add(k)));
  for (let i = pick(); i && more.length < Math.max(2, MAX_MORE - extras.length); i = pick()) {
    more.push(i);
    sig(i).forEach(k => covered.add(k));
  }
  // Si casi no hay variedad, al menos dos ejemplos más con contenido distinto
  rest.forEach(i => more.length + extras.length < 2 && more.indexOf(i) < 0 && sig(i).length && more.push(i));
  if (more.length || extras.length) {
    const baseAttrs = new Map(basic.attrs);
    const own = extras.map((x, n) => card(`sami-docs-c-x-${n + 1}`, escText(x.title), x.note || '', `<div class="sami-docs-demo">\n${indent(x.html, '  ')}\n</div>`, x.html, '', 'h4'));
    const cards = own.concat(more.map((inst, n) => {
      const c = clean(inst, usedIds);
      const diff = significant(inst).filter(([k, v]) => !baseAttrs.has(k) || baseAttrs.get(k) !== v).map(([k]) => k);
      const names = diff.slice(0, 3).map(k => `<code translate="no">${escText(k)}</code>`);
      const title = names.length ? `Con ${names.length > 1 ? names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1] : names[0]}` : 'Otro ejemplo';
      const from = `<a class="sami-docs-from" href="${inst.card.page}#${inst.card.id}">${escText(inst.card.title)}</a>`;
      return card(`sami-docs-c-more-${n + 1}`, title, `<span>De la tarjeta</span> ${from}`, `<div class="sami-docs-demo">\n${indent(c.html, '  ')}\n</div>`, c.html, c.js, 'h4');
    }));
    sections.push(`<div class="sami-docs-more-h" id="sami-docs-c-more"><h3 class="sami-docs-h3">Más ejemplos</h3></div>\n<div class="sami-docs-more-grid">\n${cards.join('\n')}\n</div>`);
    toc.push({ id: 'sami-docs-c-more', label: 'Más ejemplos', level: 3 });
  }

  // En contexto: tarjetas de la galería que lo combinan con otros componentes
  const ctx = uses.map(u => u.card).filter((c, i, a) => a.indexOf(c) === i).slice(0, 12);
  if (ctx.length) {
    const lis = ctx.map(c => `<li><a class="sami-docs-chip" href="${c.page}#${c.id}"><span>${escText(c.title)}</span></a></li>`).join('');
    sections.push(`<div id="sami-docs-c-context">\n  <h3 class="sami-docs-h3">En contexto</h3>\n  <p class="sami-docs-note">Composiciones de la galería que lo combinan con otros componentes.</p>\n  <ul class="sami-docs-chips">${lis}</ul>\n</div>`);
    toc.push({ id: 'sami-docs-c-context', label: 'En contexto', level: 3 });
  }

  return { html: sections.join('\n'), toc, basic: b.html, basicOpen: /^<[^>]*>/.exec(b.html)[0], inParent };
}

/** Tarjeta con vista previa y código. */
function card(id, title, note, demo, code, js, level, codeReady) {
  const h = level || 'h3';
  const hid = id + '-h';
  const framed = FRAMED.has(cur.tag);
  // Las copias (variantes, estados) llevan cada una su pantalla: ver grid()
  const preview = framed && !/^<div class="sami-docs-vars/.test(demo) ? `<div class="sami-docs-screen">\n${indent(demo, '  ')}\n</div>` : demo;
  // Fuente sin hidratar para la vista en móvil (docs.js la pinta en un iframe de 390 px)
  const props = jsProps(js);
  const src = `<template class="sami-docs-src"${framed ? ' data-frame="screen"' : ''}${props ? ` data-js="${props}"` : ''}>\n${indent(demo, '  ')}\n</template>`;
  return `<section class="sami-gallery-card sami-docs-ex-card" aria-labelledby="${hid}">
  <${h} class="sami-gallery-card__title" id="${hid}">${title}</${h}>
${note ? `  <p class="sami-small sami-text-muted">${note}</p>\n` : ''}${indent(preview, '  ')}
${indent(src, '  ')}
  <sami-code-snippet class="sami-gallery-code" collapsible>
    <script type="text/plain" data-language="html">
${indent(safeScript(codeReady ? code : prettyCode(code)), '      ')}
    </script>${js ? `\n    <script type="text/plain" data-language="js">\n${indent(safeScript(js), '      ')}\n    </script>` : ''}
  </sami-code-snippet>
</section>`;
}

/** «id:prop,prop;id2:prop» de las propiedades que el código de la galería asigna. */
function jsProps(js) {
  if (!js) return '';
  const m = {};
  for (const x of js.matchAll(/#([\w-]+)['"]\)\.(\w+)\s*=(?!=)/g)) (m[x[1]] = m[x[1]] || new Set()).add(x[2]);
  return Object.keys(m)
    .map(id => id + ':' + [...m[id]].join(','))
    .join(';');
}

const unent = v => v.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
/** JSON de un atributo en varias líneas: un elemento de la lista por línea. */
function prettyJson(raw, pad) {
  let v;
  try {
    v = JSON.parse(unent(raw));
  } catch (e) {
    return null;
  }
  const one = x => JSON.stringify(x).replace(/'/g, '&#39;');
  if (Array.isArray(v) && v.length > 1) return '[\n' + v.map(x => pad + '  ' + one(x)).join(',\n') + '\n' + pad + ']';
  if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 1) {
    return '{\n' + Object.keys(v).map(k => pad + '  ' + JSON.stringify(k) + ': ' + one(v[k])).join(',\n') + '\n' + pad + '}';
  }
  return null;
}

/** Una etiqueta larga en una sola línea pasa a un atributo por línea (y su JSON, legible). */
function prettyLine(line, max = 110) {
  const m = /^(\s*)<(sami-[\w-]+)((?:\s+[^\s=>\/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*>([^<]*)<\/\2>\s*$/.exec(line);
  if (!m || line.length <= max) return line;
  const [, lead, tag, attrStr, inner] = m;
  const pad = lead + '  ';
  const attrs = [];
  ATTR_RE.lastIndex = 0;
  let a;
  while ((a = ATTR_RE.exec(attrStr))) {
    const name = a[1];
    if (a[2] !== undefined) attrs.push(`${name}="${a[2]}"`);
    else if (a[3] !== undefined) {
      const pj = a[3].length > 60 ? prettyJson(a[3], pad) : null;
      attrs.push(pj ? `${name}='${pj}'` : `${name}='${a[3]}'`);
    } else if (a[4] !== undefined) attrs.push(`${name}=${a[4]}`);
    else attrs.push(name);
  }
  return `${lead}<${tag}\n${attrs.map(x => pad + x).join('\n')}\n${lead}>${inner}</${tag}>`;
}
const prettyCode = (code, max) => code.split('\n').map(l => prettyLine(l, max)).join('\n');

/** Varias copias lado a lado, cada una con su leyenda. */
function grid(id, title, items, wide) {
  const figs = items
    .map(
      it => `  <figure class="sami-docs-var">
    <div class="sami-docs-var__demo${FRAMED.has(cur.tag) ? ' sami-docs-screen is-small' : ''}">
${indent(it.html, '      ')}
    </div>
    <figcaption>${it.plain ? escText(it.cap) : `<code translate="no">${escText(it.cap)}</code>`}${it.def ? ' <span class="sami-docs-var__def">(por defecto)</span>' : ''}</figcaption>
  </figure>`,
    )
    .join('\n');
  // Copias largas: el código muestra una y nombra lo que cambia en las demás
  const long = items[0].html.length > 200 || items[0].html.indexOf('\n') >= 0;
  const code = long
    ? prettyCode(items[0].html) + `\n<!-- ${items[0].plain ? 'Estados' : 'Las demás copias'}: solo cambia ${items.slice(items[0].plain ? 1 : 1).map(it => it.cap).join(' · ')} -->`
    : items.map(it => prettyLine(it.html)).join('\n');
  return card(id, title, '', `<div class="sami-docs-vars${wide ? ' is-wide' : ''}">\n${figs}\n</div>`, code, '', null, true);
}

module.exports = { collectInstances, focused, parseElements, parseAttrs, prettyCode, FRAMED };
