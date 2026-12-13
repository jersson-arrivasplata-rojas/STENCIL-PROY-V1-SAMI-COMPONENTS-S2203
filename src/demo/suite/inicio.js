/*
  Portada de Ejemplos (demo/ejemplos.html#/inicio): SAMI Suite y todo lo demás que se puede ver
  hecho con SAMI. Las áreas salen del menú (NAV y NAV_KINDS en registry.js) y lo que vive fuera
  del panel (apps, plantillas por sector y composiciones de la galería) de catalog.js, que genera
  scripts/docs-site.js. Así el menú, esta portada y la versión sin JavaScript cuentan lo mismo.
  Datos ficticios (Norte Labs S.A.C.).
*/
import { esc, header, stats } from '../kit.js';
import { EXAMPLE_APPS, EXAMPLE_SECTORS, GALLERY_COMPOSITIONS } from './catalog.js';

/** Enlaces (hojas) de un elemento del menú, en orden. */
function leaves(it) {
  if (it.children && it.children.length) return it.children.reduce((all, c) => all.concat(leaves(c)), []);
  return it.href ? [it] : [];
}

/** Pantallas de un grupo del menú: rutas de la suite (#/…), sin la portada. */
const screensOf = g => g.items.reduce((all, it) => all.concat(leaves(it)), []).filter(l => l.href.indexOf('#/') === 0 && l.href !== '#/inicio');

/** Icono en un recuadro de acento (cabecera de las tarjetas de la portada). */
const tile = icon =>
  `<span class="sami-d-inline-flex sami-items-center sami-justify-center sami-rounded-lg sami-bg-accent-soft sami-text-accent" style="inline-size: 40px; block-size: 40px; flex: none" aria-hidden="true"><sami-icon name="${esc(icon || 'layout-grid')}" size="20"></sami-icon></span>`;

/**
 * Fábrica de las tarjetas de la portada: icono, título enlazado (toda la tarjeta es el enlace),
 * una línea con la cifra, descripción y, si hay, accesos directos. Áreas, apps, plantillas y
 * composiciones usan la misma pieza.
 */
function card({ icon, title, href, count, unit, desc, links = [], more }) {
  const meta = count != null ? `<p class="sami-m-0 sami-fs-sm sami-text-muted"><span>${esc(count)}</span> <span>${esc(unit)}</span></p>` : '';
  const list = links.length
    ? `<ul class="sami-m-0 sami-p-0 sami-hstack sami-flex-wrap sami-gap-2" style="list-style: none; position: relative; z-index: 1">
      ${links.map(l => `<li><sami-button size="sm" variant="ghost" href="${esc(l.href)}" label="${esc(l.label)}"></sami-button></li>`).join('')}
      ${more ? `<li><sami-button size="sm" variant="ghost" icon="arrow-right" href="${esc(more.href)}" label="${esc(more.label)}"></sami-button></li>` : ''}
    </ul>`
    : '';
  return `<section class="sami-panel sami-panel--interactive sami-vstack sami-gap-3" aria-label="${esc(title)}">
    <div class="sami-hstack sami-gap-3 sami-items-center">
      ${tile(icon)}
      <div class="sami-min-w-0">
        <h3 class="sami-panel__title sami-m-0"><a class="sami-stretched-link" href="${esc(href)}">${esc(title)}</a></h3>
        ${meta}
      </div>
    </div>
    ${desc ? `<p class="sami-m-0 sami-text-muted">${esc(desc)}</p>` : ''}
    ${list}
  </section>`;
}

/** Un área del menú: sus primeras pantallas como accesos directos. */
function areaCard(g) {
  const links = screensOf(g);
  const first = links[0];
  return card({
    icon: g.icon,
    title: g.heading,
    href: first ? first.href : '#/inicio',
    count: links.length,
    unit: 'pantallas',
    desc: g.desc,
    links: links.slice(0, 4).map(l => ({ href: l.href, label: l.label })),
  });
}

/** Composiciones de una categoría de la galería: las primeras y un enlace a todas. */
function compositionCard(c) {
  return card({
    icon: c.icon,
    title: c.title,
    href: c.href,
    count: c.items.length,
    unit: 'composiciones',
    links: c.items.slice(0, 3).map(i => ({ href: i.href, label: i.title })),
    more: c.items.length > 3 ? { href: c.href, label: 'Ver todas' } : null,
  });
}

/** Sección de la portada: título, entradilla y rejilla de tarjetas. */
function block(id, title, desc, cards) {
  if (!cards.length) return '';
  return `<section class="sami-mt-10" aria-labelledby="${id}">
      <h2 id="${id}" class="sami-m-0">${esc(title)}</h2>
      <p class="sami-text-muted sami-mt-1 sami-mb-4">${esc(desc)}</p>
      <div class="sami-grid-auto" style="--sami-min: min(100%, 280px)">${cards.join('')}</div>
    </section>`;
}

/** Portada. Recibe el menú (NAV y NAV_KINDS) de registry.js, así no hay import circular. */
export function homePage(NAV, NAV_KINDS) {
  const count = NAV.reduce((n, g) => n + screensOf(g).length, 0);
  const areas = NAV.filter(g => g.kind === 'suite').length;
  const sectors = NAV.filter(g => g.kind === 'sector').length;
  const compositions = GALLERY_COMPOSITIONS.reduce((n, c) => n + c.items.length, 0);
  const suite = NAV_KINDS.map(k => block('inicio-' + k.kind, k.title, k.desc, NAV.filter(g => g.kind === k.kind).map(areaCard))).join('');
  const outside = EXAMPLE_APPS.map(a => card({ icon: a.icon, title: a.title, href: a.href, desc: a.desc })).concat(
    EXAMPLE_SECTORS.map(s => card({ icon: s.icon, title: s.title, href: s.href, count: s.count, unit: 'ejemplos', desc: s.desc })),
  );
  return {
    html:
      header(
        'Ejemplos',
        'SAMI Suite: un dashboard de gestión con más de cien pantallas, hecho solo con componentes SAMI. Además, una app móvil, un sitio web, plantillas por sector y las composiciones de la galería. Elige un área o abre cualquier pantalla desde el menú.',
        `<sami-button icon="bar-chart" href="#/informes" label="Ver informes"></sami-button><sami-button variant="primary" icon="rocket" href="components.html#sami-docs-install" label="Instalar SAMI"></sami-button>`,
      ) +
      `<sami-alert tone="info" icon="info" heading="Todo es de ejemplo">Empresas, personas, RUC y montos son ficticios. Cada pantalla trae al final «Cómo implementar esta página» con su HTML, y el botón de capas de la barra superior lista los componentes que usa, con enlace a su documentación.</sami-alert>` +
      `<div class="sami-mt-6">${stats([
        { label: 'Pantallas', value: String(count) },
        { label: 'Áreas del negocio', value: String(areas) },
        { label: 'Apps por sector', value: String(sectors) },
        { label: 'Composiciones de la galería', value: String(compositions) },
      ])}</div>` +
      suite +
      block('inicio-fuera', 'Fuera del panel', 'Una app móvil y un sitio web completos, y plantillas de otros rubros con su código para copiar.', outside) +
      block(
        'inicio-composiciones',
        'Composiciones de la galería',
        'Tarjetas que combinan varios componentes (formularios, cabeceras, tarjetas de producto…), por categoría. Cada una tiene su código para copiar.',
        GALLERY_COMPOSITIONS.map(compositionCard),
      ) +
      `<section class="sami-panel sami-mt-10 sami-hstack sami-flex-wrap sami-gap-4 sami-items-center sami-justify-between">
        <div class="sami-min-w-0">
          <h2 class="sami-m-0 sami-fs-lg">${esc('¿Lo quieres en tu proyecto?')}</h2>
          <p class="sami-m-0 sami-text-muted">${esc('Instala SAMI y copia el HTML de la pantalla que necesites: cada una lo trae al final, con los componentes que usa.')}</p>
        </div>
        <div class="sami-hstack sami-flex-wrap sami-gap-2">
          <sami-button icon="book-open" href="components.html" label="Guía SAMI"></sami-button>
          <sami-button icon="layout-grid" href="componentes.html" label="Todos los componentes"></sami-button>
        </div>
      </section>`,
    // Solo enlaces: no necesita comportamiento
    init() {},
  };
}
