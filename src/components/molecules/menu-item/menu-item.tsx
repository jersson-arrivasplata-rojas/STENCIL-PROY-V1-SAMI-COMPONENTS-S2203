import { Component, Element, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Ítem de menú dentro de <sami-popover>. Con `href` es un enlace; si no, un botón.
 * Variante rica (notificaciones, mensajes) con `description`, `meta`, `unread` y slot "start".
 *
 * @slot - Texto del ítem.
 * @slot start - Contenido inicial (p. ej. un <sami-avatar>), en lugar del icono.
 */
@Component({
  tag: 'sami-menu-item',
  styleUrl: 'menu-item.scss',
})
export class MenuItem {
  @Element() host: HTMLElement;

  /** Icono inicial. */
  @Prop() icon?: string;

  /** Convierte el ítem en enlace. */
  @Prop() href?: string;

  /** Destino del enlace. */
  @Prop() target?: string;

  /** danger para acciones destructivas. */
  @Prop() tone: 'default' | 'danger' = 'default';

  /** Deshabilitado (sigue siendo legible y anunciado). */
  @Prop() disabled: boolean = false;

  /** Valor que viaja en samiSelect. */
  @Prop() value?: string;

  /** Texto secundario a la derecha (atajo, contador). */
  @Prop() hint?: string;

  /** Segunda línea (notificaciones). */
  @Prop() description?: string;

  /** Metadato bajo la descripción (p. ej. "hace 12 minutos"). */
  @Prop() meta?: string;

  /** Marca de no leído (punto + texto accesible). */
  @Prop() unread: boolean = false;

  /** Se emite al activar el ítem. */
  @Event() samiSelect: EventEmitter<{ value?: string }>;

  private onClick = (ev: MouseEvent) => {
    if (this.disabled) {
      ev.preventDefault();
      return;
    }
    this.samiSelect.emit({ value: this.value });
  };

  render() {
    const rich = !!(this.description || this.meta);
    const content = [
      <slot name="start"></slot>,
      this.icon ? <sami-icon class="sami-menu-item__icon" name={this.icon} size={16}></sami-icon> : null,
      <span class="sami-menu-item__body">
        <span class="sami-menu-item__label">
          <slot></slot>
          {this.unread ? <span class="sami-visually-hidden"> ({t('unread')})</span> : null}
        </span>
        {this.description ? <span class="sami-menu-item__desc">{this.description}</span> : null}
        {this.meta ? <span class="sami-menu-item__meta">{this.meta}</span> : null}
      </span>,
      this.hint ? <span class="sami-menu-item__hint">{this.hint}</span> : null,
      this.unread ? <span class="sami-menu-item__unread" aria-hidden="true"></span> : null,
    ];
    // Dentro de un panel kind="dialog" los ítems son enlaces/botones normales y tabulables.
    const inMenu = !this.host.closest('sami-popover[kind="dialog"]');
    const role = inMenu ? 'menuitem' : undefined;
    const tabIndex = inMenu ? -1 : 0;
    const cls = {
      'sami-menu-item': true,
      'sami-popover__focusable': !inMenu,
      'sami-menu-item--danger': this.tone === 'danger',
      'sami-menu-item--rich': rich,
    };
    return (
      <Host role={inMenu ? 'none' : undefined}>
        {this.href && !this.disabled ? (
          <a class={cls} role={role} tabIndex={tabIndex} href={this.href} target={this.target} onClick={this.onClick}>
            {content}
          </a>
        ) : (
          <button class={cls} role={role} type="button" tabIndex={tabIndex} aria-disabled={this.disabled ? 'true' : undefined} onClick={this.onClick}>
            {content}
          </button>
        )}
      </Host>
    );
  }
}
