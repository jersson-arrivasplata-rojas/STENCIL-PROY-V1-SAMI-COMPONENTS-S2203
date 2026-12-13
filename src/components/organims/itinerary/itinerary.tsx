import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface ItineraryItem {
  id: string;
  title: string;
  image?: string;
  /** Hora o franja («9:00», «Todo el día»). */
  time?: string;
  /** Línea secundaria («Guía incluido», «Reserva confirmada»). */
  meta?: string;
  /** Para los recuentos: lugar, servicio o reserva. */
  kind?: 'place' | 'service' | 'booking';
  /**
   * Estado: de una idea (`idea` guardada, `planned` planificada, `verify` por
   * verificar) o de una reserva (`pending`, `confirmed`, `partial` pago parcial,
   * `balance` saldo pendiente, `cancelled`, `refunded` reembolsada).
   */
  status?: ItineraryStatus;
  /** Recién agregada: se resalta y lleva una marca de «agregado». */
  highlight?: boolean;
  href?: string;
}

export type ItineraryStatus = 'idea' | 'planned' | 'verify' | 'pending' | 'confirmed' | 'partial' | 'balance' | 'cancelled' | 'refunded';

export interface ItineraryDay {
  id?: string;
  /** «Día 1». Por defecto se numera solo. */
  title?: string;
  /** Fecha (texto libre, «12 may»). */
  date?: string;
  items: ItineraryItem[];
}

export interface ItineraryAction {
  action: 'open' | 'up' | 'down' | 'remove';
  day: number;
  item: ItineraryItem;
}

const STATUS_TONE: Record<ItineraryStatus, string> = {
  idea: 'neutral',
  planned: 'accent',
  verify: 'warning',
  pending: 'warning',
  confirmed: 'success',
  partial: 'info',
  balance: 'warning',
  cancelled: 'danger',
  refunded: 'neutral',
};

/**
 * Itinerario de viaje («Mi viaje»): días en una línea de tiempo, cada uno con
 * sus actividades (foto, hora, estado), un menú por actividad y «Agregar
 * actividad». Debajo, recuentos de lugares, servicios y reservas.
 *
 * - `layout="board"`: los días como tarjetas en columnas (la vista «itinerario
 *   completo»); en anchos pequeños se apilan.
 * - `highlight` en una actividad la resalta como recién agregada.
 * El componente solo muestra y avisa: la página decide qué hacer con cada
 * evento (abrir un buscador, mover o quitar la actividad…).
 *
 * @slot - Pie (p. ej. «Ver itinerario completo»).
 */
@Component({
  tag: 'sami-itinerary',
  styleUrl: 'itinerary.scss',
})
export class Itinerary {
  /** Nombre del viaje («Viaje a Cusco»). */
  @Prop() heading?: string;

  /** Fechas del viaje («12 may – 15 may · 4 días»). */
  @Prop() dates?: string;

  /** Días (array o JSON). */
  @Prop({ mutable: true }) days: string | ItineraryDay[] = [];

  /** Muestra «Agregar actividad», el menú de cada actividad y el botón de editar. */
  @Prop() editable: boolean = true;

  /** Oculta los recuentos. */
  @Prop() hideStats: boolean = false;

  /** `timeline`: días en una línea de tiempo (barra lateral). `board`: días en columnas. */
  @Prop({ reflect: true }) layout: 'timeline' | 'board' = 'timeline';

  /** Texto cuando no hay días. */
  @Prop() emptyText?: string;

  /** «Agregar actividad»; detalle: índice del día. */
  @Event() samiAdd: EventEmitter<{ day: number }>;

  /** Acción del menú de una actividad. */
  @Event() samiItemAction: EventEmitter<ItineraryAction>;

  /** Botón de editar el viaje (lápiz). */
  @Event() samiEdit: EventEmitter<void>;

  private list(): ItineraryDay[] {
    return parseJson<ItineraryDay[]>(this.days, []);
  }

  private act(action: ItineraryAction['action'], day: number, item: ItineraryItem) {
    this.samiItemAction.emit({ action, day, item });
  }

  /** «2027-01-14» → «jue, 14 ene»; otros textos se muestran tal cual. */
  private fmtDate(v: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const d = new Date(`${v}T00:00:00`);
    return isNaN(d.getTime()) ? v : d.toLocaleDateString(getLocale(), { weekday: 'short', day: 'numeric', month: 'short' });
  }

  render() {
    const days = this.list();
    const all = days.reduce((a, d) => a.concat(d.items || []), [] as ItineraryItem[]);
    const nf = new Intl.NumberFormat(getLocale());
    const count = (k: string) => all.filter(i => (i.kind || 'place') === k).length;
    const stats = [
      { icon: 'map-pin', n: count('place'), one: t('itinPlace'), other: t('itinPlaces') },
      { icon: 'calendar', n: count('service'), one: t('itinService'), other: t('itinServices') },
      { icon: 'ticket', n: count('booking'), one: t('itinBooking'), other: t('itinBookings') },
    ];
    return (
      <Host>
        <section class={{ 'sami-itin': true, 'sami-itin--board': this.layout === 'board' }} aria-label={this.heading || t('itinerary')}>
          {this.heading || this.dates ? (
            <header class="sami-itin__head">
              <div class="sami-itin__titles">
                {this.heading ? <h3 class="sami-itin__title">{this.heading}</h3> : null}
                {this.dates ? (
                  <p class="sami-itin__dates">
                    <sami-icon name="calendar" size={14}></sami-icon>
                    {this.dates}
                  </p>
                ) : null}
              </div>
              {this.editable ? <sami-button variant="ghost" size="sm" iconOnly icon="pencil" label={t('itinEdit')} onClick={() => this.samiEdit.emit()}></sami-button> : null}
            </header>
          ) : null}
          {days.length ? (
            <ol class="sami-itin__days">
              {days.map((d, di) => (
                <li class="sami-itin__day">
                  <span class="sami-itin__dot" aria-hidden="true"></span>
                  <h4 class="sami-itin__day-title">
                    {this.layout === 'board' ? <sami-icon name="calendar" size={16}></sami-icon> : null}
                    {d.title || t('itinDay', { n: di + 1 })}
                    {d.date ? <time class="sami-itin__day-date" dateTime={d.date}>{this.fmtDate(d.date)}</time> : null}
                  </h4>
                  {(d.items || []).length ? (
                    <ul class="sami-itin__items">
                      {d.items.map((it, ii) => (
                        <li class={{ 'sami-itin__item': true, 'is-new': !!it.highlight }}>
                          {it.image ? <img class="sami-itin__thumb" src={it.image} alt="" loading="lazy" /> : <span class="sami-itin__thumb sami-itin__thumb--empty" aria-hidden="true"><sami-icon name={it.kind === 'booking' ? 'ticket' : it.kind === 'service' ? 'calendar' : 'map-pin'} size={16}></sami-icon></span>}
                          <span class="sami-itin__text">
                            {it.href ? (
                              <a class="sami-itin__name" href={safeUrl(it.href)}>
                                {it.title}
                              </a>
                            ) : (
                              <span class="sami-itin__name">{it.title}</span>
                            )}
                            {it.time || it.meta ? <span class="sami-itin__meta">{[it.time, it.meta].filter(Boolean).join(' · ')}</span> : null}
                          </span>
                          {it.highlight ? (
                            <span class="sami-itin__new">
                              <sami-icon name="check" size={14}></sami-icon>
                              <span class="sami-visually-hidden">{t('itinAdded')}</span>
                            </span>
                          ) : null}
                          {it.status ? <sami-badge class="sami-itin__status" size="sm" tone={STATUS_TONE[it.status] as any}>{t(`itinStatus_${it.status}`)}</sami-badge> : null}
                          {this.editable ? (
                            <sami-popover class="sami-itin__menu" placement="bottom-end" width="200px" label={t('itinActionsFor', { name: it.title })}>
                              <sami-button slot="trigger" variant="ghost" size="sm" iconOnly icon="more-horizontal" label={t('itinActionsFor', { name: it.title })}></sami-button>
                              <sami-menu-item icon="eye" onSamiSelect={() => this.act('open', di, it)}>
                                {t('itinOpen')}
                              </sami-menu-item>
                              <sami-menu-item icon="arrow-up" disabled={di === 0 && ii === 0} onSamiSelect={() => this.act('up', di, it)}>
                                {t('moveUp')}
                              </sami-menu-item>
                              <sami-menu-item icon="arrow-down" disabled={di === days.length - 1 && ii === d.items.length - 1} onSamiSelect={() => this.act('down', di, it)}>
                                {t('moveDown')}
                              </sami-menu-item>
                              <sami-menu-item icon="trash" tone="danger" onSamiSelect={() => this.act('remove', di, it)}>
                                {t('itinRemove')}
                              </sami-menu-item>
                            </sami-popover>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p class="sami-itin__free">{t('itinFreeDay')}</p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p class="sami-itin__empty">{this.emptyText || t('itinEmpty')}</p>
          )}
          {this.editable ? (
            <button type="button" class="sami-itin__add" onClick={() => this.samiAdd.emit({ day: Math.max(0, days.length - 1) })}>
              <sami-icon name="plus" size={16}></sami-icon>
              {t('itinAdd')}
            </button>
          ) : null}
          {!this.hideStats ? (
            <ul class="sami-itin__stats">
              {stats.map(s => (
                <li>
                  <sami-icon name={s.icon} size={18}></sami-icon>
                  <strong>{nf.format(s.n)}</strong>
                  <span>{s.n === 1 ? s.one : s.other}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <div class="sami-itin__foot">
            <slot></slot>
          </div>
        </section>
      </Host>
    );
  }
}
