import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { htmlText } from '../../../utils/sanitize';
import { parseISODate, toISODate, today } from '../../../utils/date';
import { Recurrence, RECURRENCES, recurrenceLabel } from '../../../utils/recurrence';
import type { CalendarEvent } from '../calendar/calendar';
import type { ChipsOption } from '../../molecules/chips-input/chips-input';

type Tone = NonNullable<CalendarEvent['tone']>;
type ShowAs = NonNullable<CalendarEvent['showAs']>;

export interface TimeZoneOption {
  value: string;
  label: string;
}

const TONES: Tone[] = ['accent', 'info', 'success', 'warning', 'danger', 'neutral'];
const SHOW_AS: ShowAs[] = ['busy', 'tentative', 'free', 'oof', 'elsewhere'];
const REMINDERS = [-1, 0, 5, 15, 30, 60, 1440];
const ZONES = ['America/Lima', 'America/Bogota', 'America/Mexico_City', 'America/Santiago', 'America/Argentina/Buenos_Aires', 'America/New_York', 'Europe/Madrid', 'UTC'];

const pad2 = (n: number) => (n < 10 ? '0' + n : String(n));
const toMin = (v: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})/.exec(v || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fromMin = (m: number) => `${pad2(Math.floor(m / 60) % 24)}:${pad2(m % 60)}`;

function localZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch (err) {
    return 'UTC';
  }
}

/** «GMT-5 · Lima» */
function zoneLabel(zone: string): string {
  const city = zone === 'UTC' ? 'UTC' : zone.split('/').pop().replace(/_/g, ' ');
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' } as Intl.DateTimeFormatOptions).formatToParts(new Date());
    const off = (parts.find(p => p.type === 'timeZoneName') || { value: '' }).value;
    return off && zone !== 'UTC' ? `${off} · ${city}` : city;
  } catch (err) {
    return city;
  }
}

/** Texto de un HTML, analizado en un documento inerte (sin cargar imágenes ni ejecutar onerror). */
function plainText(html: string): string {
  return htmlText(html || '');
}

function durationText(min: number): string {
  const hh = Math.floor(min / 60);
  const mm = min % 60;
  return [hh ? `${hh} h` : '', mm ? `${mm} min` : ''].filter(Boolean).join(' ') || '0 min';
}

/**
 * Formulario para crear o editar un evento de `sami-calendar`: título
 * obligatorio, asistentes (personas sugeridas o correos), fecha y horas,
 * todo el día, zona horaria, repetición, ubicación, reunión en línea,
 * opciones (disponibilidad, aviso, privacidad, color) y descripción con
 * formato. No trae botones: llama a `submit()` desde los del modal o la
 * página y escucha `samiSubmit`.
 *
 * @slot notice - Aviso sobre el formulario (p. ej. límites del plan).
 */
@Component({
  tag: 'sami-event-form',
  styleUrl: 'event-form.scss',
})
export class EventForm {
  @Element() el!: HTMLElement;

  /** Evento a editar (objeto o JSON). Sin `id`, el formulario crea uno nuevo. */
  @Prop() value?: string | Partial<CalendarEvent>;

  /** Personas que se sugieren al escribir en «Asistentes» (array o JSON). */
  @Prop() people: string | ChipsOption[] = [];

  /** Zonas horarias para elegir (array o JSON). Por defecto, una lista corta de América y Europa. */
  @Prop() timeZones?: string | TimeZoneOption[];

  /** Minutos entre las horas que ofrece la lista. */
  @Prop() step: number = 30;

  /** Duración de una reunión nueva sin hora de fin, en minutos. */
  @Prop() defaultDuration: number = 30;

  /** Se emite al enviar un formulario válido, con el evento listo para `sami-calendar`. */
  @Event() samiSubmit: EventEmitter<CalendarEvent>;

  @State() title = '';
  @State() attendees: string[] = [];
  @State() date = '';
  @State() startTime = '09:00';
  @State() endTime = '09:30';
  @State() endDate = '';
  @State() allDay = false;
  @State() zone = localZone();
  @State() showZone = false;
  @State() recurrence: Recurrence | '' = '';
  @State() until = '';
  @State() location = '';
  @State() online = false;
  @State() showAs: ShowAs = 'busy';
  @State() reminder = 15;
  @State() tone: Tone = 'accent';
  @State() isPrivate = false;
  @State() body = '';
  @State() optionsOpen = false;
  @State() errors: { title?: string; time?: string; until?: string } = {};

  private id = uniqueId('sami-ef');
  private base: Partial<CalendarEvent> = {};

  componentWillLoad() {
    this.load();
  }

  @Watch('value')
  load() {
    const v = parseJson<Partial<CalendarEvent>>(this.value as any, {} as Partial<CalendarEvent>) || {};
    this.base = v;
    const start = v.start || '';
    const end = v.end || '';
    const d = parseISODate(start) || today();
    this.date = toISODate(d);
    this.allDay = !!start && start.length <= 10;
    const s = toMin(start.slice(11)) ?? this.nextSlot();
    const e = toMin(end.slice(11)) ?? s + this.defaultDuration;
    this.startTime = fromMin(s);
    this.endTime = fromMin(Math.min(e, 23 * 60 + 59));
    this.endDate = this.allDay && end ? end.slice(0, 10) : this.date;
    this.title = v.title || '';
    this.attendees = (v.attendees || []).map(a => {
      const o = this.peopleList().find(p => p.label.toLowerCase() === a.toLowerCase() || p.value.toLowerCase() === a.toLowerCase());
      return o ? o.value : a;
    });
    this.zone = v.timeZone || localZone();
    this.showZone = !!v.timeZone && v.timeZone !== localZone();
    this.recurrence = v.recurrence || '';
    this.until = v.recurrenceEnd || '';
    this.location = v.location || '';
    this.online = !!(v.online || v.joinUrl);
    this.showAs = v.showAs || 'busy';
    this.reminder = typeof v.reminder === 'number' ? v.reminder : 15;
    this.tone = v.tone || 'accent';
    this.isPrivate = !!v.private;
    this.body = v.body || (v.description ? `<p>${v.description.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</p>` : '');
    this.errors = {};
  }

  private nextSlot(): number {
    const n = new Date();
    const m = n.getHours() * 60 + n.getMinutes();
    const st = this.stepMin();
    return Math.min(23 * 60, Math.ceil((m + 1) / st) * st);
  }

  private stepMin(): number {
    const s = Number(this.step);
    return s > 0 && s <= 60 ? s : 30;
  }

  private peopleList(): ChipsOption[] {
    return parseJson<ChipsOption[]>(this.people, []);
  }

  private zones(): TimeZoneOption[] {
    const given = parseJson<TimeZoneOption[]>(this.timeZones as any, []);
    const list = given.length ? given : ZONES.map(z => ({ value: z, label: zoneLabel(z) }));
    return list.some(z => z.value === this.zone) ? list : [{ value: this.zone, label: zoneLabel(this.zone) }, ...list];
  }

  /** Comprueba los campos y muestra los errores. */
  @Method()
  async validate(): Promise<boolean> {
    const errors: { title?: string; time?: string; until?: string } = {};
    if (!this.title.trim()) errors.title = t('efTitleRequired');
    if (this.allDay) {
      if (this.endDate && this.endDate < this.date) errors.time = t('efEndDateBefore');
    } else {
      const s = toMin(this.startTime);
      const e = toMin(this.endTime);
      if (s === null || e === null || e <= s) errors.time = t('efEndBeforeStart');
    }
    if (this.recurrence && this.until && this.until <= this.date) errors.until = t('efUntilBefore');
    this.errors = errors;
    const first = Object.keys(errors)[0];
    if (first) {
      const target = this.el.querySelector(`[data-ef="${first}"] input, [data-ef="${first}"] button`) as HTMLElement | null;
      target && target.focus();
    }
    return !first;
  }

  /** Devuelve el evento con los valores actuales (sin validar). */
  @Method()
  async getValue(): Promise<CalendarEvent> {
    return this.build();
  }

  /** Valida y, si todo está bien, emite `samiSubmit` y devuelve el evento; si no, `null`. */
  @Method()
  async submit(): Promise<CalendarEvent | null> {
    if (!(await this.validate())) return null;
    const ev = this.build();
    this.samiSubmit.emit(ev);
    return ev;
  }

  /** Vuelve a los valores de `value`. */
  @Method()
  async reset(): Promise<void> {
    this.load();
  }

  private build(): CalendarEvent {
    const people = this.peopleList();
    const text = plainText(this.body);
    const ev: CalendarEvent = {
      ...(this.base as CalendarEvent),
      id: this.base.id || uniqueId('evt'),
      title: this.title.trim(),
      start: this.allDay ? this.date : `${this.date}T${this.startTime}`,
      end: this.allDay ? (this.endDate && this.endDate !== this.date ? this.endDate : undefined) : `${this.date}T${this.endTime}`,
      attendees: this.attendees.map(v => (people.find(p => p.value === v) || { label: v }).label),
      location: this.location.trim() || undefined,
      online: this.online,
      showAs: this.showAs,
      reminder: this.reminder,
      tone: this.tone,
      private: this.isPrivate,
      timeZone: this.zone,
      recurrence: this.recurrence || undefined,
      recurrenceEnd: this.recurrence && this.until ? this.until : undefined,
      recurring: !!this.recurrence || undefined,
      body: text ? this.body : undefined,
      description: text ? (text.length > 160 ? text.slice(0, 157) + '…' : text) : undefined,
    };
    if (!this.online) delete ev.joinUrl;
    delete ev.seriesId;
    Object.keys(ev).forEach(k => ev[k] === undefined && delete ev[k]);
    return ev;
  }

  /** Al cambiar el inicio, la reunión conserva su duración. */
  private setStart(v: string) {
    const s0 = toMin(this.startTime);
    const e0 = toMin(this.endTime);
    const s = toMin(v);
    this.startTime = v;
    if (s === null) return;
    const dur = s0 !== null && e0 !== null && e0 > s0 ? e0 - s0 : this.defaultDuration;
    this.endTime = fromMin(Math.min(s + dur, 23 * 60 + 59));
    if (this.errors.time) this.errors = { ...this.errors, time: undefined };
  }

  private setDate(v: string) {
    const old = parseISODate(this.date);
    const next = parseISODate(v);
    if (old && next && this.endDate) {
      const span = Math.round(((parseISODate(this.endDate) as Date).getTime() - old.getTime()) / 86400000);
      const e = new Date(next.getFullYear(), next.getMonth(), next.getDate() + Math.max(0, span), 12);
      this.endDate = toISODate(e);
    }
    this.date = v;
  }

  private row(icon: string, content: any, key?: string, extraClass?: string) {
    return (
      <div class={`sami-ef__row${extraClass ? ' ' + extraClass : ''}`} data-ef={key}>
        <span class="sami-ef__icon" aria-hidden="true">
          <sami-icon name={icon} size={18}></sami-icon>
        </span>
        <div class="sami-ef__field">{content}</div>
      </div>
    );
  }

  render() {
    const first = parseISODate(this.date) || today();
    const repeatOptions = [{ value: '', label: t('repeatNone') }, ...RECURRENCES.map(r => ({ value: r, label: recurrenceLabel(r, first) }))];
    const s = toMin(this.startTime);
    const e = toMin(this.endTime);
    const dur = s !== null && e !== null && e > s ? e - s : null;
    const zoneName = (this.zones().find(z => z.value === this.zone) || { label: this.zone }).label;
    const timeErrId = `${this.id}-time-err`;
    const optsId = `${this.id}-opts`;
    return (
      <Host>
        <form
          class="sami-ef"
          noValidate
          onSubmit={(ev: Event) => {
            ev.preventDefault();
            this.submit();
          }}
        >
          <div class="sami-ef__notice">
            <slot name="notice" />
          </div>

          {this.row(
            'pencil',
            <sami-text-field
              label={t('efTitle')}
              hideLabel
              required
              placeholder={t('efTitlePlaceholder')}
              value={this.title}
              error={this.errors.title}
              onSamiInput={(ev: CustomEvent<string>) => {
                this.title = ev.detail;
                if (this.errors.title && ev.detail.trim()) this.errors = { ...this.errors, title: undefined };
              }}
            ></sami-text-field>,
            'title',
          )}

          {this.row(
            'user-plus',
            <sami-chips-input
              label={t('efPeople')}
              hideLabel
              type="person"
              placeholder={t('efPeoplePlaceholder')}
              hint={t('efPeopleHint')}
              options={this.peopleList()}
              value={this.attendees}
              onSamiChange={(ev: CustomEvent<string[]>) => (this.attendees = ev.detail)}
            ></sami-chips-input>,
          )}

          {this.row(
            'clock',
            <div class="sami-ef__stack">
              <div class={{ 'sami-ef__when': true, 'is-invalid': !!this.errors.time }} role="group" aria-label={t('efDate')} aria-describedby={this.errors.time ? timeErrId : undefined}>
                <sami-date-picker
                  class="sami-ef__date"
                  label={t('efDate')}
                  hideLabel
                  value={this.date}
                  onSamiChange={(ev: CustomEvent<string>) => ev.detail && this.setDate(ev.detail)}
                ></sami-date-picker>
                {this.allDay ? (
                  [
                    <sami-icon class="sami-ef__arrow" name="arrow-right" size={16} aria-label={t('efTo')}></sami-icon>,
                    <sami-date-picker
                      class="sami-ef__date"
                      label={t('efEndDate')}
                      hideLabel
                      min={this.date}
                      value={this.endDate || this.date}
                      onSamiChange={(ev: CustomEvent<string>) => {
                        this.endDate = ev.detail || this.date;
                        if (this.errors.time) this.errors = { ...this.errors, time: undefined };
                      }}
                    ></sami-date-picker>,
                  ]
                ) : (
                  <div class="sami-ef__times">
                    <sami-time-picker
                      class="sami-ef__time"
                      label={t('efStart')}
                      hideLabel
                      step={this.stepMin()}
                      value={this.startTime}
                      onSamiChange={(ev: CustomEvent<string>) => ev.detail && this.setStart(ev.detail)}
                    ></sami-time-picker>
                    <sami-icon class="sami-ef__arrow" name="arrow-right" size={16} aria-label={t('efTo')}></sami-icon>
                    <sami-time-picker
                      class="sami-ef__time"
                      label={t('efEnd')}
                      hideLabel
                      step={this.stepMin()}
                      value={this.endTime}
                      onSamiChange={(ev: CustomEvent<string>) => {
                        if (!ev.detail) return;
                        this.endTime = ev.detail;
                        if (this.errors.time) this.errors = { ...this.errors, time: undefined };
                      }}
                    ></sami-time-picker>
                  </div>
                )}
                <div class="sami-ef__when-extra">
                  <sami-checkbox
                    label={t('allDay')}
                    checked={this.allDay}
                    onSamiChange={(ev: CustomEvent<boolean>) => {
                      this.allDay = ev.detail;
                      if (!this.endDate || this.endDate < this.date) this.endDate = this.date;
                      this.errors = { ...this.errors, time: undefined };
                    }}
                  ></sami-checkbox>
                  <button
                    type="button"
                    class={{ 'sami-ef__zone-btn': true, 'is-on': this.showZone }}
                    aria-expanded={this.showZone ? 'true' : 'false'}
                    aria-label={`${t('efTimeZone')}: ${zoneName}`}
                    title={`${t('efTimeZone')}: ${zoneName}`}
                    onClick={() => (this.showZone = !this.showZone)}
                  >
                    <sami-icon name="globe" size={18}></sami-icon>
                  </button>
                </div>
              </div>
              {this.errors.time ? (
                <p class="sami-field__error" id={timeErrId} role="alert">
                  <sami-icon name="alert-triangle" size={14}></sami-icon>
                  <span>{this.errors.time}</span>
                </p>
              ) : !this.allDay && dur ? (
                <p class="sami-ef__note">{t('efDuration', { d: durationText(dur) })}</p>
              ) : null}
              {this.showZone ? (
                <sami-select
                  class="sami-ef__zone"
                  label={t('efTimeZone')}
                  options={this.zones()}
                  value={this.zone}
                  onSamiChange={(ev: CustomEvent<string>) => (this.zone = ev.detail)}
                ></sami-select>
              ) : null}
            </div>,
            'time',
          )}

          {this.row(
            'repeat',
            <div class="sami-ef__inline">
              <sami-select
                class="sami-ef__repeat"
                label={t('efRepeat')}
                hideLabel
                options={repeatOptions}
                value={this.recurrence}
                onSamiChange={(ev: CustomEvent<string>) => {
                  this.recurrence = ev.detail as Recurrence | '';
                  if (!ev.detail) this.errors = { ...this.errors, until: undefined };
                }}
              ></sami-select>
              {this.recurrence ? (
                <span class="sami-ef__until-label" aria-hidden="true">
                  {t('efRepeatUntil')}
                </span>
              ) : null}
              {this.recurrence ? (
                <sami-date-picker
                  class="sami-ef__until"
                  label={t('efRepeatUntil')}
                  hideLabel
                  placeholder={t('efRepeatUntilPlaceholder')}
                  min={this.date}
                  value={this.until}
                  error={this.errors.until}
                  onSamiChange={(ev: CustomEvent<string>) => {
                    this.until = ev.detail || '';
                    if (this.errors.until) this.errors = { ...this.errors, until: undefined };
                  }}
                ></sami-date-picker>
              ) : null}
            </div>,
            'until',
          )}

          {this.row(
            'map-pin',
            <div class="sami-ef__inline">
              <sami-text-field
                class="sami-ef__grow"
                label={t('efLocation')}
                hideLabel
                placeholder={t('efLocationPlaceholder')}
                value={this.location}
                onSamiInput={(ev: CustomEvent<string>) => (this.location = ev.detail)}
              ></sami-text-field>
              <sami-switch label={t('efOnline')} checked={this.online} onSamiChange={(ev: CustomEvent<boolean>) => (this.online = ev.detail)}></sami-switch>
            </div>,
          )}

          {this.row(
            'sliders',
            <div class="sami-ef__stack">
              <button type="button" class="sami-ef__disclosure" aria-expanded={this.optionsOpen ? 'true' : 'false'} aria-controls={optsId} onClick={() => (this.optionsOpen = !this.optionsOpen)}>
                <span class="sami-ef__disclosure-text">
                  <strong>{t('efOptions')}</strong>
                  <span>{t('efOptionsSummary')}</span>
                </span>
                <sami-icon name={this.optionsOpen ? 'chevron-up' : 'chevron-down'} size={16}></sami-icon>
              </button>
              <div class="sami-ef__options" id={optsId} hidden={!this.optionsOpen}>
                <sami-select
                  label={t('efShowAs')}
                  options={SHOW_AS.map(v => ({ value: v, label: t(`showAs_${v}`) }))}
                  value={this.showAs}
                  onSamiChange={(ev: CustomEvent<string>) => (this.showAs = ev.detail as ShowAs)}
                ></sami-select>
                <sami-select
                  label={t('efReminder')}
                  options={REMINDERS.map(m => ({
                    value: String(m),
                    label: m < 0 ? t('reminderNone') : m === 0 ? t('reminderAtStart') : m === 60 ? t('reminderHour') : m === 1440 ? t('reminderDay') : t('reminderMin', { n: m }),
                  }))}
                  value={String(this.reminder)}
                  onSamiChange={(ev: CustomEvent<string>) => (this.reminder = Number(ev.detail))}
                ></sami-select>
                <fieldset class="sami-ef__tones">
                  <legend class="sami-field__label">{t('efColor')}</legend>
                  <div class="sami-ef__tone-list">
                    {TONES.map(tone => (
                      <label class={{ 'sami-ef__tone': true, [`sami-ef__tone--${tone}`]: true }} title={t(`tone_${tone}`)}>
                        <input type="radio" name={`${this.id}-tone`} value={tone} checked={this.tone === tone} onChange={() => (this.tone = tone)} />
                        <span class="sami-ef__swatch" aria-hidden="true">
                          <sami-icon name="check" size={12} strokeWidth={3}></sami-icon>
                        </span>
                        <span class="sami-visually-hidden">{t(`tone_${tone}`)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <sami-checkbox label={t('efPrivate')} hint={t('efPrivateHint')} checked={this.isPrivate} onSamiChange={(ev: CustomEvent<boolean>) => (this.isPrivate = ev.detail)}></sami-checkbox>
              </div>
            </div>,
          )}

          {this.row(
            'align-left',
            <sami-rich-text
              label={t('efDescription')}
              hideLabel
              rows={6}
              placeholder={t('efDescriptionPlaceholder')}
              value={this.body}
              onSamiInput={(ev: CustomEvent<string>) => (this.body = ev.detail)}
            ></sami-rich-text>,
            undefined,
            'sami-ef__row--top',
          )}
        </form>
      </Host>
    );
  }
}
