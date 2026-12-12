import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { addDays, parseISODate, sameDay, toISODate, today } from '../../../../utils/date';
import { parseJson, uniqueId } from '../../../../utils/format';
import { getLocale, t } from '../../../../utils/i18n';
import { fromTimeValue, toTimeValue } from '../../../../utils/time';

/**
 * Elección de día y hora entre huecos libres (citas, reservas, demos, recogidas).
 * - Dos grupos de radios nativos: días (con cuántas horas quedan) y horas.
 *   Las flechas se mueven dentro de cada grupo, como en cualquier radio.
 * - Las horas ocupadas (`taken`) y las ya pasadas (`min`, por defecto ahora)
 *   salen deshabilitadas y se anuncian como «ocupada».
 * - Valor: «AAAA-MM-DDTHH:MM» (hora local). Con `name` viaja en el formulario.
 */
@Component({
  tag: 'sami-time-slots',
  styleUrl: 'time-slots.scss',
})
export class TimeSlots {
  /** Etiqueta del grupo. */
  @Prop() label!: string;

  /** Oculta la etiqueta visible. */
  @Prop() hideLabel: boolean = false;

  /** Hueco elegido: «AAAA-MM-DDTHH:MM». */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Primer día que se muestra («AAAA-MM-DD»). Por defecto, hoy. */
  @Prop() start?: string;

  /** Días visibles a la vez. */
  @Prop() days: number = 7;

  /** Primera hora del día («HH:MM»). */
  @Prop() from: string = '09:00';

  /** Hora de cierre («HH:MM»): el último hueco empieza antes. */
  @Prop() to: string = '18:00';

  /** Minutos entre huecos. */
  @Prop() interval: number = 30;

  /** Huecos ocupados: «AAAA-MM-DDTHH:MM» (un día) o «HH:MM» (todos los días). JSON o lista separada por comas. */
  @Prop() taken?: string | string[];

  /** Días cerrados de la semana (0 = domingo … 6 = sábado). */
  @Prop() closedDays: string | number[] = [0];

  /** Primer momento reservable («AAAA-MM-DDTHH:MM»). Por defecto, ahora. `none` para no limitar. */
  @Prop() min?: string;

  /** Formato de hora: el del idioma (`auto`), 24 h o 12 h (a. m. / p. m.). Igual que sami-time-picker. */
  @Prop() hourCycle: 'auto' | '12' | '24' = 'auto';

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error. */
  @Prop() error?: string;

  /** Nombre para formularios. */
  @Prop() name?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Al elegir una hora; detalle: «AAAA-MM-DDTHH:MM». */
  @Event() samiChange: EventEmitter<string>;

  /** Al cambiar de día; detalle: «AAAA-MM-DD». */
  @Event() samiDayChange: EventEmitter<string>;

  @State() day?: string;
  @State() offset = 0;

  private id = uniqueId('sami-slots');

  componentWillLoad() {
    this.syncDay();
  }

  @Watch('value')
  @Watch('start')
  syncDay() {
    if (this.value && this.value.length >= 10) {
      this.day = this.value.slice(0, 10);
      const first = this.firstDay();
      const diff = Math.round((parseISODate(this.day).getTime() - first.getTime()) / 864e5);
      const n = Math.max(1, Math.round(this.days));
      this.offset = diff >= 0 ? Math.floor(diff / n) * n : 0;
      return;
    }
    const list = this.visible();
    const open = list.find(d => this.freeCount(d) > 0) || list.find(d => !this.isClosed(d)) || list[0];
    this.day = open ? toISODate(open) : undefined;
  }

  private firstDay(): Date {
    return parseISODate(this.start) || today();
  }

  private visible(): Date[] {
    const first = addDays(this.firstDay(), this.offset);
    return Array.from({ length: Math.max(1, Math.round(this.days)) }, (_, i) => addDays(first, i));
  }

  private closed(): number[] {
    return parseJson<number[]>(this.closedDays, []).map(Number);
  }

  private isClosed(d: Date): boolean {
    return this.closed().indexOf(d.getDay()) >= 0;
  }

  private takenList(): string[] {
    const v = this.taken;
    if (!v) return [];
    if (Array.isArray(v)) return v;
    const s = String(v).trim();
    return s.charAt(0) === '[' ? parseJson<string[]>(s, []) : s.split(',').map(x => x.trim()).filter(Boolean);
  }

  private minMoment(): Date | null {
    if (this.min === 'none') return null;
    if (this.min) {
      const d = new Date(this.min);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    return new Date();
  }

  private times(): number[] {
    const a = fromTimeValue(this.from);
    const b = fromTimeValue(this.to);
    const step = Math.max(5, Math.round(this.interval) || 30);
    if (a === null || b === null) return [];
    const out: number[] = [];
    for (let m = a; m < b; m += step) out.push(m);
    return out;
  }

  private slotState(d: Date, m: number): 'free' | 'taken' | 'past' {
    const iso = toISODate(d);
    const hm = toTimeValue(m);
    const taken = this.takenList();
    if (taken.indexOf(`${iso}T${hm}`) >= 0 || taken.indexOf(hm) >= 0) return 'taken';
    const min = this.minMoment();
    if (min) {
      const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60);
      if (at < min) return 'past';
    }
    return 'free';
  }

  private freeCount(d: Date): number {
    if (this.isClosed(d)) return 0;
    return this.times().filter(m => this.slotState(d, m) === 'free').length;
  }

  private timeLabel(m: number): string {
    const cycle = String(this.hourCycle);
    if (cycle === '24') return toTimeValue(m);
    try {
      const opts: Intl.DateTimeFormatOptions = cycle === '12' ? { hour: 'numeric', minute: '2-digit', hour12: true } : { hour: '2-digit', minute: '2-digit' };
      return new Intl.DateTimeFormat(getLocale(), opts).format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60));
    } catch (e) {
      return toTimeValue(m);
    }
  }

  private pickDay(d: Date) {
    this.day = toISODate(d);
    this.samiDayChange.emit(this.day);
  }

  private pickTime(m: number) {
    if (!this.day) return;
    this.value = `${this.day}T${toTimeValue(m)}`;
    this.samiChange.emit(this.value);
  }

  private page(dir: 1 | -1) {
    const n = Math.max(1, Math.round(this.days));
    const next = this.offset + dir * n;
    if (next < 0) return;
    this.offset = next;
    const list = this.visible();
    const open = list.find(d => this.freeCount(d) > 0) || list[0];
    this.pickDay(open);
  }

  render() {
    const days = this.visible();
    const sel = parseISODate(this.day);
    const locale = getLocale();
    const wd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const mon = new Intl.DateTimeFormat(locale, { month: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const times = sel && !this.isClosed(sel) ? this.times() : [];
    const anyFree = sel ? this.freeCount(sel) > 0 : false;
    const chosenTime = this.value && this.day && this.value.slice(0, 10) === this.day ? this.value.slice(11, 16) : '';
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <fieldset class={{ 'sami-slots': true, 'sami-field--invalid': !!this.error }} disabled={this.disabled} aria-describedby={describedBy}>
          <legend class={{ 'sami-field__label': true, 'sami-slots__legend': true, 'sami-visually-hidden': this.hideLabel }}>{this.label}</legend>
          <div class="sami-slots__days">
            <button type="button" class="sami-slots__nav" aria-label={t('prevDays')} disabled={this.offset === 0} onClick={() => this.page(-1)}>
              <sami-icon name="chevron-left" size={16}></sami-icon>
            </button>
            <div class="sami-slots__strip" role="radiogroup" aria-label={t('chooseDay')}>
              {days.map(d => {
                const iso = toISODate(d);
                const closed = this.isClosed(d);
                const free = this.freeCount(d);
                const on = sameDay(d, sel);
                return (
                  <label class={{ 'sami-slots__day': true, 'is-on': on, 'is-closed': closed, 'is-full': !closed && free === 0 }}>
                    <input
                      type="radio"
                      class="sami-slots__radio"
                      name={`${this.id}-day`}
                      value={iso}
                      checked={on}
                      disabled={closed}
                      aria-label={`${long.format(d)}, ${closed ? t('closed') : free === 1 ? t('slotOne') : t('slotsFree', { n: free })}`}
                      onChange={() => this.pickDay(d)}
                    />
                    <span class="sami-slots__wd" aria-hidden="true">
                      {wd.format(d).replace('.', '')}
                    </span>
                    <span class="sami-slots__dn" aria-hidden="true">
                      {d.getDate()}
                    </span>
                    <span class="sami-slots__mo" aria-hidden="true">
                      {closed ? t('closed') : free === 1 ? t('slotOne') : free ? t('slotsFree', { n: free }) : mon.format(d).replace('.', '')}
                    </span>
                  </label>
                );
              })}
            </div>
            <button type="button" class="sami-slots__nav" aria-label={t('nextDays')} onClick={() => this.page(1)}>
              <sami-icon name="chevron-right" size={16}></sami-icon>
            </button>
          </div>
          {times.length && anyFree ? (
            <div class="sami-slots__grid" role="radiogroup" aria-label={sel ? `${t('chooseTime')}, ${long.format(sel)}` : t('chooseTime')}>
              {times.map(m => {
                const hm = toTimeValue(m);
                const st = this.slotState(sel, m);
                const on = chosenTime === hm;
                return (
                  <label class={{ 'sami-slots__slot': true, 'is-on': on, 'is-off': st !== 'free', 'is-taken': st === 'taken' }}>
                    <input
                      type="radio"
                      class="sami-slots__radio"
                      name={`${this.id}-time`}
                      value={hm}
                      checked={on}
                      disabled={st !== 'free'}
                      aria-label={st === 'taken' ? t('slotTaken', { time: this.timeLabel(m) }) : undefined}
                      onChange={() => this.pickTime(m)}
                    />
                    <span aria-hidden={st === 'taken' ? 'true' : undefined}>{this.timeLabel(m)}</span>
                  </label>
                );
              })}
            </div>
          ) : (
            <p class="sami-slots__empty">{t('noSlots')}</p>
          )}
          {this.name ? <input type="hidden" name={this.name} value={this.value || ''} /> : null}
          {this.error ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{this.error}</span>
            </p>
          ) : null}
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
        </fieldset>
      </Host>
    );
  }
}
