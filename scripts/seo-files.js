#!/usr/bin/env node
/**
 * Genera www/sitemap.xml (URLs absolutas, con alternativas por idioma) y añade
 * la línea «Sitemap:» a www/robots.txt. Ejecútalo tras `npm run build`:
 *
 *   node scripts/seo-files.js --site https://sami.tu-dominio.com
 *   SITE_URL=https://sami.tu-dominio.com node scripts/seo-files.js
 *   node scripts/seo-files.js          (usa «homepage» de package.json)
 */
const fs = require('fs');
const path = require('path');

const argIndex = process.argv.indexOf('--site');
const site = (
  (argIndex > 0 ? process.argv[argIndex + 1] : '') ||
  process.env.SITE_URL ||
  require('../package.json').homepage ||
  ''
).replace(/\/+$/, '');
if (!/^https:\/\/[^\s/]+/.test(site)) {
  console.error('Indica el dominio público con --site https://…, SITE_URL o «homepage» en package.json.');
  process.exit(1);
}
const WWW = path.join(__dirname, '..', 'www');
// Todas las páginas del sitio: la demo, la portada de la galería y cada página de la guía y de categoría
const demoPages = fs.existsSync(path.join(WWW, 'demo'))
  ? fs.readdirSync(path.join(WWW, 'demo')).filter(f => /\.html$/.test(f) && f !== 'index.html').sort()
  : [];
// dashboard.html y demo/index.html no entran: solo redirigen (a Ejemplos y a la Guía SAMI)
const PAGES = [{ loc: '/', priority: '1.0' }].concat(
  demoPages.map(f => ({ loc: '/demo/' + f, priority: f === 'components.html' || f === 'ejemplos.html' ? '0.9' : '0.8' })),
);
const LANGS = ['es', 'en', 'pt'];
const today = new Date().toISOString().slice(0, 10);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const urls = PAGES.map(p => {
  const base = site + p.loc;
  const alts = LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(base)}?lang=${l}" />`)
    .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(base)}" />`)
    .join('\n');
  return `  <url>\n    <loc>${esc(base)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority}</priority>\n${alts}\n  </url>`;
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(WWW, 'sitemap.xml'), xml);

const robotsPath = path.join(WWW, 'robots.txt');
let robots = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : 'User-agent: *\nAllow: /\n';
robots = robots.replace(/^Sitemap:.*\n?/gm, '').trimEnd() + `\n\nSitemap: ${site}/sitemap.xml\n`;
fs.writeFileSync(robotsPath, robots);
// URLs absolutas en canonical, hreflang, og:url, og:image y twitter:image: los
// buscadores y las redes sociales ignoran o malinterpretan las relativas.
PAGES.forEach(p => {
  const file = path.join(WWW, p.loc === '/' ? 'index.html' : p.loc.replace(/^\//, ''));
  if (!fs.existsSync(file)) return;
  const pageUrl = new URL(p.loc, site + '/');
  const abs = href => new URL(href, pageUrl).href;
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/(<link\b[^>]*\brel="(?:canonical|alternate)"[^>]*\bhref=")([^"]*)(")/g, (m, a, href, b) => a + esc(abs(href.replace(/&amp;/g, '&'))) + b);
  html = html.replace(/(<meta\b[^>]*\b(?:property|name)="(?:og:image|twitter:image)"[^>]*\bcontent=")([^"]*)(")/g, (m, a, href, b) => a + esc(abs(href)) + b);
  // JSON-LD: url, item, logo e image también absolutas (lo piden Google y los buscadores con IA)
  html = html.replace(/(<script type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, json, b) =>
    a + json.replace(/("(?:url|item|logo|image|@id)":\s*")([^"]+)(")/g, (mm, x, href, y) => (/^(https?:|mailto:|data:)/.test(href) ? mm : x + abs(href) + y)) + b,
  );
  if (/property="og:url"/.test(html)) {
    html = html.replace(/(<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent=")([^"]*)(")/, (m, a, href, b) => a + esc(abs(href || './')) + b);
  } else {
    html = html.replace(/(<meta\b[^>]*\bproperty="og:type"[^>]*>)/, `$1\n  <meta property="og:url" content="${esc(pageUrl.href)}" />`);
  }
  fs.writeFileSync(file, html);
});

console.log(`sitemap.xml, robots.txt y URLs absolutas listos para ${site}`);
