/**
 * SEO de la demo: al cambiar de ruta o de idioma actualiza el título, la
 * descripción, Open Graph / Twitter, el idioma (og:locale) y la URL canónica.
 *
 * Las rutas con «#» no son páginas aparte para los buscadores: la canónica es
 * siempre la página base. Lo que sí indexan es el HTML inicial (título, meta,
 * JSON-LD y el <noscript>), y los buscadores que ejecutan JavaScript leen además
 * los valores que deja aquí cada ruta.
 */
import { demoLang } from './i18n.js';

const DEFAULTS = {
  es: 'SAMI Components: librería de Web Components accesible y en tres idiomas (español, inglés y portugués) para paneles, tiendas, reservas y formularios. Demo de SAMI Suite.',
  en: 'SAMI Components: an accessible Web Components library in three languages (Spanish, English and Portuguese) for dashboards, stores, bookings and forms. SAMI Suite demo.',
  pt: 'SAMI Components: biblioteca de Web Components acessível e em três idiomas (espanhol, inglês e português) para painéis, lojas, reservas e formulários. Demo do SAMI Suite.',
};
const OG_LOCALE = { es: 'es_ES', en: 'en_US', pt: 'pt_BR' };

/** Crea o actualiza <meta name|property="key" content>. */
function meta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Texto plano corto para una meta descripción (máx. ~160 caracteres). */
function clip(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > 160 ? `${t.slice(0, 157).replace(/\s+\S*$/, '')}…` : t;
}

/**
 * @param {{ title?: string, description?: string|null, href?: string }} page
 */
export function applySeo(page = {}) {
  const lang = demoLang();
  const title = page.title ? `${page.title} · SAMI` : document.title;
  const description = clip(page.description || DEFAULTS[lang] || DEFAULTS.es);
  document.title = title;
  meta('name', 'description', description);
  meta('property', 'og:title', title);
  meta('property', 'og:description', description);
  meta('property', 'og:locale', OG_LOCALE[lang] || OG_LOCALE.es);
  meta('name', 'twitter:title', title);
  meta('name', 'twitter:description', description);
  // URL compartible con la ruta (para redes sociales); la canónica sigue siendo la base
  const url = location.href.split('#')[0] + (page.href && page.href.indexOf('#/') === 0 ? page.href : '');
  meta('property', 'og:url', url);
}
