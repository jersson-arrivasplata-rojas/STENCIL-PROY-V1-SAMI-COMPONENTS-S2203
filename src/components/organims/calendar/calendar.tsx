import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { addDays, addMonths, formatDate, monthGrid, monthLabel, parseISODate, sameDay, sameMonth, toISODate, today, weekdayNames } from '../../../utils/date';

export interface CalendarEvent {
  id: string;
  title: string;
  /** Inicio: `YYYY-MM-DD` o `YYYY-MM-DDTHH:mm`. */
  start: string;
  /** Fin (inclusive) para eventos de varios días. */
  end?: string;
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Texto secundario (lugar, cliente…). */
  description?: string;
}

/**
 * Calendario mensual con eventos (y vista agenda para listas o pantallas
 * pequeñas). No gestiona datos: emite samiDateClick para crear y
 * samiEventClick para abrir, y la app decide (p. ej. con un sami-drawer).
 */
@Component({
  tag: 'sami-calendar',
  styleUrl: 'calendar.scss',
})
export class Calendar {
  /** Eventos: array o JSON. */
  @Prop() events: string | CalendarEvent[] = [];

  /** Mes visible (`YYYY-MM`) o una fecha ISO (la vista semanal abre en esa semana). Por defecto, el actual. */
  @Prop({ mutable: true }) month?: string;

  /** Vista. */
  @Prop({ mutable: true }) view: 'month' | 'week' | 'agenda' = 'month';

  /** Primera hora visible en la vista semanal. */
  @Prop() startHour: number = 7;

  /** Última hora visible en la vista semanal. */
  @Prop() endHour: number = 21;

  /** Muestra el selector Mes/Semana/Agenda en la cabecera. */
  @Prop() showViewToggle: boolean = true;

  /** Primer día de la semana: 1 = lunes, 0 = domingo. */
  @Prop() firstDayOfWeek: number = 1;

  /** Eventos visibles por día antes de «+N más». */
  @Prop() maxPerDay: number = 3;

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Clic en un evento; detalle: el evento. */
  @Event() samiEventClick: EventEmitter<CalendarEvent>;

  /** Clic en un día (número del día); detalle: fecha ISO. */
  @Event() samiDateClick: EventEmitter<string>;

  /** Cambio de mes; detalle: `YYYY-MM`. */
  @Event() samiMonthChange: EventEmitter<string>;

  @State() expanded: string | null = null;
  /** Día de referencia de la vista semanal. */
  @State() anchor: Date | null = null;
  /** Minuto actual (para la línea de «ahora»). */
  @State() nowMin = 0;

  private nowTimer?: any;
  private scrolled = false;
  private bodyEl?: HTMLElement;

  connectedCallback() {
    this.tick();
    this.nowTimer = setInterval(() => this.tick(), 60000);
  }

  disconnectedCallback() {
    clearInterval(this.nowTimer);
  }

  private tick() {
    const n = new Date();
    this.nowMin = n.getHours() * 60 + n.getMinutes();
  }

  @Watch('view')
  onView(v: string) {
    if (v === 'week') this.scrolled = false;
  }

  componentDidRender() {
    // Al abrir la semana, se centra en la primera hora con eventos o en «ahora»
    if (this.view !== 'week' || this.scrolled || !this.bodyEl) return;
    this.scrolled = true;
    const first = this.bodyEl.querySelector('.sami-cal__wk-event, .sami-cal__wk-now') as HTMLElement | null;
    if (first) this.bodyEl.scrollTop = Math.max(0, first.offsetTop - 48);
  }

  private id = uniqueId('sami-cal');

  private current(): Date {
    const m = this.month ? parseISODate(this.month.length === 7 ? `${this.month}-01` : this.month) : null;
    return m || today();
  }

  private go(d: Date) {
    const iso = toISODate(d).slice(0, 7);
    this.month = iso;
    this.expanded = null;
    this.samiMonthChange.emit(iso);
  }

  private list(): CalendarEvent[] {
    return parseJson<CalendarEvent[]>(this.events, []);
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

  private time(e: CalendarEvent): string {
    if (e.start.length <= 10) return '';
    const m = /T(\d{2}):(\d{2})/.exec(e.start);
    if (!m) return '';
    try {
      return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, Number(m[1]), Number(m[2])));
    } catch (err) {
      return `${m[1]}:${m[2]}`;
    }
  }

  private renderEvent(e: CalendarEvent, d: Date) {
    const iso = toISODate(d);
    const multi = !!e.end && e.end.slice(0, 10) !== e.start.slice(0, 10);
    const continues = multi && iso > e.start.slice(0, 10);
    const tm = this.time(e);
    return (
      <li>
        <button
          type="button"
          class={{ 'sami-cal__event': true, [`sami-cal__event--${e.tone || 'accent'}`]: true, 'is-multi': multi, 'is-cont': continues }}
          title={[tm, e.title, e.description].filter(Boolean).join(' · ')}
          onClick={() => this.samiEventClick.emit(e)}
        >
          {tm && !continues ? <span class="sami-cal__time">{tm}</span> : null}
          <span class="sami-cal__event-title">{e.title}</span>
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
                  <td class={{ 'is-outside': !sameMonth(d, cur), 'is-today': isToday, 'is-weekend': d.getDay() === 0 || d.getDay() === 6 }}>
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
                    {list.length ? <span class="sami-cal__dots" aria-hidden="true">{list.slice(0, 3).map(e => <i class={`sami-cal__dot sami-cal__dot--${e.tone || 'accent'}`}></i>)}</span> : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  /** Día de referencia: el elegido, hoy si está en el mes visible, o el día 1. */
  private weekAnchor(cur: Date): Date {
    if (this.anchor && sameMonth(this.anchor, cur)) return this.anchor;
    // `month` con día completo («2025-03-12»): esa semana
    if (this.month && this.month.length > 7) return cur;
    const now = today();
    return sameMonth(now, cur) ? now : new Date(cur.getFullYear(), cur.getMonth(), 1, 12);
  }

  private weekDays(anchor: Date): Date[] {
    const back = (anchor.getDay() - this.firstDayOfWeek + 7) % 7;
    const start = addDays(anchor, -back);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }

  private goWeek(delta: number, cur: Date) {
    const next = addDays(this.weekAnchor(cur), delta * 7);
    this.anchor = next;
    this.scrolled = false;
    const iso = toISODate(next).slice(0, 7);
    if (iso !== toISODate(cur).slice(0, 7)) {
      this.month = iso;
      this.samiMonthChange.emit(iso);
    }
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

  /** Reparte eventos que se solapan en carriles: [evento, carril, nº de carriles]. */
  private lanes(list: CalendarEvent[]): Array<{ e: CalendarEvent; s: number; d: number; lane: number; lanes: number }> {
    const items = list
      .map(e => {
        const s = this.minutes(e.start) as number;
        const end = this.minutes(e.end);
        return { e, s, d: Math.max(20, end !== null && end > s ? end - s : 60), lane: 0, lanes: 1 };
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

  private renderWeek(cur: Date, events: CalendarEvent[]) {
    const anchor = this.weekAnchor(cur);
    const days = this.weekDays(anchor);
    const now = today();
    const h0 = Math.max(0, Math.min(23, Math.round(this.startHour)));
    const h1 = Math.max(h0 + 1, Math.min(24, Math.round(this.endHour)));
    const hours = Array.from({ length: h1 - h0 }, (_, i) => h0 + i);
    const HOUR = 48;
    const fmtHour = (hh: number) => {
      try {
        return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric' }).format(new Date(2000, 0, 1, hh));
      } catch (err) {
        return `${hh}:00`;
      }
    };
    const iso0 = toISODate(days[0]);
    const iso6 = toISODate(days[6]);
    // Fila «Todo el día»: eventos sin hora o de varios días, recortados a la semana
    const allDay = events
      .filter(e => !this.isTimed(e))
      .filter(e => (e.end || e.start).slice(0, 10) >= iso0 && e.start.slice(0, 10) <= iso6)
      .map(e => {
        const s = e.start.slice(0, 10) < iso0 ? iso0 : e.start.slice(0, 10);
        const en = (e.end || e.start).slice(0, 10) > iso6 ? iso6 : (e.end || e.start).slice(0, 10);
        const col = days.findIndex(d => toISODate(d) === s);
        const span = days.findIndex(d => toISODate(d) === en) - col + 1;
        return { e, col, span: Math.max(1, span) };
      });
    return (
      <div class="sami-cal__week" style={{ '--sami-cal-hour': `${HOUR}px` }}>
        <div class="sami-cal__wk-scroll">
          <div class="sami-cal__wk-head">
            <span class="sami-cal__wk-gutter"></span>
            {days.map(d => {
              const isToday = sameDay(d, now);
              return (
                <button
                  type="button"
                  class={{ 'sami-cal__wk-day': true, 'is-today': isToday }}
                  aria-label={formatDate(d, 'long')}
                  aria-current={isToday ? 'date' : undefined}
                  onClick={() => this.samiDateClick.emit(toISODate(d))}
                >
                  <span class="sami-cal__wk-dow">{weekdayNames(this.firstDayOfWeek, 'short')[days.indexOf(d)].replace('.', '')}</span>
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
                      class={{ 'sami-cal__event': true, [`sami-cal__event--${e.tone || 'accent'}`]: true, 'is-multi': span > 1 }}
                      title={[e.title, e.description].filter(Boolean).join(' · ')}
                      onClick={() => this.samiEventClick.emit(e)}
                    >
                      <span class="sami-cal__event-title">{e.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div class="sami-cal__wk-body" ref={el => (this.bodyEl = el)}>
            <div class="sami-cal__wk-times" aria-hidden="true">
              {hours.map(hh => (
                <span class="sami-cal__wk-hour" style={{ height: `${HOUR}px` }}>
                  {hh === h0 ? '' : fmtHour(hh)}
                </span>
              ))}
            </div>
            {days.map(d => {
              const iso = toISODate(d);
              const timed = events.filter(e => this.isTimed(e) && e.start.slice(0, 10) === iso);
              const placed = this.lanes(timed);
              const isToday = sameDay(d, now);
              return (
                <div
                  class={{ 'sami-cal__wk-col': true, 'is-today': isToday, 'is-weekend': d.getDay() === 0 || d.getDay() === 6 }}
                  style={{ height: `${hours.length * HOUR}px` }}
                  onClick={(ev: MouseEvent) => {
                    if ((ev.target as HTMLElement).closest('.sami-cal__wk-event')) return;
                    // Clic en un hueco: fecha y hora redondeada a la media hora
                    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
                    const min = h0 * 60 + Math.floor(((ev.clientY - r.top) / HOUR) * 2) * 30;
                    const hh = Math.floor(min / 60);
                    const mm = min % 60;
                    this.samiDateClick.emit(`${iso}T${hh < 10 ? '0' : ''}${hh}:${mm < 10 ? '0' : ''}${mm}`);
                  }}
                >
                  <ul class="sami-cal__wk-events">
                    {placed.map(p => {
                      const top = ((p.s - h0 * 60) / 60) * HOUR;
                      const height = Math.max(22, (p.d / 60) * HOUR - 2);
                      const endMin = p.s + p.d;
                      const tm = this.time(p.e);
                      const tEnd = this.time({ ...p.e, start: `${iso}T${pad2(Math.floor(endMin / 60) % 24)}:${pad2(endMin % 60)}` });
                      return (
                        <li
                          class="sami-cal__wk-slot"
                          style={{ top: `${top}px`, height: `${height}px`, left: `calc(${(p.lane / p.lanes) * 100}% + 2px)`, width: `calc(${100 / p.lanes}% - 4px)` }}
                        >
                          <button
                            type="button"
                            class={{ 'sami-cal__wk-event': true, [`sami-cal__event--${p.e.tone || 'accent'}`]: true, 'is-short': height < 40 }}
                            aria-label={`${formatDate(d, 'long')}, ${tm} – ${tEnd}: ${p.e.title}${p.e.description ? `, ${p.e.description}` : ''}`}
                            onClick={() => this.samiEventClick.emit(p.e)}
                          >
                            <span class="sami-cal__event-title">{p.e.title}</span>
                            <span class="sami-cal__wk-time">{`${tm} – ${tEnd}`}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {isToday && this.nowMin >= h0 * 60 && this.nowMin <= h1 * 60 ? <span class="sami-cal__wk-now" style={{ top: `${((this.nowMin - h0 * 60) / 60) * HOUR}px` }} aria-hidden="true"></span> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  private weekTitle(cur: Date): string {
    const days = this.weekDays(this.weekAnchor(cur));
    const a = days[0];
    const b = days[6];
    try {
      const f = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(getLocale(), o).format(d);
      if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${f(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
      return `${f(a, { day: 'numeric', month: 'short' })} – ${f(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    } catch (err) {
      return `${toISODate(a)} – ${toISODate(b)}`;
    }
  }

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
                <li>
                  <button type="button" class={`sami-cal__agenda-item sami-cal__event--${e.tone || 'accent'}`} onClick={() => this.samiEventClick.emit(e)}>
                    <span class="sami-cal__agenda-time">{this.time(e) || '—'}</span>
                    <span class="sami-cal__agenda-text">
                      <span class="sami-cal__event-title">{e.title}</span>
                      {e.description ? <span class="sami-cal__agenda-desc">{e.description}</span> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    );
  }

  render() {
    const cur = this.current();
    const events = this.list();
    const week = this.view === 'week';
    const isCurrent = week ? this.weekDays(this.weekAnchor(cur)).some(d => sameDay(d, today())) : sameMonth(cur, today());
    return (
      <Host>
        <section class="sami-cal" aria-label={this.label}>
          <header class="sami-cal__head">
            <h2 class="sami-cal__title" id={`${this.id}-title`} aria-live="polite">
              {week ? this.weekTitle(cur) : monthLabel(cur)}
            </h2>
            <div class="sami-cal__nav">
              <sami-button
                size="sm"
                variant="secondary"
                disabled={isCurrent}
                onClick={() => {
                  this.anchor = today();
                  this.scrolled = false;
                  this.go(today());
                }}
              >
                {t('today')}
              </sami-button>
              <sami-button size="sm" variant="ghost" icon="chevron-left" iconOnly label={week ? t('previous') : t('prevMonth')} onClick={() => (week ? this.goWeek(-1, cur) : this.go(addMonths(cur, -1)))}></sami-button>
              <sami-button size="sm" variant="ghost" icon="chevron-right" iconOnly label={week ? t('next') : t('nextMonth')} onClick={() => (week ? this.goWeek(1, cur) : this.go(addMonths(cur, 1)))}></sami-button>
            </div>
            {this.showViewToggle ? (
              <sami-segmented
                class="sami-cal__views"
                size="sm"
                label={this.label}
                value={this.view}
                options={[
                  { value: 'month', label: t('viewMonth') },
                  { value: 'week', label: t('viewWeek') },
                  { value: 'agenda', label: t('viewAgenda') },
                ]}
                onSamiChange={(ev: CustomEvent<string>) => {
                  ev.stopPropagation();
                  this.view = ev.detail as any;
                }}
              ></sami-segmented>
            ) : null}
          </header>
          {this.view === 'agenda' ? this.renderAgenda(cur, events) : week ? this.renderWeek(cur, events) : this.renderMonth(cur, events)}
        </section>
      </Host>
    );
  }
}

function pad2(n: number): string {
  return (n < 10 ? '0' : '') + n;
}
