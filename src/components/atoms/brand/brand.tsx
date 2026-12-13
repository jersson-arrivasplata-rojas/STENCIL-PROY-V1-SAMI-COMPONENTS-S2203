import { Component, Element, h, Host, Prop } from '@stencil/core';
import { initials } from '../../../utils/format';
import { safeUrl } from '../../../utils/sanitize';
import { hostChildren } from '../../../utils/slots';

/**
 * Marca de la aplicación: logotipo, nombre y una segunda línea (espacio de
 * trabajo, plan). Va en la barra lateral de `sami-app-shell`, en `.sami-sidebar`
 * o en cualquier cabecera; dentro de la barra lateral toma sus colores.
 *
 * @slot logo - Logotipo (SVG o imagen de unos 32 px). Sin él se dibujan las iniciales.
 */
@Component({
  tag: 'sami-brand',
  styleUrl: 'brand.scss',
})
export class Brand {
  @Element() el!: HTMLElement;

  /** Nombre de la aplicación o la empresa. */
  @Prop() name!: string;

  /** Segunda línea: espacio de trabajo, plan, entorno… */
  @Prop() description?: string;

  /** Enlace (normalmente a la página de inicio). */
  @Prop() href?: string;

  /** Nombre accesible del enlace, si debe decir algo más que el nombre (p. ej. «SAMI Suite, inicio»). */
  @Prop() label?: string;

  /** En fila (logo y nombre al lado) o apilada (logo encima, centrada: presentación de marca, acceso, splash). */
  @Prop({ reflect: true }) layout: 'row' | 'stacked' = 'row';

  private hasLogo = false;

  componentWillLoad() {
    this.hasLogo = hostChildren(this.el).some(k => k.getAttribute('slot') === 'logo');
  }

  render() {
    return (
      <Host>
        <a class={{ 'sami-brand': true, 'is-link': !!this.href }} href={safeUrl(this.href)} aria-label={this.label}>
          <span class="sami-brand__logo">
            {this.hasLogo ? (
              <slot name="logo"></slot>
            ) : (
              <span class="sami-brand__mark" aria-hidden="true">
                {initials(this.name)}
              </span>
            )}
          </span>
          <span class="sami-brand__text">
            <span class="sami-brand__name">{this.name}</span>
            {this.description ? <span class="sami-brand__desc">{this.description}</span> : null}
          </span>
        </a>
      </Host>
    );
  }
}
