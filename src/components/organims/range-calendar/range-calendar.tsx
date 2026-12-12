import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface RangeValue {
  start: string;
  end: string;
  /** Noches (o días) entre las dos fechas. */
  nights: number;
  /** Margen flexible en días (0 = fechas exactas). */
  flexible: number;
}

/* Fechas como texto AAAA-MM-DD en hora local: sin sorpresas de zona horaria */
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s?: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};
const addDays = (s: string, n: number) => {
  const d = parse(s)!;
  d.setDate(d.getDate() + n);
  return iso(d);
};
const diffDays = (a: string, b: string) => Math.round((parse(b)!.getTime() - parse(a)!.getTime()) / 86400000);
const monthKey = (s: string) => s.slice(0, 7);
const addMonths = (ym: string, n: number) => {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

/**
 * Calendario de rango en línea (uno o dos meses): ida y vuelta, entrada y
 * salida. Para buscadores de viajes, reservas y alquileres.
 *
 * - `prices` muestra un importe bajo cada día (calendario de tarifas) y marca el más barato.
 * - `flexible-options` añade los chips «Fechas exactas», «± 1 día»…
 * - `mode="single"` elige una sola fecha (solo ida).
 * - `min-nights` / `max-nights` limitan la estancia.
 *
 * Teclado: flechas por días, Re Pág / Av Pág por meses, Inicio / Fin de semana,
 * Intro o Espacio para elegir.
 */
@Component({
  tag: 'sami-range-calendar',
  styleUrl: 'range-calendar.scss',
})
export class RangeCalendar {
  @Element() host!: HTMLElement;

  /** Rango: `"2026-05-12/2026-05-15"` (o solo la fecha en `single`). */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** `range` (dos fechas) o `single` (una). */
  @Prop() mode: 'range' | 'single' = 'range';

  /** Meses visibles a la vez (1 o 2). En pantallas estrechas se apilan. */
  @Prop() months: number = 2;

  /** Primer mes visible (AAAA-MM). Por defecto, el de la fecha elegida o el actual. */
  @Prop({ mutable: true }) month?: string;

  /** Fecha mínima (por defecto, hoy). `none` permite fechas pasadas. */
  @Prop() min?: string;

  /** Fecha máxima. */
  @Prop() max?: string;

  /** Fechas no disponibles (array o JSON de AAAA-MM-DD). */
  @Prop() disabledDates: string | string[] = [];

  /** Precio por día: `{ "2026-05-12": 420 }` (objeto o JSON). */
  @Prop() prices: string | Record<string, number> = {};

  /** Moneda de `prices`. */
  @Prop() currency: string = 'PEN';

  /** Noches mínimas. */
  @Prop() minNights: number = 1;

  /** Noches máximas (0 = sin límite). */
  @Prop() maxNights: number = 0;

  /** Opciones de flexibilidad en días: `"0,1,2,3,7"`. Vacío: sin chips. */
  @Prop() flexibleOptions: string = '';

  /** Flexibilidad elegida (días). */
  @Prop({ mutable: true }) flexible: number = 0;

  /** Primer día de la semana (0 domingo, 1 lunes). */
  @Prop() firstDayOfWeek: number = 1;

  /** Nombre accesible. */
  @Prop() label?: string;

  @State() hover = '';
  @State() focusDate = '';

  /** Al elegir (cada clic); detalle: inicio, fin (vacío hasta elegirlo), noches y flexibilidad. */
  @Event() samiChange: EventEmitter<RangeValue>;

  /** Rango completo elegido (las dos fechas). */
  @Event() samiComplete: EventEmitter<RangeValue>;

  private id = uniqueId('sami-rcal');

  componentWillLoad() {
    const { start } = this.range();
    if (!this.month) this.month = monthKey(start || this.minDate() || iso(new Date()));
    this.focusDate = start || this.firstSelectable(this.month);
  }

  @Watch('value')
  onValue() {
    const { start } = this.range();
    if (start && this.month && !this.visibleMonths().includes(monthKey(start))) this.month = monthKey(start);
  }

  /** Borra la selección. */
  @Method()
  async clear() {
    this.value = '';
    this.emit(false);
  }

  /** Valor actual. */
  @Method()
  async getValue(): Promise<RangeValue> {
    return this.detail();
  }

  private range() {
    const [a, b] = String(this.value || '').split('/');
    const start = parse(a) ? a.trim() : '';
    const end = this.mode === 'range' && parse(b) ? b.trim() : '';
    return { start, end };
  }

  private minDate() {
    if (this.min === 'none') return '';
    return this.min && parse(this.min) ? this.min : iso(new Date());
  }

  private priceMap() {
    return parseJson<Record<string, number>>(this.prices, {});
  }

  private disabledSet() {
    return new Set(parseJson<string[]>(this.disabledDates, []));
  }

  private isDisabled(d: string) {
    const min = this.minDate();
    if (min && d < min) return true;
    if (this.max && d > this.max) return true;
    if (this.disabledSet().has(d)) return true;
    const { start, end } = this.range();
    // Eligiendo la salida: respeta mínimo/máximo de noches y no cruza días bloqueados
    if (this.mode === 'range' && start && !end && d > start) {
      const n = diffDays(start, d);
      if (n < this.minNights) return true;
      if (this.maxNights > 0 && n > this.maxNights) return true;
      const blocked = this.disabledSet();
      for (let x = addDays(start, 1); x < d; x = addDays(x, 1)) if (blocked.has(x)) return true;
    }
    return false;
  }

  private firstSelectable(ym: string) {
    let d = `${ym}-01`;
    for (let i = 0; i < 62; i++) {
      if (!this.isDisabled(d)) return d;
      d = addDays(d, 1);
    }
    return `${ym}-01`;
  }

  private visibleMonths() {
    const n = Math.max(1, Math.min(3, this.months || 1));
    return Array.from({ length: n }, (_, i) => addMonths(this.month!, i));
  }

  private detail(): RangeValue {
    const { start, end } = this.range();
    return { start, end, nights: start && end ? diffDays(start, end) : 0, flexible: this.flexible };
  }

  private emit(complete: boolean) {
    const d = this.detail();
    this.samiChange.emit(d);
    if (complete) this.samiComplete.emit(d);
  }

  private pick(d: string) {
    if (this.isDisabled(d)) return;
    const { start, end } = this.range();
    this.focusDate = d;
    if (this.mode === 'single') {
      this.value = d;
      this.emit(true);
      return;
    }
    if (!start || end || d <= start) {
      this.value = d;
      this.emit(false);
      return;
    }
    this.value = `${start}/${d}`;
    this.hover = '';
    this.emit(true);
  }

  private onKey = (ev: KeyboardEvent) => {
    const cur = this.focusDate || this.range().start || this.firstSelectable(this.month!);
    const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next = '';
    if (map[ev.key] !== undefined) next = addDays(cur, map[ev.key]);
    else if (ev.key === 'PageUp' || ev.key === 'PageDown') {
      const d = parse(cur)!;
      d.setMonth(d.getMonth() + (ev.key === 'PageUp' ? -1 : 1));
      next = iso(d);
    } else if (ev.key === 'Home' || ev.key === 'End') {
      const d = parse(cur)!;
      const dow = (d.getDay() - this.firstDayOfWeek + 7) % 7;
      next = addDays(cur, ev.key === 'Home' ? -dow : 6 - dow);
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      this.pick(cur);
      return;
    } else return;
    ev.preventDefault();
    this.focusDate = next;
    if (this.mode === 'range' && this.range().start && !this.range().end) this.hover = next;
    const vis = this.visibleMonths();
    if (!vis.includes(monthKey(next))) this.month = monthKey(next) < vis[0] ? monthKey(next) : addMonths(monthKey(next), -(vis.length - 1));
    requestAnimationFrame(() => this.host.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus());
  };

  private renderMonth(ym: string, prices: Record<string, number>, cheapest: number, nf: Intl.NumberFormat, tabDate: string) {
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const days = new Date(y, m, 0).getDate();
    const lead = (first.getDay() - this.firstDayOfWeek + 7) % 7;
    const loc = getLocale();
    const title = new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' }).format(first);
    const wk = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2024, 0, 7 + ((i + this.firstDayOfWeek) % 7));
      return { short: new Intl.DateTimeFormat(loc, { weekday: 'narrow' }).format(d), long: new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(d) };
    });
    const { start, end } = this.range();
    const to = end || (this.mode === 'range' && start && this.hover > start ? this.hover : '');
    const today = iso(new Date());
    const cells: any[] = [];
    for (let i = 0; i < lead; i++) cells.push(<span class="sami-rcal__pad" role="gridcell"></span>);
    const long = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    for (let d = 1; d <= days; d++) {
      const ds = `${ym}-${pad(d)}`;
      const dis = this.isDisabled(ds);
      const isStart = ds === start;
      const isEnd = !!to && ds === to;
      const inRange = !!start && !!to && ds > start && ds < to;
      const price = prices[ds];
      const low = price != null && price === cheapest;
      const parts = [long.format(parse(ds)!)];
      if (isStart) parts.push(this.mode === 'single' ? t('rangeSelected') : t('rangeStart'));
      if (isEnd && end) parts.push(t('rangeEnd'));
      if (price != null) parts.push(nf.format(price) + (low ? `, ${t('rangeCheapest')}` : ''));
      if (dis) parts.push(t('unavailable'));
      cells.push(
        <span role="gridcell" class="sami-rcal__cell" aria-selected={isStart || isEnd || inRange ? 'true' : 'false'}>
          <button
            type="button"
            data-date={ds}
            class={{
              'sami-rcal__day': true,
              'is-start': isStart,
              'is-end': isEnd,
              'in-range': inRange,
              'is-today': ds === today,
              'is-low': low,
              'is-preview': !end && (inRange || isEnd),
              'has-range': !!start && !!to,
            }}
            disabled={dis}
            aria-disabled={dis ? 'true' : undefined}
            aria-label={parts.join(', ')}
            tabindex={ds === tabDate ? '0' : '-1'}
            onClick={() => this.pick(ds)}
            onMouseEnter={() => this.mode === 'range' && start && !end && (this.hover = ds)}
            onFocus={() => (this.focusDate = ds)}
          >
            <span class="sami-rcal__num">{d}</span>
            {price != null ? <span class="sami-rcal__price">{nf.format(price)}</span> : null}
          </button>
        </span>,
      );
    }
    const rows: any[] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(<div role="row" class="sami-rcal__row">{cells.slice(i, i + 7)}</div>);
    return (
      <div class="sami-rcal__month">
        <h3 class="sami-rcal__title" id={`${this.id}-${ym}`}>
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </h3>
        <div role="grid" class="sami-rcal__grid" aria-labelledby={`${this.id}-${ym}`} onKeyDown={this.onKey}>
          <div role="row" class="sami-rcal__row sami-rcal__head">
            {wk.map(w => (
              <span role="columnheader" class="sami-rcal__wd" aria-label={w.long}>
                {w.short}
              </span>
            ))}
          </div>
          {rows}
        </div>
      </div>
    );
  }

  render() {
    const vis = this.visibleMonths();
    const prices = this.priceMap();
    const visiblePrices = Object.keys(prices)
      .filter(k => vis.includes(monthKey(k)) && !this.isDisabled(k))
      .map(k => prices[k]);
    const cheapest = visiblePrices.length ? Math.min(...visiblePrices) : NaN;
    const nf = new Intl.NumberFormat(getLocale(), { style: 'currency', currency: this.currency, maximumFractionDigits: 0, currencyDisplay: 'narrowSymbol' });
    const minMonth = this.minDate() ? monthKey(this.minDate()) : '';
    const canPrev = !minMonth || this.month! > minMonth;
    const canNext = !this.max || addMonths(vis[vis.length - 1], 1) <= monthKey(this.max);
    const flex = String(this.flexibleOptions || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(Number);
    const { start, end } = this.range();
    const d = this.detail();
    // Un solo día enfocable con Tab (tabindex itinerante)
    const inView = (x: string) => !!x && vis.includes(monthKey(x));
    const tabDate = inView(this.focusDate) ? this.focusDate : inView(start) ? start : this.firstSelectable(vis[0]);
    const status = this.mode === 'single' ? '' : !start ? t('rangePickStart') : !end ? t('rangePickEnd') : t(d.nights === 1 ? 'rangeNight' : 'rangeNights', { n: d.nights });
    return (
      <Host>
        <div class="sami-rcal" role="group" aria-label={this.label || t('rangeCalendar')} onMouseLeave={() => (this.hover = '')}>
          <div class="sami-rcal__nav">
            <sami-button variant="ghost" size="sm" iconOnly icon="chevron-left" label={t('prevMonth')} disabled={!canPrev} onClick={() => (this.month = addMonths(this.month!, -1))}></sami-button>
            <sami-button variant="ghost" size="sm" iconOnly icon="chevron-right" label={t('nextMonth')} disabled={!canNext} onClick={() => (this.month = addMonths(this.month!, 1))}></sami-button>
          </div>
          <div class="sami-rcal__months" style={{ '--sami-rcal-months': String(vis.length) }}>
            {vis.map(ym => this.renderMonth(ym, prices, cheapest, nf, tabDate))}
          </div>
          {flex.length ? (
            <div class="sami-rcal__flex" role="radiogroup" aria-label={t('rangeFlexible')}>
              {flex.map(n => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={this.flexible === n ? 'true' : 'false'}
                  class={{ 'sami-rcal__chip': true, 'is-on': this.flexible === n }}
                  onClick={() => {
                    this.flexible = n;
                    this.emit(false);
                  }}
                >
                  {n === 0 ? t('rangeExact') : `± ${t(n === 1 ? 'rangeDay' : 'rangeDays', { n })}`}
                </button>
              ))}
            </div>
          ) : null}
          {status ? (
            <p class="sami-rcal__status" aria-live="polite">
              {status}
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}
