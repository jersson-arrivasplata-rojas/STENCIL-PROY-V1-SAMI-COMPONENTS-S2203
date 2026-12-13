import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { copyText } from '../../../utils/clipboard';
import { toast } from '../../../utils/toast';
import { customShareNetwork, ShareNetwork, shareUrl } from '../../../utils/links';

const NAMES: Record<ShareNetwork, string> = { whatsapp: 'WhatsApp', facebook: 'Facebook', x: 'X', linkedin: 'LinkedIn', telegram: 'Telegram', email: '', copy: '' };
const ICONS: Record<ShareNetwork, string> = { whatsapp: 'message-square', facebook: 'globe', x: 'hash', linkedin: 'briefcase', telegram: 'send', email: 'mail', copy: 'link' };

/** Nombre e icono de una red, de serie o registrada con registerShareNetwork(). */
function netInfo(n: string): { name: string; icon: string } {
  const custom = customShareNetwork(n);
  if (custom) return { name: custom.label, icon: custom.icon || 'share' };
  return { name: NAMES[n as ShareNetwork], icon: ICONS[n as ShareNetwork] };
}


/**
 * Compartir una página: botón «Compartir» que usa el menú del sistema
 * (`navigator.share`) cuando existe, o una lista de redes (WhatsApp,
 * Facebook, X, LinkedIn, Telegram, correo) y «Copiar enlace». `variant="buttons"`
 * muestra la lista siempre a la vista.
 */
@Component({
  tag: 'sami-share',
  styleUrl: 'share.scss',
})
export class Share {
  /** Dirección (por defecto, la de la página). */
  @Prop() url?: string;

  /** Título o texto que acompaña al enlace. */
  @Prop() text?: string;

  /** Redes (lista separada por comas). Acepta también las añadidas con `registerShareNetwork()`. */
  @Prop() networks: string = 'whatsapp,facebook,x,linkedin,telegram,email,copy';

  /** `menu` (botón con panel) o `buttons` (lista a la vista). */
  @Prop({ reflect: true }) variant: 'menu' | 'buttons' = 'menu';

  /** Usa el menú del sistema si existe (solo `menu`). */
  @Prop() native: boolean = true;

  /** Texto del botón. */
  @Prop() label?: string;

  /** Botón solo con icono. */
  @Prop() iconOnly: boolean = false;

  /** Al compartir o copiar. */
  @Event() samiShare: EventEmitter<{ network: ShareNetwork | 'native' | (string & {}); url: string }>;

  @State() copied = false;

  private href() {
    return this.url || (typeof location !== 'undefined' ? location.href : '');
  }

  private nets(): string[] {
    return this.networks
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(n => n in ICONS || !!customShareNetwork(n));
  }

  private async copy() {
    const url = this.href();
    // El aviso se pide aquí (no con la opción toast) para que sami-toaster siga siendo dependencia declarada
    if (!(await copyText(url))) {
      toast.error(t('copyFailed'));
      return;
    }
    toast.success(t('shareCopied'));
    this.copied = true;
    window.setTimeout(() => (this.copied = false), 2000);
    this.samiShare.emit({ network: 'copy', url });
  }

  private list() {
    const url = this.href();
    return (
      <ul class="sami-share__list">
        {this.nets().map(n => {
          const info = netInfo(n);
          const name = customShareNetwork(n) ? info.name : n === 'email' ? t('shareEmail') : n === 'copy' ? (this.copied ? t('shareCopiedShort') : t('shareCopy')) : info.name;
          return (
            <li>
              {n === 'copy' ? (
                <button type="button" class="sami-share__item" onClick={() => this.copy()}>
                  <sami-icon name={this.copied ? 'check' : info.icon} size={16}></sami-icon>
                  <span>{name}</span>
                </button>
              ) : (
                <a
                  class="sami-share__item"
                  href={shareUrl(n, url, this.text)}
                  target={n === 'email' ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  onClick={() => this.samiShare.emit({ network: n, url })}
                >
                  <sami-icon name={info.icon} size={16}></sami-icon>
                  <span>{name}</span>
                  {n === 'email' ? null : <span class="sami-visually-hidden"> {t('opensNewWindow')}</span>}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  render() {
    if (this.variant === 'buttons')
      return (
        <Host>
          <nav class="sami-share is-buttons" aria-label={this.label || t('share')}>
            {this.list()}
          </nav>
        </Host>
      );
    const canNative = this.native && typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function';
    const label = this.label || t('share');
    if (canNative)
      return (
        <Host>
          <sami-button
            variant="secondary"
            icon="share"
            icon-only={this.iconOnly}
            label={this.iconOnly ? label : undefined}
            onClick={async () => {
              try {
                await (navigator as any).share({ title: this.text, text: this.text, url: this.href() });
                this.samiShare.emit({ network: 'native', url: this.href() });
              } catch (e) {
                /* cancelado */
              }
            }}
          >
            {this.iconOnly ? null : label}
          </sami-button>
        </Host>
      );
    return (
      <Host>
        <sami-popover kind="dialog" label={label} placement="bottom-end" width="240px">
          <sami-button slot="trigger" variant="secondary" icon="share" icon-only={this.iconOnly} label={this.iconOnly ? label : undefined}>
            {this.iconOnly ? null : label}
          </sami-button>
          <div class="sami-share">{this.list()}</div>
        </sami-popover>
      </Host>
    );
  }
}
