import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { nativePlugin } from '../../../utils/platform';

/**
 * Aviso sin conexión: aparece cuando el dispositivo se queda sin red y, al volver,
 * dice «Conexión recuperada» unos segundos. Usa el plugin `Network` de Capacitor si está
 * instalado y, si no, los eventos `online` y `offline` del navegador. Se anuncia a los
 * lectores de pantalla. Con `position="inline"` queda donde lo pongas.
 */
@Component({
  tag: 'sami-offline-banner',
  styleUrl: 'offline-banner.scss',
})
export class OfflineBanner {
  /** Dónde se muestra. */
  @Prop({ reflect: true }) position: 'top' | 'bottom' | 'inline' = 'top';

  /** Texto sin conexión. */
  @Prop() offlineText?: string;

  /** Texto al recuperar la conexión. */
  @Prop() onlineText?: string;

  /** Cuánto se ve «Conexión recuperada» (ms; 0 para no mostrarlo). */
  @Prop() onlineDuration: number = 3000;

  /** Se emite al cambiar: `{ online }`. */
  @Event() samiNetworkChange: EventEmitter<{ online: boolean }>;

  @State() online = typeof navigator === 'undefined' || navigator.onLine !== false;
  @State() back = false;

  private timer?: number;
  private nativeHandle?: any;

  connectedCallback() {
    window.addEventListener('online', this.onOnline);
    window.addEventListener('offline', this.onOffline);
    const net = nativePlugin('Network');
    if (net && typeof net.addListener === 'function') {
      try {
        this.nativeHandle = net.addListener('networkStatusChange', (s: { connected: boolean }) => this.set(!!s.connected));
        if (typeof net.getStatus === 'function') net.getStatus().then((s: { connected: boolean }) => this.set(!!s.connected, true));
      } catch (e) {
        /* sin plugin */
      }
    }
  }

  disconnectedCallback() {
    window.removeEventListener('online', this.onOnline);
    window.removeEventListener('offline', this.onOffline);
    window.clearTimeout(this.timer);
    if (this.nativeHandle && typeof this.nativeHandle.remove === 'function') this.nativeHandle.remove();
    else if (this.nativeHandle && typeof this.nativeHandle.then === 'function') this.nativeHandle.then((h: any) => h && h.remove && h.remove());
  }

  /** Hay conexión. */
  @Method()
  async isOnline(): Promise<boolean> {
    return this.online;
  }

  private onOnline = () => this.set(true);
  private onOffline = () => this.set(false);

  private set(online: boolean, silent = false) {
    if (online === this.online) return;
    this.online = online;
    window.clearTimeout(this.timer);
    this.back = online && !silent && this.onlineDuration > 0;
    if (this.back) this.timer = window.setTimeout(() => (this.back = false), this.onlineDuration);
    this.samiNetworkChange.emit({ online });
  }

  render() {
    const show = !this.online || this.back;
    return (
      <Host class={{ 'is-shown': show }}>
        <div class={{ 'sami-offline': true, 'is-online': this.online }} role="status" aria-live="polite">
          {show ? (
            <span class="sami-offline__inner">
              <sami-icon name={this.online ? 'wifi' : 'wifi-off'} size={18} aria-hidden="true"></sami-icon>
              <span>{this.online ? this.onlineText || t('netBack') : this.offlineText || t('netOffline')}</span>
            </span>
          ) : null}
        </div>
      </Host>
    );
  }
}
