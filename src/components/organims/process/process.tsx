import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface ProcessStep {
  /** Título del paso o del hito. */
  title: string;
  /** Explicación. */
  description?: string;
  /** Dato al margen: fecha, periodo o duración («2019 – 2022», «Semana 1»). */
  meta?: string;
  /** Subtítulo (empresa, lugar, responsable). */
  subtitle?: string;
  /** Icono (nombre de sami-icon) en lugar del número. */
  icon?: string;
  /** Etiquetas cortas (tecnologías, entregables). */
  tags?: string[];
  /** Viñetas. */
  items?: string[];
  /** Hito o paso actual: punto resaltado y `aria-current="step"`. */
  current?: boolean;
  /** Ilustración (URL) en lugar del icono, en `flow`. */
  image?: string;
  /** Etiqueta corta destacada bajo el título, en `flow` («Intermediario»). */
  badge?: string;
  /** Nodo destacado, en `flow`. */
  emphasis?: boolean;
}

/**
 * Proceso de trabajo o trayectoria. `steps`: pasos numerados en rejilla
 * («1. Diagnóstico · 2. Propuesta · 3. Ejecución»). `timeline`: línea vertical
 * con fechas (experiencia profesional, historia de la empresa, hitos).
 * `milestones`: línea horizontal con un punto por hito (trayectoria por años,
 * etapas de un trámite); en un espacio estrecho pasa a vertical.
 * `flow`: nodos en fila unidos por flechas (flujo de un pago, de una reserva,
 * de un proceso de negocio), con icono o ilustración, número opcional
 * (`numbered`), insignia y nodo destacado; en un espacio estrecho se apilan.
 * Es una lista ordenada: los lectores de pantalla anuncian «paso n de N».
 * Para el progreso de un formulario usa sami-stepper; para actividad
 * con fechas relativas, sami-timeline.
 */
@Component({
  tag: 'sami-process',
  styleUrl: 'process.scss',
})
export class Process {
  /** Pasos: array o JSON `[{ "title": "Diagnóstico", "description": "…", "meta": "Semana 1" }]`. */
  @Prop() items: string | ProcessStep[] = [];

  /** Disposición. */
  @Prop({ reflect: true }) variant: 'steps' | 'timeline' | 'milestones' | 'flow' = 'steps';

  /** En `flow`, numera los nodos. */
  @Prop() numbered: boolean = false;

  /** En `flow`, unión entre nodos: flecha o chevrón. */
  @Prop() connector: 'arrow' | 'chevron' = 'arrow';

  /** Nombre accesible de la lista. */
  @Prop() label?: string;

  /** Nivel de los títulos de cada paso. */
  @Prop() level: 3 | 4 = 3;

  private renderFlow(items: ProcessStep[], Tag: any) {
    return items.map((it, i) => (
      <li class={{ 'sami-process__item': true, 'is-current': !!it.current, 'is-emphasis': !!it.emphasis }} aria-current={it.current ? 'step' : undefined}>
        {i > 0 ? (
          <span class="sami-process__link" aria-hidden="true">
            <sami-icon name={this.connector === 'chevron' ? 'chevron-right' : 'arrow-right'} size={20}></sami-icon>
          </span>
        ) : null}
        {this.numbered ? (
          <span class="sami-process__marker" aria-hidden="true">
            {String(i + 1)}
          </span>
        ) : null}
        <div class="sami-process__body">
          {it.image ? (
            <img class="sami-process__art" src={it.image} alt="" loading="lazy" />
          ) : it.icon ? (
            <span class="sami-process__icon" aria-hidden="true">
              <sami-icon name={it.icon} size={24}></sami-icon>
            </span>
          ) : null}
          {it.meta ? <p class="sami-process__meta">{it.meta}</p> : null}
          <Tag class="sami-process__title">{it.title}</Tag>
          {it.badge ? <span class="sami-process__badge">{it.badge}</span> : null}
          {it.description ? <p class="sami-process__desc">{it.description}</p> : null}
        </div>
      </li>
    ));
  }

  render() {
    const items = parseJson<ProcessStep[]>(this.items, []);
    const Tag = (Number(this.level) === 4 ? 'h4' : 'h3') as any;
    if (this.variant === 'flow') {
      return (
        <Host>
          <ol class={{ 'sami-process': true, 'sami-process--flow': true, 'sami-process--numbered': this.numbered }} aria-label={this.label || t('processLabel')}>
            {this.renderFlow(items, Tag)}
          </ol>
        </Host>
      );
    }
    return (
      <Host>
        <ol class={{ 'sami-process': true, [`sami-process--${this.variant}`]: true }} aria-label={this.label || t('processLabel')}>
          {items.map((it, i) => (
            <li class={{ 'sami-process__item': true, 'is-current': !!it.current }} aria-current={it.current ? 'step' : undefined}>
              <span class="sami-process__marker" aria-hidden="true">
                {it.icon ? <sami-icon name={it.icon} size={18}></sami-icon> : this.variant === 'steps' ? String(i + 1) : null}
              </span>
              <div class="sami-process__body">
                {it.meta ? <p class="sami-process__meta">{it.meta}</p> : null}
                <Tag class="sami-process__title">{it.title}</Tag>
                {it.subtitle ? <p class="sami-process__subtitle">{it.subtitle}</p> : null}
                {it.description ? <p class="sami-process__desc">{it.description}</p> : null}
                {it.items && it.items.length ? (
                  <ul class="sami-process__list">
                    {it.items.map(x => (
                      <li>{x}</li>
                    ))}
                  </ul>
                ) : null}
                {it.tags && it.tags.length ? (
                  <ul class="sami-process__tags" aria-label={t('tags')}>
                    {it.tags.map(x => (
                      <li>{x}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Host>
    );
  }
}
