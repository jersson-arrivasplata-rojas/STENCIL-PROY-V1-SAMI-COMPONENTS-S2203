#!/usr/bin/env node
/**
 * Genera la portada de cada post para Instagram y Facebook: post/AAAA-MM-DD/NN/portada.jpg.
 *
 *   npm run post:portada                                   # crea o actualiza las que cambiaron
 *   npm run post:portada -- --all                          # las regenera todas (cada post conserva su formato)
 *   npm run post:portada -- --ruta post/2026-12-15/02      # solo ese post
 *   npm run post:portada -- --ruta post/2026-12-15/02 --formato movil   # cambia su formato
 *   npm run post:portada -- --check                        # solo verifica que estén al día
 *   npm run post:portada -- --formatos                     # lista los formatos
 *
 * Por qué: las portadas de los posts seguidos eran casi iguales y en el perfil no se
 * distinguían. Cada post recibe uno de los 12 formatos de FORMATS (mismo design system de SAMI:
 * Inter, acento #0652dd, tokens claro y oscuro, isotipo src/demo/img/sami-mark.svg).
 * Rotación: cada post nuevo recibe el formato que hace más tiempo que no se usa (en orden de
 * fecha) entre los que le sirven y en los que todo cabe. El formato se guarda en
 * post/portadas.json y no cambia al regenerar; --formato lo cambia a mano.
 *
 * Contrato con el publicador (SE-SOCIAL-MEDIA-PUBLISHER): <ruta>/portada.jpg, JPEG 1080x1080.
 * Instagram publica [portada.jpg, cta.jpg] y Facebook portada.jpg; sin portada.jpg usan
 * cover.jpg / cover.png como antes. LinkedIn sigue con cover.png.
 *
 * Entradas de cada post (en su carpeta, junto a cover.png):
 *   demo.png      obligatoria: el componente en acción, sin fondo de página (la misma pieza que
 *                 muestra cover.png). Sin demo.png el post no tiene portada.jpg (aviso).
 *   portada.json  opcional, piezas literales de cover.png:
 *                 { "gancho": titular, "acento": parte del gancho en azul,
 *                   "tag": "sami-…", "nota": línea pequeña del pie }
 *                 Sin él: gancho = titulo de post.json, tag a partir de la url, sin acento ni nota.
 * Del post.json se usan además la primera pregunta de `descripcion`, los `temas` y la `url`.
 * El formato «Móvil» captura la página de `url` con un viewport de 390 px (requiere red).
 *
 * Requiere puppeteer (devDependency) y acceso a Google Fonts (Inter y JetBrains Mono).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SIZE = 1080;
const DESIGN_VERSION = '1'; // súbelo al cambiar el diseño: regenera todas las portadas
const INDEX = path.join(ROOT, 'post/portadas.json');
const MIN_SCALE = 0.6; // el titular no baja de este factor: el formato no sirve y se prueba el siguiente
const MIN_DEMO = 280; // alto mínimo (px) del hueco de la demo
const DOMAIN = 'sami.jerssonarrivasplata.com';
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);

const esc = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mark = fs.readFileSync(path.join(ROOT, 'src/demo/img/sami-mark.svg'), 'utf8').replace(/<title>.*?<\/title>/, '');
const sha = (data) => crypto.createHash('sha256').update(data).digest('hex').slice(0, 16);
const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

/** Piezas de la portada: literales de portada.json y post.json. */
function pieces(post) {
  const dir = path.join(ROOT, post.ruta);
  const extra = readJson(path.join(dir, 'portada.json')) || {};
  const fromUrl = /componente-([a-z0-9-]+)\.html/.exec(post.url || '');
  const gancho = extra.gancho || post.titulo;
  const acento = extra.acento && gancho.includes(extra.acento) ? extra.acento : '';
  const first = (post.descripcion || '').trim().split(/\n\s*\n/)[0];
  const question = /^¿[^?]{10,170}\?/.exec(first);
  const demo = path.join(dir, 'demo.png');
  return {
    gancho,
    acento,
    tag: extra.tag || (fromUrl ? `sami-${fromUrl[1]}` : ''),
    nota: extra.nota || '',
    pregunta: question ? question[0] : '',
    temas: (post.temas || []).filter((t) => t !== 'SAMI').slice(0, 4),
    path: (post.url || '').replace(/^https?:\/\//, ''),
    url: post.url,
    demo: fs.existsSync(demo) ? fs.readFileSync(demo) : null,
  };
}

const dataUri = (png) => `data:image/png;base64,${png.toString('base64')}`;
const headline = (x) => {
  const g = esc(x.gancho);
  return x.acento ? g.replace(esc(x.acento), `<em>${esc(x.acento)}</em>`) : g;
};
const brand = (cls = '') => `<div class="brand ${cls}">${mark}<span>SAMI Components</span></div>`;
const foot = (nota) => `<div class="foot"><span>${esc(nota)}</span><b>${DOMAIN}</b></div>`;
const demo = (x) => `<div class="mid"><img src="${dataUri(x.demo)}"></div>`;
const wordPx = (word, width, top) => Math.min(top, Math.floor(width / (0.62 * Math.max(word.length, 1))));

const BASE = `
*{box-sizing:border-box;margin:0;padding:0;font-variant-ligatures:none}
html,body{width:${SIZE}px;height:${SIZE}px;overflow:hidden}
body{font-family:Inter,sans-serif;color:#0f1728}
.brand{flex:none;display:flex;align-items:center;gap:18px;font-size:32px;font-weight:700}.brand svg{flex:none;width:54px;height:54px}
h1{flex:none;font-weight:800;letter-spacing:-.025em;line-height:1.08;font-size:calc(var(--s) * var(--h))}h1 em{font-style:normal;color:#0652dd}
.tag{flex:none;font-family:'JetBrains Mono',monospace;color:#5d6779}
.foot{flex:none;display:flex;justify-content:space-between;align-items:center;gap:24px;font-size:27px;color:#5d6779}
.foot b{color:#0652dd;font-weight:700;white-space:nowrap}
.mid{flex:1;min-height:0;position:relative}
.mid img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;border-radius:22px;box-shadow:0 26px 60px rgba(6,82,221,.14)}
.bleed{position:absolute;inset:0;overflow:hidden}
`;

// Formatos en orden de rotación: { clave, nombre, ¿le sirve al post?, html(x) -> [cuerpo, css] }.
const FORMATS = [
  {
    key: 'clasico', name: 'Clásico', ok: () => true,
    html: (x) => [`${brand()}<h1>${headline(x)}</h1><div class="tag">${esc(x.tag)}</div>${demo(x)}${foot(x.nota)}`,
      `body{background:linear-gradient(180deg,#f1f5fd,#fff 60%);padding:68px 72px 60px;display:flex;flex-direction:column}
h1{--h:80px;margin-top:64px;max-width:880px}.tag{font-size:30px;margin-top:14px;font-family:Inter}.mid{margin:40px 0}`],
  },
  {
    key: 'oscuro', name: 'Oscuro', ok: () => true,
    html: (x) => [`${brand()}<h1>${headline(x)}</h1><div class="tag">&lt;${esc(x.tag)}&gt;</div>${demo(x)}${foot(x.nota)}`,
      `body{background:#0a0e16;color:#e8ecf3;padding:68px 72px 60px;display:flex;flex-direction:column}
h1{--h:78px;margin-top:60px}h1 em{color:#6f9bff}.tag{font-size:28px;margin-top:16px;color:#97a1b3}.mid{margin:40px 0}
.mid img{box-shadow:0 0 0 2px #222c3d,0 30px 80px rgba(47,107,234,.35)}.foot{color:#97a1b3}.foot b{color:#6f9bff}`],
  },
  {
    key: 'demo', name: 'Demo protagonista', ok: () => true,
    html: (x) => [`<div class="hd">${brand()}<div class="tag">&lt;${esc(x.tag)}&gt;</div></div>
<img class="big" src="${dataUri(x.demo)}"><div class="bt"><h1>${headline(x)}</h1>${foot(x.nota)}</div>`,
      `body{background:#f5f7fa;padding:60px 64px 56px;display:flex;flex-direction:column;gap:34px}
.hd{flex:none;display:flex;justify-content:space-between;align-items:center;gap:24px}.hd .tag{font-size:26px;white-space:nowrap}
.big{flex:none;width:100%;border-radius:22px;box-shadow:0 26px 60px rgba(6,82,221,.14)}
.bt{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:24px}h1{--h:66px}`],
  },
  {
    key: 'dividido', name: 'Dividido', ok: () => true,
    html: (x) => [`<div class="l fit">${brand()}<div><div class="tag">${esc(x.tag)}</div><h1>${headline(x)}</h1></div><b class="dom">${DOMAIN}</b></div>
<div class="r"><img src="${dataUri(x.demo)}"></div>`,
      `body{display:flex}.l{width:440px;flex:none;background:#fff;padding:68px 36px 60px 64px;display:flex;flex-direction:column;justify-content:space-between;gap:30px}
.l .tag{font-size:24px;color:#0652dd;font-weight:600;text-transform:uppercase;letter-spacing:.06em;font-family:Inter}
h1{--h:52px;margin-top:20px}.dom{font-size:22px;color:#0652dd}.r{flex:1;background:#e8effc;position:relative;overflow:hidden}
.r img{position:absolute;left:40px;top:50%;transform:translateY(-50%);width:calc(100% - 24px);border-radius:22px;box-shadow:0 26px 60px rgba(6,82,221,.14)}`],
  },
  {
    key: 'acento', name: 'Acento', ok: () => true,
    html: (x) => [`${brand('w')}<h1>${esc(x.gancho)}</h1><div class="tag">${esc(x.tag)}</div>${demo(x)}${foot(x.nota)}`,
      `body{background:#0652dd;color:#fff;padding:68px 72px 60px;display:flex;flex-direction:column}
.w svg rect{fill:#fff}.w svg path{stroke:#0652dd}h1{--h:84px;margin-top:60px;color:#fff}.tag{font-size:30px;color:#cfdcff;margin-top:14px}
.mid{margin:40px 0}.mid img{box-shadow:0 30px 80px rgba(0,0,0,.3)}.foot,.foot b{color:#fff}`],
  },
  {
    key: 'navegador', name: 'Navegador', ok: (x) => Boolean(x.path),
    html: (x) => [`${brand()}<h1>${headline(x)}</h1><div class="win"><div class="bar"><i></i><i></i><i></i><span>${esc(x.path)}</span></div>
<div class="mid"><img src="${dataUri(x.demo)}"></div></div>`,
      `body{background:#f5f7fa;padding:68px 72px 64px;display:flex;flex-direction:column}h1{--h:70px;margin:50px 0 44px}
.win{flex:1;min-height:0;background:#fff;border:2px solid #e3e8ef;border-radius:24px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 26px 60px rgba(15,23,40,.12)}
.bar{flex:none;display:flex;gap:10px;align-items:center;padding:18px 22px;border-bottom:2px solid #e3e8ef;background:#f1f4f8}
.bar i{width:16px;height:16px;border-radius:50%;background:#c9d1dd}
.bar span{margin-left:16px;flex:1;background:#fff;border:2px solid #e3e8ef;border-radius:12px;padding:8px 16px;font-size:21px;color:#5d6779;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mid{margin:28px}.mid img{box-shadow:none;border-radius:16px}`],
  },
  {
    key: 'codigo', name: 'Código + demo', ok: (x) => Boolean(x.tag),
    html: (x) => [`${brand()}<h1>${headline(x)}</h1><pre><span class="c">&lt;!-- Web Component --&gt;</span>
&lt;<b>${esc(x.tag)}</b>&gt;&lt;/<b>${esc(x.tag)}</b>&gt;</pre>${demo(x)}${foot(x.nota)}`,
      `body{background:#fff;padding:68px 72px 60px;display:flex;flex-direction:column;gap:34px}h1{--h:72px;margin-top:20px}
pre{flex:none;background:#0f1728;color:#e8ecf3;border-radius:22px;padding:30px 34px;font-family:'JetBrains Mono',monospace;font-size:28px;line-height:1.6;white-space:pre-wrap}
pre b{color:#8fb3ff;font-weight:600}pre .c{color:#97a1b3}`],
  },
  {
    key: 'movil', name: 'Móvil', ok: (x) => Boolean(x.movil),
    html: (x) => [`<div class="l fit">${brand()}<h1>${headline(x)}</h1><div class="tag">&lt;${esc(x.tag)}&gt;</div><div class="n">${esc(x.nota)}</div>
<b class="dom">${DOMAIN}</b></div><div class="r"><div class="phone"><div class="notch"></div><div class="scr"><img src="${dataUri(x.movil)}"></div></div></div>`,
      `body{background:linear-gradient(160deg,#f1f5fd,#e3ebfb);display:flex}
.l{width:572px;flex:none;display:flex;flex-direction:column;padding:68px 30px 64px 72px}h1{--h:70px;margin-top:80px}.tag{font-size:26px;margin-top:18px}
.n{font-size:28px;color:#5d6779;margin-top:auto}.dom{flex:none;font-size:26px;color:#0652dd;margin-top:12px}
.r{flex:1;position:relative;overflow:hidden}
.phone{position:absolute;left:10px;top:108px;width:440px;height:1000px;background:#0f1728;border-radius:64px;padding:26px;box-shadow:0 40px 90px rgba(15,23,40,.3)}
.notch{position:absolute;top:26px;left:50%;transform:translateX(-50%);width:140px;height:30px;background:#0f1728;border-radius:0 0 18px 18px;z-index:2}
.scr{width:100%;height:100%;border-radius:42px;background:#f5f7fa;display:flex;align-items:flex-start;overflow:hidden}.scr img{width:100%}`],
  },
  {
    key: 'tipografico', name: 'Tipográfico', ok: (x) => Boolean(x.tag),
    html: (x) => {
      const word = x.tag.replace(/^sami-/, '');
      return [`<div class="bleed"><div class="giant" style="font-size:${wordPx(word, 1100, 280)}px">${esc(word)}</div></div>${brand()}
<div class="body fit"><div class="tag">${esc(x.tag)}</div><h1>${headline(x)}</h1><p>${esc(x.nota)}</p></div>${foot('')}`,
        `body{background:#fff;padding:68px 72px 60px;display:flex;flex-direction:column;position:relative}
.giant{position:absolute;left:-20px;bottom:100px;font-weight:800;color:#e9effc;letter-spacing:-.05em;white-space:nowrap;line-height:1}
.brand,.body,.foot{position:relative}.body{flex:1;min-height:0;display:flex;flex-direction:column;padding-top:90px}
.tag{font-size:28px;color:#0652dd}h1{--h:88px;margin-top:18px}p{font-size:34px;color:#5d6779;margin-top:28px}`];
    },
  },
  {
    key: 'pregunta', name: 'Pregunta', ok: (x) => Boolean(x.pregunta),
    html: (x) => [`${brand()}<div class="body fit"><div class="q">${esc(x.pregunta)}</div><div class="ans"><img src="${dataUri(x.demo)}">
<div><div class="tag">${esc(x.tag)}</div><h1>${headline(x)}</h1></div></div></div>${foot(x.nota)}`,
      `body{background:#f5f7fa;padding:68px 72px 60px;display:flex;flex-direction:column}
.body{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:50px}
.q{font-size:calc(var(--s) * 56px);font-weight:700;line-height:1.18;letter-spacing:-.02em;border-left:10px solid #0652dd;padding-left:36px}
.ans{display:flex;gap:34px;align-items:center}.ans img{flex:none;width:420px;border-radius:18px;box-shadow:0 26px 60px rgba(6,82,221,.14)}
.tag{font-size:22px}h1{--h:40px;margin-top:8px}`],
  },
  {
    key: 'puntos', name: 'Puntos', ok: () => true,
    html: (x) => [`${brand()}<h1>${headline(x)}</h1>${demo(x)}${foot(x.nota)}`,
      `body{background:#f5f7fa;background-image:radial-gradient(#c9d4e6 2.4px,transparent 2.6px);background-size:36px 36px;
padding:68px 72px 60px;display:flex;flex-direction:column}
h1{--h:78px;margin-top:60px;background:#f5f7fa;align-self:flex-start;padding-right:16px}.mid{margin:50px 30px}
.mid img{transform:rotate(-3deg);box-shadow:0 40px 80px rgba(6,82,221,.22)}.foot{background:#f5f7fa}`],
  },
  {
    key: 'chips', name: 'Chips', ok: (x) => x.temas.length >= 3,
    html: (x) => [`${brand()}<div class="chips">${x.temas.map((t) => `<span>${esc(t)}</span>`).join('')}</div><h1>${headline(x)}</h1>
${demo(x)}${foot(x.nota)}`,
      `body{background:#fff;padding:68px 72px 60px;display:flex;flex-direction:column}.chips{flex:none;display:flex;gap:12px;flex-wrap:wrap;margin-top:54px}
.chips span{background:#e8effc;color:#0546bb;border-radius:999px;padding:10px 22px;font-size:24px;font-weight:600}
.chips span:first-child{background:#0652dd;color:#fff}h1{--h:70px;margin-top:28px}.mid{margin:40px 0}`],
  },
];
const FORMAT = Object.fromEntries(FORMATS.map((f) => [f.key, f]));

function page(key, x) {
  const [body, css] = FORMAT[key].html(x);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=block">
<style>${BASE}${css}</style></head><body>${body}</body></html>`;
}

// Reduce el titular (--s) hasta que todo quepa y la demo tenga sitio; devuelve la escala o 0.
const FIT = `((min, minDemo) => {
  const boxes = [document.body, ...document.querySelectorAll('.fit')];
  const mid = document.querySelector('.mid');
  const over = () => boxes.some((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)
    || (mid && mid.clientHeight < minDemo);
  let s = 1;
  document.body.style.setProperty('--s', s);
  while (over() && s > min) {
    s = Math.round((s - 0.03) * 100) / 100;
    document.body.style.setProperty('--s', s);
  }
  return over() ? 0 : s;
})`;

/** Formatos en orden de preferencia: el que ya tiene; después el que hace más tiempo que no se usa. */
function rotation(ruta, posts, index) {
  const order = [...posts].sort((a, b) => `${a.fecha} ${a.ruta}`.localeCompare(`${b.fecha} ${b.ruta}`));
  const last = {};
  order.forEach((p, n) => {
    const key = index[p.ruta] && index[p.ruta].formato;
    if (key && p.ruta !== ruta) last[key] = n;
  });
  const keys = FORMATS.map((f) => f.key).sort((a, b) =>
    (last[a] ?? -1) - (last[b] ?? -1) || FORMATS.indexOf(FORMAT[a]) - FORMATS.indexOf(FORMAT[b]));
  const current = index[ruta] && index[ruta].formato;
  return FORMAT[current] ? [current, ...keys.filter((k) => k !== current)] : keys;
}

function fingerprint(x, key) {
  const { demo: png, ...text } = x;
  return sha(JSON.stringify([DESIGN_VERSION, key, text, png ? sha(png) : null]));
}

async function main() {
  if (flag('--formatos')) {
    FORMATS.forEach((f) => console.log(`${f.key.padEnd(12)} ${f.name}`));
    return;
  }
  const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'post.json'), 'utf8'));
  const index = readJson(INDEX) || {};
  const only = value('--ruta');
  const forced = value('--formato');
  if (forced && (!only || !FORMAT[forced])) {
    throw new Error(`--formato necesita --ruta y una de estas claves: ${Object.keys(FORMAT).join(', ')}`);
  }
  const selected = posts.filter((p) => !only || p.ruta === only);
  if (only && !selected.length) throw new Error(`No existe la ruta ${only} en post.json`);
  const out = (p) => path.join(ROOT, p.ruta, 'portada.jpg');
  const items = selected.map((p) => ({ post: p, x: pieces(p) }));
  items.filter(({ x }) => !x.demo).forEach(({ post }) =>
    console.warn(`AVISO: ${post.ruta} sin demo.png: Instagram y Facebook usan cover.jpg / cover.png`));
  const todo = items
    .filter(({ post, x }) => {
      const entry = index[post.ruta];
      return x.demo && (flag('--all') || forced || !entry || !FORMAT[entry.formato]
        || entry.hash !== fingerprint(x, entry.formato) || !fs.existsSync(out(post)));
    })
    .sort((a, b) => `${a.post.fecha} ${a.post.ruta}`.localeCompare(`${b.post.fecha} ${b.post.ruta}`));

  if (flag('--check')) {
    if (todo.length) {
      todo.forEach(({ post }) => console.error(`ERROR: portada ausente o desactualizada: ${post.ruta}`));
      console.error('Ejecuta npm run post:portada');
      process.exit(1);
    }
    console.log(`portada.jpg al día (${items.filter(({ x }) => x.demo).length} posts)`);
    return;
  }

  const puppeteer = require('puppeteer');
  // Chrome completo o, si no está descargado, chrome-headless-shell (también lo instala puppeteer).
  const browser = await puppeteer.launch().catch(() => puppeteer.launch({ headless: 'shell' }));
  const errors = [];
  try {
    const tab = await browser.newPage();
    await tab.setViewport({ width: SIZE, height: SIZE, deviceScaleFactor: 1 });
    const mobile = async (url) => {
      const phone = await browser.newPage();
      try {
        await phone.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
        await phone.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise((resolve) => setTimeout(resolve, 800));
        return Buffer.from(await phone.screenshot({ type: 'png' }));
      } catch (error) {
        console.warn(`AVISO: no se pudo capturar ${url} en móvil (${error.message}); se omite el formato Móvil`);
        return null;
      } finally {
        await phone.close();
      }
    };
    for (const { post, x } of todo) {
      let chosen = null;
      for (const key of forced ? [forced] : rotation(post.ruta, posts, index)) {
        if (key === 'movil' && x.movil === undefined) x.movil = post.url ? await mobile(post.url) : null;
        if (!FORMAT[key].ok(x)) continue;
        await tab.setContent(page(key, x), { waitUntil: 'load', timeout: 60000 });
        await tab.evaluate(() => Promise.all([document.fonts.load('800 40px Inter'), document.fonts.load('40px "JetBrains Mono"')]));
        await tab.evaluate(() => document.fonts.ready);
        if (!(await tab.evaluate(() => document.fonts.check('800 40px Inter') && document.fonts.check('40px "JetBrains Mono"')))) {
          throw new Error('No cargaron las fuentes (Google Fonts)');
        }
        if (await tab.evaluate(`${FIT}(${MIN_SCALE}, ${MIN_DEMO})`)) {
          chosen = key;
          break;
        }
      }
      if (!chosen) {
        errors.push(`${post.ruta}: ${forced ? `el formato ${forced} no le sirve` : 'no cabe en ningún formato'}`);
        continue;
      }
      await tab.screenshot({ path: out(post), type: 'jpeg', quality: 90 });
      delete x.movil; // la captura no forma parte de la huella: cambia con cada despliegue del sitio
      index[post.ruta] = { formato: chosen, hash: fingerprint(x, chosen) };
      console.log(`${post.ruta}/portada.jpg: ${chosen}`);
    }
  } finally {
    await browser.close();
  }
  const rutas = new Set(posts.map((p) => p.ruta));
  const sorted = Object.fromEntries(Object.keys(index).filter((r) => rutas.has(r)).sort().map((r) => [r, index[r]]));
  fs.writeFileSync(INDEX, JSON.stringify(sorted, null, 1) + '\n');
  if (errors.length) {
    errors.forEach((e) => console.error('ERROR: ' + e));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
