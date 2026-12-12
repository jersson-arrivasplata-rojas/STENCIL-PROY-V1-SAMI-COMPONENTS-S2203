import { Component, h, Host, Prop } from '@stencil/core';
import { formatDelta, parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { linePath, scaleLinear } from '../../../utils/chart';

/**
 * Cifra clave (stat tile): etiqueta · valor · delta firmado vs. un periodo nombrado
 * · tendencia opcional (12 puntos, tono de baja énfasis, el punto actual en acento).
 * El color del delta = dirección × si subir es bueno; nunca va sin flecha y texto.
 */
@Component({
  tag: 'sami-stat',
  styleUrl: 'stat.scss',
})
export class Stat {
  /** Etiqueta (sin dos puntos al final). */
  @Prop() label: string = '';

  /** Valor ya formateado: "$184,2 mil", "2.431", "2,4 %". */
  @Prop() value: string = '';

  /** Variación numérica (en puntos o %). */
  @Prop() delta?: number;

  /** Sufijo del delta: "%" o "pp" (puntos porcentuales). */
  @Prop() deltaSuffix: string = '%';

  /** Periodo de comparación. */
  @Prop() period?: string;

  /** Si true, bajar es bueno (churn, tiempo de respuesta, costes). */
  @Prop() invert: boolean = false;

  /** Serie de tendencia (array o JSON). */
  @Prop() trend?: string | number[];

  /** Nota bajo el valor (p. ej. "Objetivo: 2.500"). */
  @Prop() hint?: string;

  /** Estado de carga: esqueleto con la forma final. */
  @Prop() loading: boolean = false;

  /** Superficie: con borde (por defecto) o plana (dentro de otro panel). */
  @Prop() variant: 'panel' | 'plain' = 'panel';

  private sparkline(values: number[]) {
    if (values.length < 2) return null;
    const w = 72;
    const hgt = 28;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const x = scaleLinear(0, values.length - 1, 2, w - 4);
    const y = scaleLinear(min, max === min ? min + 1 : max, hgt - 4, 4);
    const pts = values.map((v, i) => ({ x: x(i), y: y(v) }));
    const last = pts[pts.length - 1];
    return (
      <svg class="sami-stat__trend" width={w} height={hgt} viewBox={`0 0 ${w} ${hgt}`} aria-hidden="true">
        <path d={linePath(pts)} fill="none" stroke="var(--sami-chart-muted-series)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
        <circle cx={last.x} cy={last.y} r="3.5" fill="var(--sami-accent)" stroke="var(--sami-surface)" stroke-width="2"></circle>
      </svg>
    );
  }

  render() {
    if (this.loading) {
      return (
        <Host>
          <div class={`sami-stat sami-stat--${this.variant}`} aria-busy="true">
            <sami-skeleton width="45%" height="12px"></sami-skeleton>
            <sami-skeleton width="60%" height="28px"></sami-skeleton>
            <sami-skeleton width="70%" height="12px"></sami-skeleton>
          </div>
        </Host>
      );
    }
    const trend = parseJson<number[]>(this.trend, []);
    const hasDelta = this.delta !== undefined && this.delta !== null && !Number.isNaN(Number(this.delta));
    const d = Number(this.delta);
    const up = d > 0;
    const flat = d === 0;
    const good = flat ? null : this.invert ? !up : up;
    const tone = good === null ? 'flat' : good ? 'good' : 'bad';
    const period = this.period || t('vsPrevious');
    const toneWord = good === null ? t('unchanged') : good ? t('better') : t('worse');

    return (
      <Host>
        <div class={`sami-stat sami-stat--${this.variant}`}>
          <div class="sami-stat__head">
            <p class="sami-stat__label">{this.label}</p>
            {trend.length > 1 ? this.sparkline(trend) : null}
          </div>
          <p class="sami-stat__value">{this.value}</p>
          {hasDelta ? (
            <p class="sami-stat__delta">
              <span class={`sami-stat__chip sami-stat__chip--${tone}`}>
                <sami-icon name={flat ? 'arrow-right' : up ? 'arrow-up-right' : 'arrow-down-right'} size={13} strokeWidth={2.5}></sami-icon>
                <span>{formatDelta(d, this.deltaSuffix)}</span>
                <span class="sami-visually-hidden"> ({toneWord})</span>
              </span>
              <span class="sami-stat__period">{period}</span>
            </p>
          ) : null}
          {this.hint ? <p class="sami-stat__hint">{this.hint}</p> : null}
        </div>
      </Host>
    );
  }
}
