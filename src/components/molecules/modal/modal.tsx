import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { t } from '../../../utils/i18n';
import { uniqueId } from '../../../utils/format';

/**
 * Diálogo modal sobre <dialog> nativo: foco atrapado, Esc, capa superior y
 * devolución del foco al cerrar. Úsalo solo cuando la tarea necesite foco
 * protegido (crear, programar, compartir); lo demás va en línea.
 *
 * @slot - Cuerpo del diálogo.
 * @slot footer - Acciones (la principal a la derecha).
 */
@Component({
  tag: 'sami-modal',
  styleUrl: 'modal.scss',
})
export class Modal {
  @Element() host: HTMLElement;

  /** Hay contenido en el slot footer (sustituye a :has(), no disponible en navegadores antiguos). */
  private hasFooter = false;

  componentWillLoad() {
    this.hasFooter = Array.from(this.host.children).some(c => c.getAttribute('slot') === 'footer');
  }

  /** Título del diálogo (nombre accesible). */
  @Prop() heading: string = '';

  /** Descripción bajo el título. */
  @Prop() description?: string;

  /** Abierto/cerrado. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Ancho: sm 420px, md 560px, lg 760px. */
  @Prop() size: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen' = 'md';

  /** Si true, el clic en el fondo no cierra (formularios largos con cambios). */
  @Prop() persistent: boolean = false;

  /** Se emite al cerrar (Esc, fondo, botón X o close()). */
  @Event() samiClose: EventEmitter<void>;

  /** Se emite al abrir. */
  @Event() samiOpen: EventEmitter<void>;

  private dialogEl?: HTMLDialogElement;
  private titleId = uniqueId('sami-modal-title');
  private descId = uniqueId('sami-modal-desc');

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      openDialog(dlg, () => {
        if (!this.persistent) this.open = false;
      });
      document.documentElement.classList.add('sami-modal-open');
      this.samiOpen.emit();
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  /** Abre el diálogo. */
  @Method()
  async show() {
    this.open = true;
  }

  /** Cierra el diálogo. */
  @Method()
  async close() {
    this.open = false;
  }

  private handleNativeClose = () => {
    document.documentElement.classList.remove('sami-modal-open');
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  private onBackdrop = (ev: MouseEvent) => {
    if (this.persistent) return;
    // El clic cae en el propio <dialog> solo fuera de la caja interior
    if (ev.target === this.dialogEl) this.open = false;
  };

  render() {
    return (
      <Host>
        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class={`sami-modal sami-modal--${this.size}`}
          aria-labelledby={this.titleId}
          aria-describedby={this.description ? this.descId : undefined}
          onClose={this.handleNativeClose}
          onClick={this.onBackdrop}
        >
          <div class="sami-modal__box">
            <header class="sami-modal__head">
              <div class="sami-modal__titles">
                <h2 class="sami-modal__title" id={this.titleId}>
                  {this.heading}
                </h2>
                {this.description ? (
                  <p class="sami-modal__desc" id={this.descId}>
                    {this.description}
                  </p>
                ) : null}
              </div>
              <sami-button class="sami-modal__close" variant="ghost" size="sm" iconOnly icon="x" label={t('close')} onClick={() => (this.open = false)}></sami-button>
            </header>
            <div class="sami-modal__body">
              <slot></slot>
            </div>
            <footer class={{ 'sami-modal__foot': true, 'is-empty': !this.hasFooter }}>
              <slot name="footer"></slot>
            </footer>
          </div>
        </dialog>
      </Host>
    );
  }
}
