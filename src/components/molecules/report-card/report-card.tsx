import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import type { ChartData } from '../../../utils/chart';
import type { ValueFormat } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import type { ChartType } from '../../organims/chart/chart';
import { safeUrl } from '../../../utils/sanitize';

export type ReportAction = 'open' | 'star' | 'edit' | 'duplicate' | 'schedule' | 'share' | 'export';

/**
 * Tarjeta de informe guardado: título enlazado (toda la tarjeta es clicable),
 * vista previa del gráfico, cifra principal, programación y menú de acciones.
 * Vista `card` (cuadrícula) o `list` (fila).
 */
@Component({
  tag: 'sami-report-card',
  styleUrl: 'report-card.scss',
})
export class ReportCard {
  /** Identificador que viaja en los eventos. */
  @Prop() reportId?: string;

  /** Nombre del informe. */
  @Prop() heading: string = '';

  /** Qué mide y cómo se divide. */
  @Prop() description?: string;

  /** Enlace a la página completa. */
  @Prop() href?: string;

  /** Tipo de la vista previa. */
  @Prop() chartType: ChartType = 'line';

  /** Datos de la vista previa (objeto o JSON). */
  @Prop() data?: string | ChartData;

  /** Barras apiladas en la vista previa. */
  @Prop() stacked: boolean = false;

  /** Formato de valores. */
  @Prop() valueFormat: ValueFormat = 'number';

  /** Cifra principal ya formateada (p. ej. "$184,2 mil"). */
  @Prop() value?: string;

  /** Variación para la cifra principal (p. ej. "+6,8 %"). */
  @Prop() change?: string;

  /** Tono de la variación. */
  @Prop() changeTone: 'success' | 'danger' | 'neutral' = 'neutral';

  /** Metadatos: "Actualizado hace 2 h · Abierto 34 veces". */
  @Prop() meta?: string;

  /** Programación de envío: "Lunes 8:00". */
  @Prop() schedule?: string;

  /** Destacado. */
  @Prop({ mutable: true, reflect: true }) starred: boolean = false;

  /** Disposición. */
  @Prop({ reflect: true }) view: 'card' | 'list' = 'card';

  /** Cargando (esqueleto). */
  @Prop() loading: boolean = false;

  /** Acción elegida en la tarjeta o en su menú. */
  @Event() samiAction: EventEmitter<{ action: ReportAction; id?: string; heading: string }>;

  private emit(action: ReportAction) {
    this.samiAction.emit({ action, id: this.reportId, heading: this.heading });
  }

  private toggleStar = () => {
    this.starred = !this.starred;
    this.emit('star');
  };

  render() {
    if (this.loading) {
      return (
        <Host>
          <article class={`sami-report sami-report--${this.view}`} aria-busy="true">
            <div class="sami-report__head">
              <sami-skeleton width="60%" height="14px"></sami-skeleton>
            </div>
            <sami-skeleton height={this.view === 'card' ? '96px' : '40px'} radius="8px"></sami-skeleton>
            <sami-skeleton width="40%" height="12px"></sami-skeleton>
          </article>
        </Host>
      );
    }
    const isCard = this.view === 'card';
    return (
      <Host>
        <article class={`sami-report sami-report--${this.view}`}>
          <div class="sami-report__head">
            <div class="sami-report__titles">
              <h3 class="sami-report__title">
                {this.href ? (
                  <a class="sami-report__link" href={safeUrl(this.href)} onClick={() => this.emit('open')}>
                    {this.heading}
                  </a>
                ) : (
                  this.heading
                )}
              </h3>
              {this.description ? <p class="sami-report__desc">{this.description}</p> : null}
            </div>
            <div class="sami-report__actions">
              <sami-button
                class={{ 'sami-report__star': true, 'is-on': this.starred }}
                variant="ghost"
                size="sm"
                iconOnly
                icon="star"
                pressed={this.starred}
                label={this.starred ? t('unstar') : t('star')}
                onClick={this.toggleStar}
              ></sami-button>
              <sami-popover placement="bottom-end" width="210px" label={t('moreActions', { name: this.heading })}>
                <sami-button slot="trigger" variant="ghost" size="sm" iconOnly icon="more-horizontal" label={t('moreActions', { name: this.heading })}></sami-button>
                {this.href ? (
                  <sami-menu-item icon="external-link" href={safeUrl(this.href)} value="open">
                    {t('open')}
                  </sami-menu-item>
                ) : null}
                <sami-menu-item icon="pencil" value="edit" onSamiSelect={() => this.emit('edit')}>
                  {t('edit')}
                </sami-menu-item>
                <sami-menu-item icon="copy" value="duplicate" onSamiSelect={() => this.emit('duplicate')}>
                  {t('duplicate')}
                </sami-menu-item>
                <div class="sami-menu-separator" role="separator"></div>
                <sami-menu-item icon="clock" value="schedule" onSamiSelect={() => this.emit('schedule')}>
                  {t('schedule')}
                </sami-menu-item>
                <sami-menu-item icon="share" value="share" onSamiSelect={() => this.emit('share')}>
                  {t('share')}
                </sami-menu-item>
                <sami-menu-item icon="download" value="export" onSamiSelect={() => this.emit('export')}>
                  {t('exportCsv')}
                </sami-menu-item>
              </sami-popover>
            </div>
          </div>

          <div class="sami-report__preview" aria-hidden="true">
            <sami-chart
              type={this.chartType}
              data={this.data}
              stacked={this.stacked}
              valueFormat={this.valueFormat}
              compact
              height={isCard ? 96 : 40}
              showViewToggle={false}
              legend="none"
            ></sami-chart>
          </div>

          <div class="sami-report__foot">
            {this.value ? (
              <p class="sami-report__value">
                <span>{this.value}</span>
                {this.change ? <span class={`sami-report__change sami-report__change--${this.changeTone}`}>{this.change}</span> : null}
              </p>
            ) : null}
            <div class="sami-report__meta">
              {this.schedule ? (
                <sami-badge tone="accent" icon="clock" size="sm">
                  {this.schedule}
                </sami-badge>
              ) : null}
              {this.meta ? <span>{this.meta}</span> : null}
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
