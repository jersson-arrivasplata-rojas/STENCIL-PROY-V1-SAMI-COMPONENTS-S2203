import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Marcador de carga con la forma del contenido final (evita saltos de layout).
 */
@Component({
  tag: 'sami-skeleton',
  styleUrl: 'skeleton.scss',
})
export class Skeleton {
  /** Ancho CSS. */
  @Prop() width: string = '100%';

  /** Alto CSS (por línea). */
  @Prop() height: string = '12px';

  /** Número de líneas de texto; la última es más corta. */
  @Prop() lines: number = 1;

  /** Radio CSS. */
  @Prop() radius: string = '6px';

  render() {
    const n = Math.max(1, this.lines);
    return (
      <Host aria-hidden="true">
        {Array.from({ length: n }).map((_, i) => (
          <span
            class="sami-skeleton"
            style={{
              width: n > 1 && i === n - 1 ? '62%' : this.width,
              height: this.height,
              borderRadius: this.radius,
            }}
          ></span>
        ))}
      </Host>
    );
  }
}
