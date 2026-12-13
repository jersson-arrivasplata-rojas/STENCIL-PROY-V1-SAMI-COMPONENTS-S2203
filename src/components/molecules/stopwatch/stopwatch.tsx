import { Component, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { formatDuration } from '../../../utils/clock';
import { t } from '../../../utils/i18n';

export interface StopwatchLap {
  /** Número de vuelta (1, 2…). */
  n: number;
  /** Duración de la vuelta, en ms. */
  lap: number;
  /** Tiempo total al marcarla, en ms. */
  total: number;
}

/**
 * Cronómetro (cuenta hacia arriba, con vueltas) o temporizador (cuenta atrás desde
 * `duration`, con tiempos rápidos). Sigue contando bien aunque la pestaña quede en
 * segundo plano: mide con la hora del sistema, no sumando intervalos.
 *
 * Anuncia a los lectores de pantalla cuando empieza, se pausa, marca una vuelta o
 * termina (no cada segundo).
 */
@Component({
  tag: 'sami-stopwatch',
  styleUrl: 'stopwatch.scss',
})
export class Stopwatch {
  /** Cronómetro o temporizador. */
  @Prop() mode: 'stopwatch' | 'timer' = 'stopwatch';

  /** Temporizador: duración en segundos. */
  @Prop({ mutable: true }) duration: number = 300;

  /** Temporizador: tiempos rápidos, en segundos y separados por coma. Vacío para ocultarlos. */
  @Prop() presets: string = '60,300,600,1500';

  /** Título. */
  @Prop() label?: string;

  /** Cronómetro: permite marcar vueltas. */
  @Prop() laps: boolean = true;

  /** Muestra las décimas de segundo. */
  @Prop() tenths: boolean = true;

  /** Al empezar o seguir. */
  @Event() samiStart: EventEmitter<{ elapsed: number }>;
  /** Al pausar. */
  @Event() samiPause: EventEmitter<{ elapsed: number }>;
  /** Al volver a cero. */
  @Event() samiReset: EventEmitter<void>;
  /** Al marcar una vuelta. */
  @Event() samiLap: EventEmitter<StopwatchLap>;
  /** Temporizador: al llegar a cero. */
  @Event() samiEnd: EventEmitter<void>;

  @State() running = false;
  /** Tiempo acumulado antes de la última vez que se pulsó «Empezar». */
  @State() base = 0;
  @State() startedAt = 0;
  @State() tick = 0;
  @State() lapList: StopwatchLap[] = [];
  @State() done = false;
  @State() notice = '';

  private timer?: number;

  disconnectedCallback() {
    window.clearInterval(this.timer);
  }

  @Watch('mode')
  @Watch('duration')
  onConfig() {
    this.reset();
  }

  /** Tiempo transcurrido (ms). */
  private elapsed(): number {
    return this.base + (this.running ? Date.now() - this.startedAt : 0);
  }

  private total(): number {
    return Math.max(0, Number(this.duration) || 0) * 1000;
  }

  /** Empieza o sigue. */
  @Method()
  async start() {
    if (this.running) return;
    if (this.mode === 'timer' && this.elapsed() >= this.total()) this.base = 0;
    this.done = false;
    this.startedAt = Date.now();
    this.running = true;
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.onTick(), this.tenths ? 100 : 250);
    this.say(t('wgStarted'));
    this.samiStart.emit({ elapsed: this.elapsed() });
  }

  /** Pausa. */
  @Method()
  async pause() {
    if (!this.running) return;
    this.base = this.elapsed();
    this.running = false;
    window.clearInterval(this.timer);
    this.say(t('wgPaused', { time: this.spoken() }));
    this.samiPause.emit({ elapsed: this.base });
  }

  /** Vuelve a cero (y borra las vueltas). */
  @Method()
  async reset() {
    window.clearInterval(this.timer);
    this.running = false;
    this.base = 0;
    this.lapList = [];
    this.done = false;
    if (this.samiReset) this.samiReset.emit();
  }

  /** Cronómetro: marca una vuelta. */
  @Method()
  async lap() {
    if (this.mode !== 'stopwatch' || !this.running) return;
    const total = this.elapsed();
    const prev = this.lapList.length ? this.lapList[0].total : 0;
    const item: StopwatchLap = { n: this.lapList.length + 1, lap: total - prev, total };
    this.lapList = [item, ...this.lapList];
    this.say(t('wgLapMarked', { n: item.n, time: formatDuration(item.lap, this.tenths) }));
    this.samiLap.emit(item);
  }

  private onTick() {
    this.tick++;
    if (this.mode === 'timer' && this.elapsed() >= this.total()) {
      window.clearInterval(this.timer);
      this.running = false;
      this.base = this.total();
      this.done = true;
      this.say(t('wgTimeUp'));
      this.samiEnd.emit();
    }
  }

  private say(msg: string) {
    this.notice = '';
    requestAnimationFrame(() => (this.notice = msg));
  }

  private spoken(): string {
    const ms = this.mode === 'timer' ? this.total() - this.elapsed() : this.elapsed();
    return formatDuration(Math.max(0, ms));
  }

  private setDuration(sec: number) {
    this.duration = sec;
    this.reset();
  }

  private presetLabel(sec: number): string {
    if (sec % 3600 === 0) return `${sec / 3600} h`;
    if (sec % 60 === 0) return `${sec / 60} min`;
    return `${sec} s`;
  }

  render() {
    const timer = this.mode === 'timer';
    const el = this.elapsed();
    const total = this.total();
    const shown = timer ? Math.max(0, total - el) : el;
    // En el temporizador, redondea hacia arriba: «00:01» hasta el final del último segundo
    const display = timer && !this.tenths ? formatDuration(Math.ceil(shown / 1000) * 1000) : formatDuration(shown, this.tenths);
    const ratio = timer && total ? Math.min(1, el / total) : 0;
    const title = this.label !== undefined ? this.label : timer ? t('wgTimer') : t('wgStopwatch');
    const presets = timer
      ? String(this.presets || '')
          .split(',')
          .map(s => Number(s.trim()))
          .filter(n => isFinite(n) && n > 0)
      : [];
    const R = 54;
    const C = 2 * Math.PI * R;
    const idle = !this.running && !el;
    return (
      <Host>
        <section class={{ 'sami-stopwatch': true, 'is-running': this.running, 'is-done': this.done, [`sami-stopwatch--${this.mode}`]: true }} aria-label={title}>
          {title ? (
            <p class="sami-stopwatch__head" aria-hidden="true">
              <sami-icon name={timer ? 'history' : 'clock'} size={16}></sami-icon>
              {title}
            </p>
          ) : null}
          <div class="sami-stopwatch__dial">
            {timer ? (
              <svg class="sami-stopwatch__ring" viewBox="0 0 120 120" aria-hidden="true">
                <circle class="sami-stopwatch__track" cx="60" cy="60" r={R} />
                <circle class="sami-stopwatch__bar" cx="60" cy="60" r={R} stroke-dasharray={`${C} ${C}`} stroke-dashoffset={C * ratio} transform="rotate(-90 60 60)" />
              </svg>
            ) : null}
            <span class="sami-stopwatch__time" role="timer" aria-label={`${title}: ${this.spoken()}`}>
              {display}
            </span>
            {this.done ? <span class="sami-stopwatch__done">{t('wgTimeUp')}</span> : null}
          </div>
          {presets.length ? (
            <div class="sami-stopwatch__presets" role="group" aria-label={t('wgPresets')}>
              {presets.map(sec => (
                <button type="button" class="sami-stopwatch__preset" aria-pressed={Number(this.duration) === sec ? 'true' : 'false'} disabled={this.running} onClick={() => this.setDuration(sec)}>
                  {this.presetLabel(sec)}
                </button>
              ))}
            </div>
          ) : null}
          <div class="sami-stopwatch__actions">
            {this.running ? (
              <sami-button variant="secondary" icon="pause" label={t('wgPause')} onClick={() => this.pause()}></sami-button>
            ) : (
              <sami-button variant="primary" icon="play" label={idle || this.done ? t('wgStart') : t('wgResume')} onClick={() => this.start()}></sami-button>
            )}
            {!timer && this.laps ? <sami-button variant="secondary" icon="repeat" label={t('wgLap')} disabled={!this.running} onClick={() => this.lap()}></sami-button> : null}
            <sami-button variant="ghost" icon="rotate-ccw" label={t('wgReset')} disabled={idle} onClick={() => this.reset()}></sami-button>
          </div>
          {!timer && this.lapList.length ? (
            <ol class="sami-stopwatch__laps" aria-label={t('wgLaps')}>
              {this.lapList.map(l => (
                <li>
                  <span>{t('wgLapN', { n: l.n })}</span>
                  <span class="sami-stopwatch__lap">{formatDuration(l.lap, this.tenths)}</span>
                  <span class="sami-stopwatch__lap-total">{formatDuration(l.total, this.tenths)}</span>
                </li>
              ))}
            </ol>
          ) : null}
          <p class="sami-visually-hidden" aria-live="polite">
            {this.notice}
          </p>
        </section>
      </Host>
    );
  }
}
