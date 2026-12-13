import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface PayMethod {
  /** Nombre del medio («Yape», «Transferencia · Banco Norte»). */
  name: string;
  /** Dato para pagar: número de celular, cuenta, CCI, alias. */
  value: string;
  /** Detalle bajo el dato («Cuenta de ahorros en soles»). */
  detail?: string;
  /** Marcas que aceptan ese dato, como insignias («Yape», «Plin»). */
  brands?: string[];
  /** Texto que se copia (por defecto `value`; p. ej. sin espacios). */
  copyValue?: string;
  /** Sin botón de copiar. */
  noCopy?: boolean;
}

/**
 * Datos para pagar o donar por transferencia o billetera: número de Yape o
 * Plin, cuenta y CCI, cada uno con su botón «Copiar», el titular y la nota
 * de qué hacer después («Envía la captura por WhatsApp»). `layout="inline"`
 * pone un único medio en una fila (pie de página, «Apoya mis proyectos»).
 *
 * No procesa pagos: solo muestra y copia los datos. Para cobrar con tarjeta
 * usa una pasarela.
 */
@Component({
  tag: 'sami-pay-info',
  styleUrl: 'pay-info.scss',
})
export class PayInfo {
  /** Medios: array o JSON `[{ "name": "Yape", "value": "+51 900 000 123", "brands": ["Yape", "Plin"] }]`. */
  @Prop() methods: string | PayMethod[] = [];

  /** Título («Formas de pago»). */
  @Prop() heading?: string;

  /** Titular de las cuentas («A nombre de Norte Labs S.A.C.»). */
  @Prop() holder?: string;

  /** Indicación final (qué hacer después de pagar). */
  @Prop() note?: string;

  /** `card` (tarjeta con un medio por columna) o `inline` (una fila compacta). */
  @Prop({ reflect: true }) layout: 'card' | 'inline' = 'card';

  private id = uniqueId('sami-pay');

  private showName(m: PayMethod): boolean {
    const brands = (m.brands || []).map(b => b.toLowerCase());
    if (!brands.length) return true;
    if (this.layout === 'inline') return false;
    return brands.indexOf((m.name || '').toLowerCase()) < 0;
  }

  render() {
    const methods = parseJson<PayMethod[]>(this.methods, []).filter(m => m && m.value);
    const titled = !!this.heading;
    return (
      <Host>
        <section class={`sami-pay sami-pay--${this.layout}`} aria-labelledby={titled ? `${this.id}-h` : undefined} aria-label={titled ? undefined : t('payInfoLabel')}>
          {titled || this.holder ? (
            <header class="sami-pay__head">
              {titled ? (
                <p class="sami-pay__heading" id={`${this.id}-h`}>
                  {this.heading}
                </p>
              ) : null}
              {this.holder ? <p class="sami-pay__holder">{this.holder}</p> : null}
            </header>
          ) : null}
          <ul class="sami-pay__list">
            {methods.map(m => (
              <li class="sami-pay__method">
                <div class="sami-pay__name">
                  {m.brands && m.brands.length ? (
                    <span class="sami-pay__brands">
                      {m.brands.map(b => (
                        <span class="sami-pay__brand">{b}</span>
                      ))}
                    </span>
                  ) : null}
                  {/* El nombre se ve salvo que ya sea una de las marcas o la fila sea compacta con marcas */}
                  {this.showName(m) ? <span class="sami-pay__label">{m.name}</span> : <span class="sami-visually-hidden">{m.name}</span>}
                </div>
                <p class="sami-pay__value" translate="no">
                  {m.value}
                </p>
                {m.detail ? <p class="sami-pay__detail">{m.detail}</p> : null}
                {m.noCopy ? null : (
                  <sami-copy-button class="sami-pay__copy" text={m.copyValue || m.value} size="sm" variant="secondary" label={t('copy')} copiedLabel={t('copied')}></sami-copy-button>
                )}
              </li>
            ))}
          </ul>
          {this.note ? <p class="sami-pay__note">{this.note}</p> : null}
        </section>
      </Host>
    );
  }
}
