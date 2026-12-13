import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { resolveTone, statusBusy, statusDef, statusIcon, statusLabel, statusUrgent, ToneOrStatus } from '../../../utils/status';

type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral' | 'critical' | 'discovery' | 'accent';

/**
 * Aviso en línea sobre el estado de la página o de una sección.
 * El color nunca va solo: lleva icono y, para lectores de pantalla, el nombre del tono.
 * `tone` acepta los tonos base y cualquier estado de `utils/status` (`failed`,
 * `maintenance`, `forbidden`, `experimental`…), con su icono y su nombre.
 * `danger`, `critical`, `failed` y `forbidden` se anuncian de inmediato
 * (role="alert"); el resto, de forma educada (role="status").
 * Para confirmaciones pasajeras de una acción, usa toast().
 *
 * @slot - Texto del aviso.
 * @slot actions - Botones de acción (p. ej. "Reintentar").
 */
@Component({
  tag: 'sami-alert',
  styleUrl: 'alert.scss',
})
export class Alert {
  /** Tono semántico o estado (`critical`, `processing`, `offline`, `deprecated`, `expired`…). */
  @Prop({ reflect: true }) tone: AlertTone | ToneOrStatus = 'info';

  /** Estilo: fondo suave (por defecto), solo borde, o relleno sólido para avisos críticos de página. */
  @Prop({ reflect: true }) variant: 'soft' | 'outline' | 'solid' = 'soft';

  /** Título en negrita. */
  @Prop() heading?: string;

  /** Muestra un botón para descartar el aviso. */
  @Prop() dismissible: boolean = false;

  /** Icono propio (por defecto, el del tono). `none` lo oculta. */
  @Prop() icon?: string;

  /** Se emite al descartar el aviso. */
  @Event() samiDismiss: EventEmitter<void>;

  @State() dismissed = false;

  render() {
    if (this.dismissed) return <Host hidden></Host>;
    const def = statusDef(this.tone);
    const tone = def || this.tone === 'accent' ? resolveTone(this.tone) : 'info';
    const icon = this.icon === 'none' ? null : this.icon || statusIcon(this.tone) || (tone === 'accent' ? 'sparkles' : 'info');
    const busy = !this.icon && statusBusy(this.tone);
    const toneName = def && tone !== 'neutral' ? statusLabel(this.tone) : null;
    return (
      <Host>
        <div class={`sami-alert sami-alert--${tone} sami-alert--${this.variant}`} role={statusUrgent(this.tone) ? 'alert' : 'status'} aria-busy={busy ? 'true' : null}>
          {icon ? <sami-icon class={{ 'sami-alert__icon': true, 'sami-spin': busy }} name={icon} size={18}></sami-icon> : null}
          <div class="sami-alert__body">
            {toneName ? <span class="sami-visually-hidden">{toneName}: </span> : null}
            {this.heading ? <p class="sami-alert__title">{this.heading}</p> : null}
            <div class="sami-alert__text">
              <slot></slot>
            </div>
            <div class="sami-alert__actions">
              <slot name="actions"></slot>
            </div>
          </div>
          {this.dismissible ? (
            <sami-button
              class="sami-alert__close"
              variant="ghost"
              size="sm"
              iconOnly
              icon="x"
              label={t('dismiss')}
              onClick={() => {
                this.dismissed = true;
                this.samiDismiss.emit();
              }}
            ></sami-button>
          ) : null}
        </div>
      </Host>
    );
  }
}
