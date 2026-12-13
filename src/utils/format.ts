import { getLocale } from './i18n';
import { toTimeValue } from './time';

export type ValueFormat = 'number' | 'compact' | 'currency' | 'percent' | 'decimal' | 'time' | 'duration';

export interface FormatOptions {
  currency?: string;
  locale?: string;
  /** Para 'percent': el valor ya viene en puntos (12.5 => 12,5 %) */
  maximumFractionDigits?: number;
}

const numberFormats = new Map<string, Intl.NumberFormat>();

/**
 * Fábrica de formateadores numéricos: un único punto para crear Intl.NumberFormat.
 * Por defecto usa el idioma de la interfaz (getLocale) y guarda cada combinación de idioma y
 * opciones, porque crear un Intl.NumberFormat es caro y los componentes lo piden en cada render.
 *   numberFormat().format(1284)                          → "1.284"
 *   numberFormat({ maximumFractionDigits: 1 }).format(4.25) → "4,3"
 *   numberFormat({ style: 'percent' }, 'en').format(0.5)  → "50%"
 */
export function numberFormat(options: Intl.NumberFormatOptions = {}, locale?: string): Intl.NumberFormat {
  const loc = locale || getLocale();
  const key = `${loc}|${JSON.stringify(options)}`;
  let nf = numberFormats.get(key);
  if (!nf) {
    nf = new Intl.NumberFormat(loc, options);
    if (numberFormats.size >= 200) numberFormats.clear();
    numberFormats.set(key, nf);
  }
  return nf;
}

/**
 * Da formato a un número según el rol del dato.
 * - number: 1.284
 * - compact: 12,9 mil / 4,2 M
 * - currency: US$ 4.210
 * - percent: 12,4 % (el valor llega en puntos porcentuales)
 * - time: 570 → 09:30 (minutos desde medianoche; 1440 = 24:00)
 * - duration: 90 → 1 h 30 min (minutos)
 */
export function formatValue(value: number, format: ValueFormat = 'number', opts: FormatOptions = {}): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const locale = opts.locale || getLocale();
  try {
    switch (format) {
      case 'time': {
        const m = Math.max(0, Math.min(1440, Math.round(value)));
        return m === 1440 ? '24:00' : toTimeValue(m);
      }
      case 'duration': {
        const total = Math.max(0, Math.round(value));
        const h = Math.floor(total / 60);
        const m = total % 60;
        const num = (n: number) => numberFormat({}, locale).format(n);
        return h ? (m ? `${num(h)} h ${m} min` : `${num(h)} h`) : `${m} min`;
      }
      case 'compact':
        return numberFormat({ notation: 'compact', maximumFractionDigits: opts.maximumFractionDigits ?? 1 }, locale).format(value);
      case 'currency':
        return numberFormat({
          style: 'currency',
          currency: opts.currency || 'USD',
          notation: Math.abs(value) >= 100000 ? 'compact' : 'standard',
          maximumFractionDigits: opts.maximumFractionDigits ?? (Math.abs(value) >= 100000 ? 1 : Math.abs(value) < 100 ? 2 : 0),
        }, locale).format(value);
      case 'percent':
        return numberFormat({ style: 'percent', maximumFractionDigits: opts.maximumFractionDigits ?? 1 }, locale).format(value / 100);
      case 'decimal':
        return numberFormat({ maximumFractionDigits: opts.maximumFractionDigits ?? 2 }, locale).format(value);
      default:
        return numberFormat({ maximumFractionDigits: opts.maximumFractionDigits ?? 0 }, locale).format(value);
    }
  } catch (e) {
    return String(value);
  }
}

/** Formato de los ticks de un eje: completo bajo 10.000, compacto desde ahí (una sola regla por eje). */
export function formatTick(value: number, axisMax: number, format: ValueFormat = 'number', opts: FormatOptions = {}): string {
  if (format === 'time' || format === 'duration') return formatValue(value, format, opts);
  if (format === 'percent') return formatValue(value, 'percent', { ...opts, maximumFractionDigits: 0 });
  if (Math.abs(axisMax) >= 10000) {
    if (format === 'currency') {
      const locale = opts.locale || getLocale();
      return numberFormat({ style: 'currency', currency: opts.currency || 'USD', notation: 'compact', maximumFractionDigits: 1 }, locale).format(value);
    }
    return formatValue(value, 'compact', opts);
  }
  return formatValue(value, format === 'currency' ? 'currency' : 'number', { ...opts, maximumFractionDigits: format === 'currency' ? 0 : 1 });
}

/** Delta con signo: +12,4 % / −3,1 % (usa el signo menos tipográfico) */
export function formatDelta(value: number, suffix = '%', locale = getLocale()): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '';
  const abs = numberFormat({ maximumFractionDigits: 1, minimumFractionDigits: Math.abs(value) < 10 ? 1 : 0 }, locale).format(Math.abs(value));
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  const sep = suffix === '%' ? ' ' : suffix ? ' ' : '';
  return `${sign}${abs}${sep}${suffix}`;
}

/** Iniciales para avatares: "Ana Torres" => "AT" */
export function initials(name = ''): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Pluraliza con Intl.PluralRules: plural(3, 'informe', 'informes') => "3 informes" */
export function plural(n: number, one: string, other: string, locale = getLocale()): string {
  // Intl.PluralRules no existe en Safari < 13: respaldo con la regla de es/en
  const rule = typeof Intl.PluralRules === 'function' ? new Intl.PluralRules(locale).select(n) : n === 1 ? 'one' : 'other';
  return `${numberFormat({}, locale).format(n)} ${rule === 'one' ? one : other}`;
}

/**
 * Tiempo relativo para fechas recientes y fecha absoluta pasada una semana
 * (Base/resources/ui-cheatsheet.md: nunca "hace 340 días").
 */
export function relativeTime(date: Date | string | number, now: Date = new Date(), locale = getLocale()): string {
  const d = new Date(date);
  const diff = (d.getTime() - now.getTime()) / 1000;
  const abs = Math.abs(diff);
  const RTF = (Intl as any).RelativeTimeFormat;
  // Intl.RelativeTimeFormat no existe en Safari < 14: se muestra la fecha absoluta
  if (typeof RTF !== 'function') return absoluteDate(d, now, locale);
  const rtf = new RTF(locale, { numeric: 'auto' });
  if (abs < 60) return rtf.format(Math.round(diff), 'second');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 7 * 86400) return rtf.format(Math.round(diff / 86400), 'day');
  return absoluteDate(d, now, locale);
}

function absoluteDate(d: Date, now: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }).format(d);
}

/** Acepta un array/objeto o su representación JSON (atributo HTML). */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch (e) {
      console.warn('[sami] JSON inválido en prop:', value);
      return fallback;
    }
  }
  return value as T;
}

let uid = 0;
/** Id único y estable por instancia, para aria-* y label[for]. */
export function uniqueId(prefix = 'sami'): string {
  uid += 1;
  return `${prefix}-${uid}`;
}

/** País de cada moneda: con el idioma de la interfaz da el formato local (es + PEN → «S/ 180»). */
const CURRENCY_REGION: Record<string, string> = { PEN: 'PE', CLP: 'CL', COP: 'CO', MXN: 'MX', ARS: 'AR', BOB: 'BO', UYU: 'UY', PYG: 'PY', BRL: 'BR', EUR: 'ES', GTQ: 'GT', CRC: 'CR', DOP: 'DO' };

/**
 * Formateador de importes con el símbolo local de la moneda. Si el idioma tiene
 * variante del país de la moneda (es-PE, es-MX…) la usa; si no, el idioma tal cual.
 */
export function moneyFormat(currency = 'USD', opts: Intl.NumberFormatOptions = {}, locale = getLocale()): Intl.NumberFormat {
  const lang = String(locale).split('-')[0];
  const region = CURRENCY_REGION[String(currency).toUpperCase()];
  const candidates = region && !String(locale).includes('-') ? [`${lang}-${region}`, locale] : [locale];
  for (const l of candidates) {
    try {
      return numberFormat({ style: 'currency', currency, ...opts }, l);
    } catch (e) {
      /* locale no soportado: se prueba el siguiente */
    }
  }
  // Último recurso: el idioma del navegador (sin caché: solo llega aquí con un idioma inválido)
  return new Intl.NumberFormat(undefined, { style: 'currency', currency, ...opts });
}
