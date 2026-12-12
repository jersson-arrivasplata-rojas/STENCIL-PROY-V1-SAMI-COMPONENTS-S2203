import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';
import { getLocale, t } from '../../../../utils/i18n';
import { fromTimeValue, toTimeValue } from '../../../../utils/time';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
/** Tramos por día: [["09:00","13:00"],["14:00","18:00"]]. Lista vacía = cerrado. */
export type WeeklyHoursValue = Partial<Record<WeekdayKey, [string, string][]>>;

const KEYS: WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/**
 * Horario semanal: abierto/cerrado por día y uno o varios tramos de horas
 * (tienda, sede, atención al cliente, agenda de una persona).
 * - Cada día es un grupo con su interruptor y sus selectores de hora.
 * - «Copiar a todos los días» repite el horario del día en los demás abiertos.
 * - Avisa si un tramo cierra antes de abrir o si dos tramos se solapan.
 * - Solo emite su propio `samiChange` (con el horario completo): los
 *   eventos de los campos internos no salen del componente.
 */
@Component({
  tag: 'sami-weekly-hours',
  styleUrl: 'weekly-hours.scss',
})
export class WeeklyHours {
  /** Etiqueta del grupo. */
  @Prop() label!: string;

  /** Oculta la etiqueta visible. */
  @Prop() hideLabel: boolean = false;

  /** Horario: `{"mon":[["09:00","18:00"]],"sat":[]}` (JSON u objeto). */
  @Prop({ mutable: true }) value: string | WeeklyHoursValue = {};

  /** Minutos entre opciones de hora. */
  @Prop() step: number = 30;

  /** Tramos máximos por día. */
  @Prop() maxRanges: number = 3;

  /** Horario que se pone al abrir un día cerrado. */
  @Prop() defaultRange: string = '09:00-18:00';

  /** Ayuda bajo el grupo. */
  @Prop() hint?: string;

  /** Nombre para formularios (envía el JSON). */
  @Prop() name?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Al cambiar cualquier día; detalle: el horario completo. */
  @Event() samiChange: EventEmitter<WeeklyHoursValue>;

  @State() hours: WeeklyHoursValue = {};

  private id = uniqueId('sami-hours');

  componentWillLoad() {
    this.read();
  }

  @Watch('value')
  read() {
    const v = parseJson<WeeklyHoursValue>(this.value, {});
    const out: WeeklyHoursValue = {};
    KEYS.forEach(k => (out[k] = Array.isArray(v[k]) ? v[k].map(r => [r[0], r[1]] as [string, string]) : []));
    this.hours = out;
  }

  private dayNames(): string[] {
    // 2024-01-01 fue lunes
    const f = new Intl.DateTimeFormat(getLocale(), { weekday: 'long' });
    return KEYS.map((_, i) => {
      const s = f.format(new Date(2024, 0, 1 + i));
      return s.charAt(0).toUpperCase() + s.slice(1);
    });
  }

  private update(next: WeeklyHoursValue) {
    this.hours = next;
    this.value = next;
    this.samiChange.emit(next);
  }

  private setDay(k: WeekdayKey, ranges: [string, string][]) {
    this.update({ ...this.hours, [k]: ranges });
  }

  private toggle(k: WeekdayKey, open: boolean) {
    const [a, b] = this.defaultRange.split('-').map(x => x.trim());
    this.setDay(k, open ? [[a || '09:00', b || '18:00']] : []);
  }

  private addRange(k: WeekdayKey) {
    const list = (this.hours[k] || []).slice();
    const last = list[list.length - 1];
    const startMin = last ? (fromTimeValue(last[1]) ?? 0) + 60 : 9 * 60;
    const s = Math.min(startMin, 22 * 60);
    list.push([toTimeValue(s), toTimeValue(Math.min(s + 120, 23 * 60 + 30))]);
    this.setDay(k, list);
  }

  private copyToAll(k: WeekdayKey) {
    const src = this.hours[k] || [];
    const next: WeeklyHoursValue = {};
    KEYS.forEach(d => (next[d] = (this.hours[d] || []).length || d === k ? src.map(r => [r[0], r[1]] as [string, string]) : []));
    this.update(next);
  }

  /** Mensaje de error del día, o vacío. */
  private dayError(list: [string, string][]): string {
    const mins = list.map(r => [fromTimeValue(r[0]), fromTimeValue(r[1])]);
    if (mins.some(([a, b]) => a === null || b === null || b <= a)) return t('rangeOrder');
    const sorted = mins.slice().sort((x, y) => x[0] - y[0]);
    for (let i = 1; i < sorted.length; i++) if (sorted[i][0] < sorted[i - 1][1]) return t('rangeOverlap');
    return '';
  }

  render() {
    const names = this.dayNames();
    const hintId = this.hint ? `${this.id}-hint` : undefined;
    const stop = (ev: Event) => ev.stopPropagation();
    return (
      <Host>
        <fieldset class="sami-hours" disabled={this.disabled} aria-describedby={hintId}>
          <legend class={{ 'sami-field__label': true, 'sami-hours__legend': true, 'sami-visually-hidden': this.hideLabel }}>{this.label}</legend>
          {KEYS.map((k, i) => {
            const list = this.hours[k] || [];
            const open = list.length > 0;
            const err = open ? this.dayError(list) : '';
            const errId = `${this.id}-${k}-err`;
            return (
              <div class={{ 'sami-hours__day': true, 'is-closed': !open, 'is-invalid': !!err }} role="group" aria-label={names[i]} aria-describedby={err ? errId : undefined}>
                <div class="sami-hours__head">
                  <sami-switch
                    class="sami-hours__switch"
                    label={names[i]}
                    checked={open}
                    disabled={this.disabled}
                    onSamiChange={(ev: CustomEvent<boolean>) => {
                      stop(ev);
                      this.toggle(k, ev.detail);
                    }}
                  ></sami-switch>
                  {!open ? <span class="sami-hours__closed">{t('closed')}</span> : null}
                </div>
                {open ? (
                  <div class="sami-hours__ranges">
                    {list.map((r, ri) => (
                      <div class="sami-hours__range">
                        <sami-time-picker
                          label={`${names[i]}, ${t('from').toLowerCase()}`}
                          hideLabel={true}
                          size="sm"
                          step={this.step}
                          value={r[0]}
                          disabled={this.disabled}
                          onSamiChange={(ev: CustomEvent<string>) => {
                            stop(ev);
                            const next = list.slice();
                            next[ri] = [ev.detail, r[1]];
                            this.setDay(k, next);
                          }}
                        ></sami-time-picker>
                        <span class="sami-hours__dash" aria-hidden="true">
                          –
                        </span>
                        <sami-time-picker
                          label={`${names[i]}, ${t('to').toLowerCase()}`}
                          hideLabel={true}
                          size="sm"
                          step={this.step}
                          value={r[1]}
                          disabled={this.disabled}
                          onSamiChange={(ev: CustomEvent<string>) => {
                            stop(ev);
                            const next = list.slice();
                            next[ri] = [r[0], ev.detail];
                            this.setDay(k, next);
                          }}
                        ></sami-time-picker>
                        {list.length > 1 ? (
                          <button
                            type="button"
                            class="sami-hours__icon"
                            aria-label={t('removeRange', { from: r[0], to: r[1] })}
                            title={t('removeRange', { from: r[0], to: r[1] })}
                            onClick={() => this.setDay(k, list.filter((_, x) => x !== ri))}
                          >
                            <sami-icon name="x" size={16}></sami-icon>
                          </button>
                        ) : null}
                      </div>
                    ))}
                    <div class="sami-hours__actions">
                      {list.length < this.maxRanges ? (
                        <button type="button" class="sami-hours__link" onClick={() => this.addRange(k)}>
                          <sami-icon name="plus" size={14}></sami-icon>
                          {t('addRange')}
                        </button>
                      ) : null}
                      <button type="button" class="sami-hours__link" onClick={() => this.copyToAll(k)}>
                        <sami-icon name="copy" size={14}></sami-icon>
                        {t('copyToAll')}
                      </button>
                    </div>
                    {err ? (
                      <p class="sami-field__error sami-hours__error" id={errId}>
                        <sami-icon name="alert-triangle" size={14}></sami-icon>
                        <span>{err}</span>
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
          {this.name ? <input type="hidden" name={this.name} value={JSON.stringify(this.hours)} /> : null}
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
