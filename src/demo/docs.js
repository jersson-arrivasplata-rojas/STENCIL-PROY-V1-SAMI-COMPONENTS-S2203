/**
 * Documentación de la galería (components*.html, una página por grupo de la guía y
 * por categoría): navegación lateral con sami-nav que enlaza las páginas, sección
 * activa al desplazarse, anterior / siguiente al final de cada página, muestras de color leídas de los tokens reales,
 * escalas (tipografía, espacios, radios, sombras) y el laboratorio de marca
 * (applyBrand / brandCss).
 *
 * Sintaxis ES2017 y APIs con alternativa: funciona en navegadores antiguos que
 * cargan módulos (Chrome 61+, Firefox 60+, Safari 11+, Edge 79+).
 */
import { tr } from './i18n.js';
import { applyBrand, resetBrand, brandCss, contrastRatio } from '../build/index.esm.js';
import { DEV_SECTIONS } from './dev.js';
import { GALLERY_PAGES, GALLERY_IDS } from './gallery-map.js';

const BRAND_KEY = 'sami-docs-brand';
const SAMI_BLUE = '#0652dd';

const GUIDE = [
  {
    heading: 'Guía',
    items: [
      { label: 'Introducción', href: '#sami-docs-intro', icon: 'book-open' },
      { label: 'Instalación', href: '#sami-docs-install', icon: 'rocket' },
      { label: 'Cargar solo algunos componentes', href: '#sami-docs-partial', icon: 'package' },
      { label: 'Usar solo el CSS', href: '#sami-docs-css', icon: 'paintbrush' },
    ],
  },
  {
    heading: 'Marca y diseño',
    items: [
      { label: 'Marca SAMI', href: '#sami-docs-brand', icon: 'sparkles' },
      { label: 'Colores', href: '#sami-docs-colors', icon: 'palette' },
      { label: 'Cambiar el color de marca', href: '#sami-docs-theme', icon: 'wand' },
      { label: 'Tema completo de la interfaz', href: '#sami-docs-uitheme', icon: 'palette' },
      { label: 'Estados y severidad', href: '#sami-docs-status', icon: 'activity' },
      { label: 'Botones y colores propios', href: '#sami-docs-variants', icon: 'puzzle' },
      { label: 'Tipografía y espacios', href: '#sami-docs-foundations', icon: 'type' },
      { label: 'Iconos', href: '#sami-docs-icons', icon: 'sparkles' },
    ],
  },
  {
    heading: 'Personalizar y extender',
    items: [
      { label: 'Estilos desde un solo lugar', href: '#sami-docs-tokens', icon: 'settings' },
      { label: 'Validación con pattern', href: '#sami-docs-pattern', icon: 'check' },
      { label: 'Funciones JavaScript', href: '#sami-docs-functions', icon: 'square-code' },
      { label: 'Añadir un idioma', href: '#sami-docs-i18n', icon: 'globe' },
      { label: 'Extender componentes', href: '#sami-docs-extend', icon: 'puzzle' },
      { label: 'Microfrontends y eventos', href: '#sami-docs-mfe', icon: 'share' },
      { label: 'Sitios web con SAMI', href: '#sami-docs-sites', icon: 'monitor' },
    ],
  },
];

/** Categorías de componentes: una página cada una (de gallery-map.js). */
const CATEGORIES = GALLERY_PAGES.filter(p => p.cat);

const PROJECT = {
  heading: 'Proyecto',
  items: [
    { label: 'Créditos y licencias', href: '#sami-docs-credits', icon: 'scale' },
    { label: 'Creador', href: '#sami-docs-author', icon: 'user' },
    { label: 'Cómo aportar', href: '#sami-docs-contribute', icon: 'git-pull-request' },
  ],
};

const SWATCHES = [
  ['Acento (marca)', ['--sami-accent', '--sami-accent-hover', '--sami-accent-press', '--sami-accent-ink', '--sami-accent-text', '--sami-accent-soft', '--sami-focus']],
  ['Superficies', ['--sami-bg', '--sami-surface', '--sami-surface-2', '--sami-surface-3', '--sami-overlay']],
  ['Tinta y líneas', ['--sami-ink', '--sami-ink-2', '--sami-muted', '--sami-subtle', '--sami-line', '--sami-line-strong']],
  ['Estados', ['--sami-success', '--sami-success-soft', '--sami-success-solid', '--sami-warning', '--sami-warning-soft', '--sami-warning-solid', '--sami-danger', '--sami-danger-soft', '--sami-danger-solid', '--sami-info', '--sami-info-soft', '--sami-info-solid', '--sami-critical', '--sami-critical-soft', '--sami-critical-solid', '--sami-neutral', '--sami-neutral-soft', '--sami-neutral-solid', '--sami-discovery', '--sami-discovery-soft', '--sami-discovery-solid']],
  ['Barra lateral', ['--sami-rail-bg', '--sami-rail-ink', '--sami-rail-muted', '--sami-rail-accent']],
  ['Series de gráficos', ['--sami-series-1', '--sami-series-2', '--sami-series-3', '--sami-series-4', '--sami-series-5', '--sami-series-6', '--sami-series-7', '--sami-series-8']],
];

const $ = id => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function readToken(node, name) {
  try {
    return getComputedStyle(node).getPropertyValue(name).trim();
  } catch (e) {
    return '';
  }
}

/* ------------------------------------------------------------ navegación */

let active = '';

/** Página actual (components.html si no es una de la galería). */
const CURRENT = (() => {
  const name = (location.pathname.split('/').pop() || '').toLowerCase();
  return GALLERY_PAGES.some(p => p.file === name) ? name : 'components.html';
})();

/** Enlace a una sección: «#id» si está en esta página, «pagina.html#id» si está en otra. */
function link(href) {
  const id = href.charAt(0) === '#' ? href.slice(1) : '';
  const file = id && GALLERY_IDS[id];
  return !file || file === CURRENT ? href : file + href;
}

/** Título de cada página de la guía para «anterior / siguiente». */
function pageTitle(p) {
  if (p.cat) return tr(p.title);
  const group = GUIDE.concat([PROJECT]).find(g => g.items.some(i => GALLERY_IDS[i.href.slice(1)] === p.file));
  return tr(group ? group.heading : p.title);
}

function navData() {
  const mark = items =>
    items.map(i => ({ label: tr(i.label), href: link(i.href), icon: i.icon, badge: i.badge, active: GALLERY_IDS[i.href.slice(1)] === CURRENT && i.href === '#' + active }));
  const cats = CATEGORIES.map(c => ({
    label: tr(c.title),
    href: c.file === CURRENT ? '#sami-gallery-cat-' + c.cat : c.file,
    icon: c.icon,
    badge: c.cards,
    active: c.file === CURRENT,
  }));
  // Guía, marca, personalizar y proyecto (en el orden de las páginas) y, al final, las categorías
  return GUIDE.concat([PROJECT])
    .map(g => ({ heading: tr(g.heading), items: mark(g.items) }))
    .concat([{ heading: tr('Componentes'), items: cats }]);
}

function renderNav() {
  const nav = $('sami-docs-nav');
  if (!nav) return;
  // Al pasar a otra página de la galería, la barra conserva su scroll y el foco vuelve al enlace activo
  nav.remember = 'sami-docs-nav';
  nav.data = navData();
}

/** «Anterior» y «Siguiente» al final de cada página, en el orden de la navegación. */
function renderPager() {
  const box = $('sami-docs-pager');
  if (!box) return;
  const i = GALLERY_PAGES.findIndex(p => p.file === CURRENT);
  const prev = GALLERY_PAGES[i - 1];
  const next = GALLERY_PAGES[i + 1];
  box.textContent = '';
  const add = (p, kind) => {
    if (!p) {
      box.appendChild(el('span'));
      return;
    }
    const a = el('a', 'sami-docs-pager__link is-' + kind);
    a.href = p.file;
    a.rel = kind;
    a.appendChild(el('span', 'sami-docs-pager__kind', tr(kind === 'prev' ? 'Anterior' : 'Siguiente')));
    a.appendChild(el('span', 'sami-docs-pager__title', pageTitle(p)));
    box.appendChild(a);
  };
  add(prev, 'prev');
  add(next, 'next');
}

/**
 * Los enlaces antiguos apuntaban a una sola página (components.html#sami-docs-icons…).
 * Si la sección vive ahora en otra página, va allí. Devuelve true si redirige.
 */
export function redirectLegacyHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || document.getElementById(id)) return false;
  const file = GALLERY_IDS[id];
  if (!file || file === CURRENT) return false;
  location.replace(file + location.search + (id === 'sami-gallery-cats' ? '' : '#' + id));
  return true;
}

function watchSections() {
  const ids = [];
  GUIDE.concat([PROJECT]).forEach(g => g.items.forEach(i => ids.push(i.href.slice(1))));
  const targets = ids.map($).filter(Boolean);
  if (typeof IntersectionObserver === 'undefined' || !targets.length) return;
  const visible = {};
  const io = new IntersectionObserver(
    entries => {
      entries.forEach(e => (visible[e.target.id] = e.isIntersecting));
      // La primera sección visible, en el orden de la página
      let next = '';
      for (let i = 0; i < targets.length; i++) if (visible[targets[i].id]) { next = targets[i].id; break; }
      if (next && next !== active) {
        active = next;
        renderNav();
      }
    },
    { rootMargin: '-120px 0px -55% 0px' }
  );
  targets.forEach(t => io.observe(t));
}

/* -------------------------------------------------------------- colores */

function renderSwatches() {
  const box = $('sami-docs-swatches');
  const light = $('sami-docs-probe-light');
  const dark = $('sami-docs-probe-dark');
  if (!box || !light || !dark) return;
  box.textContent = '';
  SWATCHES.forEach(group => {
    const g = el('div', 'sami-docs-swatch-group');
    g.appendChild(el('h3', null, tr(group[0])));
    const ul = el('ul', 'sami-docs-swatch-grid');
    group[1].forEach(name => {
      const lv = readToken(light, name);
      const dv = readToken(dark, name);
      const li = el('li', 'sami-docs-swatch');
      const chips = el('div', 'sami-docs-swatch__chips');
      chips.setAttribute('aria-hidden', 'true');
      const a = el('span');
      a.style.background = lv;
      const b = el('span');
      b.style.background = dv;
      chips.appendChild(a);
      chips.appendChild(b);
      const body = el('div', 'sami-docs-swatch__body');
      body.appendChild(el('code', null, name));
      body.appendChild(el('span', null, tr('Claro') + ' ' + lv));
      body.appendChild(el('span', null, tr('Oscuro') + ' ' + dv));
      li.appendChild(chips);
      li.appendChild(body);
      ul.appendChild(li);
    });
    g.appendChild(ul);
    box.appendChild(g);
  });
}

/* ------------------------------------------------------------- escalas */

function renderScales() {
  const type = $('sami-docs-type');
  const space = $('sami-docs-space');
  const radius = $('sami-docs-radius');
  const root = document.documentElement;
  if (type && !type.children.length) {
    ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl'].forEach(k => {
      const name = '--sami-text-' + k;
      const li = el('li');
      li.appendChild(el('code', null, name + ' · ' + readToken(root, name)));
      const s = el('span', 'sami-docs-scale__sample', 'Norte Labs');
      s.style.fontSize = 'var(' + name + ')';
      li.appendChild(s);
      type.appendChild(li);
    });
  }
  if (space && !space.children.length) {
    ['1', '2', '3', '4', '5', '6', '8', '10', '12', '16'].forEach(k => {
      const name = '--sami-space-' + k;
      const li = el('li');
      li.appendChild(el('code', null, name + ' · ' + readToken(root, name)));
      const bar = el('span', 'sami-docs-scale__bar');
      bar.style.width = 'var(' + name + ')';
      li.appendChild(bar);
      space.appendChild(li);
    });
  }
  if (radius && !radius.children.length) {
    ['xs', 'sm', 'md', 'lg', 'full'].forEach(k => {
      const d = el('div', null, 'radius-' + k);
      d.style.borderRadius = 'var(--sami-radius-' + k + ')';
      radius.appendChild(d);
    });
    ['1', '2', 'pop'].forEach(k => {
      const d = el('div', null, 'shadow-' + k);
      d.style.borderRadius = 'var(--sami-radius-md)';
      d.style.boxShadow = 'var(--sami-shadow-' + k + ')';
      radius.appendChild(d);
    });
  }
}

/* ------------------------------------------------------ laboratorio de marca */

let current = SAMI_BLUE;

function report(tk) {
  const out = $('sami-docs-brand-out');
  if (!out || !tk) return;
  const r = (a, b) => contrastRatio(a, b).toFixed(1) + ':1';
  out.textContent =
    tr('Texto de marca sobre blanco') + ' ' + r(tk.light['--sami-accent-text'], '#ffffff') + ' · ' +
    tr('Tinta sobre el acento') + ' ' + r(tk.light['--sami-accent-ink'], tk.light['--sami-accent']) + ' · ' +
    tr('Tema oscuro') + ' ' + r(tk.dark['--sami-accent-text'], '#111723');
}

function preview(hex) {
  try {
    const tk = applyBrand(hex, { selector: '#sami-docs-brand-preview', id: 'sami-docs-brand-preview-css' });
    const code = $('sami-docs-brand-code');
    if (code) code.code = brandCss(hex);
    current = tk.base;
    report(tk);
  } catch (e) {
    /* color no válido mientras se escribe */
  }
}

function setupBrandLab() {
  const pick = $('sami-docs-brand-pick');
  if (!pick) return;
  // Variantes de ejemplo: solo dentro de .mi-promo y .mi-verde
  applyBrand('#e11d48', { selector: '.mi-promo', id: 'sami-docs-mi-promo' });
  applyBrand('#0f766e', { selector: '.mi-verde', id: 'sami-docs-mi-verde' });

  let saved = '';
  try {
    saved = localStorage.getItem(BRAND_KEY) || '';
  } catch (e) {
    /* sin almacenamiento */
  }
  if (saved) {
    try {
      applyBrand(saved);
      pick.value = saved;
    } catch (e) {
      saved = '';
    }
  }
  preview(saved || pick.value || SAMI_BLUE);

  const onPick = ev => preview(typeof ev.detail === 'string' ? ev.detail : pick.value);
  pick.addEventListener('samiChange', onPick);
  pick.addEventListener('samiInput', onPick);

  const apply = $('sami-docs-brand-apply');
  const reset = $('sami-docs-brand-reset');
  if (apply)
    apply.addEventListener('click', () => {
      applyBrand(current);
      try {
        localStorage.setItem(BRAND_KEY, current);
      } catch (e) {
        /* sin almacenamiento */
      }
      renderSwatches();
      const out = $('sami-docs-brand-out');
      if (out) out.textContent = tr('Marca aplicada a toda la página:') + ' ' + current;
    });
  if (reset)
    reset.addEventListener('click', () => {
      resetBrand();
      try {
        localStorage.removeItem(BRAND_KEY);
      } catch (e) {
        /* sin almacenamiento */
      }
      pick.value = SAMI_BLUE;
      preview(SAMI_BLUE);
      renderSwatches();
    });
}

/* ------------------------------------------------------------------ inicio */

/* ----------------------------------------------------------- estados */

function setupStatusDemo() {
  const T = () => window.samiToast;
  const on = (id, fn) => {
    const b = $(id);
    if (b) b.addEventListener('click', fn);
  };
  on('sami-docs-st-import', async () => {
    const id = await T().loading(tr('Importando 42 facturas…'), { description: tr('Puedes seguir trabajando.') });
    setTimeout(() => T().update(id, { title: tr('42 facturas importadas'), description: tr('Norte Labs S.A.C. · enero'), tone: 'completed' }), 1800);
  });
  on('sami-docs-st-degraded', () => T().status('degraded', tr('Pagos más lentos de lo normal'), { description: tr('Estamos revisando la pasarela.') }));
  on('sami-docs-st-critical', () => T().critical(tr('Servicio de facturación caído'), { description: tr('No se están emitiendo comprobantes.') }));
  on('sami-docs-st-expired', () => T().status('expired', tr('Tu sesión caducó'), { description: tr('Vuelve a iniciar sesión para continuar.') }));
}

/** Catálogo de iconos y funciones (dev.js): se montan cuando SAMI ya publicó window.sami. */
function mountDevSections() {
  const run = () =>
    Object.keys(DEV_SECTIONS).forEach(id => {
      const host = $(id);
      if (!host || host.childElementCount) return;
      const page = DEV_SECTIONS[id]();
      host.innerHTML = page.html;
      page.init(host);
    });
  const ready = () => window.sami && typeof window.sami.iconNames === 'function';
  if (ready()) return run();
  let tries = 0;
  const timer = setInterval(() => {
    if (ready() || ++tries > 100) {
      clearInterval(timer);
      if (ready()) run();
    }
  }, 100);
}

export function initDocs() {
  renderNav();
  renderPager();
  mountDevSections();
  watchSections();
  renderScales();
  setupBrandLab();
  setupStatusDemo();
  // Los tokens están listos cuando sami.css cargó; las muestras se pintan al final
  if (document.readyState === 'complete') renderSwatches();
  else window.addEventListener('load', renderSwatches);
  // Al cambiar de idioma: menú, muestras y textos del laboratorio
  const lang = $('sami-gallery-lang');
  if (lang)
    lang.addEventListener('samiChange', () => {
      renderNav();
      renderPager();
      renderSwatches();
      report(null);
      preview(current);
    });
}
