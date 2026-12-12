import { Component, h, Host, Prop } from '@stencil/core';
import { encodeQr, qrPath, QrLevel } from '../../../utils/qr';
import { t } from '../../../utils/i18n';

/**
 * Código QR real (se puede escanear), dibujado en SVG sin librerías externas:
 * enlaces, pagos, comprobantes electrónicos, segundo factor, Wi-Fi…
 * Texto UTF-8, corrección de errores L/M/Q/H y zona de silencio configurable.
 */
@Component({
  tag: 'sami-qr-code',
  styleUrl: 'qr-code.scss',
})
export class QrCode {
  /** Texto o enlace que se codifica. */
  @Prop() value: string = '';

  /** Nivel de corrección: L (7 %), M (15 %), Q (25 %) o H (30 %). */
  @Prop() level: QrLevel = 'M';

  /** Lado en píxeles. */
  @Prop() size: number = 160;

  /** Zona de silencio en módulos (la norma pide 4). */
  @Prop() margin: number = 4;

  /** Color de los módulos. */
  @Prop() color: string = '#111111';

  /** Color de fondo (en tema oscuro conviene mantenerlo claro para que se pueda leer). */
  @Prop() background: string = '#ffffff';

  /** Nombre accesible. Por defecto «Código QR». */
  @Prop() label?: string;

  /** Muestra el texto codificado debajo (útil para enlaces y claves). */
  @Prop() showValue: boolean = false;

  render() {
    let path = '';
    let dim = 21 + this.margin * 2;
    let error = false;
    try {
      const q = encodeQr(this.value || ' ', { level: this.level });
      path = qrPath(q, this.margin);
      dim = q.size + this.margin * 2;
    } catch (e) {
      error = true;
    }
    return (
      <Host>
        <figure class="sami-qr">
          <svg
            class="sami-qr__svg"
            width={this.size}
            height={this.size}
            viewBox={`0 0 ${dim} ${dim}`}
            role="img"
            aria-label={error ? t('qrTooLong') : this.label || t('qrCode')}
            shape-rendering="crispEdges"
          >
            <rect width={dim} height={dim} fill={this.background}></rect>
            {path ? <path d={path} fill={this.color}></path> : null}
          </svg>
          {this.showValue && this.value ? <figcaption class="sami-qr__value">{this.value}</figcaption> : null}
        </figure>
      </Host>
    );
  }
}
