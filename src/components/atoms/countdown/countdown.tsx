import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';

import { t } from '../../../utils/i18n';
import { CountdownUnit as Unit, SECS, splitTime } from './split-time';

/** Nombre de la unidad en singular (0) o plural (1), en el idioma de la página. */
const unitName = (u: Unit, i: 0 | 1): string => {
  const pair = t(`cdUnit_${u}`).split('|');
  return pair[i] || pair[0];
};

/**
 * Cuenta atrás hasta una fecha: lanzamientos, ofertas, vuelta de un mantenimiento.
 * Se actualiza cada segundo y se detiene al llegar a cero (`samiEnd`). Los lectores
 * de pantalla leen el tiempo que falta al llegar al elemento, sin anuncios cada segundo.
 */
@Component({
  tag: 'sami-countdown',
  styleUrl: 'countdown.scss',
})
export class Countdown {
  /** Fecha de destino: ISO («2026-12-24T00:00») o milisegundos. */
  @Prop() target!: string | number;

  /** Unidades visibles, separadas por coma. */
  @Prop() units: string = 'days,hours,minutes,seconds';

  /** Nombre accesible («Faltan para el lanzamiento»). */
  @Prop() label: string = 'Tiempo restante';

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** Al llegar a cero. */
  @Event() samiEnd: EventEmitter<void>;

  @State() now: number = Date.now();

  private timer?: number;
  private ended = false;

  @Watch('target')
  onTarget() {
    this.ended = false;
    this.start();
  }

  connectedCallback() {
    this.start();
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
  }

  private end(): number {
    const t = typeof this.target === 'number' ? this.target : /^\d+$/.test(String(this.target)) ? Number(this.target) : Date.parse(String(this.target));
    return Number.isFinite(t) ? t : Date.now();
  }

  private start() {
    window.clearInterval(this.timer);
    this.now = Date.now();
    this.timer = window.setInterval(() => {
      this.now = Date.now();
      if (this.now >= this.end()) {
        window.clearInterval(this.timer);
        if (!this.ended) {
          this.ended = true;
          this.samiEnd.emit();
        }
      }
    }, 1000);
  }

  render() {
    const units = this.units
      .split(',')
      .map(u => u.trim())
      .filter((u): u is Unit => u in SECS);
    const left = (this.end() - this.now) / 1000;
    const parts = splitTime(left, units);
    const spoken = units.map(u => `${parts[u]} ${unitName(u, parts[u] === 1 ? 0 : 1)}`).join(', ');
    return (
      <Host>
        <div class={`sami-countdown sami-countdown--${this.size}`} role="timer" aria-label={`${this.label}: ${spoken}`}>
          {units.map(u => (
            <div class="sami-countdown__unit" aria-hidden="true">
              <span class="sami-countdown__value">{String(parts[u]).padStart(2, '0')}</span>
              <span class="sami-countdown__name">{unitName(u, 1)}</span>
            </div>
          ))}
        </div>
      </Host>
    );
  }
}
