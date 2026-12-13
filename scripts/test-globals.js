/*
 * Preparación de las pruebas (stencil.config.ts → testing.setupFilesAfterEnv).
 *
 * Node 22+ trae `localStorage`, `sessionStorage` y `navigator` globales y Jest 29 los copia al
 * entorno de cada prueba. El DOM simulado de Stencil solo crea esos globales si no existen, así
 * que los componentes acababan usando los de Node (sin almacenamiento ni portapapeles).
 * Aquí se apuntan a la ventana simulada, como en un navegador.
 */
for (const name of ['localStorage', 'sessionStorage', 'navigator']) {
  Object.defineProperty(globalThis, name, {
    get() {
      return globalThis.window ? globalThis.window[name] : undefined;
    },
    set(value) {
      if (globalThis.window) globalThis.window[name] = value;
    },
    configurable: true,
    enumerable: true,
  });
}
