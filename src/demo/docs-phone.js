/**
 * «Vista de escritorio | Vista móvil» en cada ejemplo de la documentación.
 *
 * Dos tipos de tarjeta, el mismo selector y el mismo teléfono (view-toggle.js):
 * - Fichas de componente (.sami-docs-ex-card): docs-site.js deja un <template class="sami-docs-src">
 *   con el HTML del ejemplo sin hidratar; «Vista móvil» lo pinta en un iframe de 390 px (srcdoc,
 *   mismo origen: sami.css, gallery.css y sami.esm.js ya están en caché).
 * - Tarjetas de la galería y de la guía (section.sami-gallery-card): el iframe abre la misma página
 *   con ?solo=<id del título>, que muestra solo esa tarjeta con todo su JavaScript (gallery-demo.js).
 * En los dos casos las media queries, matchMedia y los elementos fijos (sami-fab,
 * sami-bottom-nav) se comportan como en un teléfono.
 *
 * data-frame="screen": el ejemplo ocupa una pantalla (alto fijo, como un teléfono).
 * data-js="id:prop,prop;…": propiedades que el código de la galería asigna por JavaScript;
 * se copian del ejemplo de escritorio al del iframe.
 */
import { isPhoneEmbed, phoneFrame, phoneUrl, setupPageView, syncThemeToFrames, viewSwitch } from './view-toggle.js';

const SCREEN_H = 640;
/** Componentes que abren paneles, hojas o listas: su vista móvil necesita alto de teléfono. */
const TALL = /<sami-(category-menu|navbar|app-shell|modal|drawer|sheet|action-sheet|alert-dialog|command-palette|lightbox|tour|select|combobox|dropdown|popover|menu-item|date-picker|range-calendar|time-picker|datetime-button|wheel-picker|onboarding|loading|cookie-consent|toaster|share|locale-picker|language-switcher|account-button|export-button)\b/;
const TALL_H = 560;
const SOLO_PARAM = 'solo';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const titleOf = card => ((card.querySelector('.sami-gallery-card__title') || {}).textContent || '').trim();

function srcdoc(tpl) {
  const root = document.documentElement;
  const attrs = ['lang', 'dir', 'data-theme', 'style']
    .filter(a => root.hasAttribute(a))
    .map(a => ` ${a}="${esc(root.getAttribute(a))}"`)
    .join('');
  const theme = document.getElementById('sami-theme');
  const base = new URL('.', location.href).href;
  const screen = tpl.getAttribute('data-frame') === 'screen';
  return `<!DOCTYPE html>
<html${attrs}>
<head>
<meta charset="utf-8" />
<base href="${esc(base)}" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<link rel="stylesheet" href="../build/sami.css" />
<link rel="stylesheet" href="gallery.css" />
${theme ? `<style>${theme.textContent}</style>` : ''}
<script type="module" src="../build/sami.esm.js"></script>
</head>
<body class="sami-docs-phone-body${screen ? ' is-screen' : ''}">
${tpl.innerHTML}
<script src="gallery-demo.js"></script>
<script type="module">import { autoTranslate } from './i18n.js'; autoTranslate(document.body);</script>
</body>
</html>`;
}

/** Copia al iframe las propiedades que el ejemplo de escritorio recibió por JavaScript. */
function copyProps(tpl, win) {
  const spec = tpl.getAttribute('data-js');
  if (!spec) return;
  spec.split(';').forEach(part => {
    const [id, list] = part.split(':');
    const from = document.getElementById(id);
    const to = win.document.getElementById(id);
    if (!from || !to || !list) return;
    list.split(',').forEach(prop => {
      const v = from[prop];
      if (v === undefined) return;
      try {
        // Objetos y listas: copia en el iframe (otro contexto de JavaScript)
        to[prop] = v && typeof v === 'object' ? win.JSON.parse(JSON.stringify(v)) : v;
      } catch (e) {
        to[prop] = v;
      }
    });
  });
}

/** El teléfono de una tarjeta: srcdoc de su plantilla o la misma página con ?solo=. */
function build(card) {
  const tpl = card.querySelector(':scope > template.sami-docs-src');
  if (tpl) {
    const screen = tpl.getAttribute('data-frame') === 'screen';
    const tall = TALL.test(tpl.innerHTML);
    return phoneFrame({
      title: titleOf(card),
      srcdoc: srcdoc(tpl),
      height: screen ? SCREEN_H : tall ? TALL_H : 200,
      min: tall ? TALL_H : 160,
      fixed: screen,
      onLoad: win => copyProps(tpl, win),
    });
  }
  const tall = TALL.test(card.innerHTML);
  const src = phoneUrl({ [SOLO_PARAM]: card.dataset.docsSolo }, location.href.split('#')[0]);
  return phoneFrame({ title: titleOf(card), src, height: tall ? TALL_H : 360, min: tall ? TALL_H : 200 });
}

/**
 * Lo que se oculta en la vista móvil: en las fichas, el ejemplo (data-docs-preview); en la
 * galería, todo menos el título, la descripción, el selector, el teléfono y el código.
 */
function previews(card) {
  const marked = card.querySelector(':scope > [data-docs-preview]');
  if (marked) return [marked];
  const keep = '.sami-gallery-card__title, .sami-gallery-card__title + p, .sami-docs-view, .sami-docs-phone, sami-code-snippet, template, script, [hidden]:not([data-docs-hid])';
  return Array.prototype.filter.call(card.children, el => !el.matches(keep));
}

function setView(card, mobile) {
  let phone = card.querySelector(':scope > .sami-docs-phone');
  const shown = previews(card);
  if (mobile && !phone) {
    phone = build(card);
    card.querySelector(':scope > .sami-docs-view').after(phone);
  }
  shown.forEach(el => {
    el.hidden = mobile;
    if (mobile) el.setAttribute('data-docs-hid', '');
    else el.removeAttribute('data-docs-hid');
  });
  if (phone) phone.hidden = !mobile;
}

/** Vuelve a pintar las vistas móviles abiertas y los textos del selector (cambio de idioma). */
function refresh() {
  document.querySelectorAll('.sami-gallery-card > .sami-docs-phone').forEach(phone => {
    const card = phone.parentElement;
    const open = !phone.hidden;
    phone.remove();
    if (open) setView(card, true);
  });
  document.querySelectorAll('.sami-gallery-card > .sami-docs-view').forEach(s => s.repaint && s.repaint());
}

/** Prepara una tarjeta: pone el selector encima de su ejemplo. */
function prepare(card) {
  if (card.querySelector(':scope > .sami-docs-view')) return;
  const tpl = card.querySelector(':scope > template.sami-docs-src');
  let before;
  if (tpl) {
    before = tpl.previousElementSibling;
    if (!before) return;
    before.setAttribute('data-docs-preview', '');
  } else {
    // Galería: hace falta el id del título para abrir solo esta tarjeta
    const title = card.querySelector(':scope > .sami-gallery-card__title[id]');
    if (!title) return;
    card.dataset.docsSolo = title.id;
    const next = title.nextElementSibling;
    before = next && next.matches('p') ? next.nextElementSibling : next;
    if (!before || before.matches('sami-code-snippet')) return;
  }
  before.before(viewSwitch(mobile => setView(card, mobile)));
}

/**
 * Dentro del teléfono de una tarjeta de la galería (?solo=<id>): solo esa tarjeta, sin la
 * estructura de la página. Devuelve true si la página está en ese modo.
 */
export function enterSolo() {
  const id = new URLSearchParams(location.search).get(SOLO_PARAM);
  if (!id) return false;
  const title = document.getElementById(id);
  const card = title && title.closest('.sami-gallery-card');
  if (!card) return false;
  document.documentElement.classList.add('is-docs-solo');
  const main = document.createElement('main');
  main.className = 'sami-docs-solo';
  document.body.prepend(main);
  main.appendChild(card);
  const shell = document.querySelector('sami-app-shell');
  if (shell) shell.style.display = 'none';
  return true;
}

export function setupPhonePreview() {
  if (isPhoneEmbed()) {
    document.documentElement.classList.add('is-phone-embed');
    return;
  }
  const cards = document.querySelectorAll('section.sami-gallery-card');
  if (!cards.length) {
    // Páginas de la guía sin tarjetas (Marca, Solo CSS, Personalizar…): la página entera en un teléfono
    // El selector va en el hueco de acciones de la cabecera (sami-page-header, slot="actions")
    const head = document.querySelector('.sami-docs-head-actions');
    if (head) setupPageView(head, { iconOnly: false });
    return;
  }
  cards.forEach(prepare);
  const lang = document.getElementById('sami-gallery-lang');
  if (lang) lang.addEventListener('samiChange', () => setTimeout(refresh));
  syncThemeToFrames();
}
