import { Component, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';

export interface FactItem {
  /** Valor («120 m²», «3»). */
  value: string | number;
  /** Rótulo («dormitorios»). */
  label: string;
  icon?: string;
  /** Aclaración bajo el rótulo (solo en `tiles` y `list`). */
  hint?: string;
}

/**
 * Datos clave de un inmueble, producto, curso o evento: «120 m² · 3 dorm. ·
 * 2 baños · 1 estac.». `inline` los pone en una línea, `tiles` en casillas
 * con icono y `list` como lista de características (clave: valor) en
 * columnas. Usa `<dl>` para que se lean como pares.
 */
@Component({
  tag: 'sami-facts',
  styleUrl: 'facts.scss',
})
export class Facts {
  /** Datos (array o JSON). */
  @Prop() items: string | FactItem[] = [];

  /** Presentación. */
  @Prop({ reflect: true }) variant: 'inline' | 'tiles' | 'list' = 'inline';

  /** Columnas en `list` (en pantallas anchas). */
  @Prop() columns: number = 2;

  /** Nombre accesible del grupo. */
  @Prop() label?: string;

  render() {
    const items = parseJson<FactItem[]>(this.items, []);
    return (
      <Host>
        <dl class={`sami-facts sami-facts--${this.variant}`} aria-label={this.label} style={this.variant === 'list' ? { '--sami-facts-cols': String(this.columns) } : undefined}>
          {items.map(i =>
            this.variant === 'list' ? (
              <div class="sami-facts__item">
                <dt>
                  {i.icon ? <sami-icon name={i.icon} size={16}></sami-icon> : null}
                  {i.label}
                </dt>
                <dd>
                  {i.value}
                  {i.hint ? <span class="sami-facts__hint">{i.hint}</span> : null}
                </dd>
              </div>
            ) : (
              <div class="sami-facts__item">
                {i.icon ? <sami-icon class="sami-facts__icon" name={i.icon} size={this.variant === 'tiles' ? 20 : 16}></sami-icon> : null}
                <dt class="sami-facts__label">
                  {i.label}
                  {i.hint && this.variant === 'tiles' ? <span class="sami-facts__hint">{i.hint}</span> : null}
                </dt>
                <dd class="sami-facts__value">{i.value}</dd>
              </div>
            ),
          )}
        </dl>
      </Host>
    );
  }
}
