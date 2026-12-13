import { Component, Element, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { copyText, readCopySource } from '../../../utils/clipboard';
import { t } from '../../../utils/i18n';
import type { ButtonSize, ButtonVariant } from '../button/button';

/**
 * Copia texto al portapapeles y lo confirma (icono ✓ y aviso para lectores
 * de pantalla). El texto sale de `text` o de otro elemento con `target`
 * (su value si es un campo; si no, su texto visible).
 *
 * Funciona sin la Clipboard API (http, navegadores antiguos): usa copyText() de utils/clipboard.
 */
@Component({
  tag: 'sami-copy-button',
  styleUrl: 'copy-button.scss',
})
export class CopyButton {
  @Element() host: HTMLElement;

  /** Texto a copiar. */
  @Prop() text?: string;

  /** Selector CSS (p. ej. `#api-key`) del elemento cuyo contenido se copia. */
  @Prop() target?: string;

  /** Texto del botón (y nombre accesible con `iconOnly`). */
  @Prop() label?: string;

  /** Texto tras copiar. */
  @Prop() copiedLabel?: string;

  /** Solo icono. */
  @Prop() iconOnly: boolean = false;

  /** Variante del botón. */
  @Prop() variant: ButtonVariant = 'secondary';

  /** Tamaño. */
  @Prop() size: ButtonSize = 'md';

  /** Milisegundos que dura la confirmación. */
  @Prop() feedbackDuration: number = 2000;

  /** Se emite tras copiar; detalle: el texto copiado. */
  @Event() samiCopy: EventEmitter<string>;

  @State() status: 'idle' | 'copied' | 'error' = 'idle';

  private timer?: any;

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  private source(): string {
    if (this.text !== undefined && this.text !== null) return String(this.text);
    if (!this.target) return '';
    // Campos (también los de sami-text-field / sami-textarea, que viven en light DOM) o texto visible
    return readCopySource(document.querySelector(this.target));
  }

  private copy = async () => {
    const text = this.source();
    const ok = !!text && (await copyText(text));
    this.status = ok ? 'copied' : 'error';
    if (ok) this.samiCopy.emit(text);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.status = 'idle'), this.feedbackDuration);
  };

  render() {
    const base = this.label || t('copy');
    const copied = this.status === 'copied';
    const shown = copied ? this.copiedLabel || t('copied') : this.status === 'error' ? t('copyFailed') : base;
    return (
      <Host class={{ 'is-copied': copied }}>
        <sami-button
          variant={this.variant}
          size={this.size}
          icon={copied ? 'check' : this.status === 'error' ? 'alert-triangle' : 'copy'}
          iconOnly={this.iconOnly}
          label={this.iconOnly ? base : shown}
          onClick={this.copy}
        ></sami-button>
        <span class="sami-visually-hidden" role="status" aria-live="polite">
          {this.status === 'idle' ? '' : shown}
        </span>
      </Host>
    );
  }
}
