import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface BottomNavItem {
  label: string;
  icon: string;
  href: string;
  /** Recuento (p. ej. mensajes sin leer). */
  badge?: number;
}

/**
 * Barra de navegación inferior para móvil (3–5 destinos principales).
 * Fija al pie, respeta la zona segura del iPhone y marca la página actual con
 * aria-current. Por defecto solo se ve por debajo de `breakpoint`.
 */
@Component({
  tag: 'sami-bottom-nav',
  styleUrl: 'bottom-nav.scss',
})
export class BottomNav {
  /** Destinos: array o JSON `[{ "label": "Inicio", "icon": "home", "href": "#/" }]`. */
  @Prop() items: string | BottomNavItem[] = [];

  /** href del destino actual. */
  @Prop({ mutable: true }) active?: string;

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Visible siempre (no solo en móvil). */
  @Prop({ reflect: true }) always: boolean = false;

  /** Al pulsar un destino; detalle: el destino. Cancelable para routers propios. */
  @Event({ cancelable: true }) samiNavigate: EventEmitter<BottomNavItem>;

  render() {
    const items = parseJson<BottomNavItem[]>(this.items, []);
    return (
      <Host>
        <nav class="sami-bottom-nav" aria-label={this.label || t('mainNav')}>
          <ul class="sami-bottom-nav__list">
            {items.map(it => {
              const current = it.href === this.active;
              return (
                <li>
                  <a
                    class={{ 'sami-bottom-nav__item': true, 'is-active': current }}
                    href={safeUrl(it.href)}
                    aria-current={current ? 'page' : undefined}
                    onClick={(ev: MouseEvent) => {
                      const e = this.samiNavigate.emit(it);
                      if (e.defaultPrevented) ev.preventDefault();
                      else this.active = it.href;
                    }}
                  >
                    <span class="sami-bottom-nav__icon">
                      <sami-icon name={it.icon} size={22}></sami-icon>
                      {it.badge ? (
                        <span class="sami-bottom-nav__badge" aria-hidden="true">
                          {it.badge > 99 ? '99+' : it.badge}
                        </span>
                      ) : null}
                    </span>
                    <span class="sami-bottom-nav__label">
                      {it.label}
                      {it.badge ? <span class="sami-visually-hidden"> ({it.badge})</span> : null}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </Host>
    );
  }
}
