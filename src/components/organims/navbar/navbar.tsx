import { Component, Element, h, Host, Prop, State } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';
import { hostChildren } from '../../../utils/slots';
import type { CategoryMenuItem } from '../category-menu/category-menu';

export interface NavbarLink {
  label: string;
  href?: string;
  /** Página actual. */
  current?: boolean;
  /** Submenú. Con `group` o `mega` se muestra como megamenú en columnas. */
  children?: NavbarSublink[];
  /** Fuerza el megamenú (panel ancho en columnas) aunque no haya grupos. */
  mega?: boolean;
}

export interface NavbarSublink {
  label: string;
  href: string;
  description?: string;
  icon?: string;
  /** Columna del megamenú (encabezado). Los enlaces con el mismo grupo van juntos. */
  group?: string;
  /** Miniatura (URL) a la izquierda del enlace en el megamenú; decorativa. */
  image?: string;
}

function groupsOf(children: NavbarSublink[]): Array<{ name: string; links: NavbarSublink[] }> {
  const out: Array<{ name: string; links: NavbarSublink[] }> = [];
  children.forEach(c => {
    const name = c.group || '';
    let g = out.filter(x => x.name === name)[0];
    if (!g) {
      g = { name, links: [] };
      out.push(g);
    }
    g.links.push(c);
  });
  return out;
}

/**
 * Barra de navegación para sitios y portales (para la app con rail lateral
 * usa sami-app-shell + sami-topbar). Marca, enlaces con submenús y acciones;
 * por debajo de `expand` los enlaces pasan a un panel lateral con su botón.
 *
 * Para tiendas: `categories` añade el botón «Categorías» con su panel (sami-category-menu),
 * el slot `search` deja un buscador junto a la marca y `layout="stacked"` pasa los enlaces
 * a una segunda fila. En pantallas estrechas el buscador baja a su propia fila y los botones
 * de `actions` con icono muestran solo el icono.
 *
 * @slot actions - Botones a la derecha (iniciar sesión, CTA). Se ven siempre.
 * @slot brand - Marca propia (sustituye a `brand`/`logo`).
 * @slot search - Buscador entre la marca y las acciones (ocupa el espacio libre).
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

  /** Categorías de la tienda: añade el botón «Categorías» antes de la marca (ver sami-category-menu). */
  @Prop() categories?: string | CategoryMenuItem[];

  /** Texto del botón de categorías. */
  @Prop() categoriesLabel?: string;

  /** `inline`: marca, enlaces y acciones en una fila. `stacked`: los enlaces van en una segunda fila. */
  @Prop({ reflect: true }) layout: 'inline' | 'stacked' = 'inline';

  @State() menuOpen = false;

  private list(): NavbarLink[] {
    return parseJson<NavbarLink[]>(this.items, []);
  }

  private isMega(it: NavbarLink): boolean {
    return !!it.mega || (it.children || []).some(c => !!c.group);
  }

  /** Ancho del megamenú según el número de columnas (máx. 4), sin salirse de la ventana. */
  private megaWidth(it: NavbarLink): string {
    const cols = Math.min(4, Math.max(1, groupsOf(it.children || []).length));
    const w = it.mega && cols === 1 ? 560 : cols * 240 + 32;
    return `min(${w}px, calc(100vw - 16px))`;
  }

  private hasBrandSlot = false;
  private hasSearchSlot = false;

  componentWillLoad() {
    const kids = hostChildren(this.host);
    this.hasBrandSlot = kids.some(c => c.getAttribute('slot') === 'brand');
    this.hasSearchSlot = kids.some(c => c.getAttribute('slot') === 'search');
  }

  private cats(): CategoryMenuItem[] {
    return parseJson<CategoryMenuItem[]>(this.categories || [], []);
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
    const cats = this.cats();
    const nav = (
      <nav class="sami-navbar__nav" aria-label={label}>
        <ul class="sami-navbar__links">
          {items.map(it =>
            it.children && it.children.length && this.isMega(it) ? (
              <li>
                <sami-popover placement="bottom-start" kind="dialog" width={this.megaWidth(it)} label={it.label}>
                  <button slot="trigger" type="button" class={{ 'sami-navbar__link': true, 'is-current': !!it.current }}>
                    <span>{it.label}</span>
                    <sami-icon name="chevron-down" size={14}></sami-icon>
                  </button>
                  <div class={{ 'sami-navbar__mega': true, 'sami-navbar__mega--single': groupsOf(it.children).length === 1 }}>
                    {groupsOf(it.children).map(g => (
                      <div class="sami-navbar__mcol">
                        {g.name ? <p class="sami-navbar__mhead">{g.name}</p> : null}
                        <ul class="sami-navbar__mlist">
                          {g.links.map(c => (
                            <li>
                              <a class="sami-navbar__mlink" href={safeUrl(c.href)}>
                                {c.image ? (
                                  <img class="sami-navbar__mimg" src={safeUrl(c.image, { images: true })} alt="" loading="lazy" />
                                ) : c.icon ? (
                                  <span class="sami-navbar__micon">
                                    <sami-icon name={c.icon} size={18}></sami-icon>
                                  </span>
                                ) : null}
                                <span class="sami-navbar__mtext">
                                  <span class="sami-navbar__mlabel">{c.label}</span>
                                  {c.description ? <span class="sami-navbar__mdesc">{c.description}</span> : null}
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </sami-popover>
              </li>
            ) : it.children && it.children.length ? (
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
    );
    return (
      <Host>
        <header
          class={{
            'sami-navbar': true,
            [`sami-navbar--expand-${this.expand}`]: true,
            [`sami-navbar--${this.variant}`]: true,
            'sami-navbar--translucent': this.translucent,
            'sami-navbar--search': this.hasSearchSlot,
            'sami-navbar--stacked': this.layout === 'stacked',
          }}
        >
          <div class="sami-navbar__inner">
            {cats.length ? <sami-category-menu class="sami-navbar__categories" items={cats} label={this.categoriesLabel} anchor=".sami-navbar"></sami-category-menu> : null}
            {this.renderBrand()}
            {this.hasSearchSlot ? (
              <div class="sami-navbar__search">
                <slot name="search"></slot>
              </div>
            ) : null}
            {this.layout === 'stacked' ? null : nav}
            <div class="sami-navbar__actions">
              <slot name="actions"></slot>
            </div>
            {this.expand !== 'always' && items.length ? (
              <button type="button" class="sami-navbar__toggler" aria-expanded={this.menuOpen ? 'true' : 'false'} aria-label={t('toggleMenu')} onClick={() => (this.menuOpen = true)}>
                <sami-icon name="menu" size={20}></sami-icon>
              </button>
            ) : null}
          </div>
          {this.layout === 'stacked' && items.length ? (
            <div class="sami-navbar__row2">
              <div class="sami-navbar__inner sami-navbar__inner--row2">{nav}</div>
            </div>
          ) : null}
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
                    {it.children && it.children.length
                      ? groupsOf(it.children).map(g => [
                          g.name ? <span class="sami-navbar__pghead">{g.name}</span> : null,
                          <ul class="sami-navbar__psub">
                            {g.links.map(c => (
                              <li>
                                <a class="sami-navbar__plink" href={safeUrl(c.href)} onClick={() => (this.menuOpen = false)}>
                                  {c.label}
                                </a>
                              </li>
                            ))}
                          </ul>,
                        ])
                      : null}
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
