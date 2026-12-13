import { PrerenderConfig } from '@stencil/core';
import { readdirSync } from 'fs';
import { join } from 'path';

/*
 * `npx stencil build --prerender`: HTML ya hidratado para buscadores y navegadores
 * sin JavaScript. Empieza por la demo y por todas las páginas de la galería (una por
 * grupo de la guía y por categoría), además de las que encuentre siguiendo enlaces.
 */
const demoPages = readdirSync(join(process.cwd(), 'src', 'demo'))
  .filter(f => /\.html$/.test(f) && f !== 'index.html') // demo/index.html solo redirige
  .map(f => '/demo/' + f);

export const config: PrerenderConfig = {
  // SAMI Suite está en /demo/ejemplos.html (dashboard.html solo redirige a ella)
  entryUrls: ['/'].concat(demoPages),
  hydrateOptions() {
    return {
      prettyHtml: true,
    };
  },
};
