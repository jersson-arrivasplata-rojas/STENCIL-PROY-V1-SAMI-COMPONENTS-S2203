import { Component, Element, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Barra superior de una pantalla de app: botón atrás, título y acciones.
 * Respeta la muesca (`--sami-safe-top`) y usa el alto de barra del modo (56 px en
 * Android, 44 px en iOS). El botón atrás emite `samiBack` (cancelable); dentro de
 * `sami-nav-stack` vuelve a la pantalla anterior; si no, va a `back-href` o atrás en el historial.
 *
 * @slot start - Acciones a la izquierda (si no hay botón atrás).
 * @slot end - Acciones a la derecha.
 */
@Component({
  tag: 'sami-toolbar',
  styleUrl: 'toolbar.scss',
})
export class Toolbar {
  @Element() host: HTMLElement;

  /** Título de la pantalla. */
  @Prop() heading?: string;

  /** Nivel del título (1 por defecto: el título de la pantalla). */
  @Prop() headingLevel: 1 | 2 | 3 = 1;

  /** Muestra el botón atrás. */
  @Prop() back: boolean = false;

  /** Texto del botón atrás (nombre accesible y, en pantallas anchas, visible). */
  @Prop() backLabel?: string;

  /** Adónde lleva el botón atrás fuera de `sami-nav-stack`. */
  @Prop() backHref?: string;

  /** Fija la barra arriba al hacer scroll. */
  @Prop({ reflect: true }) sticky: boolean = true;

  /** Pulsar atrás. Cancelable: con `preventDefault()` no se navega. */
  @Event({ cancelable: true }) samiBack: EventEmitter<void>;

  private onBack = () => {
    const ev = this.samiBack.emit();
    if (ev.defaultPrevented) return;
    const href = this.backHref && safeUrl(this.backHref);
    if (href) window.location.href = href;
    else window.history.back();
  };

  render() {
    const Tag = `h${this.headingLevel || 1}` as any;
    const label = this.backLabel || t('back');
    return (
      <Host>
        <div class="sami-toolbar">
          <div class="sami-toolbar__start">
            {this.back ? (
              <button type="button" class="sami-toolbar__back" aria-label={label} onClick={this.onBack}>
                <sami-icon name="chevron-left" size={24}></sami-icon>
              </button>
            ) : null}
            <slot name="start"></slot>
          </div>
          {this.heading ? <Tag class="sami-toolbar__title">{this.heading}</Tag> : <span class="sami-toolbar__title"></span>}
          <div class="sami-toolbar__end">
            <slot name="end"></slot>
          </div>
        </div>
      </Host>
    );
  }
}
