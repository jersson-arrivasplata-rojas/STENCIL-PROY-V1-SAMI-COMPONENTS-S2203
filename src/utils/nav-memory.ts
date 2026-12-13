/**
 * Memoria de la navegación lateral entre páginas.
 *
 * En un sitio de varias páginas HTML, cada enlace de la barra lateral carga una página
 * nueva: la barra vuelve arriba (el enlace activo queda fuera de la vista) y el foco se
 * pierde (con teclado hay que volver a recorrer todo con Tab). `rememberNav()` lo evita:
 *
 *   - al pulsar un enlace que cambia de página guarda, en sessionStorage, el scroll de la
 *     barra y a qué página se fue;
 *   - en la página nueva, `restore()` devuelve el scroll, deja el enlace activo a la vista
 *     y le pone el foco (sin mover la página).
 *
 *   import { rememberNav } from '@jersson-arrivasplata-rojas/sami';
 *   const memory = rememberNav(document.querySelector('#menu'), { key: 'docs-menu' });
 *   memory.restore(); // cuando el menú ya está pintado
 *
 * `sami-nav` lo trae incorporado con el atributo `remember` (`<sami-nav remember="docs">`).
 * En HTML plano: `sami.rememberNav(el, opts)`.
 */

export interface RememberNavOptions {
  /** Clave en sessionStorage. Usa una por menú si hay varios. */
  key?: string;
  /** Devuelve el foco al enlace activo en la página nueva (por defecto, sí). */
  focus?: boolean;
  /** Cómo encontrar el enlace activo (por defecto `[aria-current="page"]` o el que apunta a esta página). */
  activeSelector?: string;
  /** Segundos que vale lo guardado (por defecto 30): si la página tarda más, no se restaura. */
  maxAge?: number;
}

export interface NavMemory {
  /** Restaura scroll y foco si se llegó desde un enlace de este menú. Devuelve true si restauró. */
  restore(): boolean;
  /** Deja de escuchar los clics. */
  destroy(): void;
}

interface Saved {
  /** Scroll de la barra. */
  s: number;
  /** Página de destino (sin #). */
  h: string;
  /** Momento del clic. */
  t: number;
  /** Se activó con teclado (Intro): el foco se ve con su anillo. */
  k: boolean;
}

const strip = (url: string) => url.split('#')[0];

function store(): Storage | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
  } catch (e) {
    return null;
  }
}

/** Primer antecesor (o el propio elemento) que se desplaza en vertical. */
export function scrollContainer(el: HTMLElement): HTMLElement | null {
  let n: HTMLElement | null = el;
  while (n && n !== document.body && n !== document.documentElement) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && n.scrollHeight > n.clientHeight) return n;
    n = n.parentElement;
  }
  return null;
}

function linkOf(ev: Event): HTMLAnchorElement | null {
  const path = typeof (ev as any).composedPath === 'function' ? (ev as any).composedPath() : [ev.target];
  for (const n of path) {
    if (n && (n as Element).tagName === 'A' && (n as HTMLAnchorElement).href) return n as HTMLAnchorElement;
  }
  return null;
}

/** El clic carga otra página del mismo sitio en esta pestaña. */
function changesPage(a: HTMLAnchorElement, ev: MouseEvent): boolean {
  if (ev.defaultPrevented || ev.button > 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return false;
  const target = a.getAttribute('target');
  if (target && target !== '_self') return false;
  if (a.hasAttribute('download')) return false;
  let url: URL;
  try {
    url = new URL(a.href, location.href);
  } catch (e) {
    return false;
  }
  return url.origin === location.origin && strip(url.href) !== strip(location.href);
}

function visible(el: Element): boolean {
  return (el as HTMLElement).getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
}

export function rememberNav(root: HTMLElement, opts: RememberNavOptions = {}): NavMemory {
  const key = 'sami-nav-memory:' + (opts.key || 'default');
  const ss = store();

  const onClick = (ev: MouseEvent) => {
    const a = linkOf(ev);
    if (!a || !ss || !changesPage(a, ev)) return;
    // Se guarda ya: la página empieza a descargarse antes de que corra cualquier temporizador
    const sc = scrollContainer(root);
    const saved: Saved = { s: sc ? sc.scrollTop : 0, h: strip(new URL(a.href, location.href).href), t: Date.now(), k: ev.detail === 0 };
    try {
      ss.setItem(key, JSON.stringify(saved));
    } catch (e) {
      return;
    }
    // Si la app cancela el clic después (navegación SPA), no hubo cambio de página: se olvida
    setTimeout(() => {
      if (ev.defaultPrevented) {
        try {
          ss.removeItem(key);
        } catch (e) {
          /* sin almacenamiento */
        }
      }
    }, 0);
  };
  root.addEventListener('click', onClick);

  return {
    restore() {
      if (!ss) return false;
      let saved: Saved | null = null;
      try {
        saved = JSON.parse(ss.getItem(key) || 'null');
        ss.removeItem(key);
      } catch (e) {
        return false;
      }
      if (!saved || Date.now() - saved.t > (opts.maxAge || 30) * 1000 || saved.h !== strip(location.href)) return false;
      const keyboard = !!saved.k;
      const scroll = saved.s;
      const here = strip(location.href);
      const findActive = () =>
        (root.querySelector(opts.activeSelector || '[aria-current="page"]') as HTMLElement | null) ||
        (Array.prototype.find.call(root.querySelectorAll('a[href]'), (a: HTMLAnchorElement) => strip(a.href) === here) as HTMLElement | undefined) ||
        null;
      let first = true;
      const apply = (): boolean => {
        const sc = scrollContainer(root);
        // Solo la primera vez o si un repintado la devolvió arriba: no pelea con el usuario
        if (sc && (first || sc.scrollTop === 0)) sc.scrollTop = scroll;
        first = false;
        const active = findActive();
        if (!active || !visible(active)) return false;
        // A la vista dentro de la barra, sin desplazar la página
        if (sc) {
          const r = active.getBoundingClientRect();
          const b = sc.getBoundingClientRect();
          if (r.top < b.top) sc.scrollTop -= b.top - r.top + 8;
          else if (r.bottom > b.bottom) sc.scrollTop += r.bottom - b.bottom + 8;
        }
        // Si el usuario ya movió el foco a otra parte, no se le quita
        const current = document.activeElement;
        const free = !current || current === document.body || current === document.documentElement || root.contains(current);
        // focusVisible: el anillo de foco se ve si se llegó con teclado (los navegadores que no lo entienden lo ignoran)
        if (opts.focus !== false && free) active.focus({ preventScroll: true, focusVisible: keyboard } as FocusOptions);
        return opts.focus === false || document.activeElement === active || !free;
      };
      if (apply()) return true;
      // El menú puede pintarse (o hacerse visible) un poco después: se reintenta durante ~1,5 s
      let tries = 0;
      const timer = setInterval(() => {
        if (apply() || ++tries >= 15) clearInterval(timer);
      }, 100);
      return true;
    },
    destroy() {
      root.removeEventListener('click', onClick);
    },
  };
}
