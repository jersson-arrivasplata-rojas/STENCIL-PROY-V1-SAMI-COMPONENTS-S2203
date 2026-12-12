/** Horas como texto "HH:MM" (24 h) y lectura de lo que escribe la persona. */

/** Minutos desde medianoche → "HH:MM". */
export function toTimeValue(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}`;
}

/** "HH:MM" → minutos desde medianoche (null si no es válido). */
export function fromTimeValue(v?: string | null): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((v || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mm = Number(m[2]);
  return h < 24 && mm < 60 ? h * 60 + mm : null;
}

/**
 * Interpreta lo que escribe la persona: «9», «930», «9:30», «9.30», «21h»,
 * «9:30 pm», «9 p. m.». Devuelve minutos desde medianoche o null.
 */
export function parseTime(raw: string): number | null {
  const s = (raw || '').toLowerCase().replace(/[\s.]/g, '');
  if (!s) return null;
  const m = /^(\d{1,2})(?::|h)?(\d{2})?(a|p)?m?$/.exec(s);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  if (min > 59) return null;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    if (m[3] === 'p' && h < 12) h += 12;
    if (m[3] === 'a' && h === 12) h = 0;
  }
  return h < 24 ? h * 60 + min : null;
}
