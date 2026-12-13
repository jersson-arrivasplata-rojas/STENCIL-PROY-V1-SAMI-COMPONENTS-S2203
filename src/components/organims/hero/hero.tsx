import { Component, Element, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';
import { hostChildren } from '../../../utils/slots';

export interface HeroStat {
  /** Cifra destacada («+120», «15 años»). */
  value: string;
  /** Qué mide. */
  label: string;
}

/**
 * Portada de un sitio o de una página de servicio: antetítulo, título (h1),
 * descripción, acciones, cifras y una imagen. Tres disposiciones: `split`
 * (texto e imagen lado a lado), `cover` (imagen de fondo con velo) y `center`.
 * Colores y medidas en tokens: --sami-hero-overlay, --sami-hero-min-height.
 *
 * @slot actions - Botones o enlaces (la acción principal primero).
 * @slot media - Sustituye a la imagen en `split` (vídeo, carrusel, terminal…).
 * @slot - Contenido extra bajo la descripción.
 */
@Component({
  tag: 'sami-hero',
  styleUrl: 'hero.scss',
})
export class Hero {
  @Element() host: HTMLElement;

  /** Antetítulo («Consultoría», «Ingeniería industrial»). */
  @Prop() eyebrow?: string;

  /** Título principal. */
  @Prop() heading: string = '';

  /** Texto de apoyo. */
  @Prop() description?: string;

  /** Imagen (URL): lateral en `split`, de fondo en `cover`. */
  @Prop() image?: string;

  /** Texto alternativo de la imagen en `split` (en `cover` es decorativa). */
  @Prop() imageAlt: string = '';

  /** Disposición. */
  @Prop({ reflect: true }) layout: 'split' | 'cover' | 'center' = 'split';

  /** Cifras bajo las acciones: array o JSON `[{ "value": "+120", "label": "Proyectos" }]`. */
  @Prop() stats: string | HeroStat[] = [];

  /** Nivel del título: 1 en la portada, 2 si va dentro de una página. */
  @Prop() level: 1 | 2 = 1;

  private hasMedia = false;
  private hasActions = false;

  componentWillLoad() {
    const kids = hostChildren(this.host);
    this.hasMedia = kids.some(c => c.getAttribute('slot') === 'media');
    this.hasActions = kids.some(c => c.getAttribute('slot') === 'actions');
  }

  render() {
    const stats = parseJson<HeroStat[]>(this.stats, []);
    const img = safeUrl(this.image, { images: true });
    const Tag = (Number(this.level) === 2 ? 'h2' : 'h1') as any;
    const cover = this.layout === 'cover';
    return (
      <Host>
        <section class={{ 'sami-hero': true, [`sami-hero--${this.layout}`]: true, 'sami-hero--media': this.layout === 'split' && (this.hasMedia || !!img) }}>
          {cover && img ? (
            <div class="sami-hero__bg" aria-hidden="true">
              <img src={img} alt="" decoding="async" />
            </div>
          ) : null}
          <div class="sami-hero__inner">
            <div class="sami-hero__text">
              {this.eyebrow ? <p class="sami-hero__eyebrow">{this.eyebrow}</p> : null}
              <Tag class="sami-hero__title">{this.heading}</Tag>
              {this.description ? <p class="sami-hero__desc">{this.description}</p> : null}
              <slot></slot>
              {this.hasActions ? (
                <div class="sami-hero__actions">
                  <slot name="actions"></slot>
                </div>
              ) : null}
              {stats.length ? (
                <dl class="sami-hero__stats" aria-label={t('heroStats')}>
                  {stats.map(s => (
                    <div class="sami-hero__stat">
                      <dt class="sami-hero__stat-label">{s.label}</dt>
                      <dd class="sami-hero__stat-value">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
            {this.layout === 'split' && (this.hasMedia || img) ? (
              <div class="sami-hero__media">
                {this.hasMedia ? <slot name="media"></slot> : <img src={img} alt={this.imageAlt} decoding="async" />}
              </div>
            ) : null}
          </div>
        </section>
      </Host>
    );
  }
}
