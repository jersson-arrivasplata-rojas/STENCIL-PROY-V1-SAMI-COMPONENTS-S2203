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
