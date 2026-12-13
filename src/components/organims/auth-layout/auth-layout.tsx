import { Component, Element, h, Host, Prop } from '@stencil/core';
import { resolveTone, statusDef, statusIcon, ToneOrStatus } from '../../../utils/status';
import { hostChildren } from '../../../utils/slots';

/**
 * Pantalla de acceso: inicio de sesión, registro, recuperación, verificación,
 * bloqueo o estados de cuenta. Centra el formulario en una tarjeta (`card`) o
 * lo pone junto a un panel de marca (`split`), que se oculta en anchos estrechos.
 * Se adapta al ancho de su contenedor, no solo al de la ventana.
 *
 * @slot - Formulario y acciones.
 * @slot logo - Logotipo propio (si no, se dibuja uno con las iniciales de `brand`).
 * @slot aside - Contenido del panel de marca (`variant="split"`): cita, ventajas…
 * @slot footer - Bajo la tarjeta: enlaces legales, idioma, ayuda.
 */
@Component({
  tag: 'sami-auth-layout',
  styleUrl: 'auth-layout.scss',
})
export class AuthLayout {
  @Element() el!: HTMLElement;

  /** card: tarjeta centrada. split: panel de marca a la izquierda y formulario a la derecha. */
  @Prop({ reflect: true }) variant: 'card' | 'split' = 'card';

  /** Nombre del producto (panel de marca y logotipo por defecto). */
  @Prop() brand?: string;

  /** Titular de la pantalla («Te damos la bienvenida»). */
  @Prop() heading!: string;

  /** Texto bajo el titular. */
  @Prop() description?: string;

  /** Icono de estado en lugar del logotipo (p. ej. `mail`, `lock`, `alert-triangle`). */
  @Prop() icon?: string;

  /**
   * Tono del icono de estado, o un estado de `utils/status`: con `expired`,
   * `unauthorized`, `forbidden`, `secure`, `maintenance`… pone también su icono
   * si no das uno.
   */
  @Prop() tone: 'accent' | 'success' | 'warning' | 'danger' | ToneOrStatus = 'accent';

  /** Nivel del titular (1 en una página propia; 2 si va dentro de otra). */
  @Prop() headingLevel: 1 | 2 | 3 = 1;

  private hasLogo = false;
  private hasAside = false;
  private hasFooter = false;

  componentWillLoad() {
    const kids = hostChildren(this.el);
    this.hasLogo = kids.some(k => k.getAttribute('slot') === 'logo');
    this.hasAside = kids.some(k => k.getAttribute('slot') === 'aside');
    this.hasFooter = kids.some(k => k.getAttribute('slot') === 'footer');
  }

  private initials() {
    return (this.brand || '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('');
  }

  private initialsMark() {
    return (
      <span class="sami-auth__mark" aria-hidden="true">
        {this.initials()}
      </span>
    );
  }

  render() {
    const def = statusDef(this.tone);
    const statusIconName = this.icon || (def && def.category !== 'severity' ? statusIcon(this.tone) : undefined);
    const Heading = `h${this.headingLevel}`;
    const split = this.variant === 'split';
    return (
      <Host>
        <div class={{ 'sami-auth': true, [`sami-auth--${this.variant}`]: true, 'sami-auth--has-aside': split && this.hasAside }}>
          <div class="sami-auth__aside" hidden={!split}>
            {/* Estructura fija: los <slot> nunca cambian de sitio al alternar la variante */}
            <div class="sami-auth__brand" hidden={!(split && this.brand)}>
              {this.hasLogo ? null : this.initialsMark()}
              <span>{this.brand}</span>
            </div>
            <div class="sami-auth__aside-body">
              <slot name="aside"></slot>
            </div>
          </div>
          <div class="sami-auth__main">
            <div class="sami-auth__card">
              <div class="sami-auth__head">
                {statusIconName ? (
                  <span class={`sami-auth__icon sami-auth__icon--${resolveTone(this.tone, 'accent')}`} aria-hidden="true">
                    <sami-icon name={statusIconName} size={26}></sami-icon>
                  </span>
                ) : null}
                <span class="sami-auth__logo" hidden={!this.hasLogo || !!statusIconName}>
                  <slot name="logo"></slot>
                </span>
                {!this.icon && !this.hasLogo && !split && this.brand ? this.initialsMark() : null}
                <Heading class="sami-auth__title">{this.heading}</Heading>
                {this.description ? <p class="sami-auth__desc">{this.description}</p> : null}
              </div>
              <div class="sami-auth__body">
                <slot></slot>
              </div>
            </div>
            <div class="sami-auth__foot" hidden={!this.hasFooter}>
              <slot name="footer"></slot>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
