/**
 * Repeticiones de eventos (sami-calendar, sami-event-form).
 * Las reglas son las de un calendario de oficina: cada día, cada día
 * laborable, cada semana, cada mes (el día N o el N-ésimo día de la semana)
 * y cada año (la fecha o el N-ésimo día de la semana del mes).
 */
import { addDays, parseISODate, toISODate } from './date';
import { getLocale, t } from './i18n';

export type Recurrence = 'daily' | 'weekdays' | 'weekly' | 'monthly' | 'monthly-relative' | 'yearly' | 'yearly-relative';

export const RECURRENCES: Recurrence[] = ['daily', 'weekdays', 'weekly', 'monthly', 'monthly-relative', 'yearly', 'yearly-relative'];

/** Lo mínimo que necesita la expansión: el resto de campos se copia tal cual. */
export interface Repeatable {
  id: string;
  start: string;
  end?: string;
  recurrence?: Recurrence;
  /** Último día (inclusive) en que puede caer una repetición: `YYYY-MM-DD`. */
  recurrenceEnd?: string;
  seriesId?: string;
}

/** Semana del mes en que cae el día: 1–4, o -1 si es la quinta (se trata como «último»). */
export function weekOfMonth(d: Date): number {
  const n = Math.ceil(d.getDate() / 7);
  return n <= 4 ? n : -1;
}

function isLastOfMonth(d: Date): boolean {
  return addDays(d, 7).getMonth() !== d.getMonth();
}

function sameRelative(d: Date, first: Date): boolean {
  if (d.getDay() !== first.getDay()) return false;
  const n = weekOfMonth(first);
  return n === -1 ? isLastOfMonth(d) : Math.ceil(d.getDate() / 7) === n;
}

/** ¿Cae una repetición en `d`? (`d` no es anterior al primer día de la serie). */
export function occursOn(rule: Recurrence, first: Date, d: Date): boolean {
  switch (rule) {
    case 'daily':
      return true;
    case 'weekdays':
      return d.getDay() >= 1 && d.getDay() <= 5;
    case 'weekly':
      return d.getDay() === first.getDay();
    case 'monthly':
      return d.getDate() === first.getDate();
    case 'monthly-relative':
      return sameRelative(d, first);
    case 'yearly':
      return d.getMonth() === first.getMonth() && d.getDate() === first.getDate();
    case 'yearly-relative':
      return d.getMonth() === first.getMonth() && sameRelative(d, first);
    default:
      return false;
  }
}

function fmt(d: Date, opts: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(getLocale(), opts).format(d);
  } catch (err) {
    return d.toDateString();
  }
}

/** Texto de la regla para una fecha de inicio: «Cada mes el segundo viernes». */
export function recurrenceLabel(rule: Recurrence | '' | undefined, first: Date): string {
  if (!rule) return t('repeatNone');
  const day = fmt(first, { weekday: 'long' });
  const n = weekOfMonth(first);
  const nth = t(n === -1 ? 'nthLast' : `nth${n}`);
  const month = fmt(first, { month: 'long' });
  switch (rule) {
    case 'daily':
      return t('repeatDaily');
    case 'weekdays':
      return t('repeatWeekdays');
    case 'weekly':
      return t('repeatWeekly', { day });
    case 'monthly':
      return t('repeatMonthly', { n: first.getDate() });
    case 'monthly-relative':
      return t('repeatMonthlyRel', { nth, day });
    case 'yearly':
      return t('repeatYearly', { date: fmt(first, { day: 'numeric', month: 'long' }) });
    case 'yearly-relative':
      return t('repeatYearlyRel', { nth, day, month });
    default:
      return t('recurring');
  }
}

/** Días entre dos fechas ISO (solo la parte de la fecha). */
function spanDays(start: string, end?: string): number {
  const a = parseISODate(start);
  const b = parseISODate(end || '');
  if (!a || !b) return 0;
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}

const MAX_DAYS = 400;

/**
 * Sustituye cada serie por sus repeticiones entre `from` y `to` (`YYYY-MM-DD`,
 * inclusive). La primera conserva el `id`; las demás llevan `id::fecha` y
 * `seriesId`. Los eventos sin `recurrence` pasan sin cambios.
 */
export function expandRecurring<T extends Repeatable>(events: T[], from: string, to: string): T[] {
  const out: T[] = [];
  const lo = parseISODate(from);
  const hi = parseISODate(to);
  for (const e of events) {
    const first = parseISODate(e.start);
    if (!e.recurrence || !first || !lo || !hi) {
      out.push(e);
      continue;
    }
    const span = spanDays(e.start, e.end);
    const startTime = e.start.slice(10);
    const endTime = e.end ? e.end.slice(10) : '';
    const until = parseISODate(e.recurrenceEnd || '');
    let d = addDays(lo, -span);
    if (d < first) d = first;
    const last = until && until < hi ? until : hi;
    for (let i = 0; d <= last && i < MAX_DAYS; i++, d = addDays(d, 1)) {
      if (!occursOn(e.recurrence, first, d)) continue;
      const iso = toISODate(d);
      const isFirst = iso === toISODate(first);
      out.push({
        ...e,
        id: isFirst ? e.id : `${e.id}::${iso}`,
        seriesId: e.id,
        start: iso + startTime,
        end: e.end ? toISODate(addDays(d, span)) + endTime : e.end,
      });
    }
  }
  return out;
}
