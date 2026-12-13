import { Component, h, Host, Prop, State, Watch } from '@stencil/core';

import { formatZoneDiff, isNight, isTimeZone, localTimeZone, onTick, zoneCity, zoneDiff, zoneParts, zoneTime } from '../../../utils/clock';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface WorldClockZone {
  /** Zona IANA («Asia/Tokyo»). */
  zone: string;
  /** Nombre que se enseña (por defecto, la ciudad de la zona). */
  label?: string;
}

/**
 * La hora en varias ciudades a la vez: hora, si es de día o de noche, si allí ya es
 * mañana (o aún ayer) y la diferencia con la hora local. Útil para equipos repartidos,
 * soporte en varios países o viajes.
 */
@Component({
  tag: 'sami-world-clock',
  styleUrl: 'world-clock.scss',
})
export class WorldClock {
  /**
   * Zonas: «America/Lima|Lima, Europe/Madrid|Madrid» (zona y nombre opcional) o JSON
   * (`["Asia/Tokyo"]`, `[{ "zone": "Asia/Tokyo", "label": "Oficina de Tokio" }]`).
   */
  @Prop() zones: string | Array<string | WorldClockZone> = 'Europe/Madrid, America/New_York, Asia/Tokyo';

  /** Título. */
  @Prop() label?: string;

  /** Incluye primero la zona del sistema («Aquí»). */
  @Prop() showLocal: boolean = true;

  /** Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. */
  @Prop({ attribute: 'hour12' }) hour12?: boolean;

  /** Muestra los segundos. */
  @Prop() seconds: boolean = false;

  /** Hora fija (ISO o milisegundos), para capturas y pruebas. */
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
  @Watch('at')
  restart() {
    this.start();
  }

  private start() {
    if (this.stop) this.stop();
    this.stop = undefined;
    const fixed = this.at !== undefined && this.at !== '' ? new Date(typeof this.at === 'number' || /^\d+$/.test(String(this.at)) ? Number(this.at) : Date.parse(String(this.at))) : null;
    if (fixed && isFinite(fixed.getTime())) {
      this.now = fixed;
      return;
    }
    this.now = new Date();
    this.stop = onTick(now => (this.now = now), this.seconds ? 'second' : 'minute');
  }

  /** Zonas válidas, sin repetir. */
  private list(): WorldClockZone[] {
    let raw: Array<string | WorldClockZone>;
    if (Array.isArray(this.zones)) raw = this.zones;
    else {
      const s = String(this.zones || '').trim();
      raw = s[0] === '[' ? parseJson<Array<string | WorldClockZone>>(s, []) : s.split(',');
    }
    const out: WorldClockZone[] = [];
    raw.forEach(item => {
      const z: WorldClockZone =
        typeof item === 'string'
          ? { zone: item.split('|')[0].trim(), label: (item.split('|')[1] || '').trim() || undefined }
          : { zone: String((item && item.zone) || '').trim(), label: item && item.label };
      if (isTimeZone(z.zone) && !out.some(o => o.zone === z.zone)) out.push(z);
    });
    return out;
  }

  /** «Hoy», «Mañana» o «Ayer» respecto a la fecha local. */
  private dayWord(zone: string): string {
    const here = zoneParts(this.now);
    const there = zoneParts(this.now, zone);
    const a = Date.UTC(here.year, here.month - 1, here.day);
    const b = Date.UTC(there.year, there.month - 1, there.day);
    return b > a ? t('wgTomorrow') : b < a ? t('wgYesterday') : t('wgToday');
  }

  render() {
    const local = localTimeZone();
    const rows: Array<WorldClockZone & { here?: boolean }> = this.list();
    if (this.showLocal) rows.unshift({ zone: local, label: t('wgHere'), here: true });
    const title = this.label !== undefined ? this.label : t('wgWorldClock');
    return (
      <Host>
        <section class="sami-world-clock" aria-label={title}>
          {title ? (
            <p class="sami-world-clock__head" aria-hidden="true">
              <sami-icon name="globe" size={16}></sami-icon>
              {title}
            </p>
          ) : null}
          <ul class="sami-world-clock__list">
            {rows.map(r => {
              const night = isNight(this.now, r.zone);
              const diff = r.here ? '' : formatZoneDiff(zoneDiff(this.now, r.zone), t('wgSameTime'));
              const time = zoneTime(this.now, { zone: r.zone, hour12: this.hour12, seconds: this.seconds });
              const name = r.label || zoneCity(r.zone);
              const day = this.dayWord(r.zone);
              const meta = [day, r.here ? zoneCity(r.zone) : diff].filter(Boolean).join(' · ');
              return (
                <li class={{ 'sami-world-clock__row': true, 'is-here': !!r.here, 'is-night': night }}>
                  <span class="sami-world-clock__icon" title={night ? t('wgNight') : t('wgDay')}>
                    <sami-icon name={night ? 'moon' : 'sun'} size={18} label={night ? t('wgNight') : t('wgDay')}></sami-icon>
                  </span>
                  <span class="sami-world-clock__place">
                    <span class="sami-world-clock__city">{name}</span>
                    <span class="sami-world-clock__meta">{meta}</span>
                  </span>
                  <span class="sami-world-clock__time">{time}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </Host>
    );
  }
}
