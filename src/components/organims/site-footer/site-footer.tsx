import { Component, Element, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { relFor, safeUrl } from '../../../utils/sanitize';
import { hostChildren } from '../../../utils/slots';

export interface FooterLink {
  label: string;
  href: string;
  /** Icono (nombre de sami-icon). En `social` es obligatorio verlo: usa iconos genéricos o regístralos con registerIcons. */
  icon?: string;
  /** Abre en otra pestaña (añade rel="noopener noreferrer"). */
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

/**
 * Pie de un sitio web: marca y descripción, columnas de enlaces, redes y
 * contacto, enlaces legales y copyright. Colores en tokens propios
 * (--sami-footer-bg, -ink, -muted, -line, -link-hover) para que el pie pueda
 * ser oscuro aunque la página sea clara.
 *
 * @slot - Contenido junto a la marca (boletín, horario, dirección).
 * @slot brand - Marca propia (sustituye a `brand`/`logo`).
 */
@Component({
  tag: 'sami-site-footer',
  styleUrl: 'site-footer.scss',
})
export class SiteFooter {
  @Element() host: HTMLElement;

  /** Nombre de la marca. */
  @Prop() brand: string = '';

  /** Logo (URL); decorativo, el nombre va en `brand`. */
  @Prop() logo?: string;

  /** Destino del enlace de la marca. */
  @Prop() brandHref: string = '/';

  /** Texto bajo la marca. */
  @Prop() description?: string;

  /** Columnas: array o JSON `[{ "heading": "Servicios", "links": [{ "label": "…", "href": "…" }] }]`. */
  @Prop() columns: string | FooterColumn[] = [];

  /** Redes y canales: array o JSON `[{ "label": "Correo", "href": "mailto:…", "icon": "mail" }]`. */
  @Prop() social: string | FooterLink[] = [];

  /** Enlaces legales (privacidad, términos, libro de reclamaciones). */
  @Prop() legal: string | FooterLink[] = [];

  /** Texto de derechos. Por defecto «© {año} {brand}». */
  @Prop() copyright?: string;

  /** Aspecto: `inverse` (fondo oscuro de --sami-footer-bg) o `surface` (como la página). */
  @Prop({ reflect: true }) variant: 'inverse' | 'surface' = 'inverse';

  private hasBrand = false;

  componentWillLoad() {
    this.hasBrand = hostChildren(this.host).some(c => c.getAttribute('slot') === 'brand');
  }

  private link(l: FooterLink, cls: string, iconOnly = false) {
    const target = l.external ? '_blank' : undefined;
    return (
      <a class={cls} href={safeUrl(l.href)} target={target} rel={relFor(target)} aria-label={iconOnly ? l.label : undefined} title={iconOnly ? l.label : undefined}>
        {l.icon ? <sami-icon name={l.icon} size={iconOnly ? 18 : 16}></sami-icon> : null}
        {iconOnly ? null : <span>{l.label}</span>}
      </a>
    );
  }

  render() {
    const cols = parseJson<FooterColumn[]>(this.columns, []);
    const social = parseJson<FooterLink[]>(this.social, []);
    const legal = parseJson<FooterLink[]>(this.legal, []);
    const logo = safeUrl(this.logo, { images: true });
    const copy = this.copyright || `© ${new Date().getFullYear()} ${this.brand}`.trim();
    return (
      <Host>
        <footer class={{ 'sami-sfoot': true, [`sami-sfoot--${this.variant}`]: true }}>
          <div class="sami-sfoot__inner">
            <div class="sami-sfoot__top">
              <div class="sami-sfoot__brandcol">
                {this.hasBrand ? (
                  <slot name="brand"></slot>
                ) : this.brand || logo ? (
                  <a class="sami-sfoot__brand" href={safeUrl(this.brandHref)}>
                    {logo ? <img src={logo} alt="" /> : null}
                    <span>{this.brand}</span>
                  </a>
                ) : null}
                {this.description ? <p class="sami-sfoot__desc">{this.description}</p> : null}
                <slot></slot>
                {social.length ? (
                  <ul class="sami-sfoot__social" aria-label={t('footerSocial')}>
                    {social.map(l => (
                      <li>{this.link(l, 'sami-sfoot__sicon', !!l.icon)}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {cols.length ? (
                <nav class="sami-sfoot__cols" aria-label={t('footerNav')}>
                  {cols.map(c => (
                    <div class="sami-sfoot__col">
                      <p class="sami-sfoot__head">{c.heading}</p>
                      <ul class="sami-sfoot__links">
                        {(c.links || []).map(l => (
                          <li>{this.link(l, 'sami-sfoot__link')}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>
              ) : null}
            </div>
            <div class="sami-sfoot__bottom">
              <p class="sami-sfoot__copy">{copy}</p>
              {legal.length ? (
                <ul class="sami-sfoot__legal" aria-label={t('footerLegal')}>
                  {legal.map(l => (
                    <li>{this.link(l, 'sami-sfoot__link')}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </footer>
      </Host>
    );
  }
}
