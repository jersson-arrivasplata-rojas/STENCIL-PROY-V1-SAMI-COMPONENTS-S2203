/**
 * Atajos del DOM y filtro de elementos visibles.
 *
 *   import { byId, qsa, filterElements } from '@jersson-arrivasplata-rojas/sami';
 *   const { shown } = filterElements('#productos .card', 'cafe');   // busca «café», «Café»…
 *   filterElements('.sami-gallery-card', 'FORM', { by: 'class', target: 'self' });
 *
 * filterElements oculta con el atributo `hidden` (lo respetan lectores de pantalla
 * y el CSS de SAMI) y devuelve cuántos quedan, para anunciar «3 resultados».
 */

type Root = Document | DocumentFragment | Element;

const doc = (): Document | null => (typeof document !== 'undefined' ? document : null);

/** `document.getElementById` con tipo. También busca dentro de un shadow root o fragmento. */
export function byId<T extends HTMLElement = HTMLElement>(id: string, root?: Root): T | null {
  const r: any = root || doc();
  if (!r) return null;
  if (typeof r.getElementById === 'function') return r.getElementById(id) as T | null;
  return r.querySelector(`#${cssEscape(id)}`) as T | null;
}

/** Primer elemento que coincide con el selector. */
export function qs<T extends Element = HTMLElement>(selector: string, root?: Root): T | null {
  const r: any = root || doc();
  return r ? (r.querySelector(selector) as T | null) : null;
}

/** Todos los elementos que coinciden, como array (con map, filter…). */
export function qsa<T extends Element = HTMLElement>(selector: string, root?: Root): T[] {
  const r: any = root || doc();
  return r ? (Array.prototype.slice.call(r.querySelectorAll(selector)) as T[]) : [];
}

/** Escapa un id o clase para usarlo en un selector. */
export function cssEscape(value: string): string {
  const w: any = typeof window !== 'undefined' ? window : null;
  if (w && w.CSS && typeof w.CSS.escape === 'function') return w.CSS.escape(value);
  return String(value).replace(/([^\w-])/g, '\\$1');
}

/** Minúsculas y sin tildes: «Árbol Ñandú» → «arbol nandu». Para comparar búsquedas. */
export function normalizeText(value: unknown): string {
  const s = value === undefined || value === null ? '' : String(value);
  const folded = typeof (s as any).normalize === 'function' ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  return folded.toLowerCase().replace(/\s+/g, ' ').trim();
}

export type FilterSource = 'text' | 'class' | string | ((el: HTMLElement) => string);
export type FilterTarget = 'self' | 'parent' | string | ((el: HTMLElement) => HTMLElement | null);
export type FilterMatch = 'includes' | 'startsWith' | 'exact' | 'words' | 'token' | ((haystack: string, query: string) => boolean);

export interface FilterOptions {
  /** De dónde sale el texto: `text` (por defecto), `class`, el nombre de un atributo (`data-tags`) o una función. */
  by?: FilterSource;
  /** Qué se oculta: el propio elemento (por defecto), `parent`, un selector para `closest()` o una función. */
  target?: FilterTarget;
  /**
   * Cómo se compara: `includes` (por defecto), `startsWith`, `exact`, `words` (todas las palabras, en cualquier orden),
   * `token` (palabras completas: «te» no coincide con «item»; por defecto con `by: 'class'`) o una función.
   */
  match?: FilterMatch;
  /** Dónde buscar (por defecto, el documento). */
  root?: Root;
  /** Distingue tildes y mayúsculas. */
  exact?: boolean;
}

export interface FilterResult {
  shown: number;
  total: number;
  /** Elementos que siguen visibles. */
  visible: HTMLElement[];
}

function sourceText(el: HTMLElement, by: FilterSource): string {
  if (typeof by === 'function') return by(el) || '';
  if (by === 'text') return el.textContent || '';
  if (by === 'class') return el.getAttribute('class') || '';
  return el.getAttribute(by) || '';
}

function targetOf(el: HTMLElement, target: FilterTarget): HTMLElement | null {
  if (typeof target === 'function') return target(el);
  if (target === 'self') return el;
  if (target === 'parent') return el.parentElement;
  return el.closest(target) as HTMLElement | null;
}

function isMatch(hay: string, query: string, match: FilterMatch): boolean {
  if (typeof match === 'function') return match(hay, query);
  if (match === 'exact') return hay === query;
  if (match === 'startsWith') return hay.indexOf(query) === 0;
  if (match === 'words') return query.split(' ').every(w => hay.indexOf(w) >= 0);
  if (match === 'token') {
    const tokens = hay.split(/[\s,;|]+/);
    return query.split(/[\s,;|]+/).every(w => tokens.indexOf(w) >= 0);
  }
  return hay.indexOf(query) >= 0;
}

/**
 * Muestra solo los elementos de `selector` cuyo texto (o clase, o atributo)
 * contiene `query`; con `query` vacío los muestra todos.
 */
export function filterElements(selector: string, query: string, opts: FilterOptions = {}): FilterResult {
  const by = opts.by || 'text';
  const target = opts.target || 'self';
  const match = opts.match || (by === 'class' ? 'token' : 'includes');
  const norm = (s: string) => (opts.exact ? String(s).trim() : normalizeText(s));
  const q = norm(query || '');
  const visible: HTMLElement[] = [];
  const items = qsa<HTMLElement>(selector, opts.root);
  items.forEach(el => {
    const show = !q || isMatch(norm(sourceText(el, by)), q, match);
    const node = targetOf(el, target);
    if (node) node.hidden = !show;
    if (show) visible.push(el);
  });
  return { shown: visible.length, total: items.length, visible };
}
