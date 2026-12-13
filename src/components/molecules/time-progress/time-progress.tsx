import { Component, h, Host, Prop, State, Watch } from '@stencil/core';

import { dayOfYear, isoWeek, onTick, periodProgress, TimePeriod } from '../../../utils/clock';
import { formatValue } from '../../../utils/format';
import { t } from '../../../utils/i18n';

const PERIODS: TimePeriod[] = ['day', 'week', 'month', 'quarter', 'year'];

/**
 * Cuánto ha pasado del día, la semana, el mes, el trimestre y el año, con lo que
 * queda: «Día 346 de 365 · semana 50». Se actualiza cada minuto.
 */
@Component({
  tag: 'sami-time-progress',
  styleUrl: 'time-progress.scss',
})
export class TimeProgress {
  /** Periodos, separados por coma: `day`, `week`, `month`, `quarter`, `year`. */
  @Prop() periods: string = 'day,week,month,year';

  /** Título. */
  @Prop() label?: string;

  /** Decimales del porcentaje. */
  @Prop() decimals: number = 1;

  /** Fecha fija (ISO o milisegundos), para capturas y pruebas. */
  @Prop() at?: string | number;

  @State() now: Date = new Date();

  private stop?: () => void;

  connectedCallback() {
    this.start();
  }

  disconnectedCallback() {
    if (this.stop) this.stop();
  }

  @Watch('at')
  restart() {
    this.start();
  }

  private start() {
    if (this.stop) this.stop();
    this.stop = undefined;
    const v = this.at !== undefined && this.at !== '' ? (typeof this.at === 'number' || /^\d+$/.test(String(this.at)) ? Number(this.at) : Date.parse(String(this.at))) : NaN;
    if (isFinite(v)) {
      this.now = new Date(v);
      return;
    }
    this.now = new Date();
    this.stop = onTick(now => (this.now = now), 'minute');
  }

  private detail(p: TimePeriod, start: Date, end: Date): string {
    const d = this.now;
    const days = Math.round((end.getTime() - start.getTime()) / 86400000);
    const n = Math.floor((d.getTime() - start.getTime()) / 86400000) + 1;
    if (p === 'day') {
      const left = Math.max(0, Math.round((end.getTime() - d.getTime()) / 60000));
      return t('wgLeftDay', { h: Math.floor(left / 60), m: left % 60 });
    }
    if (p === 'year') return `${t('wgDayOf', { n: dayOfYear(d), total: days })} · ${t('wgWeekN', { n: isoWeek(d) })}`;
    return t('wgDayOf', { n, total: days });
  }

  render() {
    const list = String(this.periods || '')
      .split(',')
      .map(s => s.trim() as TimePeriod)
      .filter(p => PERIODS.indexOf(p) >= 0);
    const title = this.label !== undefined ? this.label : t('wgTimeProgress');
    return (
      <Host>
        <section class="sami-time-progress" aria-label={title}>
          {title ? (
            <p class="sami-time-progress__head" aria-hidden="true">
              <sami-icon name="gauge" size={16}></sami-icon>
              {title}
            </p>
          ) : null}
          <ul class="sami-time-progress__list">
            {list.map(p => {
              const r = periodProgress(this.now, p);
              const pct = formatValue(r.value * 100, 'percent', { maximumFractionDigits: this.decimals });
              const name = t(`wgPeriod_${p}`);
              const detail = this.detail(p, r.start, r.end);
              return (
                <li class="sami-time-progress__item">
                  <sami-progress value={Math.round(r.value * 1000) / 10} max={100} size="sm" label={name} valueText={pct}></sami-progress>
                  <span class="sami-time-progress__detail">{detail}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </Host>
    );
  }
}
