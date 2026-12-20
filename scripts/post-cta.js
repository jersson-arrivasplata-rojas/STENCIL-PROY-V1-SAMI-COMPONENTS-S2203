#!/usr/bin/env node
/**
 * Genera la imagen de cierre de cada post para Instagram: post/AAAA-MM-DD/NN/cta.jpg.
 *
 *   npm run post:cta                         # crea los cta.jpg que falten
 *   npm run post:cta -- --all                # los regenera todos
 *   npm run post:cta -- --ruta post/2026-12-15/02
 *   npm run post:cta -- --check              # solo verifica que cada post tenga su cta.jpg
 *
 * Por qué: en Instagram los enlaces del texto no son clicables. El publicador
 * (SE-SOCIAL-MEDIA-PUBLISHER) publica un carrusel [cover.jpg, cta.jpg] cuando existe cta.jpg:
 * la segunda imagen lleva a sami.jerssonarrivasplata.com y al enlace de la biografía.
 * LinkedIn y Facebook no la usan (allí el enlace del texto sí es clicable).
 *
 * Mismo tamaño que la portada (1080x1080: Instagram recorta todo el carrusel a la proporción
 * de la primera imagen), JPEG calidad 90, estilo de SAMI (Inter, acento #0652dd, isotipo
 * src/demo/img/sami-mark.svg). El único texto variable es el `titulo` de post.json.
 * Requiere puppeteer (devDependency) y acceso a Google Fonts (Inter).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SIZE = 1080;
const DOMAIN = 'sami.jerssonarrivasplata.com';
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const mark = fs.readFileSync(path.join(ROOT, 'src/demo/img/sami-mark.svg'), 'utf8').replace(/<title>.*?<\/title>/, '');

function page(titulo) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${SIZE}px;height:${SIZE}px}
body{font-family:Inter,sans-serif;color:#0f1728;background:linear-gradient(180deg,#f1f5fd 0%,#ffffff 60%);
  padding:68px 72px 64px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:20px;font-size:34px;font-weight:700}
.brand svg{width:56px;height:56px}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
.kicker{font-size:30px;color:#5d6779;font-weight:500;margin-bottom:22px}
h1{font-size:var(--t,64px);line-height:1.1;font-weight:800;letter-spacing:-.02em}
.card{margin-top:52px;background:#fff;border:2px solid #e3e8ef;border-radius:32px;padding:40px 44px;
  box-shadow:0 24px 60px rgba(6,82,221,.08)}
.card p{font-size:28px;color:#5d6779;margin-bottom:22px}
.row{display:flex;gap:20px;align-items:center}
.field{flex:1;display:flex;align-items:center;gap:18px;background:#f1f4f8;border-radius:18px;padding:24px 26px;
  font-size:31px;font-weight:600;color:#0652dd;white-space:nowrap}
.field svg{flex:none}
.go{background:#0652dd;color:#fff;font-size:30px;font-weight:700;border-radius:18px;padding:24px 30px;white-space:nowrap}
.foot{display:flex;justify-content:space-between;align-items:center;font-size:32px;white-space:nowrap}
.foot b{color:#0f1728;font-weight:700}
.foot span{color:#0652dd;font-weight:700}
</style></head><body>
<div class="brand">${mark}<span>SAMI Components</span></div>
<div class="main">
  <div class="kicker">Pruébalo y explora sus opciones</div>
  <h1>${escapeHtml(titulo)}</h1>
  <div class="card">
    <p>Más componentes, demos y documentación</p>
    <div class="row">
      <div class="field"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#5d6779" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>${DOMAIN}</div>
      <div class="go">Explorar →</div>
    </div>
  </div>
</div>
<div class="foot"><b>Enlace en la bio →</b><span>${DOMAIN}</span></div>
</body></html>`;
}

// Reduce el título hasta que todo quepa en el cuadrado; devuelve false si no cabe ni a 44px.
const FIT = `(() => {
  const main = document.querySelector('.main');
  for (let px = 64; px >= 44; px -= 2) {
    document.body.style.setProperty('--t', px + 'px');
    if (main.scrollHeight <= main.clientHeight + 1 && document.body.scrollHeight <= ${SIZE}) return true;
  }
  return false;
})()`;

async function main() {
  const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'post.json'), 'utf8'));
  const only = value('--ruta');
  const selected = posts.filter((p) => !only || p.ruta === only);
  if (only && !selected.length) throw new Error(`No existe la ruta ${only} en post.json`);
  const out = (p) => path.join(ROOT, p.ruta, 'cta.jpg');
  const todo = selected.filter((p) => flag('--all') || only || !fs.existsSync(out(p)));

  if (flag('--check')) {
    if (todo.length) {
      todo.forEach((p) => console.error(`ERROR: falta ${p.ruta}/cta.jpg`));
      console.error('Ejecuta npm run post:cta');
      process.exit(1);
    }
    console.log(`cta.jpg al día (${selected.length} posts)`);
    return;
  }

  const puppeteer = require('puppeteer');
  // Chrome completo o, si no está descargado, chrome-headless-shell (también lo instala puppeteer).
  const browser = await puppeteer.launch().catch(() => puppeteer.launch({ headless: 'shell' }));
  const errors = [];
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: SIZE, height: SIZE, deviceScaleFactor: 1 });
    for (const post of todo) {
      await tab.setContent(page(post.titulo), { waitUntil: 'load', timeout: 60000 });
      await tab.evaluate(() => document.fonts.ready);
      if (!(await tab.evaluate(() => document.fonts.check('800 40px Inter')))) {
        throw new Error('No cargó la fuente Inter (Google Fonts)');
      }
      if (!(await tab.evaluate(FIT))) {
        errors.push(`${post.ruta}: el título no cabe en la imagen`);
        continue;
      }
      fs.mkdirSync(path.dirname(out(post)), { recursive: true });
      await tab.screenshot({ path: out(post), type: 'jpeg', quality: 90 });
      console.log(`${post.ruta}/cta.jpg`);
    }
  } finally {
    await browser.close();
  }
  if (errors.length) {
    errors.forEach((e) => console.error('ERROR: ' + e));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
