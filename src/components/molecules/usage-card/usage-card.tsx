import { Component, h, Host, Prop } from '@stencil/core';
import { resolveTone, ToneOrStatus } from '../../../utils/status';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Bloque de consumo de un plan o una cuota: créditos, almacenamiento, usuarios.
 * Título, segunda línea, barra de progreso y un enlace para ampliar. Pensado
 * para el pie de la barra lateral (toma sus colores) y también para paneles.
 * `compact` lo reduce a un anillo con el porcentaje (barra lateral contraída):
 * el nombre y la cifra quedan en el texto accesible y en el tooltip.
 *
 * @slot - Contenido extra bajo la barra (un botón, una nota).
 */
@Component({
  tag: 'sami-usage-card',
  styleUrl: 'usage-card.scss',
})
export class UsageCard {
  /** Qué se consume («Créditos de análisis», «Almacenamiento»). */
  @Prop() heading!: string;

  /** Segunda línea («Se renuevan el 1 de enero»). */
  @Prop() description?: string;

  /** Consumo actual. */
  @Prop() value: number = 0;

  /** Límite. */
  @Prop() max: number = 100;

  /** Texto de la cifra («6.800 de 10.000»). Por defecto, el porcentaje. */
  @Prop() valueText?: string;

  /** Etiqueta de la barra. Por defecto «Usado». */
  @Prop() label?: string;

  /** Color de la barra; `auto` pasa a ámbar y rojo al acercarse al límite. */
  /** Tono o estado (`degraded`, `critical`…); `auto` según el porcentaje. */
  @Prop() tone: 'accent' | 'success' | 'warning' | 'danger' | 'auto' | ToneOrStatus = 'auto';

  /** Enlace para ampliar o gestionar el plan. */
  @Prop() href?: string;

  /** Texto del enlace. Por defecto «Ampliar el plan». */
  @Prop() linkLabel?: string;

  /** Versión mínima: anillo con el porcentaje (p. ej. en la barra lateral contraída). */
  @Prop({ reflect: true }) compact: boolean = false;

  private pct() {
    const max = Number(this.max) || 100;
    return Math.max(0, Math.min(100, Math.round(((Number(this.value) || 0) / max) * 100)));
  }

  private toneOf(pct: number) {
    if (this.tone !== 'auto') return resolveTone(this.tone, 'accent', ['accent', 'success', 'warning', 'danger']);
    return pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : 'accent';
  }

  private renderCompact() {
    const pct = this.pct();
    const figure = this.valueText || `${pct} %`;
    const name = `${this.heading}: ${figure}`;
    const r = 15;
    const c = 2 * Math.PI * r;
    const ring = (
      <svg class="sami-usage__ring" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle class="sami-usage__track" cx="20" cy="20" r={r} />
        <circle class={`sami-usage__arc is-${this.toneOf(pct)}`} cx="20" cy="20" r={r} stroke-dasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 20 20)" />
        <text x="20" y="20" text-anchor="middle" dominant-baseline="central">
          {pct}
        </text>
      </svg>
    );
    return (
      <Host>
        {this.href ? (
          <a class="sami-usage sami-usage--compact" href={safeUrl(this.href)} title={name} aria-label={`${name}. ${this.linkLabel || t('usageUpgrade')}`}>
            {ring}
          </a>
        ) : (
          <div class="sami-usage sami-usage--compact" role="img" title={name} aria-label={name}>
            {ring}
          </div>
        )}
      </Host>
    );
  }

  private id = uniqueId('sami-usage');

  render() {
    if (this.compact) return this.renderCompact();
    return (
      <Host>
        <section class="sami-usage" aria-labelledby={`${this.id}-h`}>
          <p class="sami-usage__title" id={`${this.id}-h`}>
            {this.heading}
          </p>
          {this.description ? <p class="sami-usage__desc">{this.description}</p> : null}
          <sami-progress class="sami-usage__bar" value={this.value} max={this.max} tone={this.tone} label={this.label || t('usageUsed')} valueText={this.valueText}></sami-progress>
          <slot></slot>
          {this.href ? (
            <a class="sami-usage__link" href={safeUrl(this.href)}>
              {this.linkLabel || t('usageUpgrade')}
            </a>
          ) : null}
        </section>
      </Host>
    );
  }
}
