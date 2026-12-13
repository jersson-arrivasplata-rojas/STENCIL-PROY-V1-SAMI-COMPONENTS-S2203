import { Component, h, Host, Prop } from '@stencil/core';
import { initials, relativeTime } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { clock, compactNumber } from '../../../utils/numbers';
import { safeUrl } from '../../../utils/sanitize';



/**
 * Tarjeta de vídeo para listas y recomendados: miniatura con duración,
 * barra de lo ya visto y «EN VIVO», título (2 líneas), canal con avatar y
 * verificado, vistas y fecha relativa. `layout="horizontal"` para la
 * columna de «a continuación»; `layout="short"` para vídeos verticales 9:16
 * (reels, shorts, TikTok): el título va sobre la imagen y la insignia arriba
 * (la red: «Instagram», «TikTok»).
 */
@Component({
  tag: 'sami-video-card',
  styleUrl: 'video-card.scss',
})
export class VideoCard {
  /** Título. */
  @Prop() heading!: string;

  /** Miniatura. */
  @Prop() thumbnail?: string;

  /** Enlace. */
  @Prop() href?: string;

  /** Duración en segundos o texto («12:04»). */
  @Prop() duration?: number | string;

  /** Visto (0–100). */
  @Prop() progress?: number;

  /** Canal o autor. */
  @Prop() channel?: string;

  /** Avatar del canal. */
  @Prop() channelAvatar?: string;

  /** Canal verificado. */
  @Prop() verified: boolean = false;

  /** Vistas. */
  @Prop() views?: number;

  /** Fecha de publicación (ISO). */
  @Prop() published?: string;

  /** En directo. */
  @Prop() live: boolean = false;

  /** Insignia («Nuevo», «4K»). */
  @Prop() badge?: string;

  /** `vertical`, `horizontal` o `short` (vídeo vertical 9:16 con el título encima). */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' | 'short' = 'vertical';

  render() {
    const durN = typeof this.duration === 'number' ? this.duration : /^\d+(\.\d+)?$/.test(String(this.duration || '')) ? Number(this.duration) : NaN;
    const dur = !isNaN(durN) ? clock(durN) : this.duration;
    const pct = Math.max(0, Math.min(100, this.progress || 0));
    const meta = [this.views != null ? t(this.live ? 'videoWatching' : 'videoViews', { n: compactNumber(this.views) }) : '', this.published && !this.live ? relativeTime(this.published) : ''].filter(Boolean);
    const avatar = this.layout === 'vertical' && this.channel;
    return (
      <Host>
        <article class={{ 'sami-vcard': true, 'has-link': !!this.href }}>
          <div class="sami-vcard__thumb">
            {this.thumbnail ? <img src={this.thumbnail} alt="" loading="lazy" decoding="async" /> : null}
            {this.live ? (
              <span class="sami-vcard__live">{t('videoLive')}</span>
            ) : dur ? (
              <span class="sami-vcard__dur">
                <span class="sami-visually-hidden">{t('videoDuration')}: </span>
                {dur}
              </span>
            ) : null}
            {this.badge ? <span class="sami-vcard__badge">{this.badge}</span> : null}
            {this.layout === 'short' ? (
              <span class="sami-vcard__play" aria-hidden="true">
                <sami-icon name="play" size={12}></sami-icon>
              </span>
            ) : null}
            {pct ? (
              <span class="sami-vcard__seen" role="img" aria-label={t('videoSeen', { n: Math.round(pct) })}>
                <span style={{ width: `${pct}%` }}></span>
              </span>
            ) : null}
          </div>
          <div class="sami-vcard__body">
            {avatar ? (
              <span class="sami-vcard__avatar" aria-hidden="true">
                {this.channelAvatar ? <img src={this.channelAvatar} alt="" /> : initials(this.channel)}
              </span>
            ) : null}
            <div class="sami-vcard__text">
              <h3 class="sami-vcard__title">
                {this.href ? (
                  <a class="sami-vcard__link" href={safeUrl(this.href)}>
                    {this.heading}
                  </a>
                ) : (
                  this.heading
                )}
              </h3>
              {this.channel ? (
                <p class="sami-vcard__channel">
                  {this.channel}
                  {this.verified ? (
                    <span title={t('verified')}>
                      <sami-icon name="check-circle" size={12}></sami-icon>
                      <span class="sami-visually-hidden">{t('verified')}</span>
                    </span>
                  ) : null}
                </p>
              ) : null}
              {meta.length ? <p class="sami-vcard__meta">{meta.join(' · ')}</p> : null}
            </div>
          </div>
        </article>
      </Host>
    );
  }
}
