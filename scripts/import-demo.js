/**
 * Importa un módulo ES de src/demo (site.js, suite/registry.js…) desde los scripts de Node.
 * Son módulos del navegador: el paquete no declara "type": "module", así que Node avisa de que
 * los vuelve a leer como ES; ese aviso se silencia aquí y los demás se dejan pasar.
 */
const path = require('path');
const { pathToFileURL } = require('url');

const DEMO = path.join(__dirname, '..', 'src', 'demo');

async function importDemo(rel) {
  const emit = process.emitWarning;
  process.emitWarning = (w, ...a) => {
    const text = String(w && w.message ? w.message : w);
    if (text.indexOf('Module type of') >= 0 || text.indexOf('Reparsing as ES module') >= 0) return undefined;
    return emit.call(process, w, ...a);
  };
  try {
    return await import(pathToFileURL(path.join(DEMO, rel)).href);
  } finally {
    process.emitWarning = emit;
  }
}

module.exports = { importDemo };
