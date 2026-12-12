import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface MediaChapter {
  /** Segundo en que empieza. */
  time: number;
  label: string;
}

const clock = (s: number) => {
  if (!isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`;
};

/**
 * Reproductor de vídeo o audio con controles propios: reproducir, saltar ±10 s,
 * barra de progreso con capítulos, volumen, velocidad, subtítulos, imagen en imagen
 * y pantalla completa. Con `has-previous`/`has-next` sirve para listas de reproducción.
 *
 * Teclado (con el foco dentro): Espacio o K reproduce/pausa, J/L ±10 s, ←/→ ±5 s,
 * ↑/↓ volumen, M silencio, F pantalla completa, C subtítulos, Inicio/Fin.
 */
@Component({
  tag: 'sami-media-player',
  styleUrl: 'media-player.scss',
})
export class MediaPlayer {
  @Element() el!: HTMLElement;

  /** Archivo de vídeo o audio. */
  @Prop() src?: string;

  /** `video` o `audio`. */
  @Prop({ reflect: true }) kind: 'video' | 'audio' = 'video';

  /** Imagen antes de reproducir (vídeo). */
  @Prop() poster?: string;

  /** Título (pista, clase, episodio). */
  @Prop() heading?: string;

  /** Segunda línea (artista, curso, autor). */
  @Prop() description?: string;

  /** Portada del audio (si no, un icono). */
  @Prop() artwork?: string;

  /** Subtítulos WebVTT. */
  @Prop() captions?: string;

  /** Idioma de los subtítulos. */
  @Prop() captionsLang: string = 'es';

  /** Capítulos: `[{ "time": 0, "label": "Introducción" }]`. Se marcan en la barra. */
  @Prop() chapters: string | MediaChapter[] = [];

  /** Velocidades disponibles. */
  @Prop() playbackRates: string = '0.75,1,1.25,1.5,2';

  /** Proporción del vídeo. */
  @Prop() ratio: string = '16 / 9';

  /** Muestra el botón «anterior» (emite `samiPrevious`). */
  @Prop() hasPrevious: boolean = false;

  /** Muestra el botón «siguiente» (emite `samiNext`). */
  @Prop() hasNext: boolean = false;

  /** Reproduce al cargar (los navegadores lo permiten solo en silencio o tras una interacción). */
  @Prop() autoplay: boolean = false;

  @Prop() loop: boolean = false;

  /** Empieza en silencio. */
  @Prop({ mutable: true }) muted: boolean = false;

  @Event() samiPlay: EventEmitter<void>;
  @Event() samiPause: EventEmitter<void>;
  @Event() samiEnded: EventEmitter<void>;
  /** Cada vez que avanza el tiempo (unas 4 veces por segundo). */
  @Event() samiTimeUpdate: EventEmitter<{ currentTime: number; duration: number }>;
  @Event() samiPrevious: EventEmitter<void>;
  @Event() samiNext: EventEmitter<void>;

  @State() playing = false;
  @State() current = 0;
  @State() duration = 0;
  @State() buffered = 0;
  @State() volume = 1;
  @State() rate = 1;
  @State() captionsOn = false;
  @State() fullscreen = false;
  @State() waiting = false;
  @State() failed = false;
  @State() announce = '';

  private media?: HTMLMediaElement;
  private bound = new WeakSet<HTMLMediaElement>();
  private id = uniqueId('sami-player');

  @Watch('src')
  onSrc() {
    this.playing = false;
    this.current = 0;
    this.duration = 0;
    this.buffered = 0;
    this.failed = false;
    if (this.media) {
      this.media.load();
      if (this.autoplay) this.media.play().catch(() => undefined);
    }
  }

  @Watch('muted')
  onMuted(v: boolean) {
    if (this.media) this.media.muted = v;
  }

  componentDidLoad() {
    document.addEventListener('fullscreenchange', this.onFs);
  }

  disconnectedCallback() {
    document.removeEventListener('fullscreenchange', this.onFs);
  }

  private onFs = () => {
    this.fullscreen = document.fullscreenElement === this.el.querySelector('.sami-player');
  };

  private bind = (m?: HTMLMediaElement) => {
    if (!m) return;
    this.media = m;
    if (this.bound.has(m)) return;
    this.bound.add(m);
    m.muted = this.muted;
    m.addEventListener('play', () => {
      this.playing = true;
      this.samiPlay.emit();
    });
    m.addEventListener('pause', () => {
      this.playing = false;
      this.samiPause.emit();
    });
    m.addEventListener('ended', () => {
      this.playing = false;
      this.samiEnded.emit();
    });
    m.addEventListener('loadedmetadata', () => {
      this.duration = m.duration;
      this.failed = false;
      if (this.captionsOn) this.applyCaptions(true);
    });
    m.addEventListener('durationchange', () => (this.duration = m.duration));
    m.addEventListener('timeupdate', () => {
      this.current = m.currentTime;
      this.samiTimeUpdate.emit({ currentTime: m.currentTime, duration: m.duration });
    });
    m.addEventListener('progress', () => {
      try {
        this.buffered = m.buffered.length ? m.buffered.end(m.buffered.length - 1) : 0;
      } catch (e) {
        /* sin datos de carga */
      }
    });
    m.addEventListener('volumechange', () => {
      this.volume = m.volume;
      this.muted = m.muted;
    });
    m.addEventListener('ratechange', () => (this.rate = m.playbackRate));
    m.addEventListener('waiting', () => (this.waiting = true));
    m.addEventListener('playing', () => (this.waiting = false));
    m.addEventListener('canplay', () => (this.waiting = false));
    m.addEventListener('error', () => {
      this.failed = true;
      this.playing = false;
    });
  };

  /** Reproduce. */
  @Method()
  async play() {
    if (this.media) await this.media.play().catch(() => undefined);
  }

  /** Pausa. */
  @Method()
  async pause() {
    if (this.media) this.media.pause();
  }

  /** Alterna reproducir y pausar. */
  @Method()
  async toggle() {
    if (!this.media) return;
    if (this.media.paused) await this.play();
    else this.media.pause();
  }

  /** Salta al segundo `time`. */
  @Method()
  async seek(time: number) {
    if (!this.media) return;
    const d = this.media.duration || this.duration || 0;
    this.media.currentTime = Math.max(0, d ? Math.min(time, d) : time);
    this.current = this.media.currentTime;
  }

  private skip(d: number) {
    if (!this.media) return;
    this.seek(this.media.currentTime + d);
    this.announce = t(d > 0 ? 'playerForward' : 'playerBack', { n: Math.abs(d) });
  }

  private setVolume(v: number) {
    if (!this.media) return;
    this.media.volume = Math.max(0, Math.min(1, v));
    if (this.media.volume > 0) this.media.muted = false;
  }

  private rates(): number[] {
    return String(this.playbackRates)
      .split(',')
      .map(Number)
      .filter(n => n > 0);
  }

  private nextRate() {
    if (!this.media) return;
    const list = this.rates();
    const i = list.indexOf(this.media.playbackRate);
    this.media.playbackRate = list[(i + 1) % list.length] || 1;
    this.announce = t('playerSpeed', { n: this.media.playbackRate });
  }

  private applyCaptions(on: boolean) {
    const v = this.media as HTMLVideoElement;
    if (!v || !v.textTracks || !v.textTracks.length) return;
    for (let i = 0; i < v.textTracks.length; i++) v.textTracks[i].mode = on ? 'showing' : 'hidden';
  }

  private toggleCaptions() {
    this.captionsOn = !this.captionsOn;
    this.applyCaptions(this.captionsOn);
    this.announce = this.captionsOn ? t('captionsOn') : t('captionsOff');
  }

  private async toggleFullscreen() {
    const box = this.el.querySelector('.sami-player') as HTMLElement;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (box && box.requestFullscreen) await box.requestFullscreen();
    } catch (e) {
      /* el navegador no lo permite */
    }
  }

  private async pip() {
    const v = this.media as any;
    try {
      if ((document as any).pictureInPictureElement) await (document as any).exitPictureInPicture();
      else if (v && v.requestPictureInPicture) await v.requestPictureInPicture();
    } catch (e) {
      /* no disponible */
    }
  }

  private onKey = (ev: KeyboardEvent) => {
    const tg = ev.target as HTMLElement;
    const inRange = tg && tg.tagName === 'INPUT';
    const onButton = tg && tg.tagName === 'BUTTON';
    const k = ev.key;
    let handled = true;
    if (k === 'k' || k === 'K' || (k === ' ' && !onButton)) this.toggle();
    else if (k === 'j' || k === 'J') this.skip(-10);
    else if (k === 'l' || k === 'L') this.skip(10);
    else if (k === 'ArrowLeft' && !inRange) this.skip(-5);
    else if (k === 'ArrowRight' && !inRange) this.skip(5);
    else if (k === 'ArrowUp' && !inRange) this.setVolume(this.volume + 0.1);
    else if (k === 'ArrowDown' && !inRange) this.setVolume(this.volume - 0.1);
    else if (k === 'm' || k === 'M') this.media && (this.media.muted = !this.media.muted);
    else if ((k === 'f' || k === 'F') && this.kind === 'video') this.toggleFullscreen();
    else if ((k === 'c' || k === 'C') && this.captions) this.toggleCaptions();
    else if (k === 'Home' && !inRange) this.seek(0);
    else if (k === 'End' && !inRange) this.seek(this.duration);
    else handled = false;
    if (handled) ev.preventDefault();
  };

  private btn(icon: string, label: string, onClick: () => void, opts: { pressed?: boolean; cls?: string; size?: number } = {}) {
    return (
      <button type="button" class={`sami-player__btn ${opts.cls || ''}`} aria-label={label} title={label} aria-pressed={opts.pressed === undefined ? undefined : String(opts.pressed)} onClick={onClick}>
        <sami-icon name={icon} size={opts.size || 18}></sami-icon>
      </button>
    );
  }

  render() {
    const video = this.kind === 'video';
    const dur = isFinite(this.duration) ? this.duration : 0;
    const pct = dur ? (this.current / dur) * 100 : 0;
    const buf = dur ? (this.buffered / dur) * 100 : 0;
    const chapters = parseJson<MediaChapter[]>(this.chapters, []).filter(c => c && c.time >= 0);
    const chapter = chapters.filter(c => c.time <= this.current + 0.25).pop();
    const volIcon = this.muted || this.volume === 0 ? 'volume-x' : this.volume < 0.5 ? 'volume-1' : 'volume-2';
    const name = this.heading || (video ? t('video') : t('audio'));
    return (
      <Host>
        <div
          class={{ 'sami-player': true, 'is-video': video, 'is-audio': !video, 'is-playing': this.playing, 'is-fullscreen': this.fullscreen }}
          role="region"
          aria-label={t('playerOf', { name })}
          onKeyDown={this.onKey}
        >
          {video ? (
            <div class="sami-player__screen" style={{ aspectRatio: this.ratio }}>
              <video
                ref={el => this.bind(el as HTMLMediaElement)}
                class="sami-player__media"
                src={this.src}
                poster={this.poster}
                preload="metadata"
                playsinline
                autoplay={this.autoplay}
                loop={this.loop}
                onClick={() => this.toggle()}
                onDblClick={() => this.toggleFullscreen()}
              >
                {this.captions ? <track kind="captions" src={this.captions} srcLang={this.captionsLang} label={t('captions')} /> : null}
              </video>
              {!this.playing && !this.failed ? (
                <button type="button" class="sami-player__big" aria-label={t('play')} onClick={() => this.play()}>
                  <sami-icon name="play" size={30}></sami-icon>
                </button>
              ) : null}
              {this.waiting && this.playing ? <sami-spinner class="sami-player__wait" size="lg" label={t('loading')}></sami-spinner> : null}
              {this.failed ? <p class="sami-player__error">{t('playerError')}</p> : null}
              {this.heading ? (
                <div class="sami-player__title" aria-hidden="true">
                  <strong>{this.heading}</strong>
                  {chapter ? <span>{chapter.label}</span> : this.description ? <span>{this.description}</span> : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div class="sami-player__head">
              <div class="sami-player__art" aria-hidden="true">
                {this.artwork ? <img src={this.artwork} alt="" /> : <sami-icon name="music" size={28}></sami-icon>}
                <span class={{ 'sami-player__eq': true, 'is-on': this.playing }}>
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
              </div>
              <div class="sami-player__meta">
                {this.heading ? <strong class="sami-player__name">{this.heading}</strong> : null}
                {this.description ? <span class="sami-player__desc">{this.description}</span> : null}
                {chapter ? <span class="sami-player__desc">{chapter.label}</span> : null}
                {this.failed ? <span class="sami-player__desc sami-text-danger">{t('playerError')}</span> : null}
              </div>
              <audio ref={el => this.bind(el as HTMLMediaElement)} src={this.src} preload="metadata" autoplay={this.autoplay} loop={this.loop}></audio>
            </div>
          )}

          <div class="sami-player__bar">
            <div class="sami-player__track" style={{ '--sami-player-p': `${pct}%`, '--sami-player-b': `${buf}%` }}>
              <input
                type="range"
                class="sami-player__seek"
                min="0"
                max={String(dur || 0)}
                step="0.1"
                value={String(this.current)}
                aria-label={t('seek')}
                aria-valuetext={t('timeOf', { a: clock(this.current), b: clock(dur) })}
                disabled={!dur}
                onInput={(ev: Event) => this.seek(Number((ev.target as HTMLInputElement).value))}
              />
              {dur
                ? chapters
                    .filter(c => c.time > 0 && c.time < dur)
                    .map(c => <span class="sami-player__mark" style={{ left: `${(c.time / dur) * 100}%` }} title={c.label} aria-hidden="true"></span>)
                : null}
            </div>
            <div class="sami-player__row" role="group" aria-label={t('playerControls')}>
              {this.hasPrevious ? this.btn('skip-back', t('previousTrack'), () => this.samiPrevious.emit()) : null}
              {this.btn('rotate-ccw', t('back10'), () => this.skip(-10), { cls: 'sami-player__opt' })}
              {this.btn(this.playing ? 'pause' : 'play', this.playing ? t('pause') : t('play'), () => this.toggle(), { cls: 'sami-player__main', size: 20 })}
              {this.btn('rotate-cw', t('forward10'), () => this.skip(10), { cls: 'sami-player__opt' })}
              {this.hasNext ? this.btn('skip-forward', t('nextTrack'), () => this.samiNext.emit()) : null}
              <span class="sami-player__time" aria-hidden="true">
                {clock(this.current)} <span class="sami-player__sep">/</span> {clock(dur)}
              </span>
              <span class="sami-player__spacer"></span>
              <span class="sami-player__vol">
                {this.btn(volIcon, this.muted ? t('unmute') : t('mute'), () => this.media && (this.media.muted = !this.media.muted), { pressed: this.muted })}
                <input
                  type="range"
                  class="sami-player__volume"
                  min="0"
                  max="1"
                  step="0.05"
                  value={String(this.muted ? 0 : this.volume)}
                  aria-label={t('volume')}
                  aria-valuetext={`${Math.round((this.muted ? 0 : this.volume) * 100)} %`}
                  style={{ '--sami-player-v': `${(this.muted ? 0 : this.volume) * 100}%` }}
                  onInput={(ev: Event) => this.setVolume(Number((ev.target as HTMLInputElement).value))}
                />
              </span>
              <button type="button" class="sami-player__btn sami-player__rate" aria-label={t('playerSpeed', { n: this.rate })} title={t('playerSpeed', { n: this.rate })} onClick={() => this.nextRate()}>
                {`${this.rate}×`}
              </button>
              {video && this.captions ? this.btn('captions', t('captions'), () => this.toggleCaptions(), { pressed: this.captionsOn }) : null}
              {video && typeof document !== 'undefined' && (document as any).pictureInPictureEnabled ? this.btn('picture-in-picture', t('pictureInPicture'), () => this.pip(), { cls: 'sami-player__opt' }) : null}
              {video ? this.btn(this.fullscreen ? 'minimize' : 'maximize', this.fullscreen ? t('exitFullscreen') : t('fullscreen'), () => this.toggleFullscreen()) : null}
            </div>
          </div>
          <div class="sami-visually-hidden" aria-live="polite" id={`${this.id}-live`}>
            {this.announce}
          </div>
        </div>
      </Host>
    );
  }
}
