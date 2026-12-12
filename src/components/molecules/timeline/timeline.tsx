import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson, relativeTime } from '../../../utils/format';
import { t } from '../../../utils/i18n';

type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export interface TimelineItem {
  title: string;
  description?: string;
  /** Fecha ISO, timestamp o texto ya formateado. */
  time?: string | number;
  icon?: string;
  tone?: Tone;
  /** Persona que hizo la acción: muestra su avatar en lugar del icono. */
  user?: string;
}

/**
 * Línea de tiempo de actividad (historial de un pedido, auditoría, feed del equipo).
 * Las fechas recientes se muestran en relativo ("hace 3 horas") y, pasada una
 * semana, en absoluto; la fecha exacta queda en un <time datetime>.
 */
@Component({
  tag: 'sami-timeline',
  styleUrl: 'timeline.scss',
})
export class Timeline {
  /** Eventos: array o JSON, del más reciente al más antiguo. */
  @Prop() items: string | TimelineItem[] = [];

  /** Texto cuando no hay eventos. */
  @Prop() emptyText?: string;

  /** Variante compacta (menos espacio vertical). */
  @Prop() compact: boolean = false;

  private formatTime(time: string | number): { label: string; iso?: string } {
    const d = typeof time === 'number' ? new Date(time) : new Date(time);
    if (isNaN(d.getTime())) return { label: String(time) };
    return { label: relativeTime(d), iso: d.toISOString() };
  }

  render() {
    const items = parseJson<TimelineItem[]>(this.items, []);
    if (!items.length) {
      return (
        <Host>
          <p class="sami-timeline__empty">{this.emptyText || t('noActivity')}</p>
        </Host>
      );
    }
    return (
      <Host>
        <ol class={{ 'sami-timeline': true, 'sami-timeline--compact': this.compact }}>
          {items.map(item => {
            const time = item.time !== undefined && item.time !== null && item.time !== '' ? this.formatTime(item.time) : null;
            return (
              <li class={`sami-timeline__item sami-timeline__item--${item.tone || 'neutral'}`}>
                <span class="sami-timeline__marker" aria-hidden="true">
                  {item.user ? (
                    <sami-avatar name={item.user} size={28} decorative></sami-avatar>
                  ) : item.icon ? (
                    <sami-icon name={item.icon} size={14}></sami-icon>
                  ) : (
                    <span class="sami-timeline__dot"></span>
                  )}
                </span>
                <div class="sami-timeline__body">
                  <p class="sami-timeline__title">{item.title}</p>
                  {item.description ? <p class="sami-timeline__desc">{item.description}</p> : null}
                  {time ? (
                    <time class="sami-timeline__time" dateTime={time.iso}>
                      {time.label}
                    </time>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </Host>
    );
  }
}
