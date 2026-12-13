/*
  Secciones del sitio de documentación: una sola definición para la barra superior, el menú
  lateral (docs.js), la portada de Ejemplos (reports.js) y los generadores de páginas estáticas
  (scripts/gallery-snippets.js y scripts/docs-site.js). Añadir o mover una sección es cambiar
  esta lista; ninguna página repite el marcado de la barra a mano.

  Qué va en la barra y qué no:
  - En la barra, lo que busca quien usa SAMI en su proyecto: cómo empezar (Guía SAMI), usarlo
    sin JavaScript (Solo CSS), todo lo visual (Diseño: marca, colores, editor de temas, estados,
    tipografía e iconos), el catálogo (Componentes) y lo que se puede construir (Ejemplos).
  - Iconos no tiene pestaña propia: es parte de Diseño (su catálogo sale en el menú lateral).
  - Fuera de la barra, lo que es solo del proyecto SAMI (créditos, creador, cómo aportar): sigue en
    la Guía SAMI, al final del menú lateral, y en el pie de la barra lateral.
  - Skills IA: las SAMI Skills (sami-skills/) para que los agentes de IA (Claude, Copilot,
    Cursor, Codex…) diseñen y construyan con SAMI en el proyecto de quien lo usa.
  - A la derecha, siempre igual: el buscador, GitHub, el idioma y el tema (siteChrome()).

  Sin dependencias del DOM: Node lo importa para generar las páginas.
*/

/**
 * @typedef {{ id: string, label: string, href: string, icon: string, pages?: string[] }} SiteSection
 * `pages`: páginas de la guía que pertenecen a la sección (la primera es su portada).
 * Componentes, Ejemplos e Iconos tienen sus propias páginas (categorías, fichas, la suite).
 */

/** @type {SiteSection[]} */
export const SITE = [
  { id: 'docs', label: 'Guía SAMI', href: 'components.html', icon: 'book-open', pages: ['components.html', 'components-personalizar.html', 'components-proyecto.html'] },
  { id: 'css', label: 'Solo CSS', href: 'components-css.html', icon: 'paintbrush', pages: ['components-css.html'] },
  { id: 'diseno', label: 'Diseño', href: 'components-marca.html', icon: 'palette', pages: ['components-marca.html', 'iconos.html'] },
  { id: 'componentes', label: 'Componentes', href: 'componentes.html', icon: 'layout-grid' },
  { id: 'ejemplos', label: 'Ejemplos', href: 'ejemplos.html', icon: 'monitor' },
  { id: 'skills', label: 'Skills IA', href: 'components-skills.html', icon: 'bot', pages: ['components-skills.html'] },
];

/** Sección de una página de la guía por su archivo (o `fallback` si no es de la guía). */
export function sectionOf(file, fallback = 'docs') {
  const s = SITE.find(x => x.href === file || (x.pages && x.pages.indexOf(file) >= 0));
  return s ? s.id : fallback;
}

/** Secciones como elementos de sami-nav-overflow; `tr` traduce las etiquetas (en el navegador). */
export function topnavItems(base = '', tr = s => s) {
  return SITE.map(s => ({ id: s.id, label: tr(s.label), href: base + s.href }));
}

/**
 * Marcado de la barra superior: un sami-nav-overflow (las pestañas que caben y el resto en «Más»,
 * midiendo el espacio). `base` antepone una ruta a los enlaces (vacía dentro de demo/); `current`
 * marca la sección activa. site-nav.js traduce las etiquetas en el navegador.
 */
export function topnavHtml(current = '', base = '') {
  const items = JSON.stringify(topnavItems(base)).replace(/'/g, '&#39;');
  return `<sami-nav-overflow class="sami-docs-topnav" label="Secciones del sitio"${current ? ` value="${current}"` : ''} items='${items}'></sami-nav-overflow>`;
}

/** Repositorio de SAMI (botón de GitHub de la barra). */
export const REPO = 'https://github.com/jersson-arrivasplata-rojas/STENCIL-PROY-V1-SAMI-COMPONENTS-S2203';

/** Acciones de la barra en las páginas de la guía: GitHub (con su icono), idioma y tema. */
export function actionsHtml() {
  return `<div slot="actions" class="sami-docs-actions">
        <sami-button class="sami-docs-github" variant="ghost" size="sm" icon-only icon="github" href="${REPO}" target="_blank" label="SAMI en GitHub"></sami-button>
        <sami-language-switcher id="sami-gallery-lang" storage-key="sami-lang"></sami-language-switcher>
        <sami-theme-toggle></sami-theme-toggle>
      </div>`;
}

/** Ancho inicial de la barra lateral de la documentación (sm 232 · md 272 · lg 312 · xl 352 px o un número). */
export const SIDEBAR_WIDTH = 'lg';

/** Carga de la página (sami-page-loader): se ve hasta que la página y su estructura están listas. */
export const PAGE_LOADER = '<sami-page-loader logo="img/sami-mark.svg" wait-for="sami-app-shell"></sami-page-loader>';

/**
 * Versión del paquete en la barra lateral («Documentación · v1.0.0») y en la cabecera de la guía
 * («SAMI Components · v1.0.0»). Los generadores la toman de package.json: al subir de versión no
 * se edita ninguna página a mano.
 */
export function stampVersion(html, version) {
  return version ? html.replace(/((?:Documentación|SAMI Components) · v)\d+\.\d+\.\d+(?:-[\w.]+)?/g, '$1' + version) : html;
}

/**
 * Aplica a una página la barra común: secciones (`current` marcada), el ancho de la barra lateral
 * (SIDEBAR_WIDTH), el buscador a la derecha (search-placement="end"), la carga de la página (PAGE_LOADER) y, en la guía, las acciones de
 * actionsHtml() y la versión del paquete (stampVersion). La usan los
 * generadores (gallery-snippets.js y docs-site.js) para que ninguna página la copie a mano.
 */
export function siteChrome(html, current = '', version = '') {
  return stampVersion(html, version)
    .replace(/<(nav|sami-nav-overflow) class="sami-docs-topnav"[\s\S]*?<\/\1>/, topnavHtml(current))
    .replace(/<sami-topbar slot="topbar"(?![^>]*search-placement)/, '<sami-topbar slot="topbar" search-placement="end"')
    // Ancho inicial de la barra lateral (#sami-docs-sidebar): uno solo para todo el sitio
    .replace(/(<sami-app-sidebar\b[^>]*id="sami-docs-sidebar"[^>]*?\swidth=")[^"]*"/, `$1${SIDEBAR_WIDTH}"`)
    .replace(/<div slot="actions" class="sami-docs-actions">[\s\S]*?<\/div>/, () => actionsHtml())
    // La carga de la página, primer hijo de <body> (una sola vez)
    .replace(/<sami-page-loader\b[^>]*><\/sami-page-loader>\s*/, '')
    .replace(/(<body\b[^>]*>)/, `$1\n  ${PAGE_LOADER}`);
}
