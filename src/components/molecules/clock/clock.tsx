import { Component, h, Host, Prop, State, Watch } from '@stencil/core';

import { dayOfYear, isoWeek, isTimeZone, onTick, zoneCity, zoneDate, zoneName, zoneParts, zoneTime } from '../../../utils/clock';
import { getLocale, t } from '../../../utils/i18n';

/**
 * Reloj con la hora del sistema, la fecha actual o las dos: digital, analógico o en
 * hoja de calendario (`tile`, para la fecha). Sigue el idioma de la página (formato
 * de 12 o 24 horas incluido) y, con `timezone`, la hora de otra ciudad.
 *
 * Un solo temporizador para todos los relojes de la página, alineado al segundo y en
 * pausa con la pestaña oculta. Los lectores de pantalla leen la hora al llegar al
 * reloj, sin anuncios cada segundo.
 */
@Component({
  tag: 'sami-clock',
  styleUrl: 'clock.scss',
})
export class Clock {
  /** Qué enseña: la hora, la fecha o las dos. */
  @Prop() show: 'time' | 'date' | 'datetime' = 'time';

  /** Aspecto: números, esfera con agujas o hoja de calendario (para la fecha). */
  @Prop() variant: 'digital' | 'analog' | 'tile' = 'digital';

  /** Zona horaria IANA («Europe/Madrid»). Sin ella, la del sistema. */
  @Prop() timezone?: string;

  /** Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. */
  @Prop({ attribute: 'hour12' }) hour12?: boolean;

  /** Muestra los segundos. */
  @Prop() seconds: boolean = true;

  /** Formato de la fecha. */
  @Prop() dateStyle: 'full' | 'long' | 'medium' | 'short' = 'full';

  /** Título («Hora del sistema»). Con `timezone` y sin título, el nombre de la ciudad. */
  @Prop() label?: string;

  /** Muestra la zona horaria («GMT−5»). */
  @Prop() showZone: boolean = false;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Sin la tarjeta: solo el reloj, para ponerlo dentro de otra cosa. */
  @Prop() plain: boolean = false;

  /** Hora fija (ISO o milisegundos), para capturas y pruebas. Sin ella, la hora actual. */
  @Prop() at?: string | number;

  @State() now: Date = new Date();

  private stop?: () => void;

  connectedCallback() {
    this.start();
  }

  disconnectedCallback() {
    if (this.stop) this.stop();
  }

  @Watch('seconds')
  @Watch('show')
  @Watch('variant')
  @Watch('at')
  restart() {
    this.start();
  }

  private fixed(): Date | null {
    if (this.at === undefined || this.at === null || this.at === '') return null;
    const v = typeof this.at === 'number' || /^\d+$/.test(String(this.at)) ? Number(this.at) : Date.parse(String(this.at));
    return isFinite(v) ? new Date(v) : null;
  }

  private start() {
    if (this.stop) this.stop();
    this.stop = undefined;
    const fixed = this.fixed();
    this.now = fixed || new Date();
    if (fixed) return;
    // Con segundos (o agujas) cada segundo; si no, basta con cada minuto
    const every = this.show !== 'date' && (this.seconds || this.variant === 'analog') ? 'second' : 'minute';
    this.stop = onTick(now => (this.now = now), every);
  }

  private zone(): string | undefined {
    return this.timezone && isTimeZone(this.timezone) ? this.timezone : undefined;
  }

  private renderAnalog(p: ReturnType<typeof zoneParts>) {
    const hourA = ((p.hour % 12) + p.minute / 60) * 30;
    const minA = (p.minute + p.second / 60) * 6;
    const secA = p.second * 6;
    const ticks = Array.from({ length: 60 }, (_, i) => i);
    return (
      <svg class="sami-clock__face" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="sami-clock__dial" cx="50" cy="50" r="47" />
        {ticks.map(i => (
          <line class={{ 'sami-clock__tick': true, 'is-hour': i % 5 === 0 }} x1="50" y1={i % 5 === 0 ? 7 : 6} x2="50" y2={i % 5 === 0 ? 13 : 9} transform={`rotate(${i * 6} 50 50)`} />
        ))}
        {[12, 3, 6, 9].map((n, i) => {
          const a = (i * Math.PI) / 2;
          return (
            <text class="sami-clock__num" x={50 + Math.sin(a) * 31} y={50 - Math.cos(a) * 31} text-anchor="middle" dominant-baseline="central">
              {n}
            </text>
          );
        })}
        <line class="sami-clock__hand is-hour" x1="50" y1="56" x2="50" y2="27" transform={`rotate(${hourA} 50 50)`} />
        <line class="sami-clock__hand is-minute" x1="50" y1="58" x2="50" y2="15" transform={`rotate(${minA} 50 50)`} />
        {this.seconds ? <line class="sami-clock__hand is-second" x1="50" y1="60" x2="50" y2="11" transform={`rotate(${secA} 50 50)`} /> : null}
        <circle class="sami-clock__pin" cx="50" cy="50" r="2.6" />
      </svg>
    );
  }

  private renderTile(p: ReturnType<typeof zoneParts>) {
    const locale = getLocale();
    const zone = this.zone();
    const d = this.now;
    const month = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: zone }).format(d);
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: zone }).format(d);
    const local = new Date(p.year, p.month - 1, p.day);
    return (
      <div class="sami-clock__tile" aria-hidden="true">
        <span class="sami-clock__tile-month">
          {month} {p.year}
        </span>
        <span class="sami-clock__tile-day">{p.day}</span>
        <span class="sami-clock__tile-weekday">{weekday}</span>
        <span class="sami-clock__tile-meta">{t('wgWeekDay', { week: isoWeek(local), day: dayOfYear(local) })}</span>
      </div>
    );
  }

  render() {
    const zone = this.zone();
    const d = this.now;
    const p = zoneParts(d, zone);
    const showTime = this.show !== 'date';
    const showDate = this.show !== 'time';
    const time = showTime ? zoneTime(d, { zone, hour12: this.hour12, seconds: this.seconds }) : '';
    const date = showDate ? zoneDate(d, this.dateStyle, { zone }) : '';
    const zn = this.showZone || zone ? zoneName(d, zone) : '';
    const title = this.label !== undefined ? this.label : zone ? zoneCity(zone) : '';
    const spoken = [title, date, time, zn].filter(Boolean).join(', ');
    const iso = new Date(d.getTime() - (d.getTime() % 1000)).toISOString();
    const tile = this.variant === 'tile' && showDate;
    return (
      <Host>
        <div class={{ 'sami-clock': true, [`sami-clock--${this.size}`]: true, [`sami-clock--${tile ? 'tile' : this.variant}`]: true, 'is-plain': this.plain }} role="group" aria-label={spoken}>
          {title ? (
            <p class="sami-clock__head" aria-hidden="true">
              <sami-icon name={showTime ? 'clock' : 'calendar'} size={16}></sami-icon>
              {title}
            </p>
          ) : null}
          <time class="sami-clock__body" dateTime={iso} aria-hidden="true">
            {this.variant === 'analog' && showTime ? this.renderAnalog(p) : null}
            {tile ? this.renderTile(p) : null}
            {showTime && this.variant !== 'analog' && !tile ? <span class="sami-clock__time">{time}</span> : null}
            {showTime && tile ? <span class="sami-clock__time is-small">{time}</span> : null}
            {showDate && !tile ? <span class="sami-clock__date">{date}</span> : null}
            {this.variant === 'analog' && showTime ? <span class="sami-clock__time is-small">{time}</span> : null}
            {zn ? <span class="sami-clock__zone">{zn}</span> : null}
          </time>
        </div>
      </Host>
    );
  }
}
