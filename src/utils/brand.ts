/**
 * Marca: a partir de UN color calcula todos los tokens de acento de SAMI
 * (relleno, hover, pulsado, tinta encima, texto, fondo suave, foco y acento del
 * rail) para el tema claro y el oscuro, con contraste WCAG comprobado.
 *
 * El resultado son hexadecimales y `rgba()` con comas: no usa `color-mix()` ni
 * sintaxis moderna, así que funciona igual en navegadores antiguos.
 *
 *   applyBrand('#7c3aed');                          // todo el sistema
 *   applyBrand('#e11d48', { selector: '.promo' });  // solo dentro de .promo
 *   brandCss('#0f766e', { selector: '.verde' });     // el CSS, para tu hoja
 */
import { contrastRatio, normalizeHex, readableInk } from './color';

export type BrandTokenMap = Record<string, string>;

export interface BrandTokens {
  /** Color de partida normalizado (#rrggbb). */
  base: string;
  light: BrandTokenMap;
  dark: BrandTokenMap;
}

export interface BrandCssOptions {
  /** Dónde aplicar los tokens. Por defecto `:root` (todo el sistema). */
  selector?: string;
  /** Incluir el tema oscuro (por defecto, sí). */
  dark?: boolean;
}

export interface ApplyBrandOptions extends BrandCssOptions {
  /** id del `<style>` que se crea o reemplaza. Por defecto `sami-brand`. */
  id?: string;
  /** nonce para páginas con CSP estricta sin 'unsafe-inline' en style-src. */
  nonce?: string;
  /** Documento donde inyectar (por defecto, `document`). */
  doc?: Document;
}

/* Superficies de SAMI contra las que se comprueba el contraste */
const LIGHT_BGS = ['#ffffff', '#f5f7fa', '#f1f4f8'];
const DARK_BGS = ['#111723', '#182030', '#0a0e16'];
const RAIL_BGS = ['#0b1631', '#070b13'];

function rgb(hex: string): number[] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function toHex(c: number[]): string {
  return (
    '#' +
    c
      .map(v => {
        const s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
        return s.length === 1 ? '0' + s : s;
      })
      .join('')
  );
}

/** Mezcla `a` con `b` en la proporción `w` (0 = a, 1 = b). */
export function mixHex(a: string, b: string, w: number): string {
  const ca = rgb(a);
  const cb = rgb(b);
  return toHex(ca.map((v, i) => v + (cb[i] - v) * w));
}

function minContrast(color: string, bgs: string[]): number {
  let m = 21;
  for (let i = 0; i < bgs.length; i++) m = Math.min(m, contrastRatio(color, bgs[i]));
  return m;
}

/** Oscurece (o aclara) `color` hasta alcanzar `min` de contraste con todos los fondos. */
export function ensureContrast(color: string, bgs: string[], min: number, toward: 'dark' | 'light'): string {
  const target = toward === 'dark' ? '#000000' : '#ffffff';
  let out = color;
  for (let w = 0.04; minContrast(out, bgs) < min && w <= 1.0001; w += 0.04) out = mixHex(color, target, w);
  return out;
}

function rgba(hex: string, a: number): string {
  const c = rgb(hex);
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

/** Tokens de acento para un color de marca. Lanza un error si el color no es hexadecimal. */
export function brandTokens(color: string): BrandTokens {
  const base = normalizeHex(color);
  if (!base) throw new Error(`[sami] brandTokens: «${color}» no es un color hexadecimal (#rrggbb o #rgb).`);

  // Claro
  const veryDark = contrastRatio(base, '#000000') < 1.6;
  const hover = veryDark ? mixHex(base, '#ffffff', 0.14) : mixHex(base, '#000000', 0.12);
  const press = veryDark ? mixHex(base, '#ffffff', 0.24) : mixHex(base, '#000000', 0.24);
  const soft = mixHex(base, '#ffffff', 0.9);
  const text = ensureContrast(base, LIGHT_BGS.concat(soft), 4.5, 'dark');
  const light: BrandTokenMap = {
    '--sami-accent': base,
    '--sami-accent-hover': hover,
    '--sami-accent-press': press,
    '--sami-accent-ink': readableInk(base),
    '--sami-accent-text': text,
    '--sami-accent-soft': soft,
    '--sami-focus': ensureContrast(base, LIGHT_BGS, 3, 'dark'),
    '--sami-rail-accent': ensureContrast(mixHex(base, '#ffffff', 0.5), RAIL_BGS, 5, 'light'),
  };

  // Oscuro: pasos propios, no una inversión
  const accentD = ensureContrast(mixHex(base, '#ffffff', 0.15), DARK_BGS, 3, 'light');
  const textD = ensureContrast(mixHex(base, '#ffffff', 0.45), DARK_BGS, 4.5, 'light');
  const dark: BrandTokenMap = {
    '--sami-accent': accentD,
    '--sami-accent-hover': mixHex(accentD, '#ffffff', 0.08),
    '--sami-accent-press': mixHex(accentD, '#000000', 0.1),
    '--sami-accent-ink': readableInk(accentD),
    '--sami-accent-text': textD,
    '--sami-accent-soft': rgba(textD, 0.14),
    '--sami-focus': textD,
    '--sami-rail-accent': light['--sami-rail-accent'],
  };
  return { base, light, dark };
}

/** Evita que un selector cierre la regla e inyecte CSS. */
function safeSelector(sel?: string): string {
  const s = (sel || ':root').trim();
  if (!s || /[{}<>;@\\]|\/\*/.test(s)) throw new Error(`[sami] brandCss: selector no válido «${sel}».`);
  return s;
}

function block(selector: string, map: BrandTokenMap): string {
  const lines = Object.keys(map).map(k => `  ${k}: ${map[k]};`);
  return `${selector} {\n${lines.join('\n')}\n}`;
}

/** Cada parte de una lista de selectores, con un prefijo/sufijo. */
function each(selector: string, fn: (s: string) => string): string {
  return selector
    .split(',')
    .map(s => fn(s.trim()))
    .join(', ');
}

/**
 * CSS con los tokens de marca. Con el selector por defecto (`:root`) cambia todo
 * el sistema; con otro (`.mi-promo`) solo ese bloque y lo que contiene.
 */
export function brandCss(color: string, options: BrandCssOptions = {}): string {
  const tk = brandTokens(color);
  const sel = safeSelector(options.selector);
  const global = sel === ':root' || sel === 'html';
  const out: string[] = [`/* SAMI · marca ${tk.base} */`, block(sel, tk.light)];
  if (options.dark !== false) {
    if (global) {
      out.push(`@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme="light"])', tk.dark).replace(/^/gm, '  ')}\n}`);
      out.push(block(':root[data-theme="dark"], [data-theme="dark"]', tk.dark));
      out.push(block(':root[data-theme="light"], [data-theme="light"]', tk.light));
    } else {
      out.push(`@media (prefers-color-scheme: dark) {\n${block(each(sel, s => `:root:not([data-theme="light"]) ${s}`), tk.dark).replace(/^/gm, '  ')}\n}`);
      out.push(block(each(sel, s => `[data-theme="dark"] ${s}, ${s}[data-theme="dark"]`), tk.dark));
    }
  }
  return out.join('\n');
}

/**
 * Aplica la marca en la página: crea (o reemplaza) un `<style id="sami-brand">`
 * al final de `<head>`, después de sami.css. Devuelve los tokens calculados.
 */
export function applyBrand(color: string, options: ApplyBrandOptions = {}): BrandTokens {
  const doc = options.doc || (typeof document !== 'undefined' ? document : undefined);
  const tk = brandTokens(color);
  if (!doc) return tk;
  const id = options.id || 'sami-brand';
  let el = doc.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = doc.createElement('style');
    el.id = id;
    if (options.nonce) el.setAttribute('nonce', options.nonce);
  }
  el.textContent = brandCss(tk.base, options);
  // Siempre al final, para ganar a sami.css con la misma especificidad
  (doc.head || doc.documentElement).appendChild(el);
  return tk;
}

/** Quita la marca aplicada con applyBrand() y vuelve al azul SAMI. */
export function resetBrand(id: string = 'sami-brand', doc?: Document) {
  const d = doc || (typeof document !== 'undefined' ? document : undefined);
  const el = d && d.getElementById(id);
  if (el && el.parentNode) el.parentNode.removeChild(el);
}
