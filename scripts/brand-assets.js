#!/usr/bin/env node
/**
 * Icono de SAMI: una S de un solo trazo con un punto y su anillo, sobre el bloque azul.
 * La geometría es la del diseño aprobado (sami-icono.svg, rejilla de 80): un solo icono
 * para todo, y de él salen todos los archivos de marca de src/demo/img y src:
 *
 *   SVG  sami-mark.svg               el icono (favicon, barra lateral, cargador, portada, app)
 *        sami-symbol.svg             solo el símbolo, en color, sobre fondos claros
 *        sami-symbol-negative.svg    solo el símbolo, en negativo, sobre fondos oscuros
 *        sami-symbol-mono.svg        solo el símbolo, a una tinta
 *   PNG  sami-mark-180.png           iPhone / iPad (apple-touch-icon, sin transparencia)
 *        sami-mark-192.png, -512     Android / PWA («any»)
 *        sami-mark-maskable-512.png  Android / PWA («maskable», a sangre con zona segura)
 *        sami-og.png                 redes sociales y repositorio (1200 × 630)
 *   ICO  src/favicon.ico             16, 32 y 48 px para navegadores sin favicon SVG
 *
 *   npm run brand        (usa Chrome del sistema o CHROME=ruta\chrome.exe)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const IMG = path.join(ROOT, 'src', 'demo', 'img');

// Colores: los del icono, que son tokens del sistema (src/global/tokens.scss)
const C = {
  ink: '#0f1728', //        --sami-ink
  accent: '#0652dd', //     --sami-accent (el bloque)
  rail: '#0b1631', //       --sami-rail-bg
  railInk: '#e6ebf5', //    --sami-rail-ink
  dot: '#8fb3ff', //        --sami-rail-accent (el punto y su anillo)
  white: '#ffffff',
};

/* ---------- Geometría del icono (rejilla de 80) ---------- */
const S_PATH = 'M41 24H33A8 8 0 0 0 33 40H47A8 8 0 0 1 47 56H22';
const SHIFT = 'translate(-3 0)'; // el símbolo, centrado ópticamente en el bloque

/** El símbolo: color de la S y del punto con su anillo. */
const symbol = (s, dot) =>
  `<g transform="${SHIFT}"><path d="${S_PATH}" fill="none" stroke="${s}" stroke-width="8" stroke-linecap="round"/>` +
  `<circle cx="58.5" cy="24" r="5" fill="${dot}"/><circle cx="58.5" cy="24" r="8.8" fill="none" stroke="${dot}" stroke-width="2"/></g>`;

const svg = (size, body, viewBox = '0 0 80 80') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}"><title>SAMI</title>${body}</svg>\n`;
// El símbolo sin bloque ocupa x 15–65.3, y 14.2–60: un cuadrado de 58 a su alrededor, con aire
const SYMBOL_BOX = '11.15 8.1 58 58';

/** El icono: bloque redondeado (rx 20) o a sangre; `scale` encoge el símbolo hacia el centro (zona segura). */
function icon({ bleed = false, scale = 1 } = {}) {
  const bg = `<rect width="80" height="80"${bleed ? '' : ' rx="20"'} fill="${C.accent}"/>`;
  const sym = symbol(C.white, C.dot);
  return bg + (scale === 1 ? sym : `<g transform="translate(40 40) scale(${scale}) translate(-40 -40)">${sym}</g>`);
}

const ICON = svg(512, icon());
const FILES = {
  'sami-mark.svg': ICON,
  'sami-symbol.svg': svg(512, symbol(C.ink, C.accent), SYMBOL_BOX),
  'sami-symbol-negative.svg': svg(512, symbol(C.railInk, C.dot), SYMBOL_BOX),
  'sami-symbol-mono.svg': svg(512, symbol(C.ink, C.ink), SYMBOL_BOX),
};

/** Tarjeta para redes (1200 × 630): el icono y el titular sobre la barra oscura. */
const OG = `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden}
  body{box-sizing:border-box;padding:88px 96px;display:flex;flex-direction:column;justify-content:space-between;
    font-family:"Inter","Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;color:#fff;
    background:radial-gradient(900px 500px at 100% 0%,rgba(6,82,221,.45),transparent 60%),${C.rail}}
  .top{display:flex;align-items:center;gap:24px}
  .top b{font-size:44px;letter-spacing:-.02em}
  h1{margin:0;font-size:66px;line-height:1.1;letter-spacing:-.025em;font-weight:700;max-width:960px}
  p{margin:22px 0 0;font:500 28px/1.3 ui-monospace,"Cascadia Code",Consolas,monospace;color:${C.dot}}
</style><div class="top">${svg(96, icon())}<b>sami</b></div>
<div><h1>Interfaces accesibles, en tres idiomas, con Web Components</h1><p>sami.jerssonarrivasplata.com</p></div>`;

/** ICO con imágenes PNG dentro (válido en todos los navegadores y en Windows Vista o posterior). */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2);
    head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head].concat(pngs.map(p => p.data)));
}

function chromePath() {
  if (process.env.CHROME) return process.env.CHROME;
  const guesses = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  return guesses.find(g => fs.existsSync(g)); // si no hay, puppeteer usa el suyo
}

async function run() {
  for (const [name, content] of Object.entries(FILES)) fs.writeFileSync(path.join(IMG, name), content);

  const puppeteer = require('puppeteer');
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new' });
  const page = await browser.newPage();
  /** Pinta un SVG a PNG del tamaño indicado (fondo transparente si el SVG lo deja ver). */
  const png = async (markup, size) => {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`);
    return page.screenshot({ type: 'png', omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  };

  const out = {
    // iOS redondea las esquinas él mismo y no admite transparencia: a sangre
    'sami-mark-180.png': await png(svg(180, icon({ bleed: true })), 180),
    'sami-mark-192.png': await png(ICON, 192),
    'sami-mark-512.png': await png(ICON, 512),
    // Android recorta con su máscara (hasta un círculo del 80 %): a sangre y el símbolo más pequeño
    'sami-mark-maskable-512.png': await png(svg(512, icon({ bleed: true, scale: 0.8 })), 512),
  };
  for (const [name, data] of Object.entries(out)) fs.writeFileSync(path.join(IMG, name), data);

  // Una a una: comparten la misma pestaña
  const sizes = [];
  for (const size of [16, 32, 48]) sizes.push({ size, data: await png(ICON, size) });
  fs.writeFileSync(path.join(ROOT, 'src', 'favicon.ico'), ico(sizes));

  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(OG);
  fs.writeFileSync(path.join(IMG, 'sami-og.png'), await page.screenshot({ type: 'png' }));

  await browser.close();
  console.log('Marca SAMI: ' + (Object.keys(FILES).length + Object.keys(out).length + 2) + ' archivos (src/demo/img y src/favicon.ico).');
}

module.exports = { FILES, symbol, icon, svg, C };
if (require.main === module) run().catch(e => { console.error(e); process.exit(1); });
