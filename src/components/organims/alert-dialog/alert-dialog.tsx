import { Component, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

type AlertDialogTone = 'success' | 'info' | 'warning' | 'danger' | 'question';

const ICONS: Record<AlertDialogTone, string> = {
  success: 'check',
  info: 'info',
  warning: 'alert-triangle',
  danger: 'x',
  question: 'help-circle',
};

/**
 * Alerta modal centrada con icono grande: «Pago recibido», «¿Eliminar la
 * reserva?», «No se pudo conectar»… Para confirmar o avisar de algo que
 * merece interrumpir.
 *
 * - `tone` decide color e icono (éxito, información, aviso, error, pregunta).
 * - `cancel-label` añade el botón de cancelar (si no, es solo un aviso).
 * - `confirm-text` obliga a escribir una palabra antes de confirmar acciones
 *   irreversibles.
 * - `show()` devuelve una promesa: `true` si confirman, `false` si cancelan.
 *
 * @slot - Contenido extra bajo el mensaje (resumen, lista de lo que se perderá…).
 */
@Component({
  tag: 'sami-alert-dialog',
  styleUrl: 'alert-dialog.scss',
})
export class AlertDialog {
  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Tono: color, icono y si se anuncia como alerta. */
  @Prop({ reflect: true }) tone: AlertDialogTone = 'info';

  /** Título. */
  @Prop() heading!: string;

  /** Mensaje bajo el título. */
  @Prop() message?: string;

  /** Icono propio en lugar del del tono. */
  @Prop() icon?: string;

  /** Texto del botón principal. */
  @Prop() confirmLabel?: string;

  /** Texto del botón de cancelar (sin él no se muestra). */
  @Prop() cancelLabel?: string;

  /** Palabra que hay que escribir para habilitar el botón principal. */
  @Prop() confirmText?: string;

  /** Muestra el botón principal en estado de carga (p. ej. mientras se borra). */
  @Prop() loading: boolean = false;

  /** No se cierra al pulsar fuera. */
  @Prop() persistent: boolean = false;

  /** Se cierra solo tras estos milisegundos (avisos de éxito). 0 = no. */
  @Prop() autoClose: number = 0;

  @State() typed = '';

  /** Pulsaron el botón principal. */
  @Event() samiConfirm: EventEmitter<void>;

  /** Cancelaron (botón, Esc o fuera). */
  @Event() samiCancel: EventEmitter<void>;

  /** Se cerró, por la razón que sea. */
  @Event() samiClose: EventEmitter<{ confirmed: boolean }>;

  private dlg?: HTMLDialogElement;
  private id = uniqueId('sami-adlg');
  private resolver?: (ok: boolean) => void;
  private confirmed = false;
  private timer = 0;

  @Watch('open')
  onOpen(v: boolean) {
    const dlg = this.dlg;
    if (!dlg) return;
    if (v && !isDialogOpen(dlg)) {
      this.confirmed = false;
      this.typed = '';
      openDialog(dlg, () => this.backdrop());
      document.documentElement.classList.add('sami-modal-open');
      requestAnimationFrame(() => this.focusDefault());
      clearTimeout(this.timer);
      if (this.autoClose > 0) this.timer = window.setTimeout(() => this.finish(true), this.autoClose);
    } else if (!v && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  componentDidLoad() {
    this.dlg?.addEventListener('cancel', this.onCancelEvt);
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  /** Abre y espera la respuesta: `true` si confirman. */
  @Method()
  async show(): Promise<boolean> {
    if (this.resolver) this.resolver(false);
    this.open = true;
    return new Promise<boolean>(res => (this.resolver = res));
  }

  /** Cierra (cuenta como cancelar si no se confirmó). */
  @Method()
  async hide() {
    this.finish(false);
  }

  private focusDefault() {
    if (!this.dlg) return;
    const sel = this.confirmText ? 'input' : this.tone === 'danger' && this.cancelLabel ? '.sami-adlg__cancel button' : '.sami-adlg__confirm button';
    const el = this.dlg.querySelector<HTMLElement>(sel);
    if (el) el.focus();
  }

  private onCancelEvt = (ev: Event) => {
    ev.preventDefault();
    this.finish(false);
  };

  private backdrop() {
    if (this.persistent) {
      this.dlg?.classList.remove('is-bounce');
      void this.dlg?.offsetWidth;
      this.dlg?.classList.add('is-bounce');
      return;
    }
    this.finish(false);
  }

  private onClickDialog = (ev: MouseEvent) => {
    if (ev.target === this.dlg) this.backdrop();
  };

  private finish(ok: boolean) {
    clearTimeout(this.timer);
    if (ok) {
      this.confirmed = true;
      this.samiConfirm.emit();
    } else {
      this.samiCancel.emit();
    }
    this.open = false;
  }

  private onNativeClose = () => {
    document.documentElement.classList.remove('sami-modal-open');
    if (this.open) this.open = false;
    const ok = this.confirmed;
    if (this.resolver) {
      this.resolver(ok);
      this.resolver = undefined;
    }
    this.samiClose.emit({ confirmed: ok });
  };

  private ready() {
    return !this.confirmText || this.typed.trim().toLowerCase() === this.confirmText.trim().toLowerCase();
  }

  render() {
    const tone = ICONS[this.tone] ? this.tone : 'info';
    const urgent = tone === 'danger' || tone === 'warning' || tone === 'question';
    const confirmVariant = tone === 'danger' ? 'danger' : 'primary';
    const confirm = this.confirmLabel || (this.cancelLabel ? t('confirm') : t('accept'));
    return (
      <Host>
        <dialog
          ref={el => (this.dlg = el as HTMLDialogElement)}
          class={{ 'sami-adlg': true, [`sami-adlg--${tone}`]: true }}
          role={urgent ? 'alertdialog' : 'dialog'}
          aria-labelledby={`${this.id}-t`}
          aria-describedby={this.message ? `${this.id}-d` : undefined}
          onClose={this.onNativeClose}
          onClick={this.onClickDialog}
          onAnimationEnd={(ev: AnimationEvent) => ev.animationName === 'sami-adlg-bounce' && this.dlg?.classList.remove('is-bounce')}
        >
          <div class="sami-adlg__box">
            <span class="sami-adlg__icon" aria-hidden="true">
              <sami-icon name={this.icon || ICONS[tone]} size={30}></sami-icon>
            </span>
            <h2 class="sami-adlg__title" id={`${this.id}-t`}>
              {this.heading}
            </h2>
            {this.message ? (
              <p class="sami-adlg__msg" id={`${this.id}-d`}>
                {this.message}
              </p>
            ) : null}
            <div class="sami-adlg__extra">
              <slot></slot>
            </div>
            {this.confirmText ? (
              <label class="sami-adlg__typed">
                <span>{t('typeToConfirm', { word: this.confirmText })}</span>
                <input
                  type="text"
                  class="sami-input"
                  autocomplete="off"
                  spellcheck={false}
                  value={this.typed}
                  onInput={(ev: Event) => (this.typed = (ev.target as HTMLInputElement).value)}
                  onKeyDown={(ev: KeyboardEvent) => {
                    if (ev.key === 'Enter' && this.ready()) {
                      ev.preventDefault();
                      this.finish(true);
                    }
                  }}
                />
              </label>
            ) : null}
            <div class="sami-adlg__actions">
              {this.cancelLabel ? <sami-button class="sami-adlg__cancel" label={this.cancelLabel} onClick={() => this.finish(false)}></sami-button> : null}
              <sami-button
                class="sami-adlg__confirm"
                variant={confirmVariant}
                label={confirm}
                loading={this.loading}
                disabled={!this.ready()}
                onClick={() => this.ready() && !this.loading && this.finish(true)}
              ></sami-button>
            </div>
            {this.autoClose > 0 ? <span class="sami-adlg__timer" style={{ animationDuration: `${this.autoClose}ms` }} aria-hidden="true"></span> : null}
          </div>
        </dialog>
      </Host>
    );
  }
}
