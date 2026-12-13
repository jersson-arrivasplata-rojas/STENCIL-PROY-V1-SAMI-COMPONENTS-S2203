/*
  Barra de secciones del sitio (documentación y Ejemplos): un sami-nav-overflow.

  El componente mide el espacio y deja a la vista las pestañas que caben; el resto va a su menú
  «Más» (la sección actual siempre queda a la vista). Aquí solo se traducen las etiquetas y se
  marca la sección actual. Por debajo de 900px la barra se oculta y las secciones van al menú
  lateral (site.css).
*/
import { topnavItems } from './site.js';
import { tr } from './i18n.js';

/** Traduce las secciones y marca la actual. Se vuelve a llamar al cambiar de idioma. */
export function paintTopnav(section, nav = document.querySelector('sami-nav-overflow.sami-docs-topnav')) {
  if (!nav) return;
  nav.items = topnavItems('', tr);
  nav.value = section;
  nav.setAttribute('label', tr('Secciones del sitio'));
}
