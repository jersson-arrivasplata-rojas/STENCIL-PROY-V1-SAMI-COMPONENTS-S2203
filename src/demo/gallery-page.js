/**
 * Arranque común de las páginas de la galería (components*.html): idioma, SEO y
 * navegación. Cada página tiene solo un grupo de la guía o una categoría, así el
 * navegador carga y pinta una parte pequeña de la librería cada vez.
 */
import { autoTranslate, translateDom, tr } from './i18n.js';
import { applySeo } from './seo.js';
import { initDocs, redirectLegacyHash } from './docs.js';
import { enterSolo } from './docs-phone.js';

// Dentro del teléfono de una tarjeta (?solo=<id>&vista=movil): solo esa tarjeta
enterSolo();

// Enlace antiguo a una sección que ahora vive en otra página (components.html#sami-docs-icons…)
if (!redirectLegacyHash()) {
  const title = document.body.getAttribute('data-page-title') || 'Componentes';
  const meta = document.querySelector('meta[name="description"]');
  const desc = meta ? meta.getAttribute('content') : '';
  const seo = () => applySeo({ title: tr(title), description: tr(desc) });
  autoTranslate(document.body);
  seo();
  initDocs();
  const lang = document.getElementById('sami-gallery-lang');
  if (lang)
    lang.addEventListener('samiChange', () => {
      translateDom(document.body);
      seo();
    });
}
