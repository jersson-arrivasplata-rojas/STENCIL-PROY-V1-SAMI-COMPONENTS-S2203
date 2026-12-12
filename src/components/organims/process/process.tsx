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
}

/**
 * Proceso de trabajo o trayectoria. `steps`: pasos numerados en rejilla
 * («1. Diagnóstico · 2. Propuesta · 3. Ejecución»). `timeline`: línea vertical
 * con fechas (experiencia profesional, historia de la empresa, hitos).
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
  @Prop({ reflect: true }) variant: 'steps' | 'timeline' = 'steps';

  /** Nombre accesible de la lista. */
  @Prop() label?: string;

  /** Nivel de los títulos de cada paso. */
  @Prop() level: 3 | 4 = 3;

  render() {
    const items = parseJson<ProcessStep[]>(this.items, []);
    const Tag = (Number(this.level) === 4 ? 'h4' : 'h3') as any;
    return (
      <Host>
        <ol class={{ 'sami-process': true, [`sami-process--${this.variant}`]: true }} aria-label={this.label || t('processLabel')}>
          {items.map((it, i) => (
            <li class="sami-process__item">
              <span class="sami-process__marker" aria-hidden="true">
                {it.icon ? <sami-icon name={it.icon} size={18}></sami-icon> : this.variant === 'timeline' ? null : String(i + 1)}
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
