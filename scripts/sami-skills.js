/**
 * sami-skills.js — genera las partes de «SAMI Skills» (sami-skills/) que salen de la librería.
 *
 *   npm run skills:build
 *
 * Fuente única de verdad, para que las skills no se desfasen de SAMI:
 * - path/to/docs.json (npm run docs:data) → catálogo y una ficha de API por componente,
 *   con sus tipos de datos (NavItem, DataTableColumn…);
 * - src/demo/docs-map.js (npm run docs:site) → categorías y nombres en es / en / pt;
 * - src/utils/icons.ts y src/demo/dev.js → catálogo de iconos por categoría;
 * - src/index.ts y src/global/app.ts (compilador de TypeScript) → API de JavaScript y window.sami
 *   (sami-skills/js-api.js);
 * - src/global/tokens.scss y component-tokens.scss → tabla de tokens (claro y oscuro);
 * - validación (sami-skills/validate.js): cada <sami-…>, atributo, evento, icono, import y enlace
 *   de los ejemplos escritos a mano tiene que existir; si no, el comando falla y no hace los ZIP;
 * - sami-skills/skills/<skill>/SKILL.md (escritos a mano) → adaptadores para
 *   GitHub Copilot, Cursor y AGENTS.md (Codex y otros agentes);
 * - el plugin y el marketplace de Claude Code (también en la raíz del repositorio) y un ZIP
 *   por skill para subirlo a Claude.ai (sami-skills/zip/).
 *
 * Lo escrito a mano (SKILL.md y references/*.md sin la marca «Generado») no se toca.
 */
const fs = require('fs');
const path = require('path');
const jsApi = require('./sami-skills/js-api');
const validate = require('./sami-skills/validate');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'sami-skills');
const SKILLS = path.join(OUT, 'skills');
const PKG = require(path.join(ROOT, 'package.json'));
const DOCS = JSON.parse(fs.readFileSync(path.join(ROOT, 'path/to/docs.json'), 'utf8'));
const MAP_SRC = fs.readFileSync(path.join(ROOT, 'src/demo/docs-map.js'), 'utf8');
const CATEGORIES = JSON.parse(/export const DOC_CATEGORIES = (\[[\s\S]*?\]);/.exec(MAP_SRC)[1]);
const COMPONENTS = JSON.parse(/export const DOC_COMPONENTS = (\[[\s\S]*?\]);/.exec(MAP_SRC)[1]);
const REPO = PKG.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
const BRANCH = 'master';
const SITE = PKG.homepage.replace(/\/$/, '');
const GEN = '<!-- Generado por scripts/sami-skills.js (npm run skills:build): no lo edites a mano. -->';
const LEGACY = 'heredados';

/* ------------------------------------------------------------------ util */

const norm = s => String(s || '').replace(/\r\n/g, '\n');
const oneLine = s => norm(s).replace(/\s+/g, ' ').trim();
/** Texto apto para una celda de tabla Markdown. */
const cell = s => oneLine(s).replace(/\|/g, '\\|') || '—';
const code = s => (s ? '`' + String(s).replace(/`/g, "'") + '`' : '—');
/** Primera frase (para el catálogo). */
function firstSentence(s, max = 170) {
  const t = oneLine(s);
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  let r = m ? m[1] : t;
  if (r.length > max) r = r.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
  return r;
}
function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n', 'utf8');
}
const written = [];
function out(rel, content) {
  write(path.join(OUT, rel), content);
  written.push(rel);
}

const BY_TAG = {};
DOCS.components.forEach(c => (BY_TAG[c.tag] = c));
const META = {};
COMPONENTS.forEach(c => (META[c.tag] = c));
const missing = DOCS.components.filter(c => !META[c.tag]).map(c => c.tag);
if (missing.length) throw new Error('Sin categoría en docs-map.js (ejecuta npm run docs:site): ' + missing.join(', '));

const isDeprecated = c => !!c.deprecation;
const replacement = c => (/`(sami-[a-z0-9-]+)`/.exec(c.deprecation || '') || [])[1] || 'el elemento HTML nativo con las clases de SAMI';
const active = DOCS.components.filter(c => !isDeprecated(c));

/* --------------------------------------------- catálogo y fichas de API */

function apiPage(c) {
  const m = META[c.tag];
  const cat = CATEGORIES.find(x => x.cat === m.cat) || { title: m.cat };
  const L = [GEN, '', `# \`<${c.tag}>\` — ${m.name}`, ''];
  L.push(`**${m.en}** · *${m.pt}* · Categoría: ${cat.title} · Ejemplos: ${SITE}/demo/${m.file}`, '');
  L.push(norm(c.docs).trim(), '');

  const props = c.props.filter(p => !(p.docsTags || []).some(t => t.name === 'internal'));
  if (props.length) {
    L.push('## Propiedades', '', '| Atributo HTML | Propiedad JS | Tipo | Por defecto | Descripción |', '|---|---|---|---|---|');
    props.forEach(p => {
      const dep = (p.docsTags || []).find(t => t.name === 'deprecated');
      const desc = (dep ? '**Deprecada.** ' + oneLine(dep.text) + ' ' : '') + (p.required ? '**Obligatoria.** ' : '') + oneLine(p.docs);
      L.push(`| ${p.attr ? code(p.attr) : '— (solo JS)'} | ${code(p.name)} | ${code(cell(p.type))} | ${p.default ? code(cell(p.default)) : '—'} | ${cell(desc)} |`);
    });
    L.push('');
    if (props.some(p => /\[\]|Record|\{/.test(p.type) && p.attr)) {
      L.push('Listas y objetos: asígnalos por JavaScript (`el.prop = […]`) o como JSON en el atributo, con comillas simples por fuera (`attr=\'[…]\'`).', '');
    }
  }
  if (c.events.length) {
    L.push('## Eventos', '', 'Todos llevan el dato en `event.detail`.', '', '| Evento | `detail` | Descripción |', '|---|---|---|');
    c.events.forEach(e => L.push(`| ${code(e.event)} | ${code(cell(e.detail))} | ${cell(e.docs)} |`));
    L.push('');
  }
  if (c.methods.length) {
    L.push('## Métodos', '', 'Son asíncronos (devuelven una promesa). Espera a que el elemento esté listo: `await customElements.whenDefined(\'' + c.tag + '\')`.', '', '| Método | Firma | Descripción |', '|---|---|---|');
    c.methods.forEach(mt => L.push(`| ${code(mt.name)} | ${code(cell(mt.signature))} | ${cell(mt.docs)} |`));
    L.push('');
  }
  if (c.slots.length) {
    L.push('## Slots', '', '| Slot | Contenido |', '|---|---|');
    c.slots.forEach(s => L.push(`| ${s.name ? code(s.name) : '(por defecto)'} | ${cell(s.docs)} |`));
    L.push('');
  }
  const types = typesOf(c);
  if (types.length) {
    L.push('## Tipos de datos', '', 'Forma de los objetos que aceptan o emiten sus propiedades, eventos y métodos (`?` = opcional).', '');
    types.forEach(t => L.push(`### \`${t.name}\``, '', '```ts', norm(t.declaration).trim(), '```', ''));
  }
  const deps = (c.dependencies || []).filter(t => BY_TAG[t]);
  if (deps.length) L.push('## Usa por dentro', '', deps.map(t => '`' + t + '`').join(', '), '');
  return L.join('\n');
}

/* ------------------------------------------------------- tipos de datos */

/** Tipos de docs.json por nombre (los nombres son únicos en la librería). */
const TYPE_BY_NAME = {};
Object.keys(DOCS.typeLibrary).forEach(id => {
  const name = id.split('::')[1];
  if (name && !/^global$/.test(id.split('::')[0])) TYPE_BY_NAME[name] = Object.assign({ id, name }, DOCS.typeLibrary[id]);
});

/**
 * Tipos que usa un componente: los que nombran sus props, eventos y métodos y, a su vez,
 * los que aparecen dentro de esas declaraciones (NavGroup → NavItem → Tone…).
 */
function typesOf(c) {
  const seen = new Map();
  const visit = name => {
    const t = TYPE_BY_NAME[name];
    if (!t || seen.has(name)) return;
    seen.set(name, t);
    (norm(t.declaration).match(/\b[A-Z][A-Za-z0-9]+\b/g) || []).forEach(visit);
  };
  [...c.props, ...c.events, ...c.methods].forEach(x => Object.keys((x.complexType && x.complexType.references) || {}).forEach(visit));
  return [...seen.values()];
}

function catalog() {
  const L = [GEN, '', '# Catálogo de componentes SAMI', ''];
  L.push(`${active.length} componentes activos en ${CATEGORIES.filter(c => c.cat !== LEGACY).length} categorías (paquete \`${PKG.name}\` ${PKG.version}).`);
  L.push('Antes de usar uno, abre su ficha en `api/<etiqueta>.md`: ahí están las propiedades, eventos, métodos y slots exactos. No inventes atributos.', '');
  L.push('Índice: ' + CATEGORIES.filter(c => c.cat !== LEGACY).map(c => `[${c.title}](#${c.cat})`).join(' · ') + ' · [Deprecados](#deprecados)', '');
  CATEGORIES.filter(c => c.cat !== LEGACY).forEach(cat => {
    const list = COMPONENTS.filter(m => m.cat === cat.cat && BY_TAG[m.tag] && !isDeprecated(BY_TAG[m.tag]));
    if (!list.length) return;
    L.push(`<a id="${cat.cat}"></a>`, '', `## ${cat.title}`, '');
    list.forEach(m => {
      const c = BY_TAG[m.tag];
      const ev = c.events.map(e => e.event);
      L.push(`- [\`${m.tag}\`](api/${m.tag}.md) — **${m.name}** (${m.en}). ${firstSentence(c.docs)}${ev.length ? ' Eventos: ' + ev.map(e => '`' + e + '`').join(', ') + '.' : ''}`);
    });
    L.push('');
  });
  L.push('<a id="deprecados"></a>', '', '## Deprecados (v0): no los uses', '', 'Siguen funcionando por compatibilidad, avisan en la consola y se retirarán en la próxima versión mayor. Si los encuentras en un proyecto, propón el sustituto.', '', '| Deprecado | Sustituto |', '|---|---|');
  DOCS.components.filter(isDeprecated).forEach(c => L.push(`| \`${c.tag}\` | ${/^sami-/.test(replacement(c)) ? '`' + replacement(c) + '`' : replacement(c)} |`));
  return L.join('\n');
}

/* ------------------------------------------------------------- tokens */

/** Lee los `--token: valor;` de un bloque, con el último comentario de una línea como grupo. */
function readTokens(src) {
  const rows = [];
  let group = '';
  norm(src)
    .split('\n')
    .forEach(line => {
      // Comentario de una línea, o la primera línea de uno de varias
      const cm = /^\s*\/\*\s*([^*]+?)\s*(\*\/)?\s*$/.exec(line);
      if (cm) group = cm[1].split(/[:—(]/)[0].trim();
      const m = /^\s*(--sami-[a-z0-9-]+)\s*:\s*(.+?);\s*(\/\*\s*(.*?)\s*\*\/)?\s*$/.exec(line);
      if (m) rows.push({ group, name: m[1], value: m[2].length > 90 ? '(SVG en data URI)' : m[2], note: m[4] || '' });
    });
  return rows;
}
function block(src, startRe) {
  const s = norm(src);
  const a = s.search(startRe);
  if (a < 0) return '';
  let depth = 0;
  for (let i = s.indexOf('{', a); i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}' && !--depth) return s.slice(a, i + 1);
  }
  return '';
}

function tokensPage() {
  const scss = fs.readFileSync(path.join(ROOT, 'src/global/tokens.scss'), 'utf8');
  const comp = fs.readFileSync(path.join(ROOT, 'src/global/component-tokens.scss'), 'utf8');
  const light = readTokens(block(scss, /@mixin sami-tokens-light/));
  const dark = {};
  readTokens(block(scss, /@mixin sami-tokens-dark/)).forEach(t => (dark[t.name] = t.value));
  const root = block(scss, /\n:root \{/);
  const scale = readTokens(root.split('@include sami-tokens-light')[0]);
  const compRoot = readTokens(block(comp, /\n:root \{/));
  const compDark = {};
  readTokens(block(comp, /@mixin sami-component-tokens-dark/)).forEach(t => (compDark[t.name] = t.value));

  const L = [GEN, '', '# Tokens de SAMI (valores reales)', ''];
  L.push('Variables CSS que trae `sami.css`. Úsalas siempre con `var(--sami-…)`; nunca copies el valor. El tema oscuro tiene pasos propios (no es una inversión) y se activa con `<html data-theme="dark">` o, sin `data-theme`, con `prefers-color-scheme: dark`.', '');

  L.push('## Escalas (iguales en claro y oscuro)', '');
  let g = null;
  scale.forEach(t => {
    if (t.group !== g) {
      g = t.group;
      L.push('', `### ${g || 'General'}`, '', '| Token | Valor | Nota |', '|---|---|---|');
    }
    L.push(`| \`${t.name}\` | ${code(cell(t.value))} | ${cell(t.note)} |`);
  });

  L.push('', '## Colores del tema (claro / oscuro)', '');
  g = null;
  light.forEach(t => {
    if (t.group !== g) {
      g = t.group;
      L.push('', `### ${g || 'General'}`, '', '| Token | Claro | Oscuro |', '|---|---|---|');
    }
    L.push(`| \`${t.name}\` | ${code(cell(t.value))} | ${code(cell(dark[t.name] || t.value))} |`);
  });

  L.push('', '## Tokens de componentes', '', 'Colores de uso concreto (tarjeta de pago, bloque de código, pie del sitio, portada, barra lateral…). Se cambian igual que los demás: redefínelos después de `sami.css`, en `:root` o en un bloque.', '');
  g = null;
  compRoot.forEach(t => {
    if (t.group !== g) {
      g = t.group;
      L.push('', `### ${g || 'General'}`, '', '| Token | Claro | Oscuro |', '|---|---|---|');
    }
    L.push(`| \`${t.name}\` | ${code(cell(t.value))} | ${code(cell(compDark[t.name] || t.value))} |`);
  });
  return L.join('\n');
}

/* -------------------------------------------------------------- iconos */

/** Nombres del registro de src/utils/icons.ts (claves del objeto `icons`). */
function iconNames() {
  const src = norm(fs.readFileSync(path.join(ROOT, 'src/utils/icons.ts'), 'utf8'));
  const body = block(src, /const icons: Record<string, string> = /);
  return [...body.matchAll(/^\s{2}'?([a-z0-9-]+)'?\s*:\s*['`]/gm)].map(m => m[1]).sort();
}

/** Categorías del catálogo de iconos de la galería (ICON_CATS en src/demo/dev.js). */
function iconCategories() {
  const src = norm(fs.readFileSync(path.join(ROOT, 'src/demo/dev.js'), 'utf8'));
  const lit = /const ICON_CATS = (\[[\s\S]*?\n\]);/.exec(src);
  if (!lit) throw new Error('No encuentro ICON_CATS en src/demo/dev.js');
  return new Function('return ' + lit[1])(); // [[título, icono, regex], …]: literal del propio repositorio
}

function iconsPage(names) {
  const cats = iconCategories();
  const groups = new Map(cats.map(c => [c[0], []]).concat([['Interfaz', []]]));
  names.forEach(n => {
    const cat = cats.find(c => c[2].test(n));
    groups.get(cat ? cat[0] : 'Interfaz').push(n);
  });
  const L = [GEN, '', '# Iconos de SAMI', ''];
  L.push(`${names.length} iconos de trazo (24 × 24, trazo de 2 px, derivados de Lucide, ISC). Van dentro del paquete: no hacen peticiones externas.`, '');
  L.push('**Usa solo estos nombres.** Un nombre que no está en la lista no pinta nada. Si necesitas otro, regístralo (ver abajo).', '');
  L.push('```html', '<sami-icon name="calendar" size="16"></sami-icon>', '<sami-button icon="plus" label="Nuevo"></sami-button>', '<sami-button icon-only icon="bell" label="Notificaciones"></sami-button>', '<sami-text-field label="Buscar" icon="search"></sami-text-field>', '```', '');
  L.push('Iconos propios o de marca (respeta su licencia; solo SVG de confianza, se inserta tal cual):', '');
  L.push('```js', "import { registerIcons, iconNames } from '" + PKG.name + "';", "registerIcons({ 'mi-logo': '<path d=\"M4 4h16v16H4z\"/>' });", 'iconNames(); // lista completa en tiempo de ejecución', '```', '');
  groups.forEach((list, title) => {
    if (!list.length) return;
    L.push(`## ${title} (${list.length})`, '', list.map(n => '`' + n + '`').join(' · '), '');
  });
  return L.join('\n');
}

/* ---------------------------------------------------------- adaptadores */

function readSkill(name) {
  const src = norm(fs.readFileSync(path.join(SKILLS, name, 'SKILL.md'), 'utf8'));
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(src);
  const description = /description:\s*(.+)/.exec(fm[1])[1].replace(/^["']|["']$/g, '');
  let body = src.slice(fm[0].length).trim();
  // Los enlaces relativos (references/…) pasan a absolutos: el adaptador se copia a otro repositorio
  body = body.replace(/\]\((references\/[^)]+)\)/g, (_, rel) => `](${REPO}/blob/${BRANCH}/sami-skills/skills/${name}/${rel})`);
  return { name, description, body };
}

function adapters() {
  const design = readSkill('sami-design');
  const comps = readSkill('sami-components');
  const head = [`<!-- Generado desde sami-skills/skills/*/SKILL.md (npm run skills:build). Fuente: ${REPO}/tree/${BRANCH}/sami-skills -->`];

  // AGENTS.md: Codex, Jules, Aider, Zed, Windsurf y otros agentes que leen AGENTS.md en la raíz
  out(
    'adapters/AGENTS.md',
    [...head, '', '# SAMI en este proyecto', '', 'Este proyecto usa **SAMI** (`' + PKG.name + '`) como sistema de diseño y librería de componentes. Sigue estas dos guías.', '', '---', '', design.body.replace(/^# /m, '# Guía 1 · '), '', '---', '', comps.body.replace(/^# /m, '# Guía 2 · ')].join('\n'),
  );

  // CLAUDE.md: unas líneas para el proyecto que adopta SAMI. Las skills se activan por su descripción,
  // pero si el agente ya ve <sami-…> en el proyecto a veces escribe sin cargarlas; esto lo evita.
  out(
    'adapters/CLAUDE.md',
    [
      ...head,
      '',
      '## SAMI',
      '',
      `Este proyecto usa SAMI (\`${PKG.name}\`) como sistema de diseño y librería de componentes.`,
      '',
      '- Antes de crear o cambiar cualquier interfaz (páginas, formularios, tablas, botones, iconos, barras, modales, avisos…), carga la skill `sami-components`, aunque el cambio sea pequeño y ya veas etiquetas `<sami-…>` en el proyecto.',
      '- Antes de tocar estilos, colores, tema, tipografía o movimiento, o de revisar una interfaz, carga la skill `sami-design`.',
      '- No inventes props, eventos ni iconos: compruébalos en las fichas de la skill.',
    ].join('\n'),
  );

  // GitHub Copilot: instrucciones de repositorio y por tipo de archivo
  out(
    'adapters/github/copilot-instructions.md',
    [
      ...head,
      '',
      '# SAMI en este proyecto',
      '',
      `Este proyecto usa SAMI (\`${PKG.name}\`): Web Components \`<sami-…>\` en light DOM y tokens CSS \`--sami-…\`.`,
      '',
      '- Diseño (colores, tipografía, espacios, movimiento, estados): sigue `.github/instructions/sami-design.instructions.md`.',
      '- Componentes (instalar, elegir, props, eventos, frameworks): sigue `.github/instructions/sami-components.instructions.md`.',
      '- Nunca escribas colores, tamaños de letra, radios ni sombras fijos: usa `var(--sami-…)`.',
      '- Antes de crear un componente propio, busca si SAMI ya lo tiene en el catálogo: ' + `${REPO}/blob/${BRANCH}/sami-skills/skills/sami-components/references/catalog.md`,
      '- No uses los componentes deprecados v0 (`sami-card`, `sami-input`, `sami-header`, `sami-loader`…).',
    ].join('\n'),
  );
  out('adapters/github/instructions/sami-design.instructions.md', ['---', 'applyTo: "**/*.{css,scss,sass,less,html,vue,svelte,astro,jsx,tsx}"', `description: ${JSON.stringify(design.description)}`, '---', ...head, '', design.body].join('\n'));
  out('adapters/github/instructions/sami-components.instructions.md', ['---', 'applyTo: "**/*.{html,htm,vue,svelte,astro,jsx,tsx,js,ts,php,erb,cshtml,razor,heex,twig,njk,liquid,md,mdx}"', `description: ${JSON.stringify(comps.description)}`, '---', ...head, '', comps.body].join('\n'));

  // Cursor: reglas .mdc
  out('adapters/cursor/rules/sami-design.mdc', ['---', `description: ${JSON.stringify(design.description)}`, 'globs: "**/*.{css,scss,sass,less,html,vue,svelte,astro,jsx,tsx}"', 'alwaysApply: false', '---', ...head, '', design.body].join('\n'));
  out('adapters/cursor/rules/sami-components.mdc', ['---', `description: ${JSON.stringify(comps.description)}`, 'globs: "**/*.{html,vue,svelte,astro,jsx,tsx,js,ts}"', 'alwaysApply: false', '---', ...head, '', comps.body].join('\n'));
}

/* ------------------------------------------------------------- manifiestos */

/**
 * Manifiestos de Claude Code. El marketplace va dos veces, con el mismo plugin:
 * - en la raíz del repositorio (`.claude-plugin/marketplace.json`, source `./sami-skills`), para
 *   instalar desde GitHub con `/plugin marketplace add <usuario>/<repositorio>`;
 * - dentro de sami-skills/ (source `./`), para una copia local o la carpeta del paquete npm.
 */
function manifests() {
  const author = { name: PKG.author.name, url: PKG.author.url };
  const plugin = {
    name: 'sami-skills',
    version: PKG.version,
    description: 'Skills de SAMI: diseño (tokens, marca, tema, estados, movimiento) y componentes (<sami-…> en cualquier framework).',
    author,
    homepage: SITE,
    repository: REPO,
    license: PKG.license,
    keywords: ['sami', 'design-system', 'web-components', 'design-tokens', 'accessibility', 'i18n'],
  };
  out('.claude-plugin/plugin.json', JSON.stringify(plugin, null, 2));
  const marketplace = source =>
    JSON.stringify(
      {
        name: 'sami',
        owner: author,
        metadata: { description: 'Marketplace de SAMI Components para Claude Code.', version: PKG.version },
        plugins: [{ name: 'sami-skills', source, description: plugin.description, version: PKG.version, author, homepage: SITE, license: PKG.license, keywords: plugin.keywords }],
      },
      null,
      2,
    );
  out('.claude-plugin/marketplace.json', marketplace('./'));
  write(path.join(ROOT, '.claude-plugin/marketplace.json'), marketplace('./sami-skills'));
  written.push('../.claude-plugin/marketplace.json');
}

/* ------------------------------------------------------------------ ZIP */

/**
 * ZIP de cada skill, con su carpeta en la raíz (lo que pide Claude.ai: Configuración →
 * Capacidades → Skills → Subir skill). Sin dependencias: zlib de Node y un CRC-32 propio.
 * Fecha fija y archivos en orden: si las skills no cambian, el ZIP sale idéntico byte a byte.
 */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function listFiles(dir, base = dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap(e => (e.isDirectory() ? listFiles(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).split(path.sep).join('/')]));
}
function zip(entries) {
  const zlib = require('zlib');
  const TIME = 0; // 00:00:00
  const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01
  const locals = [];
  const centrals = [];
  let offset = 0;
  entries.forEach(({ name, data }) => {
    const nameBuf = Buffer.from(name, 'utf8');
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4); // versión necesaria
    head.writeUInt16LE(0x0800, 6); // nombres en UTF-8
    head.writeUInt16LE(8, 8); // deflate
    head.writeUInt16LE(TIME, 10);
    head.writeUInt16LE(DATE, 12);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(deflated.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26);
    head.writeUInt16LE(0, 28);
    locals.push(head, nameBuf, deflated);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(TIME, 12);
    cen.writeUInt16LE(DATE, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(deflated.length, 20);
    cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    centrals.push(cen, nameBuf);
    offset += head.length + nameBuf.length + deflated.length;
  });
  const central = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, central, end]);
}
function zips() {
  ['sami-design', 'sami-components'].forEach(name => {
    const dir = path.join(SKILLS, name);
    const entries = listFiles(dir).map(rel => ({ name: `${name}/${rel}`, data: fs.readFileSync(path.join(dir, rel)) }));
    const file = path.join(OUT, 'zip', name + '.zip');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, zip(entries));
    written.push(`zip/${name}.zip`);
  });
}

/* -------------------------------------------------------------------- run */

function run() {
  const apiDir = path.join(SKILLS, 'sami-components/references/api');
  fs.rmSync(apiDir, { recursive: true, force: true });
  active.forEach(c => out(`skills/sami-components/references/api/${c.tag}.md`, apiPage(c)));
  out('skills/sami-components/references/catalog.md', catalog());
  const icons = iconNames();
  out('skills/sami-components/references/icons.md', iconsPage(icons));
  const js = jsApi.extract(ROOT);
  out('skills/sami-components/references/js-api.md', jsApi.markdown(js, { gen: GEN, pkg: PKG.name }));
  out('skills/sami-design/references/tokens.md', tokensPage());
  adapters();
  manifests();

  // Los ejemplos escritos a mano tienen que coincidir con la librería: si no, no se empaqueta
  const problems = validate({ root: OUT, components: DOCS.components, icons, js, gen: GEN });
  if (problems.length) {
    console.error(`sami-skills: ${problems.length} problemas en los ejemplos escritos a mano (no se generan los ZIP):`);
    problems.forEach(p => console.error(`  ${p.file}:${p.line}  ${p.message}`));
    process.exitCode = 1;
    return;
  }
  zips();
  console.log(`sami-skills: ${written.length} archivos (${active.length} fichas de API, catálogo, iconos, API de JS, tokens, adaptadores, manifiestos y ZIP). Ejemplos validados.`);
}

run();
