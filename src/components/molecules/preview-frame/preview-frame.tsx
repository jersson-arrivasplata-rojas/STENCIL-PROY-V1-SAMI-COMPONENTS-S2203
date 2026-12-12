import { Component, h, Host, Prop } from '@stencil/core';

/**
 * Marco de vista previa: muestra una pantalla como se vería en un navegador
 * de escritorio o en un móvil. Lo de dentro se adapta al ancho del marco
 * (container queries), así que sirve para enseñar diseños responsive.
 *
 * @slot - La pantalla que se previsualiza.
 */
@Component({
  tag: 'sami-preview-frame',
  styleUrl: 'preview-frame.scss',
})
export class PreviewFrame {
  /** Dispositivo. */
  @Prop({ reflect: true }) device: 'desktop' | 'mobile' = 'desktop';

  /** Dirección que se muestra en la barra (solo decorativa). */
  @Prop() url?: string;

  /** Nombre accesible de la región («Vista previa: inicio de sesión»). */
  @Prop() label: string = 'Vista previa';

  /** Alto mínimo del área de la pantalla, en px. */
  @Prop() minHeight: number = 560;

  render() {
    return (
      <Host>
        <section class={`sami-frame sami-frame--${this.device}`} aria-label={this.label}>
          <div class="sami-frame__bar" aria-hidden="true">
            {this.device === 'desktop' ? [<i></i>, <i></i>, <i></i>] : <span class="sami-frame__notch"></span>}
            {this.device === 'desktop' && this.url ? <span class="sami-frame__url">{this.url}</span> : null}
          </div>
          <div class="sami-frame__view" style={{ 'minHeight': `${this.minHeight}px`, '--sami-auth-min-height': `${this.minHeight}px` }}>
            <slot></slot>
          </div>
        </section>
      </Host>
    );
  }
}
