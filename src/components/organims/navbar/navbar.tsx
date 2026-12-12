import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface NavbarLink {
  label: string;
  href?: string;
  /** Página actual. */
  current?: boolean;
  /** Submenú. */
  children?: Array<{ label: string; href: string; description?: string; icon?: string }>;
}

/**
 * Barra de navegación para sitios y portales (para la app con rail lateral
 * usa sami-app-shell + sami-topbar). Marca, enlaces con submenús y acciones;
 * por debajo de `expand` los enlaces pasan a un panel lateral con su botón.
 *
 * @slot actions - Botones a la derecha (iniciar sesión, CTA). Se ven siempre.
 * @slot brand - Marca propia (sustituye a `brand`/`logo`).
 */
@Component({
  tag: 'sami-navbar',
  styleUrl: 'navbar.scss',
})
export class Navbar {
  @Element() host: HTMLElement;

  /** Nombre de la marca (también nombre accesible del enlace de inicio). */
  @Prop() brand: string = '';

  /** Destino del enlace de la marca. */
  @Prop() brandHref: string = '/';

  /** Logo (URL de imagen); decorativo, el nombre va en `brand`. */
  @Prop() logo?: string;

  /** Enlaces: array o JSON. */
  @Prop() items: string | NavbarLink[] = [];

  /** Desde qué ancho se ven los enlaces en la barra (por debajo, menú en panel). */
  @Prop() expand: 'sm' | 'md' | 'lg' | 'always' = 'md';

  /** Queda fija arriba al desplazar. */
  @Prop({ reflect: true }) sticky: boolean = false;

  /** Fondo translúcido con desenfoque (sobre portadas con imagen). */
  @Prop() translucent: boolean = false;

  /** Superficie normal o invertida (oscura). */
  @Prop() variant: 'surface' | 'inverse' = 'surface';

  /** Nombre accesible del `nav`. */
  @Prop() label?: string;

  @State() menuOpen = false;

  private list(): NavbarLink[] {
    return parseJson<NavbarLink[]>(this.items, []);
  }

  private hasBrandSlot = false;

  componentWillLoad() {
    this.hasBrandSlot = Array.from(this.host.children).some(c => c.getAttribute('slot') === 'brand');
  }

  private renderBrand() {
    if (this.hasBrandSlot) return <slot name="brand"></slot>;
    return (
      <a class="sami-navbar__brand" href={safeUrl(this.brandHref)}>
        {this.logo ? <img class="sami-navbar__logo" src={this.logo} alt="" /> : null}
        <span>{this.brand}</span>
      </a>
    );
  }

  render() {
    const items = this.list();
    const label = this.label || t('mainNav');
    return (
      <Host>
        <header
          class={{
            'sami-navbar': true,
            [`sami-navbar--expand-${this.expand}`]: true,
            [`sami-navbar--${this.variant}`]: true,
            'sami-navbar--translucent': this.translucent,
          }}
        >
          <div class="sami-navbar__inner">
            {this.renderBrand()}
            <nav class="sami-navbar__nav" aria-label={label}>
              <ul class="sami-navbar__links">
                {items.map(it =>
                  it.children && it.children.length ? (
                    <li>
                      <sami-popover placement="bottom-start" width="280px" label={it.label}>
                        <button slot="trigger" type="button" class={{ 'sami-navbar__link': true, 'is-current': !!it.current }} aria-haspopup="menu">
                          <span>{it.label}</span>
                          <sami-icon name="chevron-down" size={14}></sami-icon>
                        </button>
                        {it.children.map(c => (
                          <sami-menu-item href={safeUrl(c.href)} icon={c.icon} description={c.description}>
                            {c.label}
                          </sami-menu-item>
                        ))}
                      </sami-popover>
                    </li>
                  ) : (
                    <li>
                      <a class={{ 'sami-navbar__link': true, 'is-current': !!it.current }} href={safeUrl(it.href)} aria-current={it.current ? 'page' : undefined}>
                        {it.label}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </nav>
            <div class="sami-navbar__actions">
              <slot name="actions"></slot>
            </div>
            {this.expand !== 'always' && items.length ? (
              <button type="button" class="sami-navbar__toggler" aria-expanded={this.menuOpen ? 'true' : 'false'} aria-label={t('toggleMenu')} onClick={() => (this.menuOpen = true)}>
                <sami-icon name="menu" size={20}></sami-icon>
              </button>
            ) : null}
          </div>
        </header>
        {this.expand !== 'always' && items.length ? (
          <sami-drawer heading={this.brand || label} side="right" size="sm" open={this.menuOpen} onSamiClose={() => (this.menuOpen = false)}>
            <nav aria-label={label}>
              <ul class="sami-navbar__panel">
                {items.map(it => (
                  <li>
                    {it.href ? (
                      <a class={{ 'sami-navbar__plink': true, 'is-current': !!it.current }} href={safeUrl(it.href)} aria-current={it.current ? 'page' : undefined} onClick={() => (this.menuOpen = false)}>
                        {it.label}
                      </a>
                    ) : (
                      <span class="sami-navbar__pgroup">{it.label}</span>
                    )}
                    {it.children && it.children.length ? (
                      <ul class="sami-navbar__psub">
                        {it.children.map(c => (
                          <li>
                            <a class="sami-navbar__plink" href={safeUrl(c.href)} onClick={() => (this.menuOpen = false)}>
                              {c.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>
            </nav>
          </sami-drawer>
        ) : null}
      </Host>
    );
  }
}
