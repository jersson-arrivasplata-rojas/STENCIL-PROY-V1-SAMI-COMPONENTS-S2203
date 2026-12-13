/**
 * «Escritorio | Móvil» para todo lo de demo/: una sola implementación.
 *
 * - viewSwitch(): el selector, hecho con sami-segmented (nada de botones sueltos).
 * - phoneFrame(): el marco de teléfono de 390 px con su iframe; se ajusta al alto del
 *   contenido o, en pantallas (`screen`), tiene alto fijo.
 * - setupPageView(): para las páginas completas (Ejemplos, el sitio y la app móvil): «Móvil»
 *   abre la misma página, en la misma ruta, dentro de un teléfono en un sami-modal.
 * - isPhoneEmbed(): la página se está viendo dentro de ese teléfono (?vista=movil): sin selector.
 *
 * Las tarjetas de la galería y de las fichas de componente lo usan desde docs-phone.js.
 */
import { tr } from './i18n.js';

export const PHONE_WIDTH = 390;
const EMBED_PARAM = 'vista';
const EMBED_VALUE = 'movil';

export const isPhoneEmbed = () => new URLSearchParams(location.search).get(EMBED_PARAM) === EMBED_VALUE;

/** URL de esta página (o de `href`) para verla dentro del teléfono; `extra` añade parámetros. */
export function phoneUrl(extra = {}, href = location.href) {
  const u = new URL(href);
  u.searchParams.set(EMBED_PARAM, EMBED_VALUE);
  Object.keys(extra).forEach(k => u.searchParams.set(k, extra[k]));
  return u.href;
}

/**
 * Selector «Vista de escritorio | Vista móvil». `onChange(mobile)` al cambiar.
 * `iconOnly` para barras estrechas (el nombre queda como etiqueta accesible y título).
 */
export function viewSwitch(onChange, { label = 'Vista del ejemplo', iconOnly = false } = {}) {
  const seg = document.createElement('sami-segmented');
  seg.className = 'sami-docs-view';
  seg.setAttribute('size', 'sm');
  seg.setAttribute('value', 'desktop');
  if (iconOnly) seg.setAttribute('icon-only', '');
  const paint = () => {
    seg.setAttribute('label', tr(label));
    const opts = [
      { value: 'desktop', label: tr('Vista de escritorio'), icon: 'monitor' },
      { value: 'mobile', label: tr('Vista móvil'), icon: 'smartphone' },
    ];
    if (iconOnly) opts.forEach(o => (o.title = o.label));
    seg.setAttribute('options', JSON.stringify(opts));
  };
  paint();
  seg.addEventListener('samiChange', e => {
    e.stopPropagation();
    onChange(e.detail === 'mobile');
  });
  /** Vuelve a escribir los textos (cambio de idioma). */
  seg.repaint = paint;
  /** Marca una vista sin avisar (p. ej. al cerrar el teléfono). */
  seg.select = mobile => {
    seg.value = mobile ? 'mobile' : 'desktop';
    seg.setAttribute('value', seg.value);
  };
  return seg;
}

/**
 * Marco de teléfono con un iframe. `src` (otra página o la misma con ?vista=movil) o
 * `srcdoc` (un ejemplo suelto). `height`: alto inicial; `fixed`: no se ajusta al contenido.
 */
export function phoneFrame({ title = '', src = '', srcdoc = '', height = 560, min = 160, fixed = false, caption = '390 px de ancho, como un teléfono.', onLoad } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sami-docs-phone';
  const device = document.createElement('div');
  device.className = 'sami-docs-phone__device';
  const frame = document.createElement('iframe');
  frame.title = tr('Vista móvil') + (title ? ': ' + title : '');
  frame.setAttribute('allow', 'clipboard-write');
  frame.style.width = PHONE_WIDTH + 'px';
  frame.style.height = height + 'px';
  frame.addEventListener('load', () => {
    const win = frame.contentWindow;
    if (!win) return;
    if (onLoad) onLoad(win, frame);
    if (fixed || typeof ResizeObserver === 'undefined') return;
    const doc = win.document;
    const fit = () => {
      const h = Math.max(doc.documentElement.scrollHeight, doc.body ? doc.body.scrollHeight : 0);
      frame.style.height = Math.min(Math.max(h, min), 1600) + 'px';
    };
    if (doc.body) new ResizeObserver(fit).observe(doc.body);
    fit();
  });
  if (srcdoc) frame.srcdoc = srcdoc;
  else frame.src = src;
  device.appendChild(frame);
  wrap.appendChild(device);
  if (caption) {
    const cap = document.createElement('p');
    cap.className = 'sami-docs-phone__cap';
    cap.textContent = tr(caption);
    wrap.appendChild(cap);
  }
  return wrap;
}

/** Pasa el tema claro u oscuro a los teléfonos abiertos sin recargarlos. */
let themeSync = false;
export function syncThemeToFrames() {
  if (themeSync) return;
  themeSync = true;
  new MutationObserver(() => {
    const t = document.documentElement.getAttribute('data-theme');
    document.querySelectorAll('.sami-docs-phone iframe').forEach(f => {
      const r = f.contentDocument && f.contentDocument.documentElement;
      if (!r) return;
      if (t) r.setAttribute('data-theme', t);
      else r.removeAttribute('data-theme');
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/**
 * Páginas completas: pone el selector en `target` y, con «Móvil», abre esta misma página
 * (misma ruta, mismo idioma y tema) en un teléfono dentro de un sami-modal.
 */
export function setupPageView(target, { iconOnly = true, label = 'Vista de la página', prepend = false } = {}) {
  if (isPhoneEmbed()) {
    document.documentElement.classList.add('is-phone-embed');
    return null;
  }
  if (!target) return null;
  let modal = null;
  const close = () => {
    if (modal) modal.open = false;
  };
  const seg = viewSwitch(mobile => {
    if (!mobile) return close();
    if (!modal) {
      modal = document.createElement('sami-modal');
      modal.className = 'sami-docs-phone-modal';
      modal.setAttribute('size', 'md');
      modal.addEventListener('samiClose', () => {
        seg.select(false);
        // El iframe se vuelve a crear al abrir: así sigue la ruta actual
        modal.querySelectorAll('.sami-docs-phone').forEach(n => n.remove());
      });
      document.body.appendChild(modal);
    }
    modal.setAttribute('heading', tr('Vista móvil'));
    const h = Math.max(420, Math.min(780, window.innerHeight - 220));
    modal.appendChild(phoneFrame({ title: document.title, src: phoneUrl(), height: h, fixed: true }));
    modal.open = true;
  }, { label, iconOnly });
  if (prepend) target.prepend(seg);
  else target.appendChild(seg);
  syncThemeToFrames();
  return seg;
}
