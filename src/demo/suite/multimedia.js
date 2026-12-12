/*
  Multimedia: sliders y carruseles, música, vídeo e imágenes de producto.
  Todo con componentes de SAMI. La música se sintetiza en el navegador (WAV),
  el vídeo es una lección animada propia (demo/media) y las fotos de producto
  son SVG generados aquí. Datos y marcas ficticios.
*/
import { esc, j, ok, info, fail, header, panel, cols, labeled, $in } from '../kit.js';
import { PRODUCTS, shots } from '../store.js';

const usd = v => new Intl.NumberFormat('es', { style: 'currency', currency: 'USD' }).format(v);
const svgData = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Foto de un salón: «antes» (móvil, apagada) y «después» (retocada). */
const room = edited =>
  svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 320 180"><defs><filter id="f"><feColorMatrix type="saturate" values="${edited ? 1.15 : 0.35}"/><feComponentTransfer><feFuncR type="linear" slope="${edited ? 1.05 : 0.78}" intercept="${edited ? 0.02 : 0.04}"/><feFuncG type="linear" slope="${edited ? 1.04 : 0.8}" intercept="${edited ? 0.02 : 0.05}"/><feFuncB type="linear" slope="${edited ? 1 : 0.9}" intercept="${edited ? 0 : 0.08}"/></feComponentTransfer></filter><linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#f3e3cf"/><stop offset="1" stop-color="#e9d2b5"/></linearGradient></defs><g filter="url(#f)"><rect width="320" height="180" fill="url(#w)"/><rect x="196" y="20" width="96" height="86" fill="#bfe3f5"/><rect x="196" y="20" width="96" height="86" fill="none" stroke="#fff" stroke-width="5"/><path d="M244 20v86M196 63h96" stroke="#fff" stroke-width="3"/><circle cx="270" cy="44" r="10" fill="#ffe08a"/><rect y="132" width="320" height="48" fill="#a8774f"/><rect x="40" y="96" width="118" height="44" rx="10" fill="#2f6bea"/><rect x="34" y="88" width="22" height="52" rx="8" fill="#2a5fd0"/><rect x="142" y="88" width="22" height="52" rx="8" fill="#2a5fd0"/><rect x="60" y="80" width="78" height="28" rx="8" fill="#3c78f0"/><rect x="74" y="88" width="20" height="16" rx="4" fill="#ffb35c"/><path d="M172 132l8-46h28l8 46" fill="#d9572a"/><rect x="186" y="58" width="4" height="30" fill="#5c4a3a"/><path d="M176 58h24l-6-14h-12z" fill="#ffe08a"/><ellipse cx="100" cy="160" rx="70" ry="9" fill="#d8c3a5"/><rect x="232" y="118" width="40" height="18" rx="3" fill="#5c4a3a"/><ellipse cx="252" cy="112" rx="9" ry="16" fill="#2e7d32"/></g>${
      edited ? '' : '<rect width="320" height="180" fill="#20304f" fill-opacity=".12"/>'
    }</svg>`,
  );

/* ============================================================== música */
const SR = 22050;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const WAVE = {
  sine: p => Math.sin(p),
  tri: p => (2 / Math.PI) * Math.asin(Math.sin(p)),
  soft: p => Math.tanh(2.4 * Math.sin(p)),
};
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
function tone(out, t0, len, midi, amp, wave, o = {}) {
  const a = o.attack != null ? o.attack : 0.01;
  const r = o.release != null ? o.release : 0.15;
  const decay = o.decay || 0;
  const f = mtof(midi);
  const w = WAVE[wave];
  const s0 = Math.floor(t0 * SR);
  const s1 = Math.min(out.length, Math.floor((t0 + len + r) * SR));
  const k = (2 * Math.PI * f) / SR;
  const vib = o.vibrato ? (2 * Math.PI * 5) / SR : 0;
  for (let i = Math.max(0, s0); i < s1; i++) {
    const n = i - s0;
    const t = n / SR;
    let env = t < a ? t / a : 1;
    if (decay) env *= Math.exp(-decay * t);
    if (t > len) env *= Math.max(0, 1 - (t - len) / r);
    out[i] += amp * env * w(k * n + (vib ? 0.004 * f * Math.sin(vib * n) * 0.05 : 0));
  }
}
function kick(out, t0, amp) {
  let ph = 0;
  const s0 = Math.floor(t0 * SR);
  for (let n = 0; n < SR * 0.35 && s0 + n < out.length; n++) {
    const t = n / SR;
    ph += (2 * Math.PI * (44 + 80 * Math.exp(-t * 28))) / SR;
    out[s0 + n] += amp * Math.exp(-t * 9) * Math.sin(ph);
  }
}
function noiseHit(out, t0, amp, len, rnd, bright) {
  const s0 = Math.floor(t0 * SR);
  let prev = 0;
  let lp = 0;
  for (let n = 0; n < SR * len && s0 + n < out.length; n++) {
    const x = rnd() * 2 - 1;
    const hp = x - prev;
    prev = x;
    lp += 0.25 * (x - lp);
    out[s0 + n] += amp * Math.exp(-(n / SR) * (bright ? 60 : 22)) * (bright ? hp : lp);
  }
}
function rain(out, amp, rnd) {
  let lp = 0;
  for (let i = 0; i < out.length; i++) {
    lp += 0.06 * (rnd() * 2 - 1 - lp);
    out[i] += amp * lp * (0.8 + 0.2 * Math.sin(i / (SR * 3)));
    if (rnd() < 0.00025) noiseHit(out, i / SR, amp * 2.5, 0.03, rnd, true);
  }
}

/** Sintetiza una pista y la devuelve como WAV (Blob). */
function synth(tr) {
  const DUR = 28;
  const out = new Float32Array(DUR * SR);
  const rnd = rng(tr.seed);
  const beat = 60 / tr.bpm;
  const bar = beat * 4;
  const bars = Math.ceil(DUR / bar);
  if (tr.rain) rain(out, 0.06, rnd);
  for (let b = 0; b < bars; b++) {
    const t = b * bar;
    const ch = tr.prog[b % tr.prog.length].map(x => tr.root + x);
    // Colchón (pad)
    ch.forEach(m => {
      tone(out, t, bar, m, tr.padAmp != null ? tr.padAmp : 0.045, 'sine', { attack: 0.4, release: 0.7 });
      tone(out, t, bar, m + 12, (tr.padAmp != null ? tr.padAmp : 0.045) * 0.35, 'tri', { attack: 0.6, release: 0.7 });
    });
    // Arpegio
    const steps = tr.arp === 16 ? 16 : 8;
    for (let s = 0; s < steps; s++) {
      if (tr.arp === 0) break;
      const m = ch[(tr.arpDown ? steps - s : s) % ch.length] + 12;
      tone(out, t + (s * bar) / steps, 0.09, m, 0.07, 'tri', { decay: 7, release: 0.2 });
    }
    // Bajo
    for (let q = 0; q < 4; q++) {
      if (tr.walking) tone(out, t + q * beat, beat * 0.9, ch[[0, 2, 1, 3][q] % ch.length] - 12, 0.16, 'sine', { decay: 2 });
      else if (q % 2 === 0) tone(out, t + q * beat, beat * 1.6, ch[0] - 12, 0.18, 'sine', { decay: 1.5 });
    }
    // Melodía
    if (tr.lead) {
      const scale = [0, 2, 4, 7, 9, 12, 14].map(x => tr.root + 12 + x);
      for (let q = 0; q < 4; q++) {
        if (rnd() < 0.25) continue;
        const m = scale[Math.floor(rnd() * scale.length)];
        tone(out, t + q * beat, beat * (rnd() < 0.5 ? 0.45 : 0.9), m, 0.06, 'soft', { attack: 0.02, decay: 1.2, release: 0.1 });
      }
    }
    // Percusión
    if (tr.drums) {
      for (let q = 0; q < 4; q++) {
        if (tr.drums === 'full' || q % 2 === 0) kick(out, t + q * beat, tr.drums === 'full' ? 0.32 : 0.22);
        if (tr.drums === 'full' && q % 2 === 1) noiseHit(out, t + q * beat, 0.16, 0.14, rnd, false);
        noiseHit(out, t + q * beat + beat / 2, 0.05, 0.05, rnd, true);
      }
    }
  }
  // Fundidos y normalización
  let peak = 0;
  for (let i = 0; i < out.length; i++) {
    const tt = i / SR;
    out[i] *= Math.min(1, tt / 0.6, (DUR - tt) / 2.2);
    peak = Math.max(peak, Math.abs(out[i]));
  }
  const g = peak ? 0.86 / peak : 1;
  const pcm = new DataView(new ArrayBuffer(44 + out.length * 2));
  const str = (o, s) => [...s].forEach((c, i) => pcm.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  pcm.setUint32(4, 36 + out.length * 2, true);
  str(8, 'WAVEfmt ');
  pcm.setUint32(16, 16, true);
  pcm.setUint16(20, 1, true);
  pcm.setUint16(22, 1, true);
  pcm.setUint32(24, SR, true);
  pcm.setUint32(28, SR * 2, true);
  pcm.setUint16(32, 2, true);
  pcm.setUint16(34, 16, true);
  str(36, 'data');
  pcm.setUint32(40, out.length * 2, true);
  for (let i = 0; i < out.length; i++) pcm.setInt16(44 + i * 2, Math.max(-1, Math.min(1, out[i] * g)) * 32767, true);
  return new Blob([pcm.buffer], { type: 'audio/wav' });
}

const art = (hue, k) =>
  svgData(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 62%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 65% 32%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/>${[0, 1, 2, 3]
      .map(i => `<circle cx="${20 + ((i * 23 + k * 17) % 70)}" cy="${25 + ((i * 31 + k * 11) % 60)}" r="${10 + ((i * 7 + k) % 16)}" fill="#fff" fill-opacity="${0.08 + i * 0.05}"/>`)
      .join('')}<path d="M0 78q25-12 50 0t50 0v22H0z" fill="#000" fill-opacity=".18"/></svg>`,
  );

const TRACKS = [
  { id: 't1', title: 'Amanecer en Miraflores', genre: 'Lo-fi', bpm: 84, root: 60, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], arp: 8, drums: 'soft', seed: 7, hue: 24 },
  { id: 't2', title: 'Ruta 12', genre: 'Synthpop', bpm: 116, root: 57, prog: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], arp: 16, drums: 'full', lead: true, seed: 12, hue: 222 },
  { id: 't3', title: 'Lluvia en la sierra', genre: 'Ambiental', bpm: 66, root: 62, prog: [[0, 3, 7, 10], [5, 9, 12, 15]], arp: 8, arpDown: true, rain: true, padAmp: 0.06, seed: 3, hue: 190 },
  { id: 't4', title: 'Café de la tarde', genre: 'Jazz suave', bpm: 92, root: 53, prog: [[0, 4, 7, 11], [2, 5, 9, 12], [7, 10, 14, 16], [0, 4, 7, 9]], arp: 0, walking: true, lead: true, drums: 'soft', seed: 21, hue: 338 },
  { id: 't5', title: 'Puerto al mediodía', genre: 'Synthpop', bpm: 104, root: 55, prog: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], arp: 8, drums: 'full', seed: 33, hue: 160 },
].map((t, i) => ({ ...t, artist: 'Colectivo Norte', artwork: art(t.hue, i + 1), duration: 28 }));
const audioCache = {};
const trackUrl = tr => audioCache[tr.id] || (audioCache[tr.id] = URL.createObjectURL(synth(tr)));

/* ============================================================== sliders */
function sliders() {
  const banners = [
    ['Nueva colección de oficina', 'Lámparas, cuadernos y todo para tu escritorio con 20 % de descuento.', '#dfe9fb', '#1d4fbf', 'Ver la colección'],
    ['Envío gratis desde US$ 50', 'Hasta el 31 de diciembre en pedidos a todo el país.', '#dcf3e6', '#12663b', 'Comprar ahora'],
    ['Regalos que se usan', 'Ideas por menos de US$ 40 para el intercambio del equipo.', '#fde7d9', '#a8401c', 'Ver ideas'],
  ];
  const quotes = [
    ['Lucía Paredes', 'Compré la mochila para viajar por trabajo y aguanta todo. Llegó en dos días.', 5],
    ['Mateo Quispe', 'Los audífonos se conectan al instante y la batería dura toda la semana.', 4],
    ['Valeria Soto', 'La lámpara da una luz cálida perfecta para leer. Volveré a comprar.', 5],
    ['Diego Ramos', 'Buena atención: cambiaron la talla de las zapatillas sin costo.', 4],
    ['Camila Rojas', 'La taza mantiene el café caliente todo el desayuno. Muy linda.', 5],
  ];
  const visible = PRODUCTS.filter(p => !p.draft);
  return {
    html:
      header('Sliders y carruseles', 'Banners con avance automático, productos, opiniones, comparador antes/después y filtros con rangos.', `<sami-button icon="store" href="#/tienda/vitrina" label="Ver la tienda"></sami-button>`) +
      panel(
        'Banner principal',
        'Avanza cada 6 segundos y se detiene al pasar el ratón o al enfocar un control.',
        `<sami-carousel id="sl-hero" label="Promociones" autoplay="6000" loop peek="0">${banners
          .map(
            ([t, s, bg, c, cta]) =>
              `<div class="sami-hstack sami-rounded-lg sami-py-6 sami-px-16" style="min-height: 220px; background: ${bg}; color: #0f1729"><div><p class="sami-eyebrow sami-m-0" style="color: ${c}">Casa Norte</p><h2 class="sami-heading-2 sami-my-1" style="color: ${c}">${esc(t)}</h2><p class="sami-mt-0 sami-mb-4">${esc(s)}</p><sami-button variant="primary" href="#/tienda/vitrina" label="${esc(cta)}"></sami-button></div></div>`,
          )
          .join('')}</sami-carousel>`,
      ) +
      panel(
        'Productos destacados',
        'Cuatro por vista en escritorio y uno con «asomo» en el móvil.',
        `<sami-carousel label="Productos destacados" per-view="4" per-view-mobile="1" peek="40" show-dots>${visible
          .slice(0, 9)
          .map(
            p =>
              `<article class="sami-panel sami-panel--flush sami-m-0 sami-h-100"><img class="sami-panel__media" src="${p.img}" alt="${esc(p.name)}" style="aspect-ratio: 1" /><div class="sami-panel__body sami-vstack sami-gap-2"><strong class="sami-text-truncate">${esc(p.name)}</strong><div class="sami-hstack sami-justify-between sami-items-center sami-gap-2"><span class="sami-fw-semibold sami-tabular-nums">${usd(p.price)}</span>${
                p.compare ? `<sami-badge tone="danger" size="sm">-${Math.round((1 - p.price / p.compare) * 100)} %</sami-badge>` : ''
              }</div><sami-rating value="${Math.round(p.rating)}" readonly size="sm" label="Valoración de ${esc(p.name)}"></sami-rating><sami-button size="sm" icon="shopping-cart" data-add="${esc(p.name)}" label="Añadir"${p.stock ? '' : ' disabled'}></sami-button></div></article>`,
          )
          .join('')}</sami-carousel>`,
      ) +
      cols(
        [6, 6],
        panel(
          'Antes y después',
          'Arrastra el divisor, usa las flechas o el rango de abajo.',
          `<sami-compare-slider id="sl-cmp" before-src="${room(false)}" after-src="${room(true)}" before-alt="Salón fotografiado con el móvil, colores apagados" after-alt="El mismo salón retocado, colores vivos" before-label="Foto del móvil" after-label="Retocada" value="50"></sami-compare-slider>
          <div class="sami-hstack sami-flex-wrap sami-items-end sami-gap-4 sami-mt-4">
            <sami-range id="sl-cmp-range" class="sami-flex-grow-1" label="Posición del divisor" min="0" max="100" value="50" suffix=" %" show-limits="false"></sami-range>
            <sami-segmented id="sl-cmp-preset" size="sm" label="Atajos" value="" options="${j([{ value: '0', label: 'Retocada' }, { value: '50', label: 'Mitad' }, { value: '100', label: 'Original' }])}"></sami-segmented>
          </div>`,
        ),
        panel(
          'Opiniones de clientes',
          'Dos por vista; en el móvil, una.',
          `<sami-carousel label="Opiniones de clientes" per-view="2" per-view-mobile="1" gap="12" show-dots>${quotes
            .map(
              ([n, q, r]) =>
                `<figure class="sami-panel sami-m-0 sami-vstack sami-gap-3 sami-h-100"><sami-rating value="${r}" readonly size="sm" label="${r} de 5 estrellas"></sami-rating><blockquote class="sami-m-0">«${esc(q)}»</blockquote><figcaption class="sami-hstack sami-items-center sami-gap-2 sami-mt-auto"><sami-avatar name="${esc(n)}" size="32" decorative></sami-avatar><span class="sami-small sami-fw-medium">${esc(n)}</span></figcaption></figure>`,
            )
            .join('')}</sami-carousel>`,
        ),
      ) +
      panel(
        'Filtrar con rangos',
        'Mueve los extremos del precio y la valoración mínima: la lista se actualiza al soltar.',
        `<div class="sami-grid-fit sami-mb-4" style="--sami-min: 260px">
          <sami-range id="sl-price" label="Precio" dual min="0" max="200" step="5" value="${j([20, 160])}" value-format="currency" currency="USD"></sami-range>
          <sami-range id="sl-rating" label="Valoración mínima" min="0" max="5" step="0.5" value="4" suffix=" ★"></sami-range>
        </div>
        <p class="sami-small sami-text-muted sami-mt-0" id="sl-count" aria-live="polite"></p>
        <div id="sl-results" class="sami-grid sami-grid-cols-2 sami-grid-cols-md-3 sami-grid-cols-xl-6"></div>`,
      ),
    init(root) {
      const cmp = $in(root, '#sl-cmp');
      const range = $in(root, '#sl-cmp-range');
      cmp.addEventListener('samiChange', ev => (range.value = ev.detail));
      range.addEventListener('samiInput', ev => (cmp.value = ev.detail));
      $in(root, '#sl-cmp-preset').addEventListener('samiChange', ev => {
        cmp.value = Number(ev.detail);
        range.value = Number(ev.detail);
      });
      root.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('[data-add]');
        if (b) ok('Añadido al carrito', b.dataset.add);
      });
      const draw = () => {
        const pv = $in(root, '#sl-price').value;
        const [lo, hi] = Array.isArray(pv) ? pv : typeof pv === 'string' && pv.trim().charAt(0) === '[' ? JSON.parse(pv) : [0, 200];
        const minR = Number($in(root, '#sl-rating').value) || 0;
        const list = visible.filter(p => p.price >= lo && p.price <= hi && p.rating >= minR);
        $in(root, '#sl-count').textContent = `${list.length} de ${visible.length} productos entre ${usd(lo)} y ${usd(hi)} con ${minR} estrellas o más.`;
        $in(root, '#sl-results').innerHTML = list.length
          ? list
              .map(
                p =>
                  `<div class="sami-panel sami-panel--flush sami-m-0"><img class="sami-panel__media" src="${p.img}" alt="" style="aspect-ratio: 1" /><div class="sami-panel__body sami-vstack sami-gap-1"><span class="sami-small sami-fw-medium sami-text-truncate">${esc(p.name)}</span><span class="sami-small sami-tabular-nums">${usd(p.price)} · ${p.rating} ★</span></div></div>`,
              )
              .join('')
          : `<sami-empty-state class="sami-g-col-12" icon="search" heading="Ningún producto en ese rango" description="Amplía el precio o baja la valoración mínima."></sami-empty-state>`;
      };
      $in(root, '#sl-price').addEventListener('samiChange', draw);
      $in(root, '#sl-rating').addEventListener('samiChange', draw);
      draw();
    },
  };
}

/* ============================================================== música */
function musica() {
  const moods = [
    ['Para concentrarte', 'Lo-fi y ambiental sin voces', 't1', 24],
    ['Para entrenar', 'Ritmo constante y enérgico', 't2', 222],
    ['Lluvia y calma', 'Para leer o descansar', 't3', 190],
    ['Sobremesa', 'Jazz suave para la tarde', 't4', 338],
    ['De camino', 'Synthpop para el trayecto', 't5', 160],
  ];
  return {
    html:
      header('Música', 'Reproductor de audio con lista, aleatorio, repetir y teclado (espacio, J, L, M). Las pistas se sintetizan en tu navegador.') +
      cols(
        [7, 5],
        `<sami-media-player id="mu-player" kind="audio" has-previous has-next></sami-media-player>
        <div class="sami-panel sami-hstack sami-flex-wrap sami-items-center sami-justify-between sami-gap-3">
          <div class="sami-hstack sami-gap-2" role="group" aria-label="Modo de reproducción">
            <sami-toggle-button id="mu-shuffle" icon="shuffle" icon-only label="Aleatorio"></sami-toggle-button>
            <sami-toggle-button id="mu-repeat" icon="repeat" icon-only label="Repetir la pista"></sami-toggle-button>
            <sami-toggle-button id="mu-like" icon="heart" icon-only label="Me gusta"></sami-toggle-button>
          </div>
          <sami-rating id="mu-rate" label="Tu valoración" size="sm" value="0"></sami-rating>
          <sami-export-button id="mu-export" formats="xlsx,csv,pdf,md" heading="Lista de reproducción" filename="lista-de-reproduccion" size="sm" label="Exportar lista"></sami-export-button>
        </div>` +
          panel(
            'Listas para cada momento',
            'Elige una y empieza a sonar.',
            `<sami-carousel label="Listas para cada momento" per-view="3" per-view-mobile="1" peek="32" gap="12">${moods
              .map(
                ([t, d, id, hue], i) =>
                  `<button type="button" class="sami-panel sami-panel--flush sami-m-0 sami-w-100 sami-text-start sami-cursor-pointer" data-mood="${id}" aria-label="${esc(`${t}: ${d}`)}"><img class="sami-panel__media" src="${art(hue, i + 1)}" alt="" style="aspect-ratio: 1" /><span class="sami-panel__body sami-vstack sami-gap-1"><strong>${esc(t)}</strong><span class="sami-small sami-text-muted">${esc(d)}</span></span></button>`,
              )
              .join('')}</sami-carousel>`,
          ),
        panel('Lista de reproducción', `${TRACKS.length} pistas · ${clock(TRACKS.reduce((a, t) => a + t.duration, 0))}`, `<sami-list-group id="mu-list" mode="single" label="Lista de reproducción" value="t1"></sami-list-group>`),
      ),
    init(root) {
      const player = $in(root, '#mu-player');
      const list = $in(root, '#mu-list');
      const state = { i: 0, history: [] };
      list.items = TRACKS.map(t => ({ id: t.id, label: t.title, description: `${t.artist} · ${t.genre}`, meta: clock(t.duration), avatarSrc: t.artwork }));
      const exp = $in(root, '#mu-export');
      exp.columns = [
        { key: 'n', label: 'N.º', type: 'integer' },
        { key: 'title', label: 'Título' },
        { key: 'artist', label: 'Artista' },
        { key: 'genre', label: 'Género' },
        { key: 'bpm', label: 'BPM', type: 'integer' },
        { key: 'duration', label: 'Duración' },
      ];
      exp.rows = TRACKS.map((t, i) => ({ n: i + 1, title: t.title, artist: t.artist, genre: t.genre, bpm: t.bpm, duration: clock(t.duration) }));
      const load = async (i, play) => {
        state.i = (i + TRACKS.length) % TRACKS.length;
        const tr = TRACKS[state.i];
        player.heading = tr.title;
        player.description = `${tr.artist} · ${tr.genre}`;
        player.artwork = tr.artwork;
        player.src = trackUrl(tr);
        list.value = tr.id;
        $in(root, '#mu-rate').value = 0;
        $in(root, '#mu-like').pressed = false;
        if ('mediaSession' in navigator && window.MediaMetadata) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, artist: tr.artist, album: 'Demo SAMI', artwork: [{ src: tr.artwork, sizes: '400x400', type: 'image/svg+xml' }] });
        }
        if (play) await player.play();
      };
      const next = play => {
        if ($in(root, '#mu-shuffle').pressed) {
          let k = state.i;
          while (TRACKS.length > 1 && k === state.i) k = Math.floor(Math.random() * TRACKS.length);
          state.history.push(state.i);
          return load(k, play);
        }
        state.history.push(state.i);
        return load(state.i + 1, play);
      };
      player.addEventListener('samiNext', () => next(true));
      player.addEventListener('samiPrevious', () => load(state.history.length ? state.history.pop() : state.i - 1, true));
      player.addEventListener('samiEnded', () => {
        if ($in(root, '#mu-repeat').pressed) {
          player.seek(0);
          player.play();
        } else next(true);
      });
      list.addEventListener('samiChange', ev => {
        const i = TRACKS.findIndex(t => t.id === ev.detail);
        if (i >= 0 && i !== state.i) {
          state.history.push(state.i);
          load(i, true);
        }
      });
      root.addEventListener('click', ev => {
        const m = ev.target.closest && ev.target.closest('[data-mood]');
        if (!m) return;
        const i = TRACKS.findIndex(t => t.id === m.dataset.mood);
        load(i, true);
        info('Reproduciendo', TRACKS[i].title);
      });
      $in(root, '#mu-like').addEventListener('samiChange', ev => ev.detail && ok('Añadida a Me gusta', TRACKS[state.i].title));
      $in(root, '#mu-rate').addEventListener('samiChange', ev => ev.detail && ok(`Valoraste «${TRACKS[state.i].title}»`, `${ev.detail} de 5 estrellas`));
      load(0, false);
    },
  };
}

/* =============================================================== vídeo */
const VIDEO = 'demo/media/curso-paneles.webm';
const VTT = 'demo/media/curso-paneles.es.vtt';
const CHAPTERS = [
  { time: 0, label: 'Introducción' },
  { time: 8, label: 'Elige el gráfico' },
  { time: 18, label: 'Color con intención' },
  { time: 28, label: 'Publica y comparte' },
  { time: 36, label: 'Resumen' },
];
let videoUrl;
/** El vídeo se descarga entero como Blob: así se puede saltar a cualquier punto aunque el servidor no admita rangos. */
const videoSrc = () =>
  videoUrl ||
  (videoUrl = fetch(VIDEO)
    .then(r => (r.ok ? r.blob() : Promise.reject(r.status)))
    .then(b => URL.createObjectURL(b))
    .catch(() => VIDEO));
const parseVtt = txt =>
  txt
    .replace(/\r/g, '')
    .split('\n\n')
    .map(b => {
      const m = /(\d+):(\d+):(\d+)\.(\d+)\s+-->\s+(\d+):(\d+):(\d+)\.(\d+)\n([\s\S]+)/.exec(b);
      if (!m) return null;
      const s = (h, mi, se, ms) => Number(h) * 3600 + Number(mi) * 60 + Number(se) + Number(ms) / 1000;
      return { start: s(m[1], m[2], m[3], m[4]), end: s(m[5], m[6], m[7], m[8]), text: m[9].trim() };
    })
    .filter(Boolean);

const VIDEO_TABS = n => [
  { value: 'transcript', label: 'Transcripción' },
  { value: 'notes', label: 'Mis notas', badge: String(n) },
  { value: 'about', label: 'Descripción' },
];

function video() {
  return {
    html:
      `<sami-breadcrumbs label="Ruta" items="${j([{ label: 'Multimedia', href: '#/multimedia/sliders' }, { label: 'Vídeo' }])}"></sami-breadcrumbs>` +
      header('Curso: Paneles que se entienden', 'Lección 1 de 6 · Norte Labs Academia. Capítulos, subtítulos, velocidad, imagen en imagen y pantalla completa.', `<sami-button icon="share" id="vd-share" label="Compartir"></sami-button>`) +
      cols(
        [8, 4],
        `<sami-media-player id="vd-player" kind="video" heading="Lección 1 · Paneles que se entienden" poster="demo/media/curso-paneles-poster.jpg" captions="${VTT}" chapters="${j(CHAPTERS)}" has-next></sami-media-player>
        <sami-tabs id="vd-tabs" label="Sobre la lección" value="transcript" items="${j(VIDEO_TABS(0))}">
          <div data-tab="transcript" class="sami-panel">
            <div class="sami-hstack sami-flex-wrap sami-justify-between sami-items-center sami-gap-2 sami-mb-3"><p class="sami-small sami-text-muted sami-m-0">Pulsa una frase para ir a ese momento.</p><sami-export-button id="vd-export" formats="docx,pdf,md,csv" heading="Transcripción · Paneles que se entienden" filename="transcripcion-leccion-1" size="sm" label="Descargar"></sami-export-button></div>
            <sami-list-group id="vd-cues" mode="single" label="Transcripción" dense></sami-list-group>
          </div>
          <div data-tab="notes" class="sami-panel" hidden>
            <form id="vd-note-form" class="sami-vstack sami-gap-3" novalidate>
              <sami-textarea id="vd-note" label="Nota en este momento" rows="2" placeholder="Escribe lo que quieras recordar…"></sami-textarea>
              <div class="sami-hstack sami-justify-end"><sami-button type="submit" variant="primary" size="sm" icon="plus" id="vd-note-add" label="Guardar nota en 0:00"></sami-button></div>
            </form>
            <sami-list-group id="vd-notes" class="sami-d-block sami-mt-4" mode="action" label="Notas guardadas"></sami-list-group>
            <sami-empty-state id="vd-notes-empty" icon="sticky-note" heading="Aún no tienes notas" description="Pausa el vídeo y guarda una nota: quedará enlazada a ese segundo."></sami-empty-state>
          </div>
          <div data-tab="about" class="sami-panel" hidden>
            <p class="sami-mt-0">En esta lección verás cuándo usar barras, cómo destacar una sola serie con color y cómo publicar un panel con fichas de resumen.</p>
            <dl class="sami-dl sami-m-0"><dt>Duración</dt><dd>0:40</dd><dt>Nivel</dt><dd>Inicial</dd><dt>Subtítulos</dt><dd>Español</dd><dt>Docente</dt><dd>Valeria Soto</dd></dl>
          </div>
        </sami-tabs>`,
        panel(
          'Contenido de la lección',
          'Marca automáticamente lo que ya viste.',
          `<sami-progress id="vd-progress" label="Progreso de la lección" value="0" size="sm"></sami-progress>
          <sami-list-group id="vd-chapters" class="sami-d-block sami-mt-4" mode="single" label="Capítulos" value="c0"></sami-list-group>`,
        ) +
          panel(
            'Siguiente lección',
            null,
            `<div class="sami-vstack sami-gap-3"><div class="sami-d-grid sami-place-items-center sami-rounded-md sami-text-color-white" style="aspect-ratio: 16 / 9; background: linear-gradient(135deg, #5b2bb5, #16233f)" aria-hidden="true"><sami-icon name="table" size="32"></sami-icon></div><strong>Tablas que se leen solas</strong><span class="sami-small sami-text-muted">Lección 2 · 6 min</span><sami-button id="vd-next" icon="skip-forward" label="Ir a la lección 2"></sami-button></div>`,
          ),
      ),
    init(root) {
      const player = $in(root, '#vd-player');
      videoSrc().then(u => (player.src = u));
      const chapters = $in(root, '#vd-chapters');
      const seen = new Set();
      const drawChapters = () => {
        chapters.items = CHAPTERS.map((c, i) => {
          const end = (CHAPTERS[i + 1] || { time: 40 }).time;
          return { id: `c${i}`, label: c.label, meta: clock(c.time), description: `${end - c.time} s`, icon: seen.has(i) ? 'check-circle' : 'play', badge: seen.has(i) ? 'Visto' : undefined, badgeTone: 'success' };
        });
        $in(root, '#vd-progress').value = Math.round((seen.size / CHAPTERS.length) * 100);
      };
      drawChapters();
      chapters.addEventListener('samiChange', ev => {
        const c = CHAPTERS[Number(String(ev.detail).slice(1))];
        if (c) player.seek(c.time).then(() => player.play());
      });
      const cuesEl = $in(root, '#vd-cues');
      let cues = [];
      fetch(VTT)
        .then(r => r.text())
        .then(txt => {
          cues = parseVtt(txt);
          cuesEl.items = cues.map((c, i) => ({ id: `q${i}`, label: c.text, meta: clock(c.start) }));
          const exp = $in(root, '#vd-export');
          exp.columns = [
            { key: 'time', label: 'Tiempo' },
            { key: 'text', label: 'Texto' },
          ];
          exp.rows = cues.map(c => ({ time: clock(c.start), text: c.text }));
        })
        .catch(() => fail('No se pudo cargar la transcripción'));
      cuesEl.addEventListener('samiChange', ev => {
        const c = cues[Number(String(ev.detail).slice(1))];
        if (c) player.seek(c.start);
      });
      let lastCue = -1;
      let lastCh = -1;
      let now = 0;
      player.addEventListener('samiTimeUpdate', ev => {
        now = ev.detail.currentTime;
        const ci = cues.findIndex(c => now >= c.start && now < c.end);
        if (ci >= 0 && ci !== lastCue) {
          lastCue = ci;
          cuesEl.value = `q${ci}`;
        }
        let ch = 0;
        CHAPTERS.forEach((c, i) => now >= c.time && (ch = i));
        if (ch !== lastCh) {
          lastCh = ch;
          chapters.value = `c${ch}`;
        }
        const end = (CHAPTERS[ch + 1] || { time: ev.detail.duration || 40 }).time;
        if (!seen.has(ch) && now >= end - 1.5) {
          seen.add(ch);
          drawChapters();
          chapters.value = `c${ch}`;
        }
        $in(root, '#vd-note-add').label = `Guardar nota en ${clock(now)}`;
      });
      player.addEventListener('samiEnded', () => ok('Lección completada', 'Ya puedes pasar a «Tablas que se leen solas».'));
      const notes = [];
      const drawNotes = () => {
        $in(root, '#vd-notes').items = notes.map((n, i) => ({ id: `n${i}`, label: n.text, meta: clock(n.time), icon: 'sticky-note' }));
        $in(root, '#vd-notes').hidden = !notes.length;
        $in(root, '#vd-notes-empty').hidden = !!notes.length;
        $in(root, '#vd-tabs').items = VIDEO_TABS(notes.length);
      };
      drawNotes();
      $in(root, '#vd-note-form').addEventListener('submit', ev => {
        ev.preventDefault();
        const ta = $in(root, '#vd-note');
        const text = (ta.value || '').trim();
        ta.error = text ? undefined : 'Escribe la nota';
        if (!text) return ta.setFocus && ta.setFocus();
        notes.push({ time: now, text });
        notes.sort((a, b) => a.time - b.time);
        ta.value = '';
        drawNotes();
        ok('Nota guardada', `En el segundo ${clock(now)}`);
      });
      $in(root, '#vd-notes').addEventListener('samiSelect', ev => {
        const n = notes[Number(String(ev.detail.id).slice(1))];
        if (n) player.seek(n.time);
      });
      const goNext = () => info('Lección 2 aún no disponible', 'En la demo solo está grabada la primera lección.');
      player.addEventListener('samiNext', goNext);
      $in(root, '#vd-next').addEventListener('click', goNext);
      $in(root, '#vd-share').addEventListener('click', () => ok('Enlace copiado', `Lección 1 desde el minuto ${clock(now)}`));
    },
  };
}

/* ============================================================ imágenes */
const CHANNELS = {
  ficha: { aspect: '1:1', width: 1200, label: 'Ficha de producto' },
  catalogo: { aspect: '4:5', width: 1080, label: 'Catálogo y redes' },
  banner: { aspect: '16:9', width: 1600, label: 'Banner' },
  libre: { aspect: 'free', width: 0, label: 'Libre' },
};

function imagenes() {
  const product = PRODUCTS[1];
  const gallery = shots(product);
  const samples = [
    ...gallery.map((g, i) => ({ value: `m${i}`, label: ['Mochila · frente', 'Mochila · detalle', 'Mochila · ambiente', 'Mochila · otro color'][i], src: g.src })),
    ...[PRODUCTS[2], PRODUCTS[3], PRODUCTS[5]].map(p => ({ value: p.id, label: p.name.split(' ')[0], src: shots(p)[2].src })),
  ];
  return {
    html:
      header(
        'Imágenes de producto',
        'Recorta cada foto al formato del canal, ajusta la luz, compara con el original y revisa cómo se ve la ficha con zoom. Todo ocurre en tu navegador.',
        `<sami-button icon="store" href="#/tienda/producto" label="Editar producto"></sami-button>`,
      ) +
      cols(
        [7, 5],
        panel(
          '1. Elige la foto',
          'Sube una o usa una de ejemplo.',
          `<sami-file-upload id="im-up" label="Subir foto" accept="image/*" max-size-mb="15" hint="JPG, PNG o WebP de hasta 15 MB. No se envía a ningún servidor."></sami-file-upload>
          <div class="sami-mt-4">${labeled('Fotos de ejemplo', `<sami-chip-group id="im-samples" label="Fotos de ejemplo" size="sm" value="m2" options="${j(samples.map(s => ({ value: s.value, label: s.label })))}"></sami-chip-group>`)}</div>`,
        ) +
          panel(
            '2. Recorta',
            'Cada canal tiene su proporción y su tamaño final.',
            `<div class="sami-mb-4">${labeled(
              'Canal',
              `<sami-segmented id="im-channel" label="Canal" value="ficha" options="${j(Object.keys(CHANNELS).map(k => ({ value: k, label: `${CHANNELS[k].label}${CHANNELS[k].aspect === 'free' ? '' : ` · ${CHANNELS[k].aspect}`}` })))}"></sami-segmented>`,
            )}</div>
            <sami-image-cropper id="im-crop" aspect="1:1" aspects="" height="400px" output-width="1200" alt="Foto del producto"></sami-image-cropper>`,
          ) +
          panel(
            '3. Ajusta y compara',
            'Arrastra el divisor para ver el original y la versión ajustada.',
            `<div class="sami-grid-fit sami-mb-4" style="--sami-min: 180px">
              <sami-range id="im-b" label="Brillo" min="-40" max="40" value="6" suffix=" %"></sami-range>
              <sami-range id="im-c" label="Contraste" min="-40" max="40" value="8" suffix=" %"></sami-range>
              <sami-range id="im-s" label="Saturación" min="-60" max="60" value="12" suffix=" %"></sami-range>
            </div>
            <sami-compare-slider id="im-cmp" before-label="Original" after-label="Ajustada" ratio="1 / 1" label="Comparar foto original y ajustada"></sami-compare-slider>
            <div class="sami-hstack sami-flex-wrap sami-items-end sami-gap-3 sami-mt-4">
              <sami-range id="im-q" class="sami-flex-grow-1" label="Calidad JPEG" min="50" max="100" step="5" value="85" suffix=" %"></sami-range>
              <sami-button id="im-download" icon="download" label="Descargar"></sami-button>
              <sami-button id="im-add" variant="primary" icon="plus" label="Añadir a la ficha"></sami-button>
            </div>
            <p class="sami-small sami-text-muted sami-mb-0" id="im-size" aria-live="polite"></p>`,
          ),
        panel(
          'Así se ve en la tienda',
          'Pasa el ratón para ampliar; el botón abre la vista completa con zoom.',
          `<sami-image-zoom id="im-zoom" thumbs="bottom" zoom="2.5" label="Fotos de ${esc(product.name)}" images="${j(gallery)}"></sami-image-zoom>
          <div class="sami-vstack sami-gap-2 sami-mt-4">
            <span class="sami-eyebrow">${esc(product.cat)}</span>
            <strong class="sami-fs-lg">${esc(product.name)}</strong>
            <div class="sami-hstack sami-items-center sami-gap-2"><sami-rating value="${Math.round(product.rating)}" readonly size="sm" label="Valoración"></sami-rating><span class="sami-small sami-text-muted">${product.reviews} opiniones</span></div>
            <span class="sami-fs-xl sami-fw-bold sami-tabular-nums">${usd(product.price)}</span>
            <sami-button variant="primary" icon="shopping-cart" id="im-cart" label="Añadir al carrito"></sami-button>
          </div>`,
        ) +
          panel(
            'Fotos de la ficha',
            'Arrastra para cambiar el orden: la primera es la portada.',
            `<sami-sortable id="im-list" label="Orden de las fotos"></sami-sortable>`,
          ),
      ),
    init(root) {
      const $ = s => $in(root, s);
      const crop = $('#im-crop');
      const cmp = $('#im-cmp');
      const zoom = $('#im-zoom');
      const list = $('#im-list');
      const photos = gallery.map((g, i) => ({ id: `g${i}`, src: g.src, alt: g.alt, label: ['Portada · frente', 'Detalle del acabado', 'En uso · mesa de trabajo', 'Otro color'][i], meta: '1200 × 1200' }));
      const sync = () => {
        list.items = photos.map(p => ({ id: p.id, label: p.label, meta: p.meta, icon: 'image' }));
        zoom.images = photos.map(p => ({ src: p.src, alt: p.alt }));
      };
      sync();
      list.addEventListener('samiChange', ev => {
        const order = ev.detail.items.map(x => x.id);
        photos.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        zoom.images = photos.map(p => ({ src: p.src, alt: p.alt }));
        zoom.index = 0;
      });
      let srcName = 'mochila';
      let uploadUrl;
      $('#im-samples').addEventListener('samiChange', ev => {
        const s = samples.find(x => x.value === ev.detail);
        if (!s) return;
        srcName = s.label;
        crop.src = s.src;
      });
      crop.src = samples[2].src;
      srcName = samples[2].label;
      $('#im-up').addEventListener('samiChange', ev => {
        const f = (ev.detail || [])[0];
        if (!f) return;
        if (uploadUrl) URL.revokeObjectURL(uploadUrl);
        uploadUrl = URL.createObjectURL(f);
        srcName = f.name.replace(/\.[^.]+$/, '');
        $('#im-samples').value = '';
        crop.src = uploadUrl;
        ok('Foto cargada', f.name);
      });
      $('#im-channel').addEventListener('samiChange', ev => {
        const ch = CHANNELS[ev.detail];
        crop.outputWidth = ch.width;
        crop.aspect = ch.aspect;
      });
      // Vista comparada: original recortado frente a la versión con ajustes
      let base = null;
      const filters = () => `brightness(${1 + $('#im-b').value / 100}) contrast(${1 + $('#im-c').value / 100}) saturate(${1 + $('#im-s').value / 100})`;
      const applyFilters = () => {
        if (!base) return;
        const c = document.createElement('canvas');
        c.width = base.width;
        c.height = base.height;
        const g = c.getContext('2d');
        g.filter = filters();
        g.drawImage(base, 0, 0);
        cmp.afterSrc = c.toDataURL('image/jpeg', 0.86);
        estimate();
      };
      let timer;
      const refresh = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const c = await crop.getCanvas();
          if (!c) return;
          // La vista previa usa una copia reducida; la descarga sale a tamaño completo
          const k = Math.min(1, 720 / c.width);
          const small = document.createElement('canvas');
          small.width = Math.round(c.width * k);
          small.height = Math.round(c.height * k);
          small.getContext('2d').drawImage(c, 0, 0, small.width, small.height);
          base = small;
          cmp.ratio = `${c.width} / ${c.height}`;
          cmp.beforeSrc = small.toDataURL('image/jpeg', 0.86);
          applyFilters();
        }, 160);
      };
      crop.addEventListener('samiChange', refresh);
      ['#im-b', '#im-c', '#im-s'].forEach(s => $(s).addEventListener('samiChange', applyFilters));
      const finalBlob = async () => {
        const c = await crop.getCanvas();
        if (!c) return null;
        const out = document.createElement('canvas');
        out.width = c.width;
        out.height = c.height;
        const g = out.getContext('2d');
        g.filter = filters();
        g.drawImage(c, 0, 0);
        const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', $('#im-q').value / 100));
        return { blob, w: out.width, h: out.height };
      };
      let estTimer;
      const estimate = () => {
        clearTimeout(estTimer);
        estTimer = setTimeout(async () => {
          const r = await finalBlob();
          if (r && r.blob) $('#im-size').textContent = `Resultado: ${r.w} × ${r.h} px · ${Math.max(1, Math.round(r.blob.size / 1024))} KB en JPEG al ${$('#im-q').value} %.`;
        }, 250);
      };
      $('#im-q').addEventListener('samiChange', estimate);
      const channel = () => $('#im-channel').value;
      $('#im-download').addEventListener('click', async () => {
        const r = await finalBlob();
        if (!r || !r.blob) return fail('No hay imagen que descargar');
        const name = await window.sami.fileName(`${srcName}-${channel()}`, 'jpg');
        window.sami.downloadBlob(r.blob, name);
        ok('Imagen descargada', `${name} · ${Math.round(r.blob.size / 1024)} KB`);
      });
      $('#im-add').addEventListener('click', async () => {
        const r = await finalBlob();
        if (!r || !r.blob) return fail('No hay imagen que añadir');
        const url = URL.createObjectURL(r.blob);
        const id = `u${Date.now()}`;
        photos.push({ id, src: url, alt: `${product.name}, ${srcName}`, label: `${srcName} · ${CHANNELS[channel()].label}`, meta: `${r.w} × ${r.h} · ${Math.round(r.blob.size / 1024)} KB` });
        sync();
        zoom.index = photos.length - 1;
        ok('Foto añadida a la ficha', `${r.w} × ${r.h} px. Arrástrala arriba para usarla de portada.`);
      });
      $('#im-cart').addEventListener('click', () => ok('Añadido al carrito', product.name));
    },
  };
}

export const MEDIA_PAGES = {
  '#/multimedia/sliders': sliders,
  '#/multimedia/musica': musica,
  '#/multimedia/video': video,
  '#/multimedia/imagenes': imagenes,
};
