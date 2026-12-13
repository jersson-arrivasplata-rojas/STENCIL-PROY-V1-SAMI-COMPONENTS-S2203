import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { isIOS, isStandalone } from '../../../utils/device';
import { isNativeApp } from '../../../utils/platform';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Banner para instalar la web como app (PWA). En Chrome, Edge y Samsung Internet usa el
 * aviso de instalación del navegador (`beforeinstallprompt`); en iPhone y iPad, donde no
 * existe, explica cómo hacerlo: «Compartir» y «Agregar a inicio». No sale si la app ya
 * está instalada o corre dentro de Capacitor o Cordova, ni durante `snooze-days` días
 * después de cerrarlo.
 */
@Component({
  tag: 'sami-install-banner',
  styleUrl: 'install-banner.scss',
})
export class InstallBanner {
  /** Nombre de la app. */
  @Prop() heading?: string;

  /** Texto bajo el nombre. */
  @Prop() description?: string;

  /** Icono de la app (URL). */
  @Prop() icon?: string;

  /** Clave en localStorage para recordar que se cerró. */
  @Prop() storageKey: string = 'sami-install-banner';

  /** Días sin volver a mostrarlo después de cerrarlo. */
  @Prop() snoozeDays: number = 14;

  /** Dónde se muestra. */
  @Prop({ reflect: true }) position: 'bottom' | 'top' | 'inline' = 'bottom';

  /** Muéstralo aunque no haya aviso del navegador (para probarlo o en la documentación). */
  @Prop() preview: boolean = false;

  /** Resultado de instalar: `{ outcome: 'accepted' | 'dismissed' | 'ios' }`. */
  @Event() samiInstall: EventEmitter<{ outcome: string }>;

  /** Se emite al cerrar el banner. */
  @Event() samiDismiss: EventEmitter<void>;

  @State() mode: 'hidden' | 'prompt' | 'ios' = 'hidden';
  @State() iosHelp = false;

  private deferred?: any;

  connectedCallback() {
    window.addEventListener('beforeinstallprompt', this.onPrompt as EventListener);
    window.addEventListener('appinstalled', this.onInstalled);
    if (this.installed() || this.snoozed()) {
      if (this.preview) this.mode = 'prompt';
      return;
    }
    if (isIOS()) this.mode = 'ios';
    else if (this.preview) this.mode = 'prompt';
  }

  disconnectedCallback() {
    window.removeEventListener('beforeinstallprompt', this.onPrompt as EventListener);
    window.removeEventListener('appinstalled', this.onInstalled);
  }

  /** Abre el aviso de instalación (o las instrucciones en iOS). */
  @Method()
  async install() {
    if (this.deferred) {
      this.deferred.prompt();
      let outcome = 'dismissed';
      try {
        const choice = await this.deferred.userChoice;
        outcome = choice && choice.outcome ? choice.outcome : outcome;
      } catch (e) {
        /* sin respuesta */
      }
      this.deferred = undefined;
      this.samiInstall.emit({ outcome });
      if (outcome === 'accepted') this.mode = 'hidden';
    } else if (this.mode === 'ios') {
      this.iosHelp = true;
      this.samiInstall.emit({ outcome: 'ios' });
    }
  }

  /** Cierra el banner y lo pospone `snooze-days` días. */
  @Method()
  async dismiss() {
    this.mode = 'hidden';
    try {
      localStorage.setItem(this.storageKey, String(Date.now()));
    } catch (e) {
      /* sin almacenamiento */
    }
    this.samiDismiss.emit();
  }

  private installed() {
    return isStandalone() || isNativeApp();
  }

  private snoozed(): boolean {
    try {
      const at = +(localStorage.getItem(this.storageKey) || 0);
      return at > 0 && Date.now() - at < this.snoozeDays * 864e5;
    } catch (e) {
      return false;
    }
  }

  private onPrompt = (ev: Event) => {
    // Se guarda para mostrarlo con nuestro botón, cuando la persona quiera
    ev.preventDefault();
    this.deferred = ev;
    if (!this.installed() && !this.snoozed()) this.mode = 'prompt';
  };

  private onInstalled = () => {
    this.mode = 'hidden';
    this.samiInstall.emit({ outcome: 'accepted' });
  };

  render() {
    if (this.mode === 'hidden') return <Host hidden></Host>;
    const icon = this.icon && safeUrl(this.icon);
    const name = this.heading || document.title;
    return (
      <Host>
        <aside class="sami-install" aria-label={t('installLabel')}>
          {icon ? <img class="sami-install__icon" src={icon} alt="" width={44} height={44} /> : <sami-icon class="sami-install__icon is-glyph" name="download" size={22} aria-hidden="true"></sami-icon>}
          <div class="sami-install__text">
            <strong>{name}</strong>
            <span>{this.iosHelp ? t('installIos') : this.description || t('installText')}</span>
          </div>
          {!this.iosHelp ? <sami-button size="sm" variant="primary" label={t('installCta')} onClick={() => this.install()}></sami-button> : null}
          <button type="button" class="sami-install__close" aria-label={t('close')} onClick={() => this.dismiss()}>
            <sami-icon name="x" size={18}></sami-icon>
          </button>
        </aside>
      </Host>
    );
  }
}
