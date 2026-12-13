/**
 * Tema completo (UI theme): marca, neutros, estados, barra lateral, tipografía,
 * tamaño de letra, interlineado, radios, bordes, sombras y densidad, desde una
 * configuración corta. Calcula todos los tokens de SAMI para el tema claro y el
 * oscuro (con contraste comprobado) y genera el CSS.
 *
 *   import { applyTheme, themeCss } from '@jersson-arrivasplata-rojas/sami';
 *   applyTheme({ brand: '#7c3aed', radius: 14, font: 'Georgia, serif' });   // toda la página
 *   themeCss({ brand: '#0f766e' }, { selector: '.zona-verde' });              // solo un bloque
 *   themeCss(config, { full: true });                                        // todos los tokens
 *
 * Lo edita <sami-theme-editor>. Sin `full`, el CSS lleva solo lo que cambia respecto a SAMI:
 * el resto sigue con los valores de la librería y recibe sus mejoras.
 */
import { brandTokens, ensureContrast, mixHex } from './brand';
import { normalizeHex, readableInk } from './color';

export type TokenMap = Record<string, string>;
export type ThemeNeutral = 'cool' | 'neutral' | 'warm';
export type ThemeShadow = 'none' | 'soft' | 'default' | 'strong';
export type ThemeMotion = 'none' | 'fast' | 'default' | 'slow';

export interface ThemeConfig {
  /** Color de marca (acento). */
  brand?: string;
  /** Tono de fondos, textos y líneas: `cool` (SAMI, azulado), `neutral` (gris) o `warm` (cálido). */
  neutral?: ThemeNeutral;
  /**
   * Color del texto. Sin él, sale de `neutral`. Con él, se calculan el texto
   * principal, el secundario y el apagado, en claro y en oscuro, con contraste comprobado.
   */
  ink?: string;
  /** Colores de estado (el tono sólido; texto y fondo suave se calculan). */
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
  /** Crítico: más grave que error. */
  critical?: string;
  /** Descubrimiento: experimental o beta. */
  discovery?: string;
  /** Fondo de la barra lateral oscura (rail). */
  rail?: string;
  /** Letra del texto: pila CSS o clave de THEME_FONTS ('humanist', 'serif'…). */
  font?: string;
  /** Letra de los títulos (igual que `font` si se omite). */
  fontHeading?: string;
  /** Tamaño base en px (SAMI: 14); escala toda la tipografía. */
  fontSize?: number;
  /** Interlineado (SAMI: 1.5). */
  leading?: number;
  /** Radio medio en px (SAMI: 10); los demás radios se escalan. */
  radius?: number;
  /** Grosor de bordes en px (SAMI: 1). */
  border?: number;
  /** Intensidad de las sombras. */
  shadow?: ThemeShadow;
  /** Densidad: multiplica espacios y alto de controles (SAMI: 1). */
  density?: number;
  /** Velocidad de las animaciones: `none` (sin movimiento), `fast`, `default` (SAMI) o `slow`. */
  motion?: ThemeMotion;
  /** Tokens sueltos (`{ '--sami-topbar-height': '64px' }`), en claro y oscuro. */
  tokens?: TokenMap;
}

export interface ThemeTokens {
  /** Tokens que no dependen del tema (tipografía, espacios, radios…). */
  root: TokenMap;
  light: TokenMap;
  dark: TokenMap;
}

export interface ThemeCssOptions {
  /** Dónde aplicar: `:root` (por defecto, toda la página) o un selector (solo ese bloque). */
  selector?: string;
  /** Todos los tokens que controla el tema, no solo los que cambian. */
  full?: boolean;
}

export interface ApplyThemeOptions extends ThemeCssOptions {
  /** id del `<style>` (por defecto `sami-theme`). */
  id?: string;
  /** Guarda el tema en localStorage con esta clave (ver `restoreTheme`). */
  persist?: string;
  nonce?: string;
  doc?: Document;
}

export const SAMI_FONT = '"Inter var", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Familias listas (pilas de sistema: no descargan nada). */
export const THEME_FONTS: Record<string, string> = {
  sami: SAMI_FONT,
  system: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  humanist: '"Segoe UI", "Gill Sans", "Trebuchet MS", "Noto Sans", Calibri, sans-serif',
  rounded: 'ui-rounded, "SF Pro Rounded", Nunito, "Varela Round", "Arial Rounded MT Bold", system-ui, sans-serif',
  serif: 'Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace',
};

/** Valores de SAMI. */
export const THEME_DEFAULTS = {
  brand: '#0652dd',
  neutral: 'cool' as ThemeNeutral,
  ink: '',
  success: '#12a150',
  warning: '#f2a600',
  danger: '#dc3c3d',
  info: '#1d8fd6',
  critical: '#be123c',
  discovery: '#6a4ce2',
  rail: '#0b1631',
  font: SAMI_FONT,
  fontHeading: '',
  fontSize: 14,
  leading: 1.5,
  radius: 10,
  border: 1,
  shadow: 'default' as ThemeShadow,
  density: 1,
  motion: 'default' as ThemeMotion,
};

/** Temas de ejemplo para empezar. */
export const THEME_PRESETS: Record<string, ThemeConfig> = {
  sami: {},
  warm: { brand: '#c2410c', neutral: 'warm', radius: 12, font: THEME_FONTS.humanist },
  forest: { brand: '#0f766e', neutral: 'neutral', success: '#15803d', rail: '#0b2b27', radius: 8 },
  graphite: { brand: '#1f2937', neutral: 'neutral', rail: '#111111', radius: 4, shadow: 'soft' },
  rounded: { brand: '#7c3aed', radius: 20, font: THEME_FONTS.rounded, density: 1.05 },
  editorial: { brand: '#be123c', neutral: 'warm', fontHeading: THEME_FONTS.serif, shadow: 'none', radius: 2 },
  compact: { fontSize: 13, density: 0.85, radius: 6, leading: 1.4 },
};

/* ---------- Valores de SAMI (copiados de tokens.scss) ---------- */

const NEUTRALS: Record<ThemeNeutral, { light: TokenMap; dark: TokenMap }> = {
  cool: {
    light: { bg: '#f5f7fa', surface: '#ffffff', 'surface-2': '#f1f4f8', 'surface-3': '#e6ebf2', ink: '#0f1728', 'ink-2': '#344054', muted: '#5d6779', subtle: '#8a93a3', line: '#e3e8ef', 'line-strong': '#cdd5df' },
    dark: { bg: '#0a0e16', surface: '#111723', 'surface-2': '#182030', 'surface-3': '#202a3c', ink: '#e8ecf3', 'ink-2': '#c3cad6', muted: '#97a1b3', subtle: '#637086', line: '#222c3d', 'line-strong': '#303c51' },
  },
  neutral: {
    light: { bg: '#f6f6f6', surface: '#ffffff', 'surface-2': '#f2f2f2', 'surface-3': '#e7e7e7', ink: '#171717', 'ink-2': '#3d3d3d', muted: '#5e5e5e', subtle: '#8c8c8c', line: '#e5e5e5', 'line-strong': '#d0d0d0' },
    dark: { bg: '#0d0d0d', surface: '#161616', 'surface-2': '#1e1e1e', 'surface-3': '#282828', ink: '#ededed', 'ink-2': '#c8c8c8', muted: '#a0a0a0', subtle: '#6b6b6b', line: '#2a2a2a', 'line-strong': '#3a3a3a' },
  },
  warm: {
    light: { bg: '#f8f6f2', surface: '#fffdfa', 'surface-2': '#f3efe8', 'surface-3': '#e8e2d8', ink: '#1c1814', 'ink-2': '#423a31', muted: '#665c51', subtle: '#978c80', line: '#e9e3da', 'line-strong': '#d6cdc1' },
    dark: { bg: '#110f0c', surface: '#1a1713', 'surface-2': '#221e19', 'surface-3': '#2c2721', ink: '#f0ebe4', 'ink-2': '#d0c8bd', muted: '#a89e91', subtle: '#6f665b', line: '#2e2923', 'line-strong': '#3d362e' },
  },
};

/** Color de texto de cada tono de fondos (el que se usa si no eliges uno). */
export const THEME_INKS: Record<ThemeNeutral, string> = { cool: NEUTRALS.cool.light.ink, neutral: NEUTRALS.neutral.light.ink, warm: NEUTRALS.warm.light.ink };

const STATUS_DEFAULTS: Record<string, { light: [string, string, string]; dark: [string, string, string] }> = {
  // [texto, fondo suave, sólido]
  success: { light: ['#0e7a3d', '#e5f4ec', '#12a150'], dark: ['#4cc57a', 'rgba(76, 197, 122, 0.14)', '#2fa860'] },
  warning: { light: ['#9a5b00', '#fdf3e1', '#f2a600'], dark: ['#f0b54a', 'rgba(240, 181, 74, 0.14)', '#d28e05'] },
  danger: { light: ['#c0262d', '#fdeceb', '#dc3c3d'], dark: ['#ff7d75', 'rgba(255, 125, 117, 0.14)', '#e5484d'] },
  info: { light: ['#0b6aa8', '#e5f2fb', '#1d8fd6'], dark: ['#5cb8f0', 'rgba(92, 184, 240, 0.14)', '#1d8fd6'] },
  critical: { light: ['#9f1239', '#fdecf1', '#be123c'], dark: ['#ff8fab', 'rgba(255, 143, 171, 0.14)', '#e11d48'] },
  discovery: { light: ['#5b3fd1', '#f0ecfd', '#6a4ce2'], dark: ['#b3a6f5', 'rgba(152, 135, 239, 0.16)', '#6b50e0'] },
};

const RAIL_DEFAULTS = {
  light: { bg: '#0b1631', ink: '#e6ebf5', muted: '#93a1bd', line: 'rgba(255, 255, 255, 0.08)', hover: 'rgba(255, 255, 255, 0.06)', active: 'rgba(255, 255, 255, 0.11)', input: 'rgba(255, 255, 255, 0.06)' },
  dark: { bg: '#070b13', ink: '#e6ebf5', muted: '#8e9bb3', line: 'rgba(255, 255, 255, 0.07)', hover: 'rgba(255, 255, 255, 0.05)', active: 'rgba(255, 255, 255, 0.09)', input: 'rgba(255, 255, 255, 0.05)' },
};

const SHADOWS: Record<ThemeShadow, { light: string[]; dark: string[] }> = {
  none: { light: ['none', 'none', 'none', 'none'], dark: ['none', 'none', 'none', 'none'] },
  soft: {
    light: ['0 1px 2px rgba(15, 23, 40, 0.04)', '0 1px 2px rgba(15, 23, 40, 0.03), 0 2px 8px -2px rgba(15, 23, 40, 0.05)', '0 2px 4px rgba(15, 23, 40, 0.04), 0 8px 24px -6px rgba(15, 23, 40, 0.12)', '0 6px 12px rgba(15, 23, 40, 0.06), 0 24px 48px -12px rgba(15, 23, 40, 0.22)'],
    dark: ['0 1px 2px rgba(0, 0, 0, 0.3)', '0 1px 2px rgba(0, 0, 0, 0.25), 0 2px 8px -2px rgba(0, 0, 0, 0.3)', '0 2px 4px rgba(0, 0, 0, 0.25), 0 12px 32px -8px rgba(0, 0, 0, 0.5)', '0 6px 12px rgba(0, 0, 0, 0.3), 0 24px 48px -12px rgba(0, 0, 0, 0.55)'],
  },
  default: {
    light: ['0 1px 2px rgba(15, 23, 40, 0.06)', '0 1px 2px rgba(15, 23, 40, 0.05), 0 4px 12px -2px rgba(15, 23, 40, 0.08)', '0 2px 4px rgba(15, 23, 40, 0.06), 0 12px 32px -6px rgba(15, 23, 40, 0.18)', '0 8px 16px rgba(15, 23, 40, 0.08), 0 32px 64px -12px rgba(15, 23, 40, 0.32)'],
    dark: ['0 1px 2px rgba(0, 0, 0, 0.4)', '0 1px 2px rgba(0, 0, 0, 0.35), 0 4px 12px -2px rgba(0, 0, 0, 0.4)', '0 2px 4px rgba(0, 0, 0, 0.35), 0 16px 40px -8px rgba(0, 0, 0, 0.65)', '0 8px 16px rgba(0, 0, 0, 0.4), 0 32px 64px -12px rgba(0, 0, 0, 0.7)'],
  },
  strong: {
    light: ['0 1px 3px rgba(15, 23, 40, 0.12)', '0 2px 4px rgba(15, 23, 40, 0.08), 0 8px 20px -4px rgba(15, 23, 40, 0.16)', '0 4px 8px rgba(15, 23, 40, 0.1), 0 20px 44px -8px rgba(15, 23, 40, 0.28)', '0 12px 24px rgba(15, 23, 40, 0.14), 0 40px 80px -12px rgba(15, 23, 40, 0.42)'],
    dark: ['0 1px 3px rgba(0, 0, 0, 0.55)', '0 2px 4px rgba(0, 0, 0, 0.45), 0 8px 20px -4px rgba(0, 0, 0, 0.55)', '0 4px 8px rgba(0, 0, 0, 0.45), 0 20px 48px -8px rgba(0, 0, 0, 0.75)', '0 12px 24px rgba(0, 0, 0, 0.5), 0 40px 80px -12px rgba(0, 0, 0, 0.8)'],
  },
};
const SHADOW_NAMES = ['--sami-shadow-1', '--sami-shadow-2', '--sami-shadow-pop', '--sami-shadow-modal'];

/** Duraciones --sami-duration-1/2/3 por velocidad. `none` deja 1 ms para que los eventos de fin de transición sigan llegando. */
const MOTIONS: Record<ThemeMotion, [string, string, string]> = {
  none: ['1ms', '1ms', '1ms'],
  fast: ['80ms', '120ms', '160ms'],
  default: ['120ms', '180ms', '240ms'],
  slow: ['180ms', '270ms', '360ms'],
};

const TEXT_SIZES: Array<[string, number]> = [
  ['3xs', 10],
  ['2xs', 11],
  ['xs', 12],
  ['sm', 13],
  ['base', 14],
  ['md', 16],
  ['lg', 18],
  ['xl', 22],
  ['2xl', 26],
  ['3xl', 32],
];
const SPACES: Array<[string, number]> = [
  ['1', 4],
  ['2', 8],
  ['3', 12],
  ['4', 16],
  ['5', 20],
  ['6', 24],
  ['8', 32],
  ['10', 40],
  ['12', 48],
  ['16', 64],
];
const CONTROLS: Array<[string, number]> = [
  ['sm', 30],
  ['md', 36],
  ['lg', 44],
];

/* ---------- Ayudantes ---------- */

const LIGHT_BGS = ['#ffffff', '#f5f7fa', '#f1f4f8'];
const DARK_BGS = ['#111723', '#182030', '#0a0e16'];

function rgba(hex: string, a: number): string {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Number(n);
  return isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
};

/** Valor CSS sin caracteres que cierren la regla. */
function safeValue(v: unknown): string {
  return String(v === undefined || v === null ? '' : v)
    .replace(/\/\*|\*\//g, '')
    .replace(/[{}<>;\\@]/g, '')
    .trim()
    .slice(0, 300);
}

function safeSelector(sel?: string): string {
  const s = (sel || ':root').trim();
  if (!s || /[{}<>;@\\]|\/\*/.test(s)) throw new Error(`[sami] themeCss: selector no válido «${sel}».`);
  return s;
}

/** Configuración limpia: colores normalizados, números dentro de rango, solo claves conocidas. */
export function normalizeTheme(config: ThemeConfig = {}): ThemeConfig {
  const c: ThemeConfig = {};
  const color = (k: keyof ThemeConfig) => {
    const v = normalizeHex((config as any)[k]);
    if (v) (c as any)[k] = v;
  };
  ['brand', 'ink', 'success', 'warning', 'danger', 'info', 'critical', 'discovery', 'rail'].forEach(k => color(k as keyof ThemeConfig));
  if (config.neutral && NEUTRALS[config.neutral]) c.neutral = config.neutral;
  // Acepta la pila completa o la clave de THEME_FONTS ('humanist', 'serif'…).
  const font = (v: string) => safeValue(THEME_FONTS[v] || v);
  if (config.font) c.font = font(config.font);
  if (config.fontHeading) c.fontHeading = font(config.fontHeading);
  if (config.fontSize !== undefined) c.fontSize = Math.round(clamp(config.fontSize, 11, 20, 14));
  if (config.leading !== undefined) c.leading = Math.round(clamp(config.leading, 1.1, 2, 1.5) * 100) / 100;
  if (config.radius !== undefined) c.radius = Math.round(clamp(config.radius, 0, 32, 10));
  if (config.border !== undefined) c.border = Math.round(clamp(config.border, 0, 4, 1) * 2) / 2;
  if (config.shadow && SHADOWS[config.shadow]) c.shadow = config.shadow;
  if (config.density !== undefined) c.density = Math.round(clamp(config.density, 0.7, 1.4, 1) * 100) / 100;
  if (config.motion && MOTIONS[config.motion]) c.motion = config.motion;
  if (config.tokens && typeof config.tokens === 'object') {
    const t: TokenMap = {};
    Object.keys(config.tokens).forEach(k => {
      if (/^--[\w-]+$/.test(k)) t[k] = safeValue(config.tokens[k]);
    });
    if (Object.keys(t).length) c.tokens = t;
  }
  return c;
}

/** Solo lo que difiere de SAMI (lo que irá en «Solo lo que cambiaste»). */
export function diffTheme(config: ThemeConfig = {}): ThemeConfig {
  const c = normalizeTheme(config);
  const out: ThemeConfig = {};
  Object.keys(c).forEach(k => {
    const v = (c as any)[k];
    const d = (THEME_DEFAULTS as any)[k];
    if (k === 'tokens' || (typeof v === 'string' ? String(v).toLowerCase() !== String(d).toLowerCase() : v !== d)) (out as any)[k] = v;
  });
  if (out.fontHeading && c.font && out.fontHeading === c.font) delete out.fontHeading;
  return out;
}

function statusTokens(name: string, base: string): { light: TokenMap; dark: TokenMap } {
  const soft = mixHex(base, '#ffffff', 0.88);
  const textD = ensureContrast(mixHex(base, '#ffffff', 0.35), DARK_BGS, 4.5, 'light');
  return {
    light: {
      [`--sami-${name}`]: ensureContrast(mixHex(base, '#000000', 0.2), LIGHT_BGS.concat(soft), 4.5, 'dark'),
      [`--sami-${name}-soft`]: soft,
      [`--sami-${name}-solid`]: base,
    },
    dark: {
      [`--sami-${name}`]: textD,
      [`--sami-${name}-soft`]: rgba(textD, 0.14),
      [`--sami-${name}-solid`]: mixHex(base, '#000000', 0.06),
    },
  };
}

/**
 * Textos a partir de un color: principal (7:1), secundario y apagado (4,5:1) y sutil (3:1)
 * sobre los fondos del tono elegido. En oscuro se usa una versión clara del mismo color.
 */
export function inkTokens(ink: string, neutral: ThemeNeutral = 'cool'): { light: TokenMap; dark: TokenMap } {
  const n = NEUTRALS[neutral] || NEUTRALS.cool;
  const make = (base: string, mode: 'light' | 'dark') => {
    const m = mode === 'light' ? n.light : n.dark;
    const bgs = [m.bg, m.surface, m['surface-2']];
    const toward = mode === 'light' ? 'dark' : 'light';
    const main = ensureContrast(base, bgs, 7, toward);
    return {
      '--sami-ink': main,
      '--sami-ink-2': ensureContrast(mixHex(main, m.surface, 0.22), bgs, 4.5, toward),
      '--sami-muted': ensureContrast(mixHex(main, m.surface, 0.4), bgs, 4.5, toward),
      '--sami-subtle': ensureContrast(mixHex(main, m.surface, 0.58), bgs, 3, toward),
    };
  };
  // Un texto oscuro pasa a su versión clara en el modo oscuro (y al revés), sin perder el tono
  const dark = readableInk(ink) === '#ffffff';
  return {
    light: make(dark ? ink : mixHex(ink, '#000000', 0.7), 'light'),
    dark: make(dark ? mixHex(ink, '#ffffff', 0.82) : ink, 'dark'),
  };
}

function railTokens(bg: string, mode: 'light' | 'dark'): TokenMap {
  const base = mode === 'dark' ? mixHex(bg, '#000000', 0.35) : bg;
  const lightInk = readableInk(base) === '#ffffff';
  const ink = lightInk ? '#e6ebf5' : '#0f1728';
  const veil = lightInk ? '#ffffff' : '#000000';
  return {
    '--sami-rail-bg': base,
    '--sami-rail-ink': ink,
    '--sami-rail-muted': ensureContrast(mixHex(ink, base, 0.4), [base], 4.5, lightInk ? 'light' : 'dark'),
    '--sami-rail-line': rgba(veil, 0.08),
    '--sami-rail-hover': rgba(veil, 0.06),
    '--sami-rail-active': rgba(veil, 0.11),
    '--sami-rail-input': rgba(veil, 0.06),
  };
}

const px = (n: number) => `${n}px`;

/**
 * Tokens de un tema. Sin `full`, solo los que cambian respecto a SAMI;
 * con `full`, todos los que controla el tema (los no cambiados con su valor de SAMI).
 */
export function themeTokens(config: ThemeConfig = {}, opts: { full?: boolean } = {}): ThemeTokens {
  const diff = diffTheme(config);
  const has = (k: keyof ThemeConfig) => opts.full || (diff as any)[k] !== undefined;
  const v = { ...THEME_DEFAULTS, ...normalizeTheme(config) };
  const root: TokenMap = {};
  const light: TokenMap = {};
  const dark: TokenMap = {};

  if (has('neutral')) {
    const n = NEUTRALS[v.neutral];
    Object.keys(n.light).forEach(k => (light[`--sami-${k}`] = n.light[k]));
    Object.keys(n.dark).forEach(k => (dark[`--sami-${k}`] = n.dark[k]));
  }
  // Color de texto propio: después de los neutros, que pondrían el suyo
  if (v.ink && (diff.ink || diff.neutral || opts.full)) {
    const tk = inkTokens(v.ink, v.neutral);
    Object.assign(light, tk.light);
    Object.assign(dark, tk.dark);
  }
  if (has('brand')) {
    const tk = brandTokens(v.brand);
    if (diff.brand) {
      Object.assign(light, tk.light);
      Object.assign(dark, tk.dark);
    } else {
      // Valores exactos de tokens.scss para el azul SAMI
      Object.assign(light, { '--sami-accent': '#0652dd', '--sami-accent-hover': '#0546bd', '--sami-accent-press': '#043b9f', '--sami-accent-ink': '#ffffff', '--sami-accent-text': '#0547c2', '--sami-accent-soft': '#e9f0fd', '--sami-focus': '#0652dd', '--sami-rail-accent': '#8fb3ff' });
      Object.assign(dark, { '--sami-accent': '#2f6bea', '--sami-accent-hover': '#3d78f2', '--sami-accent-press': '#285fd4', '--sami-accent-ink': '#ffffff', '--sami-accent-text': '#82adff', '--sami-accent-soft': 'rgba(91, 147, 255, 0.14)', '--sami-focus': '#82adff', '--sami-rail-accent': '#8fb3ff' });
    }
  }
  ['success', 'warning', 'danger', 'info', 'critical', 'discovery'].forEach(name => {
    if (!has(name as keyof ThemeConfig)) return;
    if ((diff as any)[name]) {
      const s = statusTokens(name, (v as any)[name]);
      Object.assign(light, s.light);
      Object.assign(dark, s.dark);
    } else {
      const d = STATUS_DEFAULTS[name];
      [light, dark].forEach((map, i) => {
        const vals = i === 0 ? d.light : d.dark;
        map[`--sami-${name}`] = vals[0];
        map[`--sami-${name}-soft`] = vals[1];
        map[`--sami-${name}-solid`] = vals[2];
      });
    }
  });
  if (has('rail')) {
    if (diff.rail) {
      Object.assign(light, railTokens(v.rail, 'light'));
      Object.assign(dark, railTokens(v.rail, 'dark'));
    } else {
      (['light', 'dark'] as const).forEach(mode => {
        const d = RAIL_DEFAULTS[mode];
        const map = mode === 'light' ? light : dark;
        Object.keys(d).forEach(k => (map[`--sami-rail-${k}`] = (d as any)[k]));
      });
    }
  }
  if (has('shadow')) {
    const s = SHADOWS[v.shadow];
    SHADOW_NAMES.forEach((n, i) => {
      light[n] = s.light[i];
      dark[n] = s.dark[i];
    });
  }
  if (has('font')) root['--sami-font'] = v.font;
  if (has('fontHeading')) root['--sami-font-heading'] = v.fontHeading || 'var(--sami-font)';
  if (has('fontSize')) {
    const k = v.fontSize / 14;
    TEXT_SIZES.forEach(([n, size]) => (root[`--sami-text-${n}`] = px(Math.round(size * k))));
  }
  if (has('leading')) {
    root['--sami-leading'] = String(v.leading);
    root['--sami-leading-tight'] = String(Math.round(Math.max(1.05, v.leading - 0.25) * 100) / 100);
  }
  if (has('radius')) {
    const r = v.radius;
    root['--sami-radius-xs'] = px(Math.round(r * 0.4));
    root['--sami-radius-sm'] = px(Math.round(r * 0.6));
    root['--sami-radius-md'] = px(r);
    root['--sami-radius-lg'] = px(Math.round(r * 1.4));
  }
  if (has('border')) root['--sami-border-width'] = px(v.border);
  if (has('density')) {
    SPACES.forEach(([n, size]) => (root[`--sami-space-${n}`] = px(Math.round(size * v.density))));
    CONTROLS.forEach(([n, size]) => (root[`--sami-control-${n}`] = px(Math.round(size * v.density))));
  }
  if (has('motion')) MOTIONS[v.motion].forEach((d, i) => (root[`--sami-duration-${i + 1}`] = d));
  const raw = normalizeTheme(config).tokens;
  if (raw) Object.assign(root, raw);
  return { root, light, dark };
}

function block(selector: string, map: TokenMap): string {
  const keys = Object.keys(map);
  if (!keys.length) return '';
  return `${selector} {\n${keys.map(k => `  ${k}: ${map[k]};`).join('\n')}\n}`;
}

const each = (selector: string, fn: (s: string) => string) =>
  selector
    .split(',')
    .map(s => fn(s.trim()))
    .join(', ');

/** CSS del tema (después de sami.css). Devuelve '' si no hay nada que cambiar. */
export function themeCss(config: ThemeConfig = {}, opts: ThemeCssOptions = {}): string {
  const tk = themeTokens(config, opts);
  const sel = safeSelector(opts.selector);
  const global = sel === ':root' || sel === 'html';
  const first = { ...tk.root, ...tk.light };
  const hasDark = Object.keys(tk.dark).length > 0;
  if (!Object.keys(first).length && !hasDark) return '';
  // Con un selector propio, las zonas de dentro con su propio data-theme (una vista previa, una
  // tarjeta en claro u oscuro) reciben también el tema: sami.css les vuelve a poner sus tokens
  const firstSel = global ? sel : each(sel, s => `${s}, ${s} [data-theme="light"]`);
  const parts: string[] = [`/* SAMI · tema ${opts.full ? 'completo' : '(solo cambios)'} */`, block(firstSel, first)];
  if (hasDark) {
    if (global) {
      parts.push(`@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme="light"])', tk.dark).replace(/^/gm, '  ')}\n}`);
      parts.push(block(':root[data-theme="dark"], [data-theme="dark"]', tk.dark));
      if (Object.keys(tk.light).length) parts.push(block(':root[data-theme="light"], [data-theme="light"]', tk.light));
    } else {
      parts.push(`@media (prefers-color-scheme: dark) {\n${block(each(sel, s => `:root:not([data-theme="light"]) ${s}`), tk.dark).replace(/^/gm, '  ')}\n}`);
      parts.push(block(each(sel, s => `[data-theme="dark"] ${s}, ${s}[data-theme="dark"], ${s} [data-theme="dark"]`), tk.dark));
      if (Object.keys(tk.light).length) parts.push(block(each(sel, s => `[data-theme="light"] ${s}, ${s}[data-theme="light"]`), tk.light));
    }
  }
  return parts.filter(Boolean).join('\n');
}

/** Código JavaScript para aplicar el tema en otro proyecto. */
export function themeJs(config: ThemeConfig = {}, opts: { full?: boolean } = {}): string {
  const c = opts.full ? { ...THEME_DEFAULTS, ...normalizeTheme(config) } : diffTheme(config);
  return `import { applyTheme } from '@jersson-arrivasplata-rojas/sami';\n\napplyTheme(${JSON.stringify(c, null, 2)});\n`;
}

const docOf = (d?: Document) => d || (typeof document !== 'undefined' ? document : undefined);

/** Aplica el tema: crea (o reemplaza) un `<style id="sami-theme">` al final de `<head>`. Devuelve el CSS. */
export function applyTheme(config: ThemeConfig = {}, opts: ApplyThemeOptions = {}): string {
  const css = themeCss(config, opts);
  const doc = docOf(opts.doc);
  if (opts.persist) saveTheme(opts.persist, config, css);
  if (!doc) return css;
  const id = opts.id || 'sami-theme';
  let el = doc.getElementById(id) as HTMLStyleElement | null;
  if (!css) {
    if (el && el.parentNode) el.parentNode.removeChild(el);
    return css;
  }
  if (!el) {
    el = doc.createElement('style');
    el.id = id;
    if (opts.nonce) el.setAttribute('nonce', opts.nonce);
  }
  el.textContent = css;
  (doc.head || doc.documentElement).appendChild(el);
  return css;
}

/** Quita el tema aplicado (y lo olvida si se guardó con `persist`). */
export function resetTheme(id = 'sami-theme', persist?: string, doc?: Document): void {
  const d = docOf(doc);
  const el = d && d.getElementById(id);
  if (el && el.parentNode) el.parentNode.removeChild(el);
  if (persist) {
    try {
      localStorage.removeItem(persist);
    } catch (e) {
      /* sin almacenamiento */
    }
  }
}

/** Guarda el tema (y su CSS, para aplicarlo antes de que cargue JavaScript). */
export function saveTheme(key: string, config: ThemeConfig, css: string = themeCss(config)): void {
  try {
    localStorage.setItem(key, JSON.stringify({ config: diffTheme(config), css }));
  } catch (e) {
    /* sin almacenamiento */
  }
}

/** Tema guardado con `saveTheme` / `applyTheme({ persist })`, o `null`. */
export function loadTheme(key: string): ThemeConfig | null {
  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : null;
    return data && data.config ? normalizeTheme(data.config) : null;
  } catch (e) {
    return null;
  }
}

/** Aplica el tema guardado (si hay). Devuelve la configuración aplicada. */
export function restoreTheme(key: string, opts: Omit<ApplyThemeOptions, 'persist'> = {}): ThemeConfig | null {
  const c = loadTheme(key);
  if (c) applyTheme(c, opts);
  return c;
}
