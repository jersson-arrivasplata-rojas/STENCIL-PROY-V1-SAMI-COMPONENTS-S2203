import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { initials, parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface TrackerStep {
  key: string;
  label: string;
  description?: string;
  /** Hora en que ocurrió («12:04»). */
  time?: string;
  icon?: string;
}

export interface Courier {
  name: string;
  avatar?: string;
  /** Vehículo («Moto»). */
  vehicle?: string;
  /** Placa. */
  plate?: string;
  rating?: number;
  phone?: string;
}

const DEFAULT_STEPS = (): TrackerStep[] => [
  { key: 'received', label: t('trackReceived'), icon: 'receipt' },
  { key: 'confirmed', label: t('trackConfirmed'), icon: 'check-circle' },
  { key: 'preparing', label: t('trackPreparing'), icon: 'utensils' },
  { key: 'onTheWay', label: t('trackOnTheWay'), icon: 'truck' },
  { key: 'delivered', label: t('trackDelivered'), icon: 'home' },
];

/**
 * Seguimiento de un pedido o envío: hora estimada de llegada, barra por
 * etapas, lista de pasos con su hora y tarjeta del repartidor con llamar y
 * escribir. `status="cancelled"` lo marca como cancelado. Cada cambio de paso
 * se anuncia a los lectores de pantalla.
 */
@Component({
  tag: 'sami-order-tracker',
  styleUrl: 'order-tracker.scss',
})
export class OrderTracker {
  /** Pasos (array o JSON). Por defecto: recibido, confirmado, en preparación, en camino y entregado. */
  @Prop() steps: string | TrackerStep[] = [];

  /** Clave del paso actual. */
  @Prop() current: string = 'received';

  /** Estado general. */
  @Prop({ reflect: true }) status: 'active' | 'cancelled' = 'active';

  /** Llegada estimada («12:40 – 12:50» o «15–25 min»). */
  @Prop() eta?: string;

  /** Rótulo de la llegada estimada. */
  @Prop() etaLabel?: string;

  /** Número de pedido. */
  @Prop() orderId?: string;

  /** Título (por defecto, el paso actual). */
  @Prop() heading?: string;

  /** Repartidor (objeto o JSON). */
  @Prop() courier?: string | Courier;

  /** Al pulsar llamar o escribir al repartidor. */
  @Event() samiContact: EventEmitter<{ channel: 'call' | 'chat'; courier: Courier }>;

  private list(): TrackerStep[] {
    const s = parseJson<TrackerStep[]>(this.steps, []);
    return s.length ? s : DEFAULT_STEPS();
  }

  render() {
    const steps = this.list();
    const idx = Math.max(0, steps.findIndex(s => s.key === this.current));
    const cancelled = this.status === 'cancelled';
    const done = !cancelled && idx === steps.length - 1;
    const cur = steps[idx];
    const courier = this.courier ? parseJson<Courier>(this.courier, null as any) : null;
    return (
      <Host>
        <section class="sami-track" aria-label={t('trackHeading')}>
          <header class="sami-track__head">
            <div>
              <p class="sami-track__eyebrow">{this.orderId ? t('trackOrder', { id: this.orderId }) : t('trackHeading')}</p>
              <h2 class="sami-track__title" aria-live="polite">
                {cancelled ? t('trackCancelled') : this.heading || cur?.label}
              </h2>
            </div>
            {this.eta && !cancelled && !done ? (
              <div class="sami-track__eta">
                <span>{this.etaLabel || t('trackEta')}</span>
                <strong>{this.eta}</strong>
              </div>
            ) : null}
          </header>

          <div class="sami-track__bar" role="progressbar" aria-label={t('trackProgress')} aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={idx + 1} aria-valuetext={cur?.label}>
            {steps.map((_, i) => (
              <span class={{ 'is-done': !cancelled && i < idx, 'is-current': !cancelled && i === idx, 'is-cancelled': cancelled }}></span>
            ))}
          </div>

          <ol class="sami-track__steps">
            {steps.map((s, i) => {
              const state = cancelled ? (i <= idx ? 'cancelled' : 'todo') : i < idx || done ? 'done' : i === idx ? 'current' : 'todo';
              return (
                <li class={`sami-track__step is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                  <span class="sami-track__dot" aria-hidden="true">
                    <sami-icon name={state === 'done' ? 'check' : state === 'cancelled' && i === idx ? 'x' : s.icon || 'check'} size={14}></sami-icon>
                  </span>
                  <div class="sami-track__text">
                    <p class="sami-track__label">
                      {s.label}
                      <span class="sami-visually-hidden">
                        {' '}
                        ({state === 'done' ? t('trackDone') : state === 'current' ? t('trackNow') : state === 'cancelled' ? t('trackCancelled') : t('trackPending')})
                      </span>
                    </p>
                    {s.description && state !== 'todo' ? <p class="sami-track__desc">{s.description}</p> : null}
                  </div>
                  {s.time && state !== 'todo' ? <time class="sami-track__time">{s.time}</time> : null}
                </li>
              );
            })}
          </ol>

          {courier && !cancelled ? (
            <div class="sami-track__courier">
              <span class="sami-track__avatar" aria-hidden="true">
                {courier.avatar ? <img src={courier.avatar} alt="" loading="lazy" decoding="async" /> : initials(courier.name)}
              </span>
              <div class="sami-track__who">
                <p class="sami-track__name">{courier.name}</p>
                <p class="sami-track__veh">
                  {[courier.vehicle, courier.plate].filter(Boolean).join(' · ')}
                  {courier.rating ? (
                    <span>
                      {' · '}
                      <sami-icon name="star-filled" size={12}></sami-icon> {courier.rating.toFixed(1)}
                    </span>
                  ) : null}
                </p>
              </div>
              <sami-button variant="secondary" size="sm" icon-only icon="message-square" label={t('trackChat', { name: courier.name })} onClick={() => this.samiContact.emit({ channel: 'chat', courier })}></sami-button>
              {courier.phone ? (
                <sami-button variant="secondary" size="sm" icon-only icon="phone" label={t('trackCall', { name: courier.name })} href={`tel:${courier.phone.replace(/[^\d+]/g, '')}`} onClick={() => this.samiContact.emit({ channel: 'call', courier })}></sami-button>
              ) : null}
            </div>
          ) : null}
        </section>
      </Host>
    );
  }
}
