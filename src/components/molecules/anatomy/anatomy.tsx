import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface AnatomySegment {
  /** Parte del nombre o código («ANGULAR», «V1», «22»). */
  text: string;
  /** Qué significa («Framework», «Versión», «Año»). */
  caption?: string;
  /** `strong` (relleno de tinta), `accent` (color de marca) o `default`. */
  tone?: 'default' | 'strong' | 'accent';
}

/**
 * Anatomía de un nombre o código: cada parte en su caja con lo que significa
 * debajo. Para convenciones de nombres (repositorios, SKU, números de serie,
 * códigos de pedido, matrículas) o para explicar un formato («AAAA-MM-DD»).
 * Es una lista ordenada: el lector de pantalla lee «ANGULAR, Framework»… y
 * el nombre completo va en el nombre accesible.
 */
@Component({
  tag: 'sami-anatomy',
  styleUrl: 'anatomy.scss',
})
export class Anatomy {
  /** Partes: array o JSON `[{ "text": "ANGULAR", "caption": "Framework", "tone": "strong" }]`. */
  @Prop() segments: string | AnatomySegment[] = [];

  /** Separador que se dibuja entre las partes (vacío = ninguno). */
  @Prop() separator: string = '-';

  /** Nombre accesible; por defecto, «Partes de» y el nombre completo. */
  @Prop() label?: string;

  render() {
    const segs = parseJson<AnatomySegment[]>(this.segments, []).filter(s => s && s.text);
    const full = segs.map(s => s.text).join(this.separator || '');
    return (
      <Host>
        <ol class="sami-anatomy" aria-label={this.label || t('anatomyOf', { name: full })} translate="no">
          {segs.map((s, i) => (
            <li class={`sami-anatomy__part sami-anatomy__part--${s.tone || 'default'}`}>
              {i > 0 && this.separator ? (
                <span class="sami-anatomy__sep" aria-hidden="true">
                  {this.separator}
                </span>
              ) : null}
              <span class="sami-anatomy__seg">
                <code class="sami-anatomy__text">{s.text}</code>
                {s.caption ? <span class="sami-anatomy__caption">{s.caption}</span> : null}
              </span>
            </li>
          ))}
        </ol>
      </Host>
    );
  }
}
