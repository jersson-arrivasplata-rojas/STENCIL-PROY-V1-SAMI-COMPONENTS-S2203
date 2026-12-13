import { Component, Element, h, Host, Prop } from '@stencil/core';
import { resolveTone, statusBusy, statusDef, statusIcon, statusLabel, ToneOrStatus } from '../../../utils/status';

export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'critical' | 'discovery';

/**
 * Etiqueta de estado o contador. El color nunca va solo: el texto (y opcionalmente
 * el punto o el icono) nombra el estado.
 *
 * `tone` acepta los ocho tonos base y cualquier estado de `utils/status`
 * (`pending`, `processing`, `online`, `deprecated`, `forbidden`…). Un estado
 * trae su icono (uno que gira si está en curso) y, si la etiqueta está vacía,
 * su nombre traducido.
 *
 * @slot - Texto de la etiqueta.
 */
@Component({
  tag: 'sami-badge',
  styleUrl: 'badge.scss',
})
export class Badge {
  @Element() el!: HTMLElement;

  /** Tono semántico o estado (`success`, `critical`, `processing`, `offline`, `new`, `expired`…). */
  @Prop({ reflect: true }) tone: ToneOrStatus = 'neutral';

  /** soft (fondo tenue), solid (contadores) u outline. */
  @Prop({ reflect: true }) variant: 'soft' | 'solid' | 'outline' = 'soft';

  /** Muestra un punto de estado antes del texto. */
  @Prop() dot: boolean = false;

  /**
   * Icono antes del texto. Con un estado se pone solo el suyo (salvo en los
   * de severidad); `auto` lo fuerza también en ellos y `none` lo quita.
   */
  @Prop() icon?: string;

  /** Tamaño. */
  @Prop({ reflect: true }) size: 'sm' | 'md' = 'md';

  /** Forma: píldora (por defecto) o esquinas rectas para etiquetas de categoría. */
  @Prop() shape: 'pill' | 'square' = 'pill';

  private empty = false;

  componentWillLoad() {
    this.empty = !(this.el.textContent || '').trim();
  }

  private iconName(): string | null {
    if (this.icon === 'none' || this.dot) return null;
    const def = statusDef(this.tone);
    if (this.icon && this.icon !== 'auto') return this.icon;
    if (!def) return null;
    if (this.icon === 'auto' || def.category !== 'severity') return statusIcon(this.tone) || null;
    return null;
  }

  render() {
    const tone = resolveTone(this.tone);
    const def = statusDef(this.tone);
    const icon = this.iconName();
    const busy = !!icon && statusBusy(this.tone);
    const label = this.empty && def ? statusLabel(this.tone) : null;
    return (
      <Host>
        <span
          class={{
            'sami-badge': true,
            [`sami-badge--${tone}`]: true,
            [`sami-badge--${this.variant}`]: true,
            [`sami-badge--${this.size}`]: true,
            [`sami-badge--${this.shape}`]: true,
            'sami-badge--muted': !!def?.muted,
          }}
          data-status={def ? String(this.tone).toLowerCase() : null}
          aria-busy={busy ? 'true' : null}
        >
          {this.dot ? <span class="sami-badge__dot" aria-hidden="true"></span> : null}
          {icon ? <sami-icon class={busy ? 'sami-spin' : undefined} name={icon} size={12}></sami-icon> : null}
          {label}
          <slot></slot>
        </span>
      </Host>
    );
  }
}
