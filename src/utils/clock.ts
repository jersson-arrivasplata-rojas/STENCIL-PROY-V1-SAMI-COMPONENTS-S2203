/**
 * Utilidades de fecha y hora para los widgets (`sami-clock`, `sami-world-clock`,
 * `sami-time-progress`…): un único temporizador compartido alineado al segundo,
 * zonas horarias con `Intl` y el avance del día, la semana, el mes y el año.
 *
 *   import { onTick, zoneTime, periodProgress, isoWeek } from '@jersson-arrivasplata-rojas/sami';
 *   const stop = onTick(now => (reloj.textContent = zoneTime(now, { zone: 'America/Lima' })));
 */
import { getLocale } from './i18n';

/* ------------------------------------------------------ temporizador común */

type TickFn = (now: Date) => void;
const subs = new Set<{ fn: TickFn; every: number; last: number }>();
let timer: number | undefined;

function schedule() {
  if (typeof window === 'undefined' || timer !== undefined || !subs.size) return;
  // Espera hasta el siguiente cambio de segundo: todos los relojes saltan a la vez
  const wait = 1000 - (Date.now() % 1000) + 5;
  timer = window.setTimeout(() => {
    timer = undefined;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      // Con la pestaña oculta no se pinta nada; al volver se pone al día
      document.addEventListener('visibilitychange', resume, { once: true } as any);
      return;
    }
    fire();
    schedule();
  }, wait);
}

function resume() {
  fire(true);
  schedule();
}

function fire(force = false) {
  const now = new Date();
  subs.forEach(s => {
    const slot = Math.floor(now.getTime() / s.every);
    if (force || slot !== s.last) {
      s.last = slot;
      try {
        s.fn(now);
      } catch (e) {
        /* un widget roto no para a los demás */
      }
    }
  });
}

/**
 * Llama a `fn` en cada cambio de segundo (o de minuto, con `every: 'minute'`).
 * Un solo temporizador para todos; se pausa con la pestaña oculta. Devuelve la función
 * para dejar de escuchar.
 */
export function onTick(fn: TickFn, every: 'second' | 'minute' = 'second'): () => void {
  const ms = every === 'minute' ? 60000 : 1000;
  const sub = { fn, every: ms, last: Math.floor(Date.now() / ms) };
  subs.add(sub);
  schedule();
  return () => {
    subs.delete(sub);
    if (!subs.size && timer !== undefined && typeof window !== 'undefined') {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };
}

/* ------------------------------------------------------------ zonas horarias */

/** ¿Es una zona horaria IANA válida en este navegador? */
export function isTimeZone(zone?: string): boolean {
  if (!zone) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch (e) {
    return false;
  }
}

/** Zona horaria del sistema («America/Lima»). */
export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch (e) {
    return 'UTC';
  }
}

/** Partes de la fecha y hora en una zona (año, mes 1–12, día, hora 0–23, minuto, segundo, día de la semana 0–6). */
export function zoneParts(d: Date, zone?: string): { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: number } {
  if (!zone || !isTimeZone(zone)) {
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), weekday: d.getDay() };
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    weekday: 'short',
  }).formatToParts(d);
  const get = (t: string) => (parts.find(p => p.type === t) || { value: '0' }).value;
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { year: +get('year'), month: +get('month'), day: +get('day'), hour: +get('hour') % 24, minute: +get('minute'), second: +get('second'), weekday: wd < 0 ? 0 : wd };
}

/** Minutos que una zona va por delante de UTC en ese momento (Lima: −300). */
export function zoneOffset(d: Date, zone?: string): number {
  const p = zoneParts(d, zone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return Math.round((asUtc - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}

/** Diferencia con la hora local, en minutos (Madrid visto desde Lima: +360 en invierno). */
export function zoneDiff(d: Date, zone: string): number {
  return zoneOffset(d, zone) - zoneOffset(d, undefined);
}

/** «+6 h», «−3 h 30 min» o «misma hora» (en el idioma de la página). */
export function formatZoneDiff(min: number, same = 'misma hora'): string {
  if (!min) return same;
  const sign = min > 0 ? '+' : '−';
  const a = Math.abs(min);
  const h = Math.floor(a / 60);
  const m = a % 60;
  return `${sign}${h ? `${h} h` : ''}${h && m ? ' ' : ''}${m ? `${m} min` : ''}`;
}

/** Nombre corto de la zona («GMT−5», «CET»). */
export function zoneName(d: Date, zone?: string, locale = getLocale()): string {
  try {
    const p = new Intl.DateTimeFormat(locale, { timeZone: zone && isTimeZone(zone) ? zone : undefined, timeZoneName: 'short' }).formatToParts(d);
    return (p.find(x => x.type === 'timeZoneName') || { value: '' }).value;
  } catch (e) {
    return '';
  }
}

/** Ciudad de una zona IANA («America/Argentina/Buenos_Aires» → «Buenos Aires»). */
export function zoneCity(zone: string): string {
  const last = String(zone || '').split('/').pop() || zone;
  return last.replace(/_/g, ' ');
}

export interface TimeFormatOptions {
  zone?: string;
  /** Reloj de 12 horas; por defecto, el del idioma. */
  hour12?: boolean;
  seconds?: boolean;
  locale?: string;
}

/** Hora en el formato del idioma («14:05», «2:05 p. m.»). */
export function zoneTime(d: Date, opts: TimeFormatOptions = {}): string {
  return new Intl.DateTimeFormat(opts.locale || getLocale(), {
    timeZone: opts.zone && isTimeZone(opts.zone) ? opts.zone : undefined,
    hour: '2-digit',
    minute: '2-digit',
    second: opts.seconds ? '2-digit' : undefined,
    hour12: opts.hour12,
  }).format(d);
}

/** Fecha en el formato del idioma; `full` incluye el día de la semana. */
export function zoneDate(d: Date, style: 'full' | 'long' | 'medium' | 'short' = 'long', opts: { zone?: string; locale?: string } = {}): string {
  return new Intl.DateTimeFormat(opts.locale || getLocale(), { timeZone: opts.zone && isTimeZone(opts.zone) ? opts.zone : undefined, dateStyle: style } as Intl.DateTimeFormatOptions).format(d);
}

/** ¿Es de noche en esa zona? (de 19:00 a 6:59). */
export function isNight(d: Date, zone?: string): boolean {
  const h = zoneParts(d, zone).hour;
  return h >= 19 || h < 7;
}

/* --------------------------------------------------------- calendario */

/** Número de semana ISO 8601 (la semana empieza el lunes; la 1 tiene el primer jueves). */
export function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
}

/** Día del año (1 de enero = 1). */
export function dayOfYear(d: Date): number {
  return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 86400000) + 1;
}

export function isLeapYear(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

export function daysInMonth(y: number, m0: number): number {
  return new Date(y, m0 + 1, 0).getDate();
}

export type TimePeriod = 'day' | 'week' | 'month' | 'quarter' | 'year';

/** Cuánto ha pasado del periodo (0 a 1), con su inicio y su fin (hora local; la semana empieza el lunes). */
export function periodProgress(d: Date, period: TimePeriod): { value: number; start: Date; end: Date } {
  const y = d.getFullYear();
  const m = d.getMonth();
  let start: Date;
  let end: Date;
  if (period === 'day') {
    start = new Date(y, m, d.getDate());
    end = new Date(y, m, d.getDate() + 1);
  } else if (period === 'week') {
    const back = (d.getDay() + 6) % 7;
    start = new Date(y, m, d.getDate() - back);
    end = new Date(y, m, d.getDate() - back + 7);
  } else if (period === 'month') {
    start = new Date(y, m, 1);
    end = new Date(y, m + 1, 1);
  } else if (period === 'quarter') {
    const q = Math.floor(m / 3) * 3;
    start = new Date(y, q, 1);
    end = new Date(y, q + 3, 1);
  } else {
    start = new Date(y, 0, 1);
    end = new Date(y + 1, 0, 1);
  }
  const value = Math.max(0, Math.min(1, (d.getTime() - start.getTime()) / (end.getTime() - start.getTime())));
  return { value, start, end };
}

/** Milisegundos → «01:02:03.4» (horas solo si hacen falta; décimas con `tenths`). */
export function formatDuration(ms: number, tenths = false): string {
  const a = Math.abs(ms);
  // Sin signo si lo que se ve es cero («−00:00» no tiene sentido)
  const neg = ms < 0 && Math.floor(a / (tenths ? 100 : 1000)) > 0;
  const h = Math.floor(a / 3600000);
  const m = Math.floor((a % 3600000) / 60000);
  const s = Math.floor((a % 60000) / 1000);
  const ds = Math.floor((a % 1000) / 100);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${neg ? '−' : ''}${h ? `${h}:${two(m)}` : two(m)}:${two(s)}${tenths ? `.${ds}` : ''}`;
}
