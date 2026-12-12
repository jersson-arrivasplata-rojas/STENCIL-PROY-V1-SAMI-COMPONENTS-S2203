import { Component, h, Host, Prop } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Bloque de consumo de un plan o una cuota: créditos, almacenamiento, usuarios.
 * Título, segunda línea, barra de progreso y un enlace para ampliar. Pensado
 * para el pie de la barra lateral (toma sus colores) y también para paneles.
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
  @Prop() tone: 'accent' | 'success' | 'warning' | 'danger' | 'auto' = 'auto';

  /** Enlace para ampliar o gestionar el plan. */
  @Prop() href?: string;

  /** Texto del enlace. Por defecto «Ampliar el plan». */
  @Prop() linkLabel?: string;

  private id = uniqueId('sami-usage');

  render() {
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
            <a class="sami-usage__link" href={this.href}>
              {this.linkLabel || t('usageUpgrade')}
            </a>
          ) : null}
        </section>
      </Host>
    );
  }
}
