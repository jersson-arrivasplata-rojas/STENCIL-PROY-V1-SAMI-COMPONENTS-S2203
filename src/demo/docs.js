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
import { DOC_CATEGORIES, DOC_COMPONENTS } from './docs-map.js';
import { setupPhonePreview } from './docs-phone.js';
import { SITE, sectionOf } from './site.js';
import { paintTopnav } from './site-nav.js';

const BRAND_KEY = 'sami-docs-brand';
const SAMI_BLUE = '#0652dd';

/** Grupos del menú lateral de la guía; `section` es su pestaña en la barra superior (site.js). */
const GUIDE = [
  {
    section: 'docs',
    heading: 'Guía',
    items: [
      { label: 'Introducción', href: '#sami-docs-intro', icon: 'book-open' },
      { label: 'Qué es SAMI y qué incluye', href: '#sami-docs-overview', icon: 'layout-grid' },
      { label: 'Instalación', href: '#sami-docs-install', icon: 'rocket' },
      { label: 'Cargar solo algunos componentes', href: '#sami-docs-partial', icon: 'package' },
      { label: 'Apps móviles e híbridas', href: '#sami-gallery-cat-movil', icon: 'smartphone' },
      { label: 'Solicitar una mejora', href: '#sami-docs-request', icon: 'message-square' },
    ],
  },
  {
    // Una página propia (components-css.html): para quien no carga JavaScript
    section: 'css',
    heading: 'Usar solo el CSS',
    items: [
      { label: 'Usar solo el CSS', href: '#sami-docs-css', icon: 'paintbrush' },
      { label: 'Tema y marca sin JavaScript', href: '#sami-docs-css-theme', icon: 'palette' },
      { label: 'Contenedores y rejilla', href: '#sami-docs-css-layout', icon: 'layout-grid' },
      { label: 'Espacios y utilidades', href: '#sami-docs-css-utils', icon: 'settings' },
      { label: 'Tipografía y contenido', href: '#sami-docs-css-type', icon: 'type' },
      { label: 'Botones, insignias y avisos', href: '#sami-docs-css-kit', icon: 'puzzle' },
      { label: 'Formularios', href: '#sami-docs-css-forms', icon: 'check' },
      { label: 'Paneles y tarjetas', href: '#sami-docs-css-panels', icon: 'layout-template' },
      { label: 'Tablas', href: '#sami-docs-css-tables', icon: 'table' },
      { label: 'Estados y texturas', href: '#sami-docs-css-status', icon: 'activity' },
      { label: 'Pantalla completa solo con CSS', href: '#sami-docs-css-page', icon: 'monitor' },
    ],
  },
  {
    section: 'diseno',
    heading: 'Marca y diseño',
    items: [
      { label: 'Marca SAMI', href: '#sami-docs-brand', icon: 'sparkles' },
      { label: 'Colores', href: '#sami-docs-colors', icon: 'palette' },
      { label: 'Cambiar el color de marca', href: '#sami-docs-theme', icon: 'wand' },
      { label: 'Tema completo de la interfaz', href: '#sami-docs-uitheme', icon: 'palette' },
      { label: 'Estados y severidad', href: '#sami-docs-status', icon: 'activity' },
      { label: 'Botones y colores propios', href: '#sami-docs-variants', icon: 'puzzle' },
      { label: 'Tipografía y espacios', href: '#sami-docs-foundations', icon: 'type' },
      { label: 'Tus propios componentes', href: '#sami-docs-own', icon: 'shapes' },
      { label: 'Catálogo de iconos', href: 'iconos.html', icon: 'sparkles' },
    ],
  },
  {
    // Una página propia (components-skills.html): SAMI para agentes de IA
    section: 'skills',
    heading: 'SAMI Skills para IA',
    items: [
      { label: 'Qué son las SAMI Skills', href: '#sami-docs-skills', icon: 'bot' },
      { label: 'Para qué te sirven', href: '#sami-docs-skills-why', icon: 'sparkles' },
      { label: 'Instalar en tu agente', href: '#sami-docs-skills-install', icon: 'download' },
      { label: 'Cómo usarlas', href: '#sami-docs-skills-use', icon: 'message-square' },
      { label: 'Qué incluyen', href: '#sami-docs-skills-content', icon: 'folder-open' },
      { label: 'Mantenerlas al día', href: '#sami-docs-skills-update', icon: 'refresh' },
    ],
  },
  {
    section: 'docs',
    heading: 'Personalizar y extender',
    items: [
      { label: 'Estilos desde un solo lugar', href: '#sami-docs-tokens', icon: 'settings' },
      { label: 'CSS de cualquier componente', href: '#sami-docs-override', icon: 'paintbrush' },
      { label: 'Validación con pattern', href: '#sami-docs-pattern', icon: 'check' },
      { label: 'Funciones JavaScript', href: '#sami-docs-functions', icon: 'square-code' },
      { label: 'Añadir un idioma', href: '#sami-docs-i18n', icon: 'globe' },
      { label: 'Extender componentes', href: '#sami-docs-extend', icon: 'puzzle' },
      { label: 'Microfrontends y micro-apps', href: '#sami-docs-mfe', icon: 'workflow' },
      { label: 'Sitios web con SAMI', href: '#sami-docs-sites', icon: 'monitor' },
    ],
  },
];

/** Categorías de componentes: una página cada una (de gallery-map.js). */
const CATEGORIES = GALLERY_PAGES.filter(p => p.cat);

/** Solo del proyecto SAMI: al final de Documentación, fuera de la barra superior. */
const PROJECT = {
  section: 'docs',
  heading: 'Proyecto',
  items: [
    { label: 'Créditos y licencias', href: '#sami-docs-credits', icon: 'scale' },
    { label: 'Creador', href: '#sami-docs-author', icon: 'user' },
    { label: 'Cómo aportar', href: '#sami-docs-contribute', icon: 'git-pull-request' },
  ],
};

const $ = id => document.getElementById(id);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* ------------------------------------------------------------ navegación */

let active = '';

/** Página actual (components.html en la raíz de la carpeta). */
const CURRENT = (location.pathname.split('/').pop() || '').toLowerCase() || 'components.html';

/**
 * Sección del sitio de esta página (SITE, en site.js). Las categorías de la galería son ejemplos de
 * componentes: van con «Componentes». Las páginas generadas la traen en data-docs-section.
 */
const SECTION = CATEGORIES.some(c => c.file === CURRENT) ? 'componentes' : document.body.getAttribute('data-docs-section') || sectionOf(CURRENT);
/** Enlaces antiguos a secciones que ahora son una página de la barra superior. */
const MOVED = { 'sami-docs-icons': 'iconos.html' };
const NARROW = typeof matchMedia === 'function' ? matchMedia('(max-width: 899px)') : null;

/** Enlace a una sección: «#id» si está en esta página, «pagina.html#id» si está en otra. */
function link(href) {
  const id = href.charAt(0) === '#' ? href.slice(1) : '';
  const file = id && GALLERY_IDS[id];
  return !file || file === CURRENT ? href : file + href;
}

/** Grupos de la guía, en el orden de las páginas (todas las secciones). */
const DOC_GROUPS = () => GUIDE.concat([PROJECT]);
/** Grupos de la guía de la sección actual (Guía SAMI, Solo CSS o Diseño). */
const SECTION_GROUPS = () => DOC_GROUPS().filter(g => g.section === SECTION);

/**
 * «En esta página»: los h2 con id de la página (y sus h3 con id, como hijos). Sirve para
 * Ejemplos e Iconos, que son una sola página larga.
 */
function onThisPage() {
  const main = document.querySelector('main') || document.body;
  const items = [];
  Array.prototype.forEach.call(main.querySelectorAll('h2[id]'), h => {
    const sec = h.closest('section');
    // Hijos: los h3 marcados con data-toc (p. ej. los tipos de pantalla de Ejemplos)
    const subs = sec ? Array.prototype.slice.call(sec.querySelectorAll('h3[id][data-toc]')) : [];
    const item = { label: h.textContent.trim(), href: '#' + h.id, active: active === h.id };
    if (subs.length > 1) item.children = subs.map(x => ({ label: x.textContent.trim(), href: '#' + x.id, active: active === x.id }));
    items.push(item);
  });
  return items;
}

/**
 * Menú lateral según la sección de la barra superior, sin repetirla:
 *  - Guía SAMI, Solo CSS y Diseño: los grupos de la guía de esa sección (Diseño incluye Iconos).
 *    (Proyecto va al final de Documentación: es solo de SAMI).
 *  - Componentes (índice, categorías y fichas): todas las categorías con sus componentes.
 *  - Iconos: las partes de su página. (Ejemplos es la suite: tiene su propio menú.)
 */
function navData() {
  const mark = items =>
    items.map(i => ({
      label: tr(i.label),
      href: link(i.href),
      icon: i.icon,
      badge: i.badge,
      // Enlace a otra página (Catálogo de iconos): activo en esa página
      active: i.href.charAt(0) === '#' ? GALLERY_IDS[i.href.slice(1)] === CURRENT && i.href === '#' + active : i.href === CURRENT,
    }));
  const groups = [];
  // En pantallas estrechas la barra superior se oculta: sus secciones van arriba del menú
  if (NARROW && NARROW.matches)
    groups.push({ heading: tr('Secciones'), items: SITE.map(s => ({ label: tr(s.label), href: s.href, icon: s.icon, active: s.id === SECTION && s.href === CURRENT })) });
  if (SECTION === 'componentes') {
    // Cada categoría se despliega: sus ejemplos (la página de la galería) y una página por componente
    const cats = DOC_CATEGORIES.map(c => {
      const comps = DOC_COMPONENTS.filter(x => x.cat === c.cat);
      const children = [];
      if (c.file.indexOf('#') < 0)
        children.push({ label: tr('Ejemplos de la categoría'), href: c.file === CURRENT ? '#sami-gallery-cat-' + c.cat : c.file, icon: 'layout-grid', active: c.file === CURRENT });
      comps.forEach(x => children.push({ label: tr(x.name), href: x.file, active: x.file === CURRENT }));
      return { label: tr(c.title), icon: c.icon, badge: comps.length, children };
    });
    return groups.concat([
      {
        heading: tr('Componentes'),
        items: [{ label: tr('Todos los componentes'), href: 'componentes.html', icon: 'layout-grid', badge: DOC_COMPONENTS.length, active: CURRENT === 'componentes.html' }].concat(cats),
      },
    ]);
  }
  if (CURRENT === 'iconos.html') {
    // Iconos es parte de Diseño: su grupo y, debajo, las partes de esta página
    const extra = [{ heading: tr('Relacionado'), items: [{ label: 'sami-icon', href: 'componente-icon.html', icon: 'sparkles' }, { label: tr('Funciones JavaScript'), href: link('#sami-docs-functions'), icon: 'square-code' }] }];
    return groups.concat(SECTION_GROUPS().map(g => ({ heading: tr(g.heading), items: mark(g.items) })), [{ heading: tr('Iconos'), items: onThisPage() }], extra);
  }
  return groups.concat(SECTION_GROUPS().map(g => ({ heading: tr(g.heading), items: mark(g.items) })));
}

/** Barra superior (sami-nav-overflow): secciones traducidas y la actual marcada (site-nav.js). */
const markTopnav = () => paintTopnav(SECTION);

/** Buscador de la barra superior (Ctrl + K): guías, categorías, componentes, ejemplos e iconos. */
function renderSearch() {
  const pal = $('sami-docs-search');
  if (!pal) return;
  const items = [];
  SITE.forEach(s => items.push({ id: 'site-' + s.id, label: tr(s.label), group: tr('Secciones'), icon: s.icon, href: s.href }));
  GUIDE.concat([PROJECT]).forEach(g =>
    g.items.forEach(i => items.push({ id: 'guide-' + i.href.slice(1), label: tr(i.label), group: tr(g.heading), icon: i.icon, href: link(i.href) })),
  );
  CATEGORIES.forEach(c => items.push({ id: 'cat-' + c.cat, label: tr(c.title), group: tr('Ejemplos'), icon: c.icon, href: c.file, hint: tr('{n} ejemplos').replace('{n}', c.cards) }));
  const catOf = {};
  DOC_CATEGORIES.forEach(c => (catOf[c.cat] = c));
  DOC_COMPONENTS.forEach(x =>
    items.push({ id: x.tag, label: tr(x.name), group: tr('Componentes'), icon: (catOf[x.cat] || {}).icon || 'box', href: x.file, hint: x.tag, keywords: [x.tag, x.name, x.en, x.pt].join(' ') }),
  );
  pal.items = items;
}

/** Filtro del índice de componentes (componentes.html). */
function setupIndex() {
  const q = $('sami-docs-idx-q');
  if (!q) return;
  const status = $('sami-docs-idx-status');
  const empty = $('sami-docs-idx-empty');
  const lis = Array.prototype.slice.call(document.querySelectorAll('.sami-docs-idx-grid > li'));
  const groups = Array.prototype.slice.call(document.querySelectorAll('.sami-docs-idx-group'));
  const fold = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const keys = lis.map(li => fold(li.getAttribute('data-q') + ' ' + li.textContent));
  const apply = () => {
    const words = fold(q.value).split(/\s+/).filter(Boolean);
    let n = 0;
    lis.forEach((li, i) => {
      const hit = words.every(w => keys[i].indexOf(w) >= 0);
      li.hidden = !hit;
      if (hit) n++;
    });
    groups.forEach(g => (g.hidden = !g.querySelector('.sami-docs-idx-grid > li:not([hidden])')));
    if (empty) empty.hidden = n > 0;
    if (status) status.textContent = (words.length ? tr('{n} de {t} componentes') : tr('{t} componentes')).replace('{n}', n).replace('{t}', lis.length);
  };
  q.addEventListener('samiInput', apply);
  q.addEventListener('input', apply);
  apply();
  return apply;
}
let refreshIndex = null;

function renderNav() {
  const nav = $('sami-docs-nav');
  if (!nav) return;
  // Al pasar a otra página de la galería, la barra conserva su scroll y el foco vuelve al enlace activo
  nav.remember = 'sami-docs-nav';
  nav.data = navData();
}

/**
 * Los enlaces antiguos apuntaban a una sola página (components.html#sami-docs-icons…).
 * Si la sección vive ahora en otra página, va allí. Devuelve true si redirige.
 */
export function redirectLegacyHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || document.getElementById(id)) return false;
  const file = GALLERY_IDS[id] || MOVED[id];
  if (!file || file === CURRENT) return false;
  location.replace(file + location.search + (id === 'sami-gallery-cats' ? '' : '#' + id));
  return true;
}

function watchSections() {
  const ids = [];
  if (CURRENT === 'iconos.html')
    onThisPage().forEach(i => [i].concat(i.children || []).forEach(x => ids.push(x.href.slice(1))));
  else SECTION_GROUPS().forEach(g => g.items.forEach(i => i.href.charAt(0) === '#' && ids.push(i.href.slice(1))));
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

/* ------------------------------------------------------ probar métodos */

/** Resultado de un método, legible: «Hecho», un Blob, un canvas, un texto largo recortado o JSON. */
function describeResult(v) {
  if (v === undefined) return '✓ ' + tr('Hecho');
  if (typeof Blob !== 'undefined' && v instanceof Blob) return 'Blob · ' + (v.type || '—') + ' · ' + v.size + ' bytes';
  if (typeof HTMLCanvasElement !== 'undefined' && v instanceof HTMLCanvasElement) return 'canvas · ' + v.width + ' × ' + v.height + ' px';
  if (typeof v === 'string') return v.length > 600 ? v.slice(0, 600) + '…  (' + v.length + ')' : v || '""';
  let text;
  try {
    text = JSON.stringify(v, null, 2);
  } catch (e) {
    text = String(v);
  }
  return text && text.length > 1500 ? text.slice(0, 1500) + '\n…' : String(text);
}

/**
 * Fichas de componentes: los botones de «Probar sus métodos» (data-sami-method y
 * data-sami-args) llaman al método sobre el primer ejemplo en vivo de la página.
 */
function setupMethods() {
  Array.prototype.forEach.call(document.querySelectorAll('[data-sami-methods]'), box => {
    const tag = box.getAttribute('data-sami-methods');
    const out = box.querySelector('.sami-docs-methods__out');
    const examples = document.querySelector('[aria-labelledby="sami-docs-c-examples"]');
    box.addEventListener('click', ev => {
      const btn = ev.target.closest ? ev.target.closest('[data-sami-method]') : null;
      if (!btn) return;
      const name = btn.getAttribute('data-sami-method');
      let args = [];
      try {
        args = JSON.parse(btn.getAttribute('data-sami-args') || '[]');
      } catch (e) {
        args = [];
      }
      let target = (examples && examples.querySelector(tag)) || document.querySelector(tag);
      // sami-toaster vive al final de <body> y se crea al primer aviso: si aún no está, se crea
      if (!target && tag === 'sami-toaster' && customElements.get(tag)) target = document.body.appendChild(document.createElement(tag));
      if (!target || typeof target[name] !== 'function') {
        out.textContent = tr('No hay un ejemplo en vivo de este componente en la página.');
        return;
      }
      const call = name + '(' + args.map(a => JSON.stringify(a)).join(', ') + ')';
      out.textContent = call + ' …';
      Promise.resolve()
        .then(() => target[name].apply(target, args))
        .then(
          v => (out.textContent = call + '\n' + describeResult(v)),
          e => (out.textContent = call + '\nError: ' + ((e && e.message) || e)),
        );
    });
  });
}

export function initDocs() {
  renderNav();
  // «Anterior / Siguiente» es un sami-pager que dejan hecho los generadores (i18n.js traduce sus títulos)
  // Pestañas que caben y el resto en «Más» (sami-nav-overflow)
  markTopnav();
  renderSearch();
  refreshIndex = setupIndex();
  // Al cruzar el ancho de la barra superior, las secciones del sitio entran o salen del menú lateral
  if (NARROW) {
    const onNarrow = () => renderNav();
    if (NARROW.addEventListener) NARROW.addEventListener('change', onNarrow);
    else if (NARROW.addListener) NARROW.addListener(onNarrow);
  }
  mountDevSections();
  watchSections();
  setupBrandLab();
  setupStatusDemo();
  setupPhonePreview();
  setupMethods();
  // Guía → «Solicitar una mejora»: los componentes del índice como opciones de «¿Sobre qué?»
  const fb = $('sami-docs-request-form');
  if (fb) fb.topics = DOC_COMPONENTS.map(x => ({ value: x.tag, label: tr(x.name) + ' · ' + x.tag }));
  // Diseño → «Tus propios componentes»: los ejemplos en vivo (norte-*) solo se cargan en esa página
  if ($('sami-docs-own-demo')) import('./own-components.js').then(m => m.setupOwnDemo());
  // Al cambiar de idioma: menú, muestras y textos del laboratorio
  const lang = $('sami-gallery-lang');
  if (lang)
    lang.addEventListener('samiChange', () => {
      markTopnav();
      renderNav();
      renderSearch();
      if (refreshIndex) refreshIndex();
      report(null);
      preview(current);
    });
}
