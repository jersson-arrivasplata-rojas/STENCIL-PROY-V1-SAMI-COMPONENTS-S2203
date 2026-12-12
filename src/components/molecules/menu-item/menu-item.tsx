import { Component, Element, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { relFor, safeUrl } from '../../../utils/sanitize';

/**
 * Ítem de menú dentro de <sami-popover>. Con `href` es un enlace; si no, un botón.
 * Variante rica (notificaciones, mensajes) con `description`, `meta`, `unread` y slot "start".
 * Con `type="checkbox"` o `type="radio"` es una opción marcable (menuitemcheckbox / menuitemradio):
 * las casillas no cierran el menú; las opciones radio se excluyen entre hermanas del mismo `group`.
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

  /** item: acción normal. checkbox/radio: opción marcable con su estado anunciado. */
  @Prop({ reflect: true }) type: 'item' | 'checkbox' | 'radio' = 'item';

  /** Estado de una opción checkbox/radio. */
  @Prop({ mutable: true, reflect: true }) checked: boolean = false;

  /** Nombre del grupo de opciones radio (por defecto, las hermanas radio del mismo contenedor). */
  @Prop() group?: string;

  /** Marca el enlace de la página actual (aria-current="page"). */
  @Prop() current: boolean = false;

  /** Se emite al activar el ítem. En opciones marcables incluye el nuevo `checked`. */
  @Event() samiSelect: EventEmitter<{ value?: string; checked?: boolean; type?: 'item' | 'checkbox' | 'radio' }>;

  private onClick = (ev: MouseEvent) => {
    if (this.disabled) {
      ev.preventDefault();
      return;
    }
    if (this.type === 'checkbox') {
      this.checked = !this.checked;
    } else if (this.type === 'radio') {
      this.radioSiblings().forEach(el => {
        if (el !== this.host) (el as any).checked = false;
      });
      this.checked = true;
    }
    this.samiSelect.emit(this.type === 'item' ? { value: this.value } : { value: this.value, checked: this.checked, type: this.type });
  };

  private radioSiblings(): HTMLElement[] {
    const parent = this.host.parentElement;
    if (!parent) return [];
    return Array.from(parent.querySelectorAll<HTMLElement>('sami-menu-item[type="radio"]')).filter(
      el => el.parentElement === parent && (el.getAttribute('group') || '') === (this.group || ''),
    );
  }

  render() {
    const rich = !!(this.description || this.meta);
    const checkable = this.type === 'checkbox' || this.type === 'radio';
    const content = [
      checkable ? (
        <span class={{ 'sami-menu-item__check': true, 'sami-menu-item__check--radio': this.type === 'radio' }} aria-hidden="true">
          {this.checked ? this.type === 'radio' ? <span class="sami-menu-item__dot"></span> : <sami-icon name="check" size={14}></sami-icon> : null}
        </span>
      ) : null,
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
    const role = inMenu ? (this.type === 'checkbox' ? 'menuitemcheckbox' : this.type === 'radio' ? 'menuitemradio' : 'menuitem') : undefined;
    const ariaChecked = checkable ? (this.checked ? 'true' : 'false') : undefined;
    const tabIndex = inMenu ? -1 : 0;
    const cls = {
      'sami-menu-item': true,
      'sami-popover__focusable': !inMenu,
      'sami-menu-item--danger': this.tone === 'danger',
      'sami-menu-item--rich': rich,
      'is-current': this.current,
    };
    return (
      <Host role={inMenu ? 'none' : undefined}>
        {this.href && !this.disabled ? (
          <a class={cls} role={role} tabIndex={tabIndex} href={safeUrl(this.href)} target={this.target} rel={relFor(this.target)} aria-current={this.current ? 'page' : undefined} onClick={this.onClick}>
            {content}
          </a>
        ) : (
          <button
            class={cls}
            role={role}
            type="button"
            tabIndex={tabIndex}
            aria-checked={ariaChecked}
            aria-pressed={!inMenu && checkable ? ariaChecked : undefined}
            aria-disabled={this.disabled ? 'true' : undefined}
            onClick={this.onClick}
          >
            {content}
          </button>
        )}
      </Host>
    );
  }
}
