import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { resolveTone, statusBusy, statusDef, statusIcon, statusLabel, statusUrgent, ToneOrStatus } from '../../../utils/status';
import { safeUrl } from '../../../utils/sanitize';

type BannerTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'accent' | 'critical' | 'discovery';

const STORE_PREFIX = 'sami-banner:';

/**
 * Barra de aviso a lo ancho de la página o de una sección: mantenimiento
 * programado, plan a punto de vencer, novedades, problemas de conexión…
 * A diferencia de `sami-alert` (aviso dentro del contenido), ocupa todo el ancho,
 * puede quedarse fija arriba (`sticky`) y recordar que se cerró (`storage-key`).
 *
 * @slot - Texto del aviso (si no se usa `message`).
 * @slot actions - Acciones propias en lugar de `action-label`.
 */
@Component({
  tag: 'sami-banner',
  styleUrl: 'banner.scss',
})
export class Banner {
  /**
   * Tono semántico o estado de `utils/status` (`maintenance`, `degraded`,
   * `offline`, `new`, `deprecated`, `expired`…), con su icono y su nombre.
   */
  @Prop({ reflect: true }) tone: BannerTone | ToneOrStatus = 'info';

  /** `soft` (fondo suave) o `solid` (fondo intenso). */
  @Prop({ reflect: true }) variant: 'soft' | 'solid' = 'soft';

  /** Título en negrita antes del texto. */
  @Prop() heading?: string;

  /** Texto del aviso. */
  @Prop() message?: string;

  /** Icono (nombre de sami-icon); `none` lo oculta. */
  @Prop() icon?: string;

  /** Texto del enlace o botón de acción. */
  @Prop() actionLabel?: string;

  /** Enlace de la acción (sin él, es un botón que emite `samiAction`). */
  @Prop() actionHref?: string;

  /** Muestra la X para cerrarlo. */
  @Prop() dismissible: boolean = false;

  /** Recuerda en el navegador que se cerró (y ya no vuelve a salir). */
  @Prop() storageKey?: string;

  /** Queda fijo arriba al hacer scroll. */
  @Prop({ reflect: true }) sticky: boolean = false;

  /** Centra el contenido (útil a lo ancho de toda la página). */
  @Prop() centered: boolean = false;

  @State() closed = false;

  /** Pulsaron la acción (cuando no hay `action-href`). */
  @Event() samiAction: EventEmitter<void>;

  /** Se cerró con la X. */
  @Event() samiDismiss: EventEmitter<void>;

  componentWillLoad() {
    if (!this.storageKey) return;
    try {
      this.closed = !!localStorage.getItem(STORE_PREFIX + this.storageKey);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  /** Vuelve a mostrarlo (y olvida que se cerró). */
  @Method()
  async show() {
    this.closed = false;
    if (!this.storageKey) return;
    try {
      localStorage.removeItem(STORE_PREFIX + this.storageKey);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  /** Lo cierra como si pulsaran la X. */
  @Method()
  async dismiss() {
    this.closed = true;
    if (this.storageKey) {
      try {
        localStorage.setItem(STORE_PREFIX + this.storageKey, '1');
      } catch (e) {
        /* sin almacenamiento */
      }
    }
    this.samiDismiss.emit();
  }

  render() {
    if (this.closed) return <Host hidden></Host>;
    const def = statusDef(this.tone);
    const tone = def || this.tone === 'accent' ? resolveTone(this.tone) : 'info';
    const icon = this.icon === 'none' ? null : this.icon || (this.tone === 'neutral' ? 'bell' : statusIcon(this.tone)) || (tone === 'accent' ? 'sparkles' : 'info');
    const busy = !this.icon && statusBusy(this.tone);
    const urgent = statusUrgent(this.tone) || tone === 'warning';
    const toneName = def && tone !== 'neutral' ? statusLabel(this.tone) : null;
    return (
      <Host>
        <div class={{ 'sami-banner': true, [`sami-banner--${tone}`]: true, [`sami-banner--${this.variant}`]: true, 'is-centered': this.centered }} role={urgent ? 'alert' : 'status'} aria-busy={busy ? 'true' : null}>
          <div class="sami-banner__inner">
            {icon ? <sami-icon class={{ 'sami-banner__icon': true, 'sami-spin': busy }} name={icon} size={18}></sami-icon> : null}
            <div class="sami-banner__text">
              {toneName ? <span class="sami-visually-hidden">{toneName}: </span> : null}
              {this.heading ? <strong class="sami-banner__title">{this.heading}</strong> : null}
              {this.message ? <span>{this.message}</span> : <slot></slot>}
            </div>
            <span class="sami-banner__actions">
              <slot name="actions"></slot>
              {this.actionLabel ? (
                this.actionHref ? (
                  <a class="sami-banner__action" href={safeUrl(this.actionHref)}>
                    {this.actionLabel}
                    <sami-icon name="arrow-right" size={14}></sami-icon>
                  </a>
                ) : (
                  <button type="button" class="sami-banner__action" onClick={() => this.samiAction.emit()}>
                    {this.actionLabel}
                  </button>
                )
              ) : null}
            </span>
          </div>
          {this.dismissible ? <sami-close-button class="sami-banner__close" size="sm" inverse={this.variant === 'solid'} label={t('dismiss')} onClick={() => this.dismiss()}></sami-close-button> : null}
        </div>
      </Host>
    );
  }
}
