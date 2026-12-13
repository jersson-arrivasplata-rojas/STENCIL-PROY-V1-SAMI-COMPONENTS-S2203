import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { resolveTone } from '../../../utils/status';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { addDays, addMonths, formatDate, monthGrid, monthLabel, parseISODate, sameDay, sameMonth, toISODate, today, weekdayNames } from '../../../utils/date';
import { onOutsidePointer } from '../../../utils/position';
import { expandRecurring, Recurrence, recurrenceLabel } from '../../../utils/recurrence';
import { safeUrl } from '../../../utils/sanitize';

export interface CalendarEvent {
  id: string;
  title: string;
  /** Inicio: `YYYY-MM-DD` o `YYYY-MM-DDTHH:mm`. */
  start: string;
  /** Fin: hora de fin el mismo día, o fecha (inclusive) para eventos de varios días. */
  end?: string;
  /** Tono o estado (`pending`, `cancelled`, `completed`…). */
  tone?: string;
  /** Texto secundario (cliente, notas cortas). */
  description?: string;
  /** Lugar (sala, dirección). */
  location?: string;
  /** Reunión en línea: muestra «Unirse» cuando está por empezar o en curso. */
  joinUrl?: string;
  organizer?: string;
  attendees?: string[];
  /** Cómo cuenta en la disponibilidad: ocupado (por defecto), provisional, libre, fuera de la oficina, en otro lugar. */
  showAs?: 'busy' | 'tentative' | 'free' | 'oof' | 'elsewhere';
  /** Parte de una serie. */
  recurring?: boolean;
  /** Cancelado (se muestra tachado). */
  cancelled?: boolean;
  /** Privado (candado). */
  private?: boolean;
  /** Categoría (texto que acompaña al color en la ficha). */
  category?: string;
  /** Bloquea mover/redimensionar este evento aunque el calendario sea `editable`. */
  locked?: boolean;
  /**
   * Regla de repetición: el calendario dibuja cada repetición. Las series no se
   * arrastran (se editan con `sami-event-form`).
   */
  recurrence?: Recurrence;
  /** Último día (inclusive) de la serie: `YYYY-MM-DD`. */
  recurrenceEnd?: string;
  /** En una repetición: el `id` del evento que define la serie. */
  seriesId?: string;
  /** Reunión en línea aunque aún no tenga `joinUrl`. */
  online?: boolean;
  /** Zona horaria IANA en que se creó (p. ej. `America/Lima`). */
  timeZone?: string;
  /** Aviso en minutos antes del inicio (-1: sin aviso). */
  reminder?: number;
  /** Descripción con formato (HTML de `sami-rich-text`). */
  body?: string;
}

export interface CalendarChange {
  event: CalendarEvent;
  start: string;
  end: string;
}

type View = 'day' | 'workweek' | 'week' | 'month' | 'agenda';

interface Drag {
  mode: 'move' | 'resize' | 'select';
  id?: string;
  /** Índice de la columna (día). */
  day: number;
  /** Minutos desde medianoche. */
  s: number;
  e: number;
  /** Punto de partida de la selección. */
  origin: number;
  /** Minutos entre el puntero y el inicio del evento (mover). */
  offset: number;
  moved: boolean;
  x0: number;
  y0: number;
  pointerId: number;
}

const HOUR = 48;

/**
 * Calendario con vistas de día, semana laboral, semana, mes y agenda.
 * Rejilla por horas con horario laboral sombreado, zona horaria, línea de
 * «ahora», eventos que se solapan en carriles y fila «Todo el día».
 *
 * Interacción (opcional): `selectable` permite arrastrar sobre huecos para
 * elegir un intervalo (`samiRangeSelect`); `editable` permite mover y
 * redimensionar eventos con el ratón, el dedo o el teclado (Alt + flechas;
 * Alt + Mayús + ↑/↓ cambia la duración), emitiendo `samiEventChange`
 * (cancelable). `peek` abre una ficha con detalles y «Unirse».
 *
 * No guarda datos: la app recibe los eventos y decide (p. ej. con un sami-drawer).
 *
 * @slot actions - Botones de la cabecera («Nueva reunión», «Reunirse ahora»).
 */
@Component({
  tag: 'sami-calendar',
  styleUrl: 'calendar.scss',
})
export class Calendar {
  @Element() host: HTMLElement;

  /** Eventos: array o JSON. Con `editable`, el componente asigna un array nuevo al mover un evento. */
  @Prop({ mutable: true }) events: string | CalendarEvent[] = [];

  /** Mes visible (`YYYY-MM`) o una fecha ISO (las vistas de día y semana abren en esa fecha). Por defecto, hoy. */
  @Prop({ mutable: true }) month?: string;

  /** Vista. */
  @Prop({ mutable: true, reflect: true }) view: View = 'month';

  /** Vistas disponibles en el selector, separadas por comas. */
  @Prop() views: string = 'day,workweek,week,month,agenda';

  /** Primera hora de la rejilla (0–23). La rejilla se desplaza; al abrir se centra en el horario laboral o en «ahora». */
  @Prop() startHour: number = 0;

  /** Última hora de la rejilla (1–24). */
  @Prop() endHour: number = 24;

  /** Horario laboral (`HH:MM-HH:MM`): fuera de él la rejilla se sombrea. Vacío lo desactiva. */
  @Prop() workHours: string = '08:00-18:00';

  /** Días laborables (0 = domingo … 6 = sábado), separados por comas. Definen la «semana laboral». */
  @Prop() workDays: string = '1,2,3,4,5';

  /** Paso en minutos para seleccionar, mover y redimensionar (15, 30 o 60). */
  @Prop() slotMinutes: number = 30;

  /** Permite mover y redimensionar eventos (ratón, táctil y teclado). */
  @Prop() editable: boolean = false;

  /** Permite elegir un intervalo arrastrando sobre huecos libres. */
  @Prop() selectable: boolean = true;

  /** Ficha de detalle al pulsar un evento (título, hora, lugar, asistentes, «Unirse»). */
  @Prop() peek: boolean = false;

  /** Muestra la zona horaria en la esquina de la rejilla. */
  @Prop() showTimezone: boolean = true;

  /** Muestra el selector de vista en la cabecera. */
  @Prop() showViewToggle: boolean = true;

  /** Primer día de la semana: 1 = lunes, 0 = domingo. */
  @Prop() firstDayOfWeek: number = 1;

  /** Eventos visibles por día en el mes antes de «+N más». */
  @Prop() maxPerDay: number = 3;

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Clic en un evento; detalle: el evento. */
  @Event() samiEventClick: EventEmitter<CalendarEvent>;

  /** «Abrir» en la ficha (o doble clic en el evento); detalle: el evento. */
  @Event() samiEventOpen: EventEmitter<CalendarEvent>;

  /** Clic en un día o en un hueco de la rejilla; detalle: fecha ISO (con hora en la rejilla). */
  @Event() samiDateClick: EventEmitter<string>;

  /** Intervalo elegido arrastrando; detalle: `{ start, end }` ISO con hora. */
  @Event() samiRangeSelect: EventEmitter<{ start: string; end: string }>;

  /** Evento movido o redimensionado; cancelable para rechazar el cambio (p. ej. conflicto). */
  @Event({ cancelable: true }) samiEventChange: EventEmitter<CalendarChange>;

  /** Cambio de mes; detalle: `YYYY-MM`. */
  @Event() samiMonthChange: EventEmitter<string>;

  /** Cambio de vista; detalle: la vista. */
  @Event() samiViewChange: EventEmitter<View>;

  @State() expanded: string | null = null;
  /** Día de referencia de las vistas de día y semana. */
  @State() anchor: Date | null = null;
  /** Minuto actual (línea de «ahora»). */
  @State() nowMin = 0;
  @State() drag: Drag | null = null;
  @State() peekState: { id: string; top: number; left: number } | null = null;
  @State() pickerOpen = false;
  @State() pickerMonth: Date | null = null;
  @State() pickerFocus: Date | null = null;
  @State() announce = '';

  private nowTimer?: any;
  private scrolled = false;
  private bodyEl?: HTMLElement;
  private peekEl?: HTMLElement;
  private pickerEl?: HTMLElement;
  private titleBtn?: HTMLElement;
  private suppressClick = false;
  private pendingFocus?: string;
  private returnFocus?: HTMLElement | null;
  private offPeek?: () => void;
  private offPicker?: () => void;
  private id = uniqueId('sami-cal');

  connectedCallback() {
    this.tick();
    this.nowTimer = setInterval(() => this.tick(), 60000);
    // En Node (pruebas) el temporizador no debe mantener vivo el proceso
    if (this.nowTimer && typeof this.nowTimer.unref === 'function') this.nowTimer.unref();
  }

  disconnectedCallback() {
    clearInterval(this.nowTimer);
    this.offPeek && this.offPeek();
    this.offPicker && this.offPicker();
    document.removeEventListener('keydown', this.onDocKey, true);
  }

  private tick() {
    const n = new Date();
    try {
      this.nowMin = n.getHours() * 60 + n.getMinutes();
    } catch (e) {
      // El componente ya no existe (entorno destruido): se detiene el reloj
      clearInterval(this.nowTimer);
    }
  }

  @Watch('view')
  onView() {
    this.scrolled = false;
    this.closePeek(false);
  }

  componentDidRender() {
    if (this.pendingFocus) {
      const el = this.host.querySelector(`[data-event-id="${this.pendingFocus}"]`) as HTMLElement | null;
      this.pendingFocus = undefined;
      el && el.focus();
    }
    if (!this.isTimeView() || this.scrolled || !this.bodyEl) return;
    this.scrolled = true;
    const days = this.visibleDays(this.current());
    const h0 = this.range()[0];
    const work = this.work();
    const showsToday = days.some(d => sameDay(d, today()));
    const target = showsToday ? Math.max(h0 * 60, this.nowMin - 90) : work ? work[0] - 30 : 8 * 60;
    this.bodyEl.scrollTop = Math.max(0, ((target - h0 * 60) / 60) * HOUR);
  }

  /* ---------------------------------------------------------------- datos */

  private list(): CalendarEvent[] {
    return parseJson<CalendarEvent[]>(this.events, []);
  }

  /** Eventos con las series ya desplegadas en las fechas que se ven. Las repeticiones no se arrastran. */
  private shown(cur: Date): CalendarEvent[] {
    let from: Date;
    let to: Date;
    if (this.isTimeView()) {
      const days = this.visibleDays(cur);
      from = days[0];
      to = days[days.length - 1];
    } else {
      const grid = monthGrid(cur, this.firstDayOfWeek);
      from = grid[0];
      to = grid[grid.length - 1];
    }
    return expandRecurring(this.list(), toISODate(from), toISODate(to)).map(e => (e.recurrence ? { ...e, locked: true } : e));
  }

  private repeatText(e: CalendarEvent): string {
    const first = parseISODate((e.seriesId && this.list().find(x => x.id === e.seriesId)?.start) || e.start);
    return e.recurrence && first ? recurrenceLabel(e.recurrence, first) : t('recurring');
  }

  private current(): Date {
    const m = this.month ? parseISODate(this.month.length === 7 ? `${this.month}-01` : this.month) : null;
    return m || today();
  }

  private isTimeView(): boolean {
    return this.view === 'day' || this.view === 'week' || this.view === 'workweek';
  }

  private viewList(): View[] {
    const all: View[] = ['day', 'workweek', 'week', 'month', 'agenda'];
    const want = (this.views || '').split(',').map(s => s.trim()) as View[];
    const out = all.filter(v => want.indexOf(v) >= 0);
    return out.length ? out : all;
  }

  private range(): [number, number] {
    const h0 = Math.max(0, Math.min(23, Math.round(this.startHour)));
    const h1 = Math.max(h0 + 1, Math.min(24, Math.round(this.endHour)));
    return [h0, h1];
  }

  private work(): [number, number] | null {
    const m = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/.exec((this.workHours || '').trim());
    if (!m) return null;
    const a = Number(m[1]) * 60 + Number(m[2]);
    const b = Number(m[3]) * 60 + Number(m[4]);
    return b > a ? [a, b] : null;
  }

  private workDayList(): number[] {
    const d = (this.workDays || '')
      .split(',')
      .map(x => Number(x.trim()))
      .filter(x => x >= 0 && x <= 6);
    return d.length ? d : [1, 2, 3, 4, 5];
  }

  private slot(): number {
    const s = Number(this.slotMinutes);
    return s === 15 || s === 60 ? s : 30;
  }

  /** Eventos de un día (incluye los de varios días que lo cubren), ordenados. */
  private eventsOn(d: Date, events: CalendarEvent[]): CalendarEvent[] {
    const iso = toISODate(d);
    return events
      .filter(e => {
        const s = (e.start || '').slice(0, 10);
        const end = (e.end || e.start || '').slice(0, 10);
        return iso >= s && iso <= end;
      })
      .sort((a, b) => {
        const la = a.end && a.end.slice(0, 10) !== a.start.slice(0, 10) ? 0 : 1;
        const lb = b.end && b.end.slice(0, 10) !== b.start.slice(0, 10) ? 0 : 1;
        return la - lb || a.start.localeCompare(b.start);
      });
  }

  private minutes(v?: string): number | null {
    const m = /T(\d{2}):(\d{2})/.exec(v || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  /** Evento con hora dentro de un solo día (va a la rejilla); el resto, a «Todo el día». */
  private isTimed(e: CalendarEvent): boolean {
    const sameDayEnd = !e.end || e.end.slice(0, 10) === e.start.slice(0, 10);
    return sameDayEnd && this.minutes(e.start) !== null;
  }

  private fmtMin(min: number): string {
    try {
      return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, Math.floor(min / 60) % 24, min % 60));
    } catch (err) {
      return `${pad2(Math.floor(min / 60) % 24)}:${pad2(min % 60)}`;
    }
  }

  private time(e: CalendarEvent): string {
    const m = this.minutes(e.start);
    return e.start.length <= 10 || m === null ? '' : this.fmtMin(m);
  }

  private durationOf(e: CalendarEvent): number {
    const s = this.minutes(e.start);
    const en = this.minutes(e.end);
    return s !== null && en !== null && en > s ? en - s : 60;
  }

  private iso(d: Date, min: number): string {
    return `${toISODate(d)}T${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;
  }

  /** Cuándo es, en texto: «jue, 10 dic · 10:00 – 11:00». */
  private when(e: CalendarEvent): string {
    const d = parseISODate(e.start.slice(0, 10));
    if (!d) return '';
    const day = formatDate(d, 'medium');
    if (!this.isTimed(e)) {
      const endD = e.end ? parseISODate(e.end.slice(0, 10)) : null;
      return endD && !sameDay(d, endD) ? `${day} – ${formatDate(endD, 'medium')} · ${t('allDay')}` : `${day} · ${t('allDay')}`;
    }
    const s = this.minutes(e.start) as number;
    return `${day} · ${this.fmtMin(s)} – ${this.fmtMin(s + this.durationOf(e))}`;
  }

  private isOver(e: CalendarEvent): boolean {
    const end = e.end || e.start;
    const endDate = parseISODate(end.slice(0, 10));
    if (!endDate) return false;
    const now = new Date();
    const em = this.minutes(end);
    const endTs = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), em === null ? 23 : Math.floor(em / 60), em === null ? 59 : em % 60).getTime();
    return endTs < now.getTime();
  }

  /** «Unirse» visible desde 15 min antes hasta el final. */
  private joinable(e: CalendarEvent): boolean {
    if (!e.joinUrl || e.cancelled || this.isOver(e)) return false;
    const d = parseISODate(e.start.slice(0, 10));
    if (!d || !sameDay(d, today())) return false;
    const s = this.minutes(e.start);
    return s === null || s - this.nowMin <= 15;
  }

  private showAsLabel(e: CalendarEvent): string {
    return t(`showAs_${e.showAs || 'busy'}`);
  }

  private eventClasses(e: CalendarEvent) {
    return {
      [`sami-cal__event--${resolveTone(e.tone, 'accent')}`]: true,
      [`is-${e.showAs}`]: !!e.showAs && e.showAs !== 'busy',
      'is-cancelled': !!e.cancelled,
    };
  }

  private eventLabel(e: CalendarEvent): string {
    return [e.cancelled ? t('cancelledEvent') : null, e.title, this.when(e), e.location, e.showAs && e.showAs !== 'busy' ? this.showAsLabel(e) : null, e.recurring || e.recurrence ? this.repeatText(e) : null, e.joinUrl || e.online ? t('onlineMeeting') : null]
      .filter(Boolean)
      .join(', ');
  }

  private eventIcons(e: CalendarEvent) {
    const icons = [];
    if (e.private) icons.push(<sami-icon name="lock" size={11}></sami-icon>);
    if (e.recurring || e.recurrence) icons.push(<sami-icon name="repeat" size={11}></sami-icon>);
    if (e.joinUrl || e.online) icons.push(<sami-icon name="video" size={11}></sami-icon>);
    return icons.length ? (
      <span class="sami-cal__event-icons" aria-hidden="true">
        {icons}
      </span>
    ) : null;
  }

  /* ---------------------------------------------------------- navegación */

  private go(d: Date) {
    const iso = toISODate(d).slice(0, 7);
    this.month = iso;
    this.expanded = null;
    this.samiMonthChange.emit(iso);
  }

  /** Día de referencia: el elegido, la fecha completa de `month`, hoy si está en el mes, o el día 1. */
  private focusDay(cur: Date): Date {
    if (this.anchor && sameMonth(this.anchor, cur)) return this.anchor;
    if (this.month && this.month.length > 7) return cur;
    const now = today();
    return sameMonth(now, cur) ? now : new Date(cur.getFullYear(), cur.getMonth(), 1, 12);
  }

  private weekDays(anchor: Date): Date[] {
    const back = (anchor.getDay() - this.firstDayOfWeek + 7) % 7;
    const start = addDays(anchor, -back);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  private visibleDays(cur: Date): Date[] {
    const f = this.focusDay(cur);
    if (this.view === 'day') return [f];
    const week = this.weekDays(f);
    if (this.view === 'workweek') {
      const wd = this.workDayList();
      const only = week.filter(d => wd.indexOf(d.getDay()) >= 0);
      return only.length ? only : week;
    }
    return week;
  }

  private moveTo(next: Date, cur: Date) {
    this.anchor = next;
    this.scrolled = false;
    this.closePeek(false);
    const iso = toISODate(next).slice(0, 7);
    if (iso !== toISODate(cur).slice(0, 7)) {
      this.month = iso;
      this.samiMonthChange.emit(iso);
    }
  }

  private step(delta: number, cur: Date) {
    if (this.view === 'month' || this.view === 'agenda') this.go(addMonths(cur, delta));
    else this.moveTo(addDays(this.focusDay(cur), delta * (this.view === 'day' ? 1 : 7)), cur);
  }

  private setView(v: View) {
    if (v === this.view) return;
    this.view = v;
    this.samiViewChange.emit(v);
  }

  /** Abre un día concreto en la vista de día (clic en la cabecera de la semana). */
  private openDay(d: Date, cur: Date) {
    this.moveTo(d, cur);
    this.setView('day');
  }

  private title(cur: Date): string {
    if (this.view === 'month' || this.view === 'agenda') return monthLabel(cur);
    const days = this.visibleDays(cur);
    const a = days[0];
    const b = days[days.length - 1];
    try {
      const f = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(getLocale(), o).format(d);
      if (days.length === 1) return f(a, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${f(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
      return `${f(a, { day: 'numeric', month: 'short' })} – ${f(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    } catch (err) {
      return `${toISODate(a)} – ${toISODate(b)}`;
    }
  }

  private tzLabel(): string {
    try {
      const parts = new Intl.DateTimeFormat(getLocale(), { timeZoneName: 'shortOffset' } as any).formatToParts(new Date());
      const p = parts.find(x => x.type === 'timeZoneName');
      if (p) return p.value;
    } catch (e) {
      /* shortOffset no soportado */
    }
    try {
      const parts = new Intl.DateTimeFormat(getLocale(), { timeZoneName: 'short' }).formatToParts(new Date());
      const p = parts.find(x => x.type === 'timeZoneName');
      return p ? p.value : '';
    } catch (e) {
      return '';
    }
  }

  /* -------------------------------------------------------- cambios */

  private applyChange(e: CalendarEvent, start: string, end: string): boolean {
    if (start === e.start && end === (e.end || '')) return false;
    const ev = this.samiEventChange.emit({ event: e, start, end });
    if (ev.defaultPrevented) {
      this.announce = t('calChangeRejected', { title: e.title });
      return false;
    }
    this.events = this.list().map(x => (x.id === e.id ? { ...x, start, end } : x));
    const moved = { ...e, start, end };
    this.announce = t('calChanged', { title: e.title, when: this.when(moved) });
    return true;
  }

  /** Alt + flechas: mover; Alt + Mayús + ↑/↓: duración. */
  private onEventKey(ev: KeyboardEvent, e: CalendarEvent) {
    if (ev.key === 'Escape' && this.peekState) {
      this.closePeek(true);
      return;
    }
    if (!this.editable || e.locked || !ev.altKey || !this.isTimed(e)) return;
    const s = this.minutes(e.start) as number;
    const dur = this.durationOf(e);
    const slot = this.slot();
    const [h0, h1] = this.range();
    let day = parseISODate(e.start.slice(0, 10)) as Date;
    let ns = s;
    let ne = s + dur;
    switch (ev.key) {
      case 'ArrowUp':
        if (ev.shiftKey) ne = Math.max(s + slot, ne - slot);
        else {
          ns = Math.max(h0 * 60, s - slot);
          ne = ns + dur;
        }
        break;
      case 'ArrowDown':
        if (ev.shiftKey) ne = Math.min(h1 * 60, ne + slot);
        else {
          ns = Math.min(h1 * 60 - dur, s + slot);
          ne = ns + dur;
        }
        break;
      case 'ArrowLeft':
        day = addDays(day, -1);
        break;
      case 'ArrowRight':
        day = addDays(day, 1);
        break;
      default:
        return;
    }
    ev.preventDefault();
    if (this.applyChange(e, this.iso(day, ns), this.iso(day, ne))) {
      this.pendingFocus = e.id;
      // Si el evento sale de la semana visible, la vista lo sigue
      const cur = this.current();
      if (!this.visibleDays(cur).some(d => sameDay(d, day))) this.moveTo(day, cur);
    }
  }

  /* ------------------------------------------- arrastre en la rejilla */

  private cols(): HTMLElement[] {
    return this.bodyEl ? (Array.from(this.bodyEl.querySelectorAll('.sami-cal__wk-col')) as HTMLElement[]) : [];
  }

  private pointAt(x: number, y: number): { day: number; min: number } | null {
    const cols = this.cols();
    if (!cols.length) return null;
    let day = cols.findIndex(c => {
      const r = c.getBoundingClientRect();
      return x >= r.left && x < r.right;
    });
    if (day < 0) day = x < cols[0].getBoundingClientRect().left ? 0 : cols.length - 1;
    const top = cols[0].getBoundingClientRect().top;
    const h0 = this.range()[0];
    return { day, min: h0 * 60 + ((y - top) / HOUR) * 60 };
  }

  private snap(min: number, up = false): number {
    const s = this.slot();
    return (up ? Math.ceil(min / s) : Math.floor(min / s)) * s;
  }

  private onBodyPointerDown = (ev: PointerEvent) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const target = ev.target as HTMLElement;
    if (target.closest('.sami-cal__join')) return;
    const pt = this.pointAt(ev.clientX, ev.clientY);
    if (!pt) return;
    const base = { day: pt.day, moved: false, x0: ev.clientX, y0: ev.clientY, pointerId: ev.pointerId, offset: 0, origin: 0 };
    const evBtn = target.closest('.sami-cal__wk-event') as HTMLElement | null;
    if (evBtn) {
      if (!this.editable) return;
      const e = this.shown(this.current()).find(x => x.id === evBtn.getAttribute('data-event-id'));
      if (!e || e.locked) return;
      const s = this.minutes(e.start) as number;
      const en = s + this.durationOf(e);
      const resize = !!target.closest('.sami-cal__wk-resize');
      this.drag = { ...base, mode: resize ? 'resize' : 'move', id: e.id, s, e: en, offset: pt.min - s, origin: s };
      return;
    }
    if (!this.selectable || !target.closest('.sami-cal__wk-col')) return;
    // En táctil, arrastrar sobre huecos desplaza la rejilla: la selección es solo con ratón o lápiz
    if (ev.pointerType === 'touch') return;
    const m = this.snap(pt.min);
    this.drag = { ...base, mode: 'select', s: m, e: m + this.slot(), origin: m };
  };

  private onBodyPointerMove = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d || ev.pointerId !== d.pointerId) return;
    if (!d.moved && Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 5) return;
    if (!d.moved) {
      try {
        this.bodyEl?.setPointerCapture(ev.pointerId);
      } catch (e) {
        /* sin captura */
      }
      document.addEventListener('keydown', this.onDocKey, true);
    }
    ev.preventDefault();
    const pt = this.pointAt(ev.clientX, ev.clientY);
    if (!pt) return;
    const [h0, h1] = this.range();
    const slot = this.slot();
    const next: Drag = { ...d, moved: true };
    if (d.mode === 'select') {
      const m = this.snap(pt.min);
      next.s = Math.max(h0 * 60, Math.min(d.origin, m));
      next.e = Math.min(h1 * 60, Math.max(d.origin, m) + slot);
    } else if (d.mode === 'move') {
      const dur = d.e - d.s;
      const s = Math.round((pt.min - d.offset) / slot) * slot;
      next.s = Math.max(h0 * 60, Math.min(h1 * 60 - dur, s));
      next.e = next.s + dur;
      next.day = pt.day;
    } else {
      next.e = Math.max(d.s + slot, Math.min(h1 * 60, this.snap(pt.min, true)));
    }
    this.drag = next;
    this.autoScroll(ev.clientY);
  };

  private autoScroll(y: number) {
    const b = this.bodyEl;
    if (!b) return;
    const r = b.getBoundingClientRect();
    if (y < r.top + 32) b.scrollTop -= 12;
    else if (y > r.bottom - 32) b.scrollTop += 12;
  }

  private onBodyPointerUp = (ev: PointerEvent) => {
    const d = this.drag;
    if (!d || ev.pointerId !== d.pointerId) return;
    document.removeEventListener('keydown', this.onDocKey, true);
    this.drag = null;
    if (!d.moved) return;
    this.suppressClick = true;
    setTimeout(() => (this.suppressClick = false), 0);
    const days = this.visibleDays(this.current());
    const day = days[d.day] || days[0];
    if (d.mode === 'select') {
      this.samiRangeSelect.emit({ start: this.iso(day, d.s), end: this.iso(day, d.e) });
      this.announce = t('calRangeSelected', { when: `${formatDate(day, 'medium')} · ${this.fmtMin(d.s)} – ${this.fmtMin(d.e)}` });
      return;
    }
    const e = this.shown(this.current()).find(x => x.id === d.id);
    if (e && !e.locked) this.applyChange(e, this.iso(day, d.s), this.iso(day, d.e));
  };

  /** Esc durante un arrastre lo cancela. */
  private onDocKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' && this.drag) {
      ev.preventDefault();
      ev.stopPropagation();
      this.drag = null;
      this.suppressClick = true;
      setTimeout(() => (this.suppressClick = false), 0);
      document.removeEventListener('keydown', this.onDocKey, true);
    }
  };

  /* --------------------------------------------------------- ficha */

  private clickEvent(ev: MouseEvent, e: CalendarEvent) {
    if (this.suppressClick) return;
    this.samiEventClick.emit(e);
    if (!this.peek) return;
    if (this.peekState && this.peekState.id === e.id) {
      this.closePeek(true);
      return;
    }
    const btn = ev.currentTarget as HTMLElement;
    this.returnFocus = btn;
    const r = btn.getBoundingClientRect();
    const W = 320;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = r.right + 8;
    if (left + W > vw - 8) left = r.left - W - 8;
    if (left < 8) left = Math.max(8, Math.min(vw - W - 8, r.left));
    const top = Math.max(8, Math.min(r.top, vh - 340));
    this.peekState = { id: e.id, top, left };
    this.offPeek && this.offPeek();
    requestAnimationFrame(() => {
      if (!this.peekEl) return;
      this.peekEl.focus();
      this.offPeek = onOutsidePointer(this.peekEl, () => this.closePeek(false));
    });
  }

  private closePeek(restoreFocus: boolean) {
    if (!this.peekState) return;
    this.peekState = null;
    this.offPeek && this.offPeek();
    this.offPeek = undefined;
    if (restoreFocus && this.returnFocus && document.contains(this.returnFocus)) this.returnFocus.focus();
  }

  private renderPeek(events: CalendarEvent[]) {
    const p = this.peekState;
    if (!p) return null;
    const e = events.find(x => x.id === p.id);
    if (!e) return null;
    const people = (e.attendees || []).map(n => ({ name: n }));
    return (
      <div
        class={{ 'sami-cal__peek': true, ...this.eventClasses(e) }}
        role="dialog"
        aria-labelledby={`${this.id}-peek-title`}
        tabIndex={-1}
        ref={el => (this.peekEl = el)}
        style={{ top: `${p.top}px`, left: `${p.left}px` }}
        onKeyDown={(ev: KeyboardEvent) => {
          if (ev.key === 'Escape') {
            ev.stopPropagation();
            this.closePeek(true);
          }
        }}
      >
        <div class="sami-cal__peek-head">
          <span class="sami-cal__peek-swatch" aria-hidden="true"></span>
          <div class="sami-cal__peek-titles">
            <h3 class="sami-cal__peek-title" id={`${this.id}-peek-title`}>
              {e.cancelled ? <span class="sami-cal__peek-flag">{t('cancelledEvent')}</span> : null}
              {e.title}
            </h3>
            <p class="sami-cal__peek-when">{this.when(e)}</p>
          </div>
          <sami-close-button size="sm" onClick={() => this.closePeek(true)}></sami-close-button>
        </div>
        <ul class="sami-cal__peek-meta">
          {e.recurring || e.recurrence ? (
            <li>
              <sami-icon name="repeat" size={14}></sami-icon>
              <span>{this.repeatText(e)}</span>
            </li>
          ) : null}
          {e.location ? (
            <li>
              <sami-icon name="map-pin" size={14}></sami-icon>
              <span>{e.location}</span>
            </li>
          ) : null}
          {e.joinUrl || e.online ? (
            <li>
              <sami-icon name="video" size={14}></sami-icon>
              <span>{t('onlineMeeting')}</span>
            </li>
          ) : null}
          {e.organizer ? (
            <li>
              <sami-icon name="user" size={14}></sami-icon>
              <span>{t('organizer', { name: e.organizer })}</span>
            </li>
          ) : null}
          <li>
            <span class="sami-cal__peek-status" aria-hidden="true"></span>
            <span>
              {this.showAsLabel(e)}
              {e.category ? ` · ${e.category}` : ''}
            </span>
          </li>
          {e.private ? (
            <li>
              <sami-icon name="lock" size={14}></sami-icon>
              <span>{t('privateEvent')}</span>
            </li>
          ) : null}
        </ul>
        {people.length ? (
          <div class="sami-cal__peek-people">
            <sami-avatar-group items={people} max={5} size={28} label={t('attendees', { n: people.length })}></sami-avatar-group>
            <span>{t('attendees', { n: people.length })}</span>
          </div>
        ) : null}
        {e.description ? <p class="sami-cal__peek-desc">{e.description}</p> : null}
        <div class="sami-cal__peek-actions">
          {e.joinUrl && !e.cancelled && !this.isOver(e) ? (
            <sami-button variant="primary" size="sm" icon="video" href={safeUrl(e.joinUrl)} target="_blank" label={t('join')}></sami-button>
          ) : null}
          <sami-button
            variant="secondary"
            size="sm"
            label={t('open')}
            onClick={() => {
              this.closePeek(false);
              this.samiEventOpen.emit(e);
            }}
          ></sami-button>
        </div>
      </div>
    );
  }

  /* --------------------------------------------- selector de fecha */

  private togglePicker(cur: Date) {
    if (this.pickerOpen) {
      this.closePicker(true);
      return;
    }
    const f = this.isTimeView() ? this.focusDay(cur) : cur;
    this.pickerMonth = new Date(f.getFullYear(), f.getMonth(), 1, 12);
    this.pickerFocus = f;
    this.pickerOpen = true;
    requestAnimationFrame(() => {
      const btn = this.pickerEl?.querySelector('[tabindex="0"]') as HTMLElement | null;
      btn && btn.focus();
      if (this.pickerEl) this.offPicker = onOutsidePointer(this.pickerEl.parentElement as HTMLElement, () => this.closePicker(false));
    });
  }

  private closePicker(restore: boolean) {
    this.pickerOpen = false;
    this.offPicker && this.offPicker();
    this.offPicker = undefined;
    if (restore) this.titleBtn?.focus();
  }

  private pick(d: Date, cur: Date) {
    this.closePicker(true);
    if (this.view === 'month' || this.view === 'agenda') {
      this.anchor = d;
      this.go(d);
    } else this.moveTo(d, cur);
  }

  private onPickerKey(ev: KeyboardEvent, cur: Date) {
    const f = this.pickerFocus;
    if (!f) return;
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      this.closePicker(true);
      return;
    }
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      this.pick(f, cur);
      return;
    }
    let next: Date | null = null;
    if (map[ev.key] !== undefined) next = addDays(f, map[ev.key]);
    else if (ev.key === 'PageUp') next = addMonths(f, -1);
    else if (ev.key === 'PageDown') next = addMonths(f, 1);
    if (!next) return;
    ev.preventDefault();
    this.pickerFocus = next;
    this.pickerMonth = new Date(next.getFullYear(), next.getMonth(), 1, 12);
    requestAnimationFrame(() => (this.pickerEl?.querySelector('[tabindex="0"]') as HTMLElement | null)?.focus());
  }

  private renderPicker(cur: Date) {
    if (!this.pickerOpen || !this.pickerMonth) return null;
    const m = this.pickerMonth;
    const days = monthGrid(m, this.firstDayOfWeek);
    const names = weekdayNames(this.firstDayOfWeek, 'narrow');
    const sel = this.isTimeView() ? this.visibleDays(cur) : [];
    const now = today();
    const rows: Date[][] = [];
    for (let i = 0; i < 6; i++) rows.push(days.slice(i * 7, i * 7 + 7));
    return (
      <div class="sami-cal__picker" role="dialog" aria-label={t('chooseDate')} ref={el => (this.pickerEl = el)}>
        <div class="sami-cal__picker-head">
          <span class="sami-cal__picker-title" aria-live="polite">
            {monthLabel(m)}
          </span>
          <sami-button size="sm" variant="ghost" iconOnly icon="chevron-left" label={t('prevMonth')} onClick={() => (this.pickerMonth = addMonths(m, -1))}></sami-button>
          <sami-button size="sm" variant="ghost" iconOnly icon="chevron-right" label={t('nextMonth')} onClick={() => (this.pickerMonth = addMonths(m, 1))}></sami-button>
        </div>
        <table class="sami-cal__picker-grid" role="grid" onKeyDown={(ev: KeyboardEvent) => this.onPickerKey(ev, cur)}>
          <thead>
            <tr>
              {names.map(n => (
                <th scope="col" aria-hidden="true">
                  {n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr>
                {r.map(d => {
                  const focus = this.pickerFocus && sameDay(d, this.pickerFocus) && sameMonth(d, m);
                  const firstOfMonth = !this.pickerFocus || !sameMonth(this.pickerFocus, m) ? d.getDate() === 1 && sameMonth(d, m) : false;
                  return (
                    <td>
                      <button
                        type="button"
                        class={{ 'sami-cal__picker-day': true, 'is-outside': !sameMonth(d, m), 'is-today': sameDay(d, now), 'is-in-range': sel.some(x => sameDay(x, d)) }}
                        tabIndex={focus || firstOfMonth ? 0 : -1}
                        aria-label={formatDate(d, 'long')}
                        aria-current={sameDay(d, now) ? 'date' : undefined}
                        onClick={() => this.pick(d, cur)}
                      >
                        {d.getDate()}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /* ------------------------------------------------------------ mes */

  private renderEvent(e: CalendarEvent, d: Date) {
    const iso = toISODate(d);
    const multi = !!e.end && e.end.slice(0, 10) !== e.start.slice(0, 10);
    const continues = multi && iso > e.start.slice(0, 10);
    const tm = this.time(e);
    return (
      <li>
        <button
          type="button"
          class={{ 'sami-cal__event': true, ...this.eventClasses(e), 'is-multi': multi, 'is-cont': continues }}
          data-event-id={e.id}
          title={[tm, e.title, e.location || e.description].filter(Boolean).join(' · ')}
          aria-label={this.eventLabel(e)}
          aria-haspopup={this.peek ? 'dialog' : undefined}
          onClick={(ev: MouseEvent) => this.clickEvent(ev, e)}
          onDblClick={() => this.samiEventOpen.emit(e)}
          onKeyDown={(ev: KeyboardEvent) => this.onEventKey(ev, e)}
        >
          {tm && !continues ? <span class="sami-cal__time">{tm}</span> : null}
          <span class="sami-cal__event-title">{e.title}</span>
          {this.eventIcons(e)}
        </button>
      </li>
    );
  }

  private renderMonth(cur: Date, events: CalendarEvent[]) {
    const fd = this.firstDayOfWeek;
    const days = monthGrid(cur, fd);
    // Si la última semana es entera del mes siguiente, se omite
    const weeksCount = sameMonth(days[35], cur) ? 6 : 5;
    const names = weekdayNames(fd, 'short');
    const longNames = weekdayNames(fd, 'long');
    const now = today();
    const wd = this.workDayList();
    const rows: Date[][] = [];
    for (let i = 0; i < weeksCount; i++) rows.push(days.slice(i * 7, i * 7 + 7));
    return (
      <table class="sami-cal__grid" aria-labelledby={`${this.id}-title`}>
        <thead>
          <tr>
            {names.map((n, i) => (
              <th scope="col" abbr={longNames[i]}>
                {n.replace('.', '')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(week => (
            <tr>
              {week.map(d => {
                const iso = toISODate(d);
                const list = this.eventsOn(d, events);
                const open = this.expanded === iso;
                const shown = open ? list : list.slice(0, this.maxPerDay);
                const rest = list.length - shown.length;
                const isToday = sameDay(d, now);
                return (
                  <td class={{ 'is-outside': !sameMonth(d, cur), 'is-today': isToday, 'is-weekend': wd.indexOf(d.getDay()) < 0 }}>
                    <button
                      type="button"
                      class="sami-cal__day"
                      aria-label={`${formatDate(d, 'long')}${list.length ? ` · ${t('nEvents', { n: list.length })}` : ''}`}
                      aria-current={isToday ? 'date' : undefined}
                      onClick={() => this.samiDateClick.emit(iso)}
                    >
                      {d.getDate()}
                    </button>
                    {shown.length ? <ul class="sami-cal__events">{shown.map(e => this.renderEvent(e, d))}</ul> : null}
                    {rest > 0 || open ? (
                      <button type="button" class="sami-cal__more" aria-expanded={open ? 'true' : 'false'} onClick={() => (this.expanded = open ? null : iso)}>
                        {open ? t('close') : t('moreEvents', { n: rest })}
                      </button>
                    ) : null}
                    {list.length ? <span class="sami-cal__dots" aria-hidden="true">{list.slice(0, 3).map(e => <i class={`sami-cal__dot sami-cal__dot--${resolveTone(e.tone, 'accent')}`}></i>)}</span> : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  /* ----------------------------------------------- rejilla por horas */

  /** Reparte eventos que se solapan en carriles. */
  private lanes(list: CalendarEvent[]): Array<{ e: CalendarEvent; s: number; d: number; lane: number; lanes: number }> {
    const items = list
      .map(e => {
        const s = this.minutes(e.start) as number;
        return { e, s, d: Math.max(20, this.durationOf(e)), lane: 0, lanes: 1 };
      })
      .sort((a, b) => a.s - b.s || b.d - a.d);
    let cluster: typeof items = [];
    let clusterEnd = -1;
    const flush = () => {
      const n = Math.max(1, ...cluster.map(c => c.lane + 1));
      cluster.forEach(c => (c.lanes = n));
      cluster = [];
    };
    items.forEach(it => {
      if (it.s >= clusterEnd && cluster.length) flush();
      const used = cluster.filter(c => c.s + c.d > it.s).map(c => c.lane);
      let lane = 0;
      while (used.indexOf(lane) >= 0) lane++;
      it.lane = lane;
      cluster.push(it);
      clusterEnd = Math.max(clusterEnd, it.s + it.d);
    });
    if (cluster.length) flush();
    return items;
  }

  private renderTimeGrid(cur: Date, events: CalendarEvent[]) {
    const days = this.visibleDays(cur);
    const now = today();
    const [h0, h1] = this.range();
    const hours = Array.from({ length: h1 - h0 }, (_, i) => h0 + i);
    const work = this.work();
    const wd = this.workDayList();
    const drag = this.drag;
    const fmtHour = (hh: number) => {
      try {
        return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric' }).format(new Date(2000, 0, 1, hh));
      } catch (err) {
        return `${hh}:00`;
      }
    };
    const iso0 = toISODate(days[0]);
    const isoN = toISODate(days[days.length - 1]);
    const dayNames = weekdayNames(0, 'short');
    // Fila «Todo el día»: eventos sin hora o de varios días, recortados a lo visible
    const allDay = events
      .filter(e => !this.isTimed(e))
      .filter(e => (e.end || e.start).slice(0, 10) >= iso0 && e.start.slice(0, 10) <= isoN)
      .map(e => {
        const startIso = e.start.slice(0, 10) < iso0 ? iso0 : e.start.slice(0, 10);
        const endIso = (e.end || e.start).slice(0, 10) > isoN ? isoN : (e.end || e.start).slice(0, 10);
        let col = days.findIndex(d => toISODate(d) >= startIso);
        let last = -1;
        days.forEach((d, i) => {
          if (toISODate(d) <= endIso) last = i;
        });
        if (col < 0) col = 0;
        return { e, col, span: Math.max(1, last - col + 1) };
      })
      .filter(x => x.span > 0);
    const tz = this.showTimezone ? this.tzLabel() : '';
    const showsToday = days.some(d => sameDay(d, now));
    const nowTop = ((this.nowMin - h0 * 60) / 60) * HOUR;
    const nowVisible = showsToday && this.nowMin >= h0 * 60 && this.nowMin <= h1 * 60;

    return (
      <div
        class={{ 'sami-cal__week': true, 'is-dragging': !!(drag && drag.moved), 'is-editable': this.editable }}
        style={{ '--sami-cal-hour': `${HOUR}px`, '--sami-cal-days': String(days.length), '--sami-cal-minw': days.length >= 5 ? '640px' : '0px' }}
      >
        <div class="sami-cal__wk-scroll">
          <div class="sami-cal__wk-head">
            <span class="sami-cal__wk-gutter sami-cal__wk-tz" title={tz ? t('timezone', { tz }) : undefined}>
              {tz}
            </span>
            {days.map(d => {
              const isToday = sameDay(d, now);
              return (
                <button
                  type="button"
                  class={{ 'sami-cal__wk-day': true, 'is-today': isToday }}
                  aria-label={`${formatDate(d, 'long')}${this.view !== 'day' ? ` — ${t('openDay')}` : ''}`}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => (this.view === 'day' ? this.samiDateClick.emit(toISODate(d)) : this.openDay(d, cur))}
                >
                  <span class="sami-cal__wk-dow">{dayNames[d.getDay()].replace('.', '')}</span>
                  <span class="sami-cal__wk-num">{d.getDate()}</span>
                </button>
              );
            })}
          </div>
          {allDay.length ? (
            <div class="sami-cal__wk-allday">
              <span class="sami-cal__wk-gutter sami-cal__wk-allday-label">{t('allDay')}</span>
              <ul class="sami-cal__wk-allday-list">
                {allDay.map(({ e, col, span }) => (
                  <li style={{ gridColumn: `${col + 1} / span ${span}` }}>
                    <button
                      type="button"
                      class={{ 'sami-cal__event': true, ...this.eventClasses(e), 'is-multi': span > 1 }}
                      data-event-id={e.id}
                      title={[e.title, e.location || e.description].filter(Boolean).join(' · ')}
                      aria-label={this.eventLabel(e)}
                      aria-haspopup={this.peek ? 'dialog' : undefined}
                      onClick={(ev: MouseEvent) => this.clickEvent(ev, e)}
                      onDblClick={() => this.samiEventOpen.emit(e)}
                      onKeyDown={(ev: KeyboardEvent) => this.onEventKey(ev, e)}
                    >
                      <span class="sami-cal__event-title">{e.title}</span>
                      {this.eventIcons(e)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div
            class="sami-cal__wk-body"
            ref={el => (this.bodyEl = el)}
            onPointerDown={this.onBodyPointerDown}
            onPointerMove={this.onBodyPointerMove}
            onPointerUp={this.onBodyPointerUp}
            onPointerCancel={() => {
              this.drag = null;
              document.removeEventListener('keydown', this.onDocKey, true);
            }}
          >
            <div class="sami-cal__wk-times" aria-hidden="true">
              {hours.map(hh => (
                <span class="sami-cal__wk-hour" style={{ height: `${HOUR}px` }}>
                  {hh === h0 ? '' : fmtHour(hh)}
                </span>
              ))}
              {nowVisible ? (
                <span class="sami-cal__wk-nowlabel" style={{ top: `${nowTop}px` }}>
                  {this.fmtMin(this.nowMin)}
                </span>
              ) : null}
            </div>
            {days.map((d, di) => {
              const iso = toISODate(d);
              const timed = events.filter(e => this.isTimed(e) && e.start.slice(0, 10) === iso);
              const placed = this.lanes(timed);
              const isToday = sameDay(d, now);
              const isWorkDay = wd.indexOf(d.getDay()) >= 0;
              const offTop = work && isWorkDay ? Math.max(0, ((work[0] - h0 * 60) / 60) * HOUR) : 0;
              const offBottom = work && isWorkDay ? Math.max(0, ((work[1] - h0 * 60) / 60) * HOUR) : 0;
              const total = hours.length * HOUR;
              const ghost = drag && drag.moved && drag.day === di ? drag : null;
              const ghostEvent = ghost && ghost.id ? events.find(x => x.id === ghost.id) : null;
              return (
                <div
                  class={{ 'sami-cal__wk-col': true, 'is-today': isToday, 'is-weekend': !isWorkDay }}
                  data-date={iso}
                  style={{ height: `${total}px` }}
                  onClick={(ev: MouseEvent) => {
                    if (this.suppressClick) return;
                    if ((ev.target as HTMLElement).closest('.sami-cal__wk-event, .sami-cal__join')) return;
                    // Clic en un hueco: fecha y hora redondeada al paso
                    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
                    const min = this.snap(h0 * 60 + ((ev.clientY - r.top) / HOUR) * 60);
                    this.samiDateClick.emit(this.iso(d, Math.max(h0 * 60, min)));
                  }}
                >
                  {work && isWorkDay && offTop > 0 ? <span class="sami-cal__wk-off" style={{ top: '0px', height: `${offTop}px` }} aria-hidden="true"></span> : null}
                  {work && isWorkDay && offBottom < total ? <span class="sami-cal__wk-off" style={{ top: `${offBottom}px`, height: `${total - offBottom}px` }} aria-hidden="true"></span> : null}
                  <ul class="sami-cal__wk-events">
                    {placed.map(p => {
                      const top = ((p.s - h0 * 60) / 60) * HOUR;
                      const height = Math.max(22, (p.d / 60) * HOUR - 2);
                      const tm = this.fmtMin(p.s);
                      // p.d tiene un mínimo de 20 min solo para dibujar; la hora de fin es la real
                      const tEnd = this.fmtMin(p.s + this.durationOf(p.e));
                      const isDragged = !!(drag && drag.moved && drag.id === p.e.id);
                      const canEdit = this.editable && !p.e.locked;
                      const showJoin = this.joinable(p.e) && height >= 40;
                      return (
                        <li
                          key={p.e.id}
                          class={{ 'sami-cal__wk-slot': true, 'is-source': isDragged }}
                          style={{ top: `${top}px`, height: `${height}px`, left: `calc(${(p.lane / p.lanes) * 100}% + 2px)`, width: `calc(${100 / p.lanes}% - 4px)` }}
                        >
                          <button
                            type="button"
                            class={{ 'sami-cal__wk-event': true, ...this.eventClasses(p.e), 'is-short': height < 40, 'is-editable': canEdit, 'has-join': showJoin }}
                            data-event-id={p.e.id}
                            aria-label={this.eventLabel(p.e)}
                            aria-haspopup={this.peek ? 'dialog' : undefined}
                            aria-describedby={canEdit ? `${this.id}-edit-help` : undefined}
                            onClick={(ev: MouseEvent) => this.clickEvent(ev, p.e)}
                            onDblClick={() => this.samiEventOpen.emit(p.e)}
                            onKeyDown={(ev: KeyboardEvent) => this.onEventKey(ev, p.e)}
                          >
                            <span class="sami-cal__event-title">
                              {p.e.title}
                              {this.eventIcons(p.e)}
                            </span>
                            <span class="sami-cal__wk-time">{`${tm} – ${tEnd}`}</span>
                            {p.e.location && height >= 58 ? <span class="sami-cal__wk-loc">{p.e.location}</span> : null}
                            {canEdit ? <span class="sami-cal__wk-resize" aria-hidden="true"></span> : null}
                          </button>
                          {showJoin ? (
                            <a class="sami-cal__join" href={safeUrl(p.e.joinUrl)} target="_blank" rel="noopener noreferrer" aria-label={`${t('join')}: ${p.e.title}`}>
                              {t('join')}
                            </a>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                  {ghost && ghost.mode === 'select' ? (
                    <span class="sami-cal__wk-selection" style={{ top: `${((ghost.s - h0 * 60) / 60) * HOUR}px`, height: `${((ghost.e - ghost.s) / 60) * HOUR}px` }} aria-hidden="true">
                      {`${this.fmtMin(ghost.s)} – ${this.fmtMin(ghost.e)}`}
                    </span>
                  ) : null}
                  {ghost && ghostEvent ? (
                    <span
                      class={{ 'sami-cal__wk-ghost': true, ...this.eventClasses(ghostEvent) }}
                      style={{ top: `${((ghost.s - h0 * 60) / 60) * HOUR}px`, height: `${Math.max(22, ((ghost.e - ghost.s) / 60) * HOUR - 2)}px` }}
                      aria-hidden="true"
                    >
                      <b>{ghostEvent.title}</b>
                      <span>{`${this.fmtMin(ghost.s)} – ${this.fmtMin(ghost.e)}`}</span>
                    </span>
                  ) : null}
                  {isToday && nowVisible ? <span class="sami-cal__wk-now" style={{ top: `${nowTop}px` }} aria-hidden="true"></span> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------- agenda */

  private renderAgenda(cur: Date, events: CalendarEvent[]) {
    const first = new Date(cur.getFullYear(), cur.getMonth(), 1, 12);
    const days: Date[] = [];
    for (let d = first; sameMonth(d, cur); d = addDays(d, 1)) days.push(d);
    const withEvents = days.map(d => ({ d, list: this.eventsOn(d, events) })).filter(x => x.list.length);
    if (!withEvents.length) return <p class="sami-cal__empty">{t('noEvents')}</p>;
    const now = today();
    return (
      <ol class="sami-cal__agenda">
        {withEvents.map(({ d, list }) => (
          <li class={{ 'sami-cal__agenda-day': true, 'is-today': sameDay(d, now) }}>
            <h3 class="sami-cal__agenda-date">
              <span class="sami-cal__agenda-num">{d.getDate()}</span>
              <span>{formatDate(d, 'long')}</span>
            </h3>
            <ul class="sami-cal__agenda-list">
              {list.map(e => (
                <li class="sami-cal__agenda-row">
                  <button
                    type="button"
                    class={{ 'sami-cal__agenda-item': true, ...this.eventClasses(e) }}
                    data-event-id={e.id}
                    aria-label={this.eventLabel(e)}
                    aria-haspopup={this.peek ? 'dialog' : undefined}
                    onClick={(ev: MouseEvent) => this.clickEvent(ev, e)}
                    onDblClick={() => this.samiEventOpen.emit(e)}
                  >
                    <span class="sami-cal__agenda-time">{this.isTimed(e) ? `${this.time(e)} – ${this.fmtMin((this.minutes(e.start) as number) + this.durationOf(e))}` : t('allDay')}</span>
                    <span class="sami-cal__agenda-text">
                      <span class="sami-cal__event-title">
                        {e.title}
                        {this.eventIcons(e)}
                      </span>
                      {e.location || e.description ? <span class="sami-cal__agenda-desc">{[e.location, e.description].filter(Boolean).join(' · ')}</span> : null}
                    </span>
                  </button>
                  {this.joinable(e) ? (
                    <a class="sami-cal__join sami-cal__join--inline" href={safeUrl(e.joinUrl)} target="_blank" rel="noopener noreferrer" aria-label={`${t('join')}: ${e.title}`}>
                      {t('join')}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    );
  }

  /* ---------------------------------------------------------- render */

  render() {
    const cur = this.current();
    const events = this.shown(cur);
    const timeView = this.isTimeView();
    const days = timeView ? this.visibleDays(cur) : [];
    const now = today();
    const isCurrent = timeView ? days.some(d => sameDay(d, now)) : sameMonth(cur, now);
    const unit = this.view === 'day' ? 'Day' : timeView ? 'Week' : 'Month';
    const viewNames: Record<View, string> = { day: t('viewDay'), workweek: t('viewWorkWeek'), week: t('viewWeek'), month: t('viewMonth'), agenda: t('viewAgenda') };
    return (
      <Host>
        <section class="sami-cal" aria-label={this.label}>
          <header class="sami-cal__head">
            <div class="sami-cal__nav">
              <sami-button
                size="sm"
                variant="secondary"
                icon="calendar"
                disabled={isCurrent}
                onClick={() => {
                  this.anchor = today();
                  this.scrolled = false;
                  this.go(today());
                }}
              >
                {t('today')}
              </sami-button>
              <sami-button size="sm" variant="ghost" icon="chevron-left" iconOnly label={t(`prev${unit}`)} onClick={() => this.step(-1, cur)}></sami-button>
              <sami-button size="sm" variant="ghost" icon="chevron-right" iconOnly label={t(`next${unit}`)} onClick={() => this.step(1, cur)}></sami-button>
            </div>
            <div class="sami-cal__title-wrap">
              <h2 class="sami-cal__title" id={`${this.id}-title`}>
                <button type="button" class="sami-cal__title-btn" ref={el => (this.titleBtn = el)} aria-expanded={this.pickerOpen ? 'true' : 'false'} aria-haspopup="dialog" onClick={() => this.togglePicker(cur)}>
                  <span aria-live="polite">{this.title(cur)}</span>
                  <sami-icon name="chevron-down" size={16}></sami-icon>
                </button>
              </h2>
              {this.renderPicker(cur)}
            </div>
            <div class="sami-cal__actions">
              <slot name="actions"></slot>
            </div>
            {this.showViewToggle ? (
              <sami-segmented
                class="sami-cal__views"
                size="sm"
                label={t('calendarView')}
                value={this.view}
                options={this.viewList().map(v => ({ value: v, label: viewNames[v] }))}
                onSamiChange={(ev: CustomEvent<string>) => {
                  ev.stopPropagation();
                  this.setView(ev.detail as View);
                }}
              ></sami-segmented>
            ) : null}
          </header>
          {this.view === 'agenda' ? this.renderAgenda(cur, events) : timeView ? this.renderTimeGrid(cur, events) : this.renderMonth(cur, events)}
          {this.renderPeek(events)}
          <p class="sami-visually-hidden" id={`${this.id}-edit-help`}>
            {t('calEditHelp')}
          </p>
          <p class="sami-visually-hidden" role="status" aria-live="polite">
            {this.announce}
          </p>
        </section>
      </Host>
    );
  }
}

function pad2(n: number): string {
  return (n < 10 ? '0' : '') + n;
}
