/**
 * Portada del sitio (index.html): idioma y SEO. En pantallas estrechas, las secciones
 * del sitio se ven en las tarjetas «Explora la documentación».
 */
import { autoTranslate, translateDom, tr } from './i18n.js';
import { applySeo } from './seo.js';

const meta = document.querySelector('meta[name="description"]');
const desc = meta ? meta.getAttribute('content') : '';
const seo = () => {
  document.title = tr('SAMI Components · Web Components accesibles en tres idiomas');
  applySeo({ description: tr(desc) });
};
autoTranslate(document.body);
seo();
const lang = document.getElementById('sami-gallery-lang');
if (lang)
  lang.addEventListener('samiChange', () => {
    translateDom(document.body);
    seo();
  });
