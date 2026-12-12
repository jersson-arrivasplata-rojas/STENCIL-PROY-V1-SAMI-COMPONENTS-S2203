import { Component, h, Host, Prop } from '@stencil/core';
import { initials, moneyFormat, parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

/**
 * Tarjeta de curso, ruta o programa: portada (con duración y botón de
 * reproducir si es un vídeo), tipo, institución, título, docente,
 * valoración, nivel, duración, habilidades, certificado, precio y progreso
 * («Continuar» con barra) cuando el alumno ya está inscrito.
 */
@Component({
  tag: 'sami-course-card',
  styleUrl: 'course-card.scss',
})
export class CourseCard {
  /** Título. */
  @Prop() heading!: string;

  /** Portada. */
  @Prop() image?: string;

  /** Enlace. */
  @Prop() href?: string;

  /** Tipo («Curso», «Ruta», «Certificado profesional»). */
  @Prop() kind?: string;

  /** Institución o escuela. */
  @Prop() provider?: string;

  /** Logo de la institución. */
  @Prop() providerLogo?: string;

  /** Docente. */
  @Prop() instructor?: string;

  /** Valoración (0–5). */
  @Prop() rating?: number;

  /** Número de reseñas. */
  @Prop() reviews?: number;

  /** Nivel (`beginner`, `intermediate`, `advanced` o texto libre). */
  @Prop() level?: string;

  /** Duración («12 h», «6 meses»). */
  @Prop() duration?: string;

  /** Número de clases. */
  @Prop() lessons?: number;

  /** Habilidades (array o lista separada por comas). */
  @Prop() skills: string | string[] = [];

  /** Incluye certificado. */
  @Prop() certificate: boolean = false;

  /** Insignia sobre la portada («Nuevo», «Gratis»). */
  @Prop() badge?: string;

  /** Precio (0: «Gratis»). */
  @Prop() price?: number;

  /** Precio anterior. */
  @Prop() oldPrice?: number;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'USD';

  /** Progreso del alumno (0–100). */
  @Prop() progress?: number;

  /** Portada de vídeo: muestra el botón de reproducir y `video-duration`. */
  @Prop() videoDuration?: string;

  /** `vertical` u `horizontal`. */
  @Prop({ reflect: true }) layout: 'vertical' | 'horizontal' = 'vertical';

  private levelText(): string {
    const l = (this.level || '').toLowerCase();
    if (['beginner', 'basic', 'basico', 'básico'].includes(l)) return t('levelBeginner');
    if (['intermediate', 'intermedio'].includes(l)) return t('levelIntermediate');
    if (['advanced', 'avanzado'].includes(l)) return t('levelAdvanced');
    return this.level || '';
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  }

  render() {
    const skills = Array.isArray(this.skills) ? this.skills : String(this.skills || '').trim().startsWith('[') ? parseJson<string[]>(this.skills, []) : String(this.skills || '').split(',').map(s => s.trim()).filter(Boolean);
    const level = this.levelText();
    const lvlN = level === t('levelBeginner') ? 1 : level === t('levelIntermediate') ? 2 : level === t('levelAdvanced') ? 3 : 0;
    const enrolled = this.progress != null;
    const pct = Math.max(0, Math.min(100, Math.round(this.progress || 0)));
    const nf = new Intl.NumberFormat(getLocale());
    const meta: string[] = [];
    if (this.duration) meta.push(this.duration);
    if (this.lessons) meta.push(t(this.lessons === 1 ? 'lessonsOne' : 'lessonsN', { n: nf.format(this.lessons) }));
    return (
      <Host>
        <article class={{ 'sami-course': true, 'has-link': !!this.href }}>
          {this.image ? (
            <div class="sami-course__media">
              <img src={this.image} alt="" loading="lazy" decoding="async" />
              {this.badge ? <span class="sami-course__badge">{this.badge}</span> : null}
              {this.videoDuration ? (
                <span class="sami-course__play" aria-hidden="true">
                  <sami-icon name="play" size={18}></sami-icon>
                </span>
              ) : null}
              {this.videoDuration ? <span class="sami-course__dur">{this.videoDuration}</span> : null}
            </div>
          ) : null}
          <div class="sami-course__body">
            {this.provider || this.kind ? (
              <p class="sami-course__provider">
                {this.providerLogo ? <img src={this.providerLogo} alt="" /> : this.provider ? <span class="sami-course__mono" aria-hidden="true">{initials(this.provider)}</span> : null}
                <span>{[this.provider, this.kind].filter(Boolean).join(' · ')}</span>
              </p>
            ) : null}
            <h3 class="sami-course__title">
              {this.href ? (
                <a class="sami-course__link" href={safeUrl(this.href)}>
                  {this.heading}
                </a>
              ) : (
                this.heading
              )}
            </h3>
            {this.instructor ? <p class="sami-course__muted">{t('withInstructor', { name: this.instructor })}</p> : null}
            {skills.length ? (
              <p class="sami-course__skills">
                <span class="sami-visually-hidden">{t('skills')}: </span>
                {skills.slice(0, 4).join(', ')}
                {skills.length > 4 ? ` +${skills.length - 4}` : ''}
              </p>
            ) : null}
            {this.rating != null ? (
              <p class="sami-course__rating">
                <sami-icon name="star-filled" size={14}></sami-icon>
                <span class="sami-visually-hidden">{t('ratingOutOf', { n: this.rating.toLocaleString(getLocale(), { maximumFractionDigits: 1 }) })}</span>
                <span aria-hidden="true">{this.rating.toLocaleString(getLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                {this.reviews ? <span class="sami-course__muted">· {t('reviewsCount', { n: nf.format(this.reviews) })}</span> : null}
              </p>
            ) : null}
            {level || meta.length || this.certificate ? (
              <ul class="sami-course__meta">
                {level ? (
                  <li>
                    {lvlN ? (
                      <span class={`sami-course__lvl is-${lvlN}`} aria-hidden="true">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                    ) : null}
                    {level}
                  </li>
                ) : null}
                {meta.map(m => (
                  <li>{m}</li>
                ))}
                {this.certificate ? (
                  <li>
                    <sami-icon name="shield-check" size={14}></sami-icon>
                    {t('certificate')}
                  </li>
                ) : null}
              </ul>
            ) : null}
            {enrolled ? (
              <div class="sami-course__progress">
                <div class="sami-course__bar" role="progressbar" aria-label={t('courseProgress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                  <span style={{ width: `${pct}%` }}></span>
                </div>
                <span class="sami-course__pct">{pct === 100 ? t('courseDone') : t('coursePct', { n: pct })}</span>
              </div>
            ) : this.price != null ? (
              <p class="sami-course__price">
                {this.price === 0 ? t('free') : this.money(this.price)}
                {this.oldPrice ? (
                  <s>
                    <span class="sami-visually-hidden">{t('priceBefore')} </span>
                    {this.money(this.oldPrice)}
                  </s>
                ) : null}
              </p>
            ) : null}
          </div>
        </article>
      </Host>
    );
  }
}
