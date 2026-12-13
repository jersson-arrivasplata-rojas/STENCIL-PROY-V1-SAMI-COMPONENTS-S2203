/**
 * Valida los ejemplos escritos a mano de sami-skills/ contra la librería real.
 * Un ejemplo desfasado enseña al agente algo que ya no existe: mejor que el build falle.
 *
 * Comprueba en cada .md que no lleva la marca «Generado»:
 * - <sami-…>: la etiqueta existe y no está deprecada;
 * - atributos: existen en el componente (o son globales / de un framework); si la prop tiene una
 *   lista cerrada de valores (variant, tone, size…), el valor literal está en ella;
 * - eventos en marcado (@samiX, (samiX), on:samiX, x-on:sami-x…) y nombres samiX del texto;
 * - iconos (icon="…", name="…" en sami-icon, icon: '…' en JS);
 * - import { … } from '@jersson-arrivasplata-rojas/sami' y sami.x(…) de window.sami;
 * - funciones citadas entre comillas invertidas (`applyBrand(…)`, `toast.success(…)`);
 * - enlaces relativos.
 */
const fs = require('fs');
const path = require('path');

/** Atributos válidos en cualquier etiqueta (HTML y frameworks). */
const GLOBAL_ATTR = /^(id|class|className|style|slot|hidden|title|lang|dir|role|tabindex|part|is|key|ref|inert|translate|autofocus|_|xmlns.*|aria-.+|data-.+|hx-.+|x-.+|wire:.+|phx-.+|up-.+|v-.+|use:.+|client:.+|#.+|\*.+|on[a-z]+)$/;
/** Llamadas que no son de SAMI (JS, DOM y funciones CSS) y pueden aparecer citadas. */
const NOT_SAMI = new Set(
  'fetch setTimeout addEventListener removeEventListener dispatchEvent querySelector querySelectorAll getElementById createElement appendChild append remove setAttribute getAttribute customElements whenDefined define defineCustomElements defineCustomElement componentOnReady useEffect useRef useState onMount onMounted ref require import export stringify parse JSON log cerrarMiPanel guardar cargar reintentar enviar borrar elegir t var rgb rgba hsl hsla calc min max clamp scale translate rotate url env attr cubic-bezier http'.split(' '),
);

const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const lineAt = (s, i) => s.slice(0, i).split('\n').length;
const literal = v => v != null && v !== '' && !/[{}$…<>]|\b(true|false)\b/.test(v) && !/^\s*\[/.test(v);

function mdFiles(dir, gen) {
  const out = [];
  (function walk(d) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (!/^(adapters|zip|node_modules|api|evals)$/.test(e.name)) walk(p);
      } else if (e.name.endsWith('.md')) {
        const s = fs.readFileSync(p, 'utf8');
        if (!s.startsWith(gen)) out.push(p);
      }
    });
  })(dir);
  return out;
}

/** Lee los atributos de una etiqueta desde `i` (justo tras el nombre) hasta su `>`. */
function readAttrs(s, i) {
  const attrs = [];
  while (i < s.length) {
    while (/\s/.test(s[i])) i++;
    const ch = s[i];
    if (ch === undefined || ch === '>' || ch === '`' || (ch === '/' && s[i + 1] === '>')) break;
    const m = /^[^\s=>`/]+/.exec(s.slice(i, i + 200));
    if (!m) {
      i++;
      continue;
    }
    const name = m[0];
    const at = i;
    i += name.length;
    let value = null;
    if (s[i] === '=') {
      i++;
      const q = s[i];
      if (q === '"' || q === "'") {
        const j = s.indexOf(q, i + 1);
        value = s.slice(i + 1, j < 0 ? s.length : j);
        i = j < 0 ? s.length : j + 1;
      } else if (q === '{') {
        let depth = 0;
        const start = i;
        for (; i < s.length; i++) {
          if (s[i] === '{') depth++;
          else if (s[i] === '}' && !--depth) break;
        }
        value = s.slice(start, ++i);
      } else {
        const v = /^[^\s>`]+/.exec(s.slice(i)) || [''];
        value = v[0];
        i += value.length;
      }
    }
    attrs.push({ name, value, at });
  }
  return attrs;
}

/** Clasifica un nombre de atributo: evento (con su nombre real) o atributo/propiedad. */
function classify(raw) {
  if (/^(@|v-on:|x-on:|on:)/.test(raw) || /^\(.+\)$/.test(raw)) {
    const ev = raw.replace(/^(@|v-on:|x-on:|on:)/, '').replace(/^\(|\)$/g, '').split('.')[0];
    return { event: /-/.test(ev) ? camel(ev) : ev };
  }
  if (/^on-?sami/i.test(raw)) return { event: 'sami' + raw.replace(/^on-?sami/i, '') };
  return { attr: raw.replace(/^(:|v-bind:|x-bind:|\.|prop:|attr:|bind:)/, '').replace(/^\[|\]$/g, '').split('.')[0] };
}

module.exports = function validate({ root, components, icons, js, gen }) {
  const problems = [];
  const BY_TAG = {};
  components.forEach(c => (BY_TAG[c.tag] = c));
  const iconSet = new Set(icons);
  const allEvents = new Set(components.flatMap(c => c.events.map(e => e.event)));
  js.globals.forEach(g => allEvents.add(g.key));
  const winKeys = new Set(js.win.map(w => w.key));
  const members = {};
  js.npm.forEach(e => (e.members || []).forEach(m => (members[e.name] = (members[e.name] || new Set()).add(/^[^.]+\.(\w+)/.exec(m)[1]))));
  const methods = new Set(components.flatMap(c => c.methods.map(m => m.name)));
  const known = new Set([...js.npmNames, ...winKeys, ...methods, ...Object.keys(js.utils)]);

  mdFiles(root, gen).forEach(file => {
    const s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const rel = path.relative(root, file).replace(/\\/g, '/');
    const add = (i, message) => problems.push({ file: rel, line: lineAt(s, i), message });

    // Etiquetas y atributos
    for (const m of s.matchAll(/<(sami-[a-z0-9]+(?:-[a-z0-9]+)*)(?=[\s>/`])/g)) {
      const tag = m[1];
      const c = BY_TAG[tag];
      if (!c) {
        add(m.index, `<${tag}> no existe`);
        continue;
      }
      if (c.deprecation) add(m.index, `<${tag}> está deprecado: ${c.deprecation.replace(/\s+/g, ' ')}`);
      const attrNames = new Map();
      c.props.forEach(p => {
        if (p.attr) attrNames.set(p.attr, p);
        attrNames.set(p.name, p);
      });
      const events = new Set(c.events.map(e => e.event));
      readAttrs(s, m.index + m[0].length).forEach(a => {
        const k = classify(a.name);
        if (k.event) {
          if (!events.has(k.event)) add(a.at, `<${tag}> no emite ${k.event}`);
          return;
        }
        if (GLOBAL_ATTR.test(k.attr)) return;
        const p = attrNames.get(k.attr);
        if (!p) {
          add(a.at, `<${tag}> no tiene el atributo «${a.name}»`);
          return;
        }
        const values = (p.values || []).filter(v => v.value !== undefined).map(v => String(v.value));
        const open = (p.values || []).some(v => v.value === undefined && v.type !== 'undefined');
        if (values.length && !open && literal(a.value) && !values.includes(a.value)) add(a.at, `<${tag} ${a.name}="${a.value}">: valores válidos ${values.join(', ')}`);
        const isIcon = /(^|-)icon(-end)?$/.test(p.attr || '') || (tag === 'sami-icon' && p.name === 'name');
        if (isIcon && literal(a.value) && !/^(auto|none)$/.test(a.value) && !iconSet.has(a.value)) add(a.at, `icono «${a.value}» no existe`);
      });
    }

    // Iconos en objetos JS
    for (const m of s.matchAll(/\bicon\s*:\s*['"]([a-z0-9-]+)['"]/g)) if (!iconSet.has(m[1])) add(m.index, `icono «${m[1]}» no existe`);

    // Nombres de eventos sueltos (samiChange…)
    for (const m of s.matchAll(/\b(sami[A-Z][A-Za-z]+)\b/g)) if (!allEvents.has(m[1])) add(m.index, `ningún componente emite ${m[1]}`);

    // import { … } from el paquete
    for (const m of s.matchAll(/import\s+(?:type\s+)?\{([^}]+)\}\s*from\s*['"]@jersson-arrivasplata-rojas\/sami['"]/g)) {
      m[1]
        .split(',')
        .map(x => x.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0])
        .filter(Boolean)
        .forEach(n => {
          if (!js.npmNames.has(n)) add(m.index, `el paquete no exporta «${n}»${winKeys.has(n) ? ' (solo está en window.sami)' : ''}`);
        });
    }

    // window.sami
    for (const m of s.matchAll(/(?<![\w/.-])(?:window\.)?sami\.([a-zA-Z]\w*)(?=\s*\(|\.\w+\s*\()/g)) if (!winKeys.has(m[1])) add(m.index, `window.sami no tiene «${m[1]}»`);

    // Funciones citadas: `nombre(…)` y `objeto.miembro(…)`
    for (const m of s.matchAll(/`(?:await\s+)?([a-zA-Z_]\w*)(?:\.(\w+))?\(/g)) {
      const [, a, b] = m;
      if (b) {
        if (members[a] && !members[a].has(b)) add(m.index, `${a}.${b}() no existe`);
        continue;
      }
      if (/^[a-z]/.test(a) && !NOT_SAMI.has(a) && !known.has(a)) add(m.index, `${a}() no es una función de SAMI`);
    }

    // Enlaces relativos
    for (const m of s.matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = m[1];
      if (/^(https?:|mailto:|#)/.test(href)) continue;
      const target = path.resolve(path.dirname(file), href.split('#')[0]);
      if (!fs.existsSync(target)) add(m.index, `enlace roto: ${href}`);
    }
  });
  return problems;
};
