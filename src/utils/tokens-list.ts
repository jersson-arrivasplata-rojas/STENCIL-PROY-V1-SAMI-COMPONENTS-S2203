import { parseJson } from './format';

/** Lista de tokens desde un array, JSON o texto separado por comas: "--a, --b". */
export function tokenList(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.filter(Boolean);
  const raw = String(value || '').trim();
  if (!raw) return [];
  const json = raw.charAt(0) === '[' ? parseJson<string[]>(raw, []) : null;
  const list = json || raw.split(',');
  return list.map(s => String(s).trim()).filter(Boolean);
}

/** Valor calculado de un token en un elemento ('' si no existe o no hay navegador). */
export function readToken(el: Element | null | undefined, name: string): string {
  if (!el || typeof getComputedStyle !== 'function') return '';
  try {
    return getComputedStyle(el).getPropertyValue(name).trim();
  } catch (e) {
    return '';
  }
}

/**
 * Vuelve a leer los tokens cuando cambian el tema o la marca: atributos de <html>
 * (data-theme, style con applyBrand…) y hojas de estilo añadidas. Devuelve la función para dejar
 * de escuchar.
 */
export function watchTokens(cb: () => void): () => void {
  if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return () => undefined;
  // Un solo aviso por fotograma: <head> cambia a menudo mientras cargan los componentes
  let raf = 0;
  const mo = new MutationObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => cb());
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
  mo.observe(document.head, { childList: true, subtree: true, characterData: true });
  return () => {
    cancelAnimationFrame(raf);
    mo.disconnect();
  };
}
