/**
 * Fechas de calendario sin zona horaria: siempre 'YYYY-MM-DD' y Date locales a
 * mediodía, para que el cambio de horario no mueva un día. Lo usan
 * sami-date-picker y sami-calendar.
 */
import { getLocale } from './i18n';

export function parseISODate(value?: string | null): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value).trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return isNaN(d.getTime()) ? null : d;
}

const pad = (n: number) => (n < 10 ? '0' + n : String(n));

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function today(): Date {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12);
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}

/** Suma meses sin desbordar (31 ene + 1 mes = 28/29 feb). */
export function addMonths(d: Date, n: number): Date {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1, 12);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0, 12).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last), 12);
}

export function sameDay(a?: Date | null, b?: Date | null): boolean {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function sameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/** 42 días (6 semanas) que cubren el mes de `month`, empezando en `firstDay` (0 = domingo). */
export function monthGrid(month: Date, firstDay = 1): Date[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  const offset = (first.getDay() - firstDay + 7) % 7;
  const start = addDays(first, -offset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) days.push(addDays(start, i));
  return days;
}

/** Nombres de los días de la semana en el idioma activo, desde `firstDay`. */
export function weekdayNames(firstDay = 1, style: 'short' | 'narrow' | 'long' = 'short', locale = getLocale()): string[] {
  const names: string[] = [];
  // 2023-01-01 fue domingo
  for (let i = 0; i < 7; i++) {
    const d = new Date(2023, 0, 1 + ((firstDay + i) % 7), 12);
    names.push(fmt(d, { weekday: style }, locale));
  }
  return names;
}

export function monthLabel(d: Date, locale = getLocale()): string {
  const s = fmt(d, { month: 'long', year: 'numeric' }, locale);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatDate(d: Date, style: 'short' | 'medium' | 'long' = 'medium', locale = getLocale()): string {
  const opts: Intl.DateTimeFormatOptions =
    style === 'short' ? { day: '2-digit', month: '2-digit', year: 'numeric' } : style === 'long' ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' };
  return fmt(d, opts, locale);
}

function fmt(d: Date, opts: Intl.DateTimeFormatOptions, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, opts).format(d);
  } catch (e) {
    return toISODate(d);
  }
}

/** ¿Está `d` fuera de [min, max]? */
export function outOfRange(d: Date, min?: Date | null, max?: Date | null): boolean {
  const iso = toISODate(d);
  return (!!min && iso < toISODate(min)) || (!!max && iso > toISODate(max));
}

/** Mes ISO (`YYYY-MM`, también acepta `YYYY-MM-DD`) como Date del día 1 a mediodía. */
export function parseISOMonth(value?: string | null): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})/.exec(String(value).trim());
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, 1, 12);
}

export function toISOMonth(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/** Nombres de los 12 meses en el idioma activo, con mayúscula inicial y sin punto final. */
export function monthNames(style: 'short' | 'long' = 'short', locale = getLocale()): string[] {
  const out: string[] = [];
  for (let i = 0; i < 12; i++) {
    const s = fmt(new Date(2023, i, 1, 12), { month: style }, locale).replace(/\.$/, '');
    out.push(s.charAt(0).toUpperCase() + s.slice(1));
  }
  return out;
}
