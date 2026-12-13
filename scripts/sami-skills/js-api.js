/**
 * API de JavaScript de SAMI para las skills, leída con el compilador de TypeScript:
 * - lo que exporta el paquete (src/index.ts), con firma y JSDoc;
 * - lo que publica window.sami para HTML sin bundler (src/global/app.ts),
 *   incluidas las funciones que solo están ahí (exportTable, toXlsx…).
 */
const path = require('path');
const ts = require('typescript');

/** Título y para qué sirve cada módulo de src/utils (orden del documento). */
const MODULES = {
  toast: ['Avisos emergentes', 'Resultado de una acción: `toast.success()`, `toast.loading()` + `toast.update()`.'],
  dialogs: ['Diálogos', 'Confirmar o avisar con un modal accesible, sin escribir el `<sami-modal>`.'],
  status: ['Estados y severidad', 'Tonos, estados semánticos y estados propios para las props `tone`.'],
  format: ['Formatos', 'Números, monedas, deltas, iniciales, plurales y tiempo relativo según el idioma.'],
  i18n: ['Idiomas', 'Idioma activo, cambio en vivo y diccionarios propios.'],
  words: ['Importes en letras', 'Facturas y comprobantes.'],
  time: ['Horas', 'Leer horas escritas a mano.'],
  clock: ['Hora y fechas', 'Zonas horarias, semanas ISO, avance del periodo y duraciones (widgets de reloj).'],
  pattern: ['Validación con `pattern`', 'Expresiones listas (`PATTERNS`) y comprobación.'],
  validation: ['Validación de campos', 'Validar varios campos SAMI desde código.'],
  password: ['Contraseñas', 'Fortaleza de una contraseña.'],
  brand: ['Marca', 'Un color → todos los tokens del acento.'],
  theme: ['Tema completo', 'Marca, neutros, tipografía, radios, densidad, sombras y movimiento.'],
  color: ['Color y contraste', 'Contraste WCAG y tinta legible sobre un fondo.'],
  icons: ['Iconos', 'Iconos propios y lista de los disponibles.'],
  sanitize: ['Seguridad', 'HTML y URLs seguros.'],
  clipboard: ['Portapapeles', 'Copiar y leer, con alternativa para navegadores antiguos.'],
  device: ['Dispositivo', 'Móvil, táctil, sistema, navegador y preferencias del usuario.'],
  dom: ['DOM y filtros', 'Selectores cortos y filtrar listas por texto.'],
  download: ['Descargas e imágenes', 'Descargar texto, blobs, canvas o capturar un elemento como imagen.'],
  links: ['Compartir', 'Enlaces para redes, WhatsApp y Web Share.'],
  code: ['Código', 'Resaltado de sintaxis (lo usa `sami-code-snippet`).'],
  bus: ['Microfrontends', 'Bus de eventos entre apps, pestañas e iframes.'],
  'sync-document': ['Idioma y tema compartidos', 'Sincroniza `<html lang>` y `data-theme` por el bus.'],
  platform: ['Móvil e híbridas', 'Modo iOS/Android, hápticos, botón atrás y teclado (Capacitor, Cordova, PWA).'],
  'action-sheet': ['Hoja de acciones', 'Elegir una acción en una hoja inferior.'],
  loading: ['Carga a pantalla completa', 'Bloquea la interfaz mientras termina una tarea.'],
  'nav-memory': ['Memoria del menú', 'Conserva el scroll y el foco del menú lateral entre páginas.'],
  calc: ['Calculadora', 'El motor de `sami-calculator`, sin el componente.'],
  convert: ['Conversión de archivos', 'El motor de `sami-file-converter`, sin el componente.'],
  mermaid: ['Mermaid', 'Diagramas Mermaid → pizarra.'],
  'diagram-io': ['Diagramas', 'draw.io, Excalidraw y la pizarra guardada dentro de PNG/SVG.'],
  export: ['Exportación', 'Tablas y documentos a CSV, XLSX, DOCX, PDF, JSON, HTML o Markdown.'],
  qr: ['Códigos QR', 'Codificar un QR (lo usa `sami-qr-code`).'],
};

const FLAGS = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

function program(root) {
  const cfg = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config;
  const { options } = ts.parseJsonConfigFileContent(cfg, ts.sys, root);
  const files = ['src/index.ts', 'src/global/app.ts', 'src/utils/export.ts', 'src/utils/qr.ts'].map(f => path.join(root, f));
  return ts.createProgram(files, Object.assign({}, options, { noEmit: true, noUnusedLocals: false, noUnusedParameters: false }));
}

const moduleOf = (root, decl) => path.relative(root, decl.getSourceFile().fileName).replace(/\\/g, '/');
// Sin las notas internas que citan Base/ (guías externas que no van en el paquete)
const docOf = (checker, sym) =>
  ts
    .displayPartsToString(sym.getDocumentationComment(checker))
    .replace(/\s*\([^()]*Base\/[^()]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Describe un símbolo de valor: firmas (funciones), miembros invocables (toast.success) o claves (PATTERNS). */
function describe(checker, sym, name) {
  const decl = sym.valueDeclaration || (sym.declarations || [])[0];
  const type = checker.getTypeOfSymbolAtLocation(sym, decl);
  const sigs = type.getCallSignatures().map(s => name + checker.signatureToString(s, undefined, FLAGS));
  const members = [];
  const keys = [];
  // Solo los objetos propios enumeran miembros: ni clases, ni cadenas, ni arrays (sus métodos no son de SAMI)
  const plainObject = type.flags & ts.TypeFlags.Object && !checker.isArrayType(type) && !checker.isTupleType(type);
  if (plainObject && !(sym.flags & ts.SymbolFlags.Class)) {
    type.getProperties().forEach(p => {
      if (p.flags & ts.SymbolFlags.Prototype) return;
      const pd = p.valueDeclaration || (p.declarations || [])[0];
      if (!pd) return;
      const pt = checker.getTypeOfSymbolAtLocation(p, pd);
      const ps = pt.getCallSignatures();
      if (ps.length) members.push(...ps.map(s => `${name}.${p.name}${checker.signatureToString(s, undefined, FLAGS)}`));
      else keys.push(p.name);
    });
  }
  let kind = 'const';
  if (sym.flags & ts.SymbolFlags.Function) kind = 'function';
  else if (sym.flags & ts.SymbolFlags.Class) kind = 'class';
  else if (sigs.length) kind = 'function';
  const value = !sigs.length && !members.length && !keys.length ? checker.typeToString(type, undefined, FLAGS) : '';
  return { kind, sigs, members: sym.flags & ts.SymbolFlags.Function ? [] : members, keys: sigs.length || members.length ? [] : keys, value, doc: docOf(checker, sym) };
}

function extract(root) {
  const prog = program(root);
  const checker = prog.getTypeChecker();
  const index = prog.getSourceFile(path.join(root, 'src/index.ts'));
  const exportsOf = sf => checker.getExportsOfModule(checker.getSymbolAtLocation(sf));

  // 1. Paquete npm
  const npm = [];
  const npmNames = new Set();
  exportsOf(index).forEach(s => {
    const target = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
    const decl = target.valueDeclaration || (target.declarations || [])[0];
    if (!decl) return;
    npmNames.add(s.name);
    const file = moduleOf(root, decl);
    if (!(target.flags & ts.SymbolFlags.Value)) {
      npm.push({ name: s.name, file, kind: 'type', decl: /^src\/utils\//.test(file) ? decl.getText().trim() : '' });
      return;
    }
    npm.push(Object.assign({ name: s.name, file }, describe(checker, target, s.name)));
  });

  // 2. Todas las funciones exportadas de src/utils (para documentar las que solo están en window.sami)
  const utils = {};
  prog.getSourceFiles().forEach(sf => {
    const rel = moduleOf(root, sf);
    if (!/^src\/utils\/[^/]+\.ts$/.test(rel) || /\.spec\.ts$/.test(rel)) return;
    const mod = checker.getSymbolAtLocation(sf);
    if (!mod) return;
    checker.getExportsOfModule(mod).forEach(s => {
      if (s.flags & ts.SymbolFlags.Value && !utils[s.name]) utils[s.name] = Object.assign({ name: s.name, file: rel }, describe(checker, s, s.name));
    });
  });

  // 3. window.sami: Object.assign(w.sami || {}, { … }) en src/global/app.ts
  const app = prog.getSourceFile(path.join(root, 'src/global/app.ts'));
  const win = [];
  (function walk(n) {
    if (ts.isCallExpression(n) && n.expression.getText() === 'Object.assign' && n.arguments[0] && /\bsami\b/.test(n.arguments[0].getText()) && n.arguments[1] && ts.isObjectLiteralExpression(n.arguments[1])) {
      n.arguments[1].properties.forEach(p => {
        const key = p.name && p.name.getText();
        let target = key;
        if (ts.isPropertyAssignment(p)) {
          const init = p.initializer;
          if (ts.isIdentifier(init)) target = init.text;
          else if (ts.isCallExpression(init) && init.arguments[0] && ts.isStringLiteral(init.arguments[0])) target = init.arguments[0].text;
        }
        if (key) win.push({ key, target });
      });
    }
    ts.forEachChild(n, walk);
  })(app);
  // Atajos globales: w.samiToast = toast…
  const globals = [];
  (function walk(n) {
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
      const m = /^w\.(sami[A-Z]\w*)$/.exec(n.left.getText());
      if (m && ts.isIdentifier(n.right) && !globals.some(g => g.key === m[1])) globals.push({ key: m[1], target: n.right.text });
    }
    ts.forEachChild(n, walk);
  })(app);

  return { npm, npmNames, utils, win, globals };
}

/* ------------------------------------------------------------- Markdown */

const moduleKey = file => (/^src\/utils\/([^/]+)\.ts$/.exec(file) || [])[1];

function entryLines(e) {
  const L = [];
  const head = e.sigs.length ? e.sigs : e.kind === 'class' ? [`class ${e.name}`] : [];
  head.forEach((s, i) => L.push(`- \`${s}\`${i === 0 && e.doc ? ' — ' + e.doc : ''}`));
  if (!head.length) {
    const what = e.keys.length ? `claves: ${e.keys.slice(0, 40).map(k => '`' + k + '`').join(', ')}${e.keys.length > 40 ? '…' : ''}` : e.value ? `\`${e.value.length > 160 ? e.value.slice(0, 157) + '…' : e.value}\`` : '';
    L.push(`- \`${e.name}\`${what ? ' — ' + what : ''}${e.doc ? '. ' + e.doc : ''}`);
  }
  e.members.forEach(m => L.push(`  - \`${m}\``));
  return L;
}

function markdown(api, { gen, pkg }) {
  const L = [gen, '', '# API de JavaScript de SAMI', ''];
  L.push('Funciones que trae SAMI. **Úsalas en vez de reescribirlas**: son las mismas que usan los componentes, están traducidas y son accesibles. Firmas leídas del código fuente.', '');
  L.push('- **Con bundler:** `import { toast, confirmDialog, formatValue } from \'' + pkg + '\';`');
  L.push('- **HTML sin bundler:** las de la sección [window.sami](#windowsami) están en `window.sami` cuando se carga `sami.esm.js` (por ejemplo `sami.toast.success(\'Guardado\')`).');
  L.push('- Los tipos de las props de cada componente están en su ficha `api/<etiqueta>.md`.', '');

  const values = api.npm.filter(e => e.kind !== 'type');
  const groups = {};
  values.forEach(e => {
    const k = moduleKey(e.file) || e.file;
    (groups[k] = groups[k] || []).push(e);
  });
  const order = Object.keys(MODULES).filter(k => groups[k]).concat(Object.keys(groups).filter(k => !MODULES[k]));
  L.push('## Índice', '', order.map(k => `[${(MODULES[k] || [k])[0]}](#${k})`).join(' · ') + ' · [window.sami](#windowsami) · [Tipos](#tipos)', '');
  order.forEach(k => {
    const [title, desc] = MODULES[k] || [k, ''];
    L.push(`<a id="${k}"></a>`, '', `## ${title}`, '', `${desc ? desc + ' ' : ''}Fuente: \`${groups[k][0].file}\`.`, '');
    groups[k].forEach(e => L.push(...entryLines(e)));
    L.push('');
  });

  // window.sami
  L.push('<a id="windowsami"></a>', '', '## window.sami (HTML sin bundler)', '');
  L.push('Disponible cuando la página carga `sami.esm.js`. Mismas funciones que el paquete, con estos nombres:', '');
  const alias = api.win.filter(w => w.key !== w.target).map(w => `\`sami.${w.key}\` = \`${w.target}\``);
  L.push(api.win.map(w => '`' + w.key + '`').join(', ') + '.', '');
  if (alias.length) L.push('Con otro nombre: ' + alias.join(', ') + '.', '');
  if (api.globals.length) L.push('Atajos globales: ' + api.globals.map(g => `\`window.${g.key}\` = \`${g.target}\``).join(', ') + '.', '');
  const winOnly = api.win.filter(w => !api.npmNames.has(w.target) && api.utils[w.target]);
  if (winOnly.length) {
    L.push('### Solo en window.sami', '', 'No se exportan desde el paquete (se cargan bajo demanda). En proyectos con bundler, úsalas a través de `window.sami` una vez cargado SAMI.', '');
    winOnly.forEach(w => L.push(...entryLines(Object.assign({}, api.utils[w.target], { name: w.key, sigs: api.utils[w.target].sigs.map(s => s.replace(new RegExp('^' + w.target), 'sami.' + w.key)) }))));
    L.push('');
  }

  // Tipos de utilidades
  const types = api.npm.filter(e => e.kind === 'type' && e.decl);
  L.push('<a id="tipos"></a>', '', '## Tipos', '', 'Tipos de las opciones de estas funciones. Impórtalos con `import type { … } from \'' + pkg + '\'`.', '');
  types.forEach(t => L.push(`### \`${t.name}\``, '', '```ts', t.decl, '```', ''));
  const others = api.npm.filter(e => e.kind === 'type' && !e.decl).map(e => '`' + e.name + '`');
  if (others.length) L.push('Tipos de datos de componentes (detalle en la ficha de cada componente): ' + others.join(', ') + '.');
  return L.join('\n');
}

module.exports = { extract, markdown };
