import { Component, Element, h, Host, Listen, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface FabAction {
  label: string;
  icon: string;
  href?: string;
  /** Abre el enlace en otra pestaña. */
  external?: boolean;
  tone?: 'accent' | 'success' | 'neutral';
}

/**
 * Botón flotante en una esquina: contacto directo (WhatsApp, llamada), menú
 * de acciones que se despliega hacia arriba, o «Volver arriba»
 * (`kind="top"`, aparece tras desplazar la página). Esc cierra el menú y
 * devuelve el foco. Respeta la barra inferior de móvil y las zonas seguras.
 * Con `heading` el menú es una tarjeta con cabecera («Norte Labs · Responde
 * en minutos») y las acciones en filas, como un panel de contacto.
 */
@Component({
  tag: 'sami-fab',
  styleUrl: 'fab.scss',
})
export class Fab {
  @Element() el: HTMLElement;

  /** `link` (un enlace), `menu` (acciones) o `top` (volver arriba). */
  @Prop({ reflect: true }) kind: 'link' | 'menu' | 'top' = 'link';

  /** Texto (nombre accesible; visible con `extended`). */
  @Prop() label?: string;

  /** Icono. */
  @Prop() icon: string = 'message-square';

  /** Enlace (con `kind="link"`). */
  @Prop() href?: string;

  /** Abre el enlace en otra pestaña. */
  @Prop() external: boolean = false;

  /** Acciones (con `kind="menu"`; array o JSON). */
  @Prop() actions: string | FabAction[] = [];

  /** Título del panel del menú (con `kind="menu"`): lo convierte en tarjeta de contacto. */
  @Prop() heading?: string;

  /** Texto bajo el título del panel (horario, tiempo de respuesta). */
  @Prop() description?: string;

  /** Muestra el texto junto al icono. */
  @Prop({ reflect: true }) extended: boolean = false;

  /** Esquina. */
  @Prop({ reflect: true }) position: 'bottom-right' | 'bottom-left' = 'bottom-right';

  /** Color. */
  @Prop({ reflect: true }) tone: 'accent' | 'success' | 'neutral' = 'accent';

  /** Desplazamiento (px) a partir del cual aparece «Volver arriba». */
  @Prop() threshold: number = 480;

  @State() open = false;
  @State() visible = true;

  private id = uniqueId('sami-fab');

  connectedCallback() {
    if (this.kind === 'top') this.onScroll();
  }

  @Listen('scroll', { target: 'window', passive: true })
  onScroll() {
    if (this.kind === 'top') this.visible = window.scrollY > this.threshold;
  }

  @Listen('keydown', { target: 'document' })
  onKey(ev: KeyboardEvent) {
    if (ev.key === 'Escape' && this.open) {
      this.open = false;
      (this.el.querySelector('.sami-fab__main') as HTMLElement)?.focus();
    }
  }

  @Listen('click', { target: 'document' })
  onDoc(ev: MouseEvent) {
    if (this.open && !this.el.contains(ev.target as Node)) this.open = false;
  }

  private renderActions(actions: FabAction[], cls: string) {
    return (
      <ul class={cls}>
        {actions.map(a => (
          <li>
            <a class={`sami-fab__item is-${a.tone || 'neutral'}`} href={safeUrl(a.href)} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined} onClick={() => (this.open = false)}>
              <span class="sami-fab__itext">{a.label}</span>
              <span class="sami-fab__ibtn" aria-hidden="true">
                <sami-icon name={a.icon} size={18}></sami-icon>
              </span>
              {a.external ? <span class="sami-visually-hidden"> {t('opensNewWindow')}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    );
  }

  render() {
    const label = this.label || (this.kind === 'top' ? t('backToTop') : t('contactUs'));
    const icon = this.kind === 'top' ? 'arrow-up' : this.icon;
    const inner = [<sami-icon name={this.kind === 'menu' && this.open ? 'x' : icon} size={22}></sami-icon>, this.extended ? <span class="sami-fab__label">{label}</span> : null];
    const actions = parseJson<FabAction[]>(this.actions, []);
    return (
      <Host class={{ 'is-hidden': !this.visible }}>
        {this.kind === 'menu' && actions.length && this.heading ? (
          <div id={`${this.id}-menu`} class={{ 'sami-fab__panel': true, 'is-open': this.open }} role="group" aria-labelledby={`${this.id}-ph`} hidden={!this.open}>
            <p class="sami-fab__phead">
              <strong id={`${this.id}-ph`}>{this.heading}</strong>
              {this.description ? <span>{this.description}</span> : null}
            </p>
            {this.renderActions(actions, 'sami-fab__menu sami-fab__menu--panel')}
          </div>
        ) : null}
        {this.kind === 'menu' && actions.length && !this.heading ? (
          <ul id={`${this.id}-menu`} class={{ 'sami-fab__menu': true, 'is-open': this.open }} hidden={!this.open}>
            {actions.map(a => (
              <li>
                <a class={`sami-fab__item is-${a.tone || 'neutral'}`} href={safeUrl(a.href)} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined} onClick={() => (this.open = false)}>
                  <span class="sami-fab__itext">{a.label}</span>
                  <span class="sami-fab__ibtn" aria-hidden="true">
                    <sami-icon name={a.icon} size={18}></sami-icon>
                  </span>
                  {a.external ? <span class="sami-visually-hidden"> {t('opensNewWindow')}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        {this.kind === 'link' && this.href ? (
          <a class="sami-fab__main" href={safeUrl(this.href)} target={this.external ? '_blank' : undefined} rel={this.external ? 'noopener noreferrer' : undefined} aria-label={this.extended ? undefined : label} title={this.extended ? undefined : label}>
            {inner}
          </a>
        ) : (
          <button
            type="button"
            class="sami-fab__main"
            aria-label={this.extended ? undefined : label}
            title={this.extended ? undefined : label}
            aria-expanded={this.kind === 'menu' ? (this.open ? 'true' : 'false') : undefined}
            aria-controls={this.kind === 'menu' ? `${this.id}-menu` : undefined}
            tabindex={this.visible ? undefined : -1}
            onClick={() => {
              if (this.kind === 'top') {
                const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
                // el botón se oculta arriba: el foco pasa al título principal
                const h1 = document.querySelector('h1') as HTMLElement;
                if (h1) {
                  if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
                  h1.focus({ preventScroll: true });
                }
              } else if (this.kind === 'menu') this.open = !this.open;
            }}
          >
            {inner}
          </button>
        )}
      </Host>
    );
  }
}
