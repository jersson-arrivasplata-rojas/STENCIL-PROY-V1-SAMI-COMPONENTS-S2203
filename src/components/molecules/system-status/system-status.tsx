import { Component, h, Host, Prop, State, Watch } from '@stencil/core';

import { localTimeZone, onTick, zoneCity, zoneDate, zoneName, zoneTime } from '../../../utils/clock';
import { browserName, isMobile, isTouch, onMedia, osName } from '../../../utils/device';
import { formatValue } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export type SystemStatusItem = 'time' | 'date' | 'zone' | 'language' | 'connection' | 'screen' | 'scheme' | 'battery' | 'device' | 'browser';

const ITEMS: SystemStatusItem[] = ['time', 'date', 'zone', 'language', 'connection', 'screen', 'scheme', 'battery', 'device', 'browser'];

interface Row {
  key: SystemStatusItem;
  icon: string;
  name: string;
  value: string;
  tone?: 'success' | 'warning' | 'danger';
}

/**
 * Estado del equipo de un vistazo: hora del sistema, zona horaria, idioma,
 * conexión, pantalla, tema claro u oscuro, batería, dispositivo y navegador. Se
 * actualiza solo (cada segundo la hora; el resto cuando cambia).
 */
@Component({
  tag: 'sami-system-status',
  styleUrl: 'system-status.scss',
})
export class SystemStatus {
  /**
   * Datos que se muestran, en orden y separados por coma: `time`, `date`, `zone`,
   * `language`, `connection`, `screen`, `scheme`, `battery`, `device`, `browser`.
   * La batería solo aparece si el navegador la da a conocer.
   */
  @Prop() items: string = 'time,date,zone,language,connection,screen,scheme,battery,device';

  /** Título. */
  @Prop() label?: string;

  /** Reloj de 12 horas (`true`) o de 24 (`false`). Sin valor, el del idioma. */
  @Prop({ attribute: 'hour12' }) hour12?: boolean;

  @State() now: Date = new Date();
  @State() online: boolean = true;
  @State() net: string = '';
  @State() size: string = '';
  @State() dark: boolean = false;
  @State() battery?: { level: number; charging: boolean };

  private offs: Array<() => void> = [];
  private batt: any;

  connectedCallback() {
    this.listen();
  }

  disconnectedCallback() {
    this.offs.forEach(f => f());
    this.offs = [];
  }

  @Watch('items')
  relisten() {
    this.disconnectedCallback();
    this.listen();
  }

  private has(k: SystemStatusItem): boolean {
    return this.list().indexOf(k) >= 0;
  }

  private list(): SystemStatusItem[] {
    return String(this.items || '')
      .split(',')
      .map(s => s.trim() as SystemStatusItem)
      .filter((k, i, a) => ITEMS.indexOf(k) >= 0 && a.indexOf(k) === i);
  }

  private listen() {
    const w: any = typeof window !== 'undefined' ? window : null;
    const nav: any = typeof navigator !== 'undefined' ? navigator : null;
    if (this.has('time') || this.has('date')) this.offs.push(onTick(now => (this.now = now), this.has('time') ? 'second' : 'minute'));
    if (!w) return;
    if (this.has('connection')) {
      const net = () => {
        this.online = !nav || nav.onLine !== false;
        const c = nav && nav.connection;
        this.net = c && c.effectiveType ? String(c.effectiveType).toUpperCase() : '';
      };
      net();
      w.addEventListener('online', net);
      w.addEventListener('offline', net);
      const c = nav && nav.connection;
      if (c && c.addEventListener) c.addEventListener('change', net);
      this.offs.push(() => {
        w.removeEventListener('online', net);
        w.removeEventListener('offline', net);
        if (c && c.removeEventListener) c.removeEventListener('change', net);
      });
    }
    if (this.has('screen')) {
      const size = () => (this.size = `${w.innerWidth || 0} × ${w.innerHeight || 0}`);
      size();
      w.addEventListener('resize', size);
      this.offs.push(() => w.removeEventListener('resize', size));
    }
    if (this.has('scheme')) this.offs.push(onMedia('(prefers-color-scheme: dark)', m => (this.dark = m)));
    if (this.has('battery') && nav && typeof nav.getBattery === 'function') {
      let live = true;
      const read = () => {
        if (live && this.batt) this.battery = { level: this.batt.level, charging: !!this.batt.charging };
      };
      nav
        .getBattery()
        .then((b: any) => {
          this.batt = b;
          read();
          if (b && b.addEventListener) {
            b.addEventListener('levelchange', read);
            b.addEventListener('chargingchange', read);
          }
        })
        .catch(() => undefined);
      this.offs.push(() => {
        live = false;
        if (this.batt && this.batt.removeEventListener) {
          this.batt.removeEventListener('levelchange', read);
          this.batt.removeEventListener('chargingchange', read);
        }
      });
    }
  }

  private language(): string {
    const code = (typeof navigator !== 'undefined' && navigator.language) || getLocale();
    try {
      const Dn = (Intl as any).DisplayNames;
      if (Dn) {
        const name = new Dn([getLocale()], { type: 'language' }).of(code);
        if (name) return `${name.charAt(0).toUpperCase()}${name.slice(1)} (${code})`;
      }
    } catch (e) {
      /* sin nombres de idioma */
    }
    return code;
  }

  private rows(): Row[] {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const zone = localTimeZone();
    const out: Row[] = [];
    this.list().forEach(k => {
      if (k === 'time') out.push({ key: k, icon: 'clock', name: t('wgSysTime'), value: zoneTime(this.now, { hour12: this.hour12, seconds: true }) });
      else if (k === 'date') out.push({ key: k, icon: 'calendar', name: t('wgSysDate'), value: zoneDate(this.now, 'full') });
      else if (k === 'zone') out.push({ key: k, icon: 'globe', name: t('wgSysZone'), value: `${zoneCity(zone)} · ${zoneName(this.now)}` });
      else if (k === 'language') out.push({ key: k, icon: 'languages', name: t('wgSysLanguage'), value: this.language() });
      else if (k === 'connection')
        out.push({
          key: k,
          icon: this.online ? 'wifi' : 'wifi-off',
          name: t('wgSysConnection'),
          value: this.online ? (this.net ? `${t('wgOnline')} · ${this.net}` : t('wgOnline')) : t('wgOffline'),
          tone: this.online ? 'success' : 'danger',
        });
      else if (k === 'screen') {
        const ratio = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
        out.push({ key: k, icon: 'monitor', name: t('wgSysScreen'), value: ratio !== 1 ? `${this.size} · ${formatValue(ratio, 'number', { maximumFractionDigits: 2 })}x` : this.size });
      } else if (k === 'scheme') out.push({ key: k, icon: this.dark ? 'moon' : 'sun', name: t('wgSysScheme'), value: this.dark ? t('wgSchemeDark') : t('wgSchemeLight') });
      else if (k === 'battery' && this.battery) {
        const pct = formatValue(this.battery.level * 100, 'percent', { maximumFractionDigits: 0 });
        out.push({
          key: k,
          icon: this.battery.charging ? 'battery-charging' : 'battery',
          name: t('wgSysBattery'),
          value: this.battery.charging ? `${pct} · ${t('wgCharging')}` : pct,
          tone: this.battery.charging || this.battery.level > 0.5 ? 'success' : this.battery.level > 0.2 ? 'warning' : 'danger',
        });
      } else if (k === 'device') {
        const kind = isMobile() ? t('wgMobile') : t('wgDesktop');
        const parts = [osName(ua), kind, isTouch() ? t('wgTouch') : ''].filter(Boolean);
        out.push({ key: k, icon: isMobile() ? 'smartphone' : 'monitor', name: t('wgSysDevice'), value: parts.join(' · ') });
      } else if (k === 'browser') out.push({ key: k, icon: 'compass', name: t('wgSysBrowser'), value: browserName(ua) || '—' });
    });
    return out;
  }

  render() {
    const title = this.label !== undefined ? this.label : t('wgSystemStatus');
    return (
      <Host>
        <section class="sami-system-status" aria-label={title}>
          {title ? (
            <p class="sami-system-status__head" aria-hidden="true">
              <sami-icon name="cpu" size={16}></sami-icon>
              {title}
            </p>
          ) : null}
          <dl class="sami-system-status__list">
            {this.rows().map(r => (
              <div class={{ 'sami-system-status__row': true, [`is-${r.key}`]: true, [`is-${r.tone}`]: !!r.tone }} key={r.key}>
                <dt class="sami-system-status__name">
                  <span class="sami-system-status__icon">
                    <sami-icon name={r.icon} size={16}></sami-icon>
                  </span>
                  {r.name}
                </dt>
                <dd class="sami-system-status__value">
                  {r.tone ? <span class="sami-system-status__dot" aria-hidden="true"></span> : null}
                  {r.key === 'time' ? <time dateTime={this.now.toISOString()}>{r.value}</time> : r.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Host>
    );
  }
}
