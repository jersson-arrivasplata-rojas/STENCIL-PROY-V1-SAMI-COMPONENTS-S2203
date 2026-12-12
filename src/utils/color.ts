/** Utilidades de color para el selector y los mapas de calor. */

/** "#abc", "abc", "#AABBCC" → "#aabbcc". Devuelve null si no es un hexadecimal válido. */
export function normalizeHex(v?: string | null): string | null {
  const s = (v || '').trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(s)) return '#' + s.split('').map(c => c + c).join('');
  if (/^[0-9a-f]{6}$/.test(s)) return '#' + s;
  return null;
}

/** Luminancia relativa WCAG de un "#rrggbb". */
export function luminance(hex: string): number {
  const n = normalizeHex(hex);
  if (!n) return 0;
  const ch = [1, 3, 5].map(i => parseInt(n.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** Tinta legible sobre un color: blanco o casi negro, la de mayor contraste. */
export function readableInk(hex?: string | null): string {
  if (!hex || !normalizeHex(hex)) return '#ffffff';
  const L = luminance(hex);
  const withWhite = 1.05 / (L + 0.05);
  const withDark = (L + 0.05) / 0.05;
  return withWhite >= withDark ? '#ffffff' : '#111827';
}

/** Contraste WCAG entre dos colores (1–21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export interface Hsv {
  /** 0–360 */
  h: number;
  /** 0–1 */
  s: number;
  /** 0–1 */
  v: number;
}

export function hexToHsv(hex: string): Hsv {
  const n = normalizeHex(hex) || '#000000';
  const r = parseInt(n.slice(1, 3), 16) / 255;
  const g = parseInt(n.slice(3, 5), 16) / 255;
  const b = parseInt(n.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const c = v * s;
  const hh = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const [r1, g1, b1] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  const m = v - c;
  const to = (n: number) => {
    const s2 = Math.round((n + m) * 255).toString(16);
    return s2.length === 1 ? '0' + s2 : s2;
  };
  return `#${to(r1)}${to(g1)}${to(b1)}`;
}
