import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface BlueprintItem {
  /** Nombre del equipo o pieza («Mesa CNC · planta»). */
  label: string;
  /** Largo (eje horizontal), en la unidad del plano. */
  width: number;
  /** Alto o ancho (eje vertical). */
  height: number;
  /** `rect` (rectángulo) o `round` (círculo o elipse: diámetros). */
  shape?: 'rect' | 'round';
  /** Texto de la cota horizontal en lugar del número («Ø 1.000»). */
  widthLabel?: string;
  /** Texto de la cota vertical en lugar del número. */
  heightLabel?: string;
}

/** Margen del dibujo para las cotas (px): derecha y abajo. */
const PAD_END = 44;
const PAD_BOTTOM = 30;
const PAD = 6;

/**
 * Plano de medidas a escala común: dibuja cada equipo, pieza o espacio con
 * sus cotas, todos a la misma escala, para comparar de un vistazo (mesa de
 * corte, torno y fresa; tamaños de un local; envases de un producto).
 * Con una barra de escala opcional («1.000 mm · escala común»).
 *
 * Usa los colores del tema: dentro de `data-theme="dark"` queda como un plano
 * sobre fondo oscuro. Cada dibujo lleva su texto alternativo con las medidas.
 */
@Component({
  tag: 'sami-blueprint',
  styleUrl: 'blueprint.scss',
})
export class Blueprint {
  /** Piezas: array o JSON `[{ "label": "Mesa CNC", "width": 3500, "height": 1800 }]`. */
  @Prop() items: string | BlueprintItem[] = [];

  /** Unidad de las medidas. */
  @Prop() unit: string = 'mm';

  /** Píxeles que ocupa la medida más grande (fija la escala de todas). */
  @Prop() size: number = 320;

  /** Largo de la barra de escala en la unidad del plano (0 = sin barra). */
  @Prop() scaleBar: number = 0;

  /** Nombre accesible del plano. */
  @Prop() label?: string;

  private fmt(n: number): string {
    try {
      return new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 2 }).format(n);
    } catch (e) {
      return String(n);
    }
  }

  private renderItem(it: BlueprintItem, k: number) {
    const w = Math.max(8, it.width * k);
    const hgt = Math.max(8, it.height * k);
    const vw = Math.ceil(w + PAD + PAD_END);
    const vh = Math.ceil(hgt + PAD + PAD_BOTTOM);
    const x0 = PAD;
    const y0 = PAD;
    const wl = it.widthLabel || this.fmt(it.width);
    const hl = it.heightLabel || this.fmt(it.height);
    const alt = `${it.label}: ${wl} × ${hl} ${this.unit}`;
    const round = it.shape === 'round';
    const dimY = y0 + hgt + 12;
    const dimX = x0 + w + 12;
    return (
      <figure class="sami-blueprint__item">
        <figcaption class="sami-blueprint__label">{it.label}</figcaption>
        <svg class="sami-blueprint__svg" width={vw} height={vh} viewBox={`0 0 ${vw} ${vh}`} role="img" aria-label={alt}>
          {round ? (
            <ellipse class="sami-blueprint__shape" cx={x0 + w / 2} cy={y0 + hgt / 2} rx={w / 2} ry={hgt / 2}></ellipse>
          ) : (
            <rect class="sami-blueprint__shape" x={x0} y={y0} width={w} height={hgt}></rect>
          )}
          {round ? <path class="sami-blueprint__axis" d={`M${x0 - 3} ${y0 + hgt / 2}H${x0 + w + 3}M${x0 + w / 2} ${y0 - 3}V${y0 + hgt + 3}`}></path> : null}
          <path class="sami-blueprint__dim" d={`M${x0} ${dimY}H${x0 + w}M${x0} ${dimY - 4}V${dimY + 4}M${x0 + w} ${dimY - 4}V${dimY + 4}`}></path>
          <text class="sami-blueprint__value" x={x0 + w / 2} y={dimY + 15} text-anchor="middle">
            {wl}
          </text>
          <path class="sami-blueprint__dim" d={`M${dimX} ${y0}V${y0 + hgt}M${dimX - 4} ${y0}H${dimX + 4}M${dimX - 4} ${y0 + hgt}H${dimX + 4}`}></path>
          <text class="sami-blueprint__value" x={dimX + 8} y={y0 + hgt / 2} text-anchor="middle" transform={`rotate(90 ${dimX + 8} ${y0 + hgt / 2})`}>
            {hl}
          </text>
        </svg>
      </figure>
    );
  }

  render() {
    const items = parseJson<BlueprintItem[]>(this.items, []).filter(it => it && it.width > 0 && it.height > 0);
    const max = Math.max(1, ...items.map(it => Math.max(it.width, it.height)), this.scaleBar || 0);
    const k = Math.max(40, Number(this.size) || 320) / max;
    const bar = this.scaleBar > 0 ? this.scaleBar * k : 0;
    return (
      <Host>
        <div class="sami-blueprint" role="group" aria-label={this.label || t('blueprintLabel')}>
          <div class="sami-blueprint__items">{items.map(it => this.renderItem(it, k))}</div>
          {bar ? (
            <p class="sami-blueprint__scale">
              <span class="sami-blueprint__bar" style={{ width: `${bar}px` }} aria-hidden="true"></span>
              <span>{t('blueprintScale', { value: `${this.fmt(this.scaleBar)} ${this.unit}` })}</span>
            </p>
          ) : (
            <p class="sami-blueprint__scale">{t('blueprintUnit', { unit: this.unit })}</p>
          )}
        </div>
      </Host>
    );
  }
}
