import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { t } from '../../../utils/i18n';
import { onBackButton } from '../../../utils/platform';

/**
 * Carga a pantalla completa: bloquea la app mientras termina algo que no se puede
 * interrumpir (pagar, enviar, sincronizar). Muestra un indicador y un mensaje que se
 * anuncia a los lectores de pantalla. No se cierra con Esc ni con el botón «atrás».
 * Con `duration` se cierra sola. Desde código: `const l = sami.loading('Enviando…'); … l.dismiss()`.
 */
@Component({
  tag: 'sami-loading',
  styleUrl: 'loading.scss',
})
export class Loading {
  @Element() host: HTMLElement;

  /** Visible. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Mensaje bajo el indicador. */
  @Prop() message?: string;

  /** Se cierra sola tras estos milisegundos (0: no). */
  @Prop() duration: number = 0;

  /** Se emite al cerrarse. */
  @Event() samiClose: EventEmitter<void>;

  private dialogEl?: HTMLDialogElement;

  // Esc no quita la carga: el evento «cancel» del <dialog> se anula
  private setDialog = (el?: HTMLElement) => {
    if (el && el !== this.dialogEl) el.addEventListener('cancel', ev => ev.preventDefault());
    this.dialogEl = el as HTMLDialogElement;
  };
  private offBack?: () => void;
  private timer?: number;

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    this.release();
  }

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      openDialog(dlg);
      document.documentElement.classList.add('sami-modal-open');
      // El botón «atrás» no hace nada mientras carga
      this.offBack = onBackButton(() => undefined, 1000);
      window.clearTimeout(this.timer);
      if (this.duration > 0) this.timer = window.setTimeout(() => (this.open = false), this.duration);
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Muestra la carga. */
  @Method()
  async present() {
    this.open = true;
  }

  /** Quita la carga. */
  @Method()
  async dismiss() {
    this.open = false;
  }

  private release() {
    window.clearTimeout(this.timer);
    if (this.offBack) this.offBack();
    this.offBack = undefined;
    document.documentElement.classList.remove('sami-modal-open');
  }

  private onNativeClose = () => {
    this.release();
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  render() {
    const msg = this.message || t('loading');
    return (
      <Host>
        <dialog
          ref={this.setDialog}
          class="sami-loading"
          aria-label={msg}
          aria-busy="true"
          onClose={this.onNativeClose}
        >
          <div class="sami-loading__box" tabIndex={-1}>
            <span class="sami-loading__spin" aria-hidden="true">
              <sami-spinner size="lg"></sami-spinner>
            </span>
            <p class="sami-loading__msg" role="status" aria-live="polite">
              {msg}
            </p>
          </div>
        </dialog>
      </Host>
    );
  }
}
