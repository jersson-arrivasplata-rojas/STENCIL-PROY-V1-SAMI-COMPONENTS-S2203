import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { t } from '../../../utils/i18n';
import { uniqueId } from '../../../utils/format';
import { resolveTone, statusIcon, ToneOrStatus } from '../../../utils/status';
import { hostChildren } from '../../../utils/slots';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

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

  disconnectedCallback() {
    unlockScroll(this);
  }

  componentWillLoad() {
    this.hasFooter = hostChildren(this.host).some(c => c.getAttribute('slot') === 'footer');
  }

  /** Título del diálogo (nombre accesible). */
  @Prop() heading: string = '';

  /** Descripción bajo el título. */
  @Prop() description?: string;

  /** Abierto/cerrado. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Ancho: sm 420px, md 560px, lg 760px, xl 1040px, 2xl 1320px o pantalla completa. */
  @Prop() size: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'fullscreen' = 'md';

  /** Pantalla completa solo por debajo de este ancho (sm 640, md 768, lg 1024). */
  @Prop() fullscreenBelow?: 'sm' | 'md' | 'lg';

  /** Si true, el clic en el fondo no cierra (formularios largos con cambios); el diálogo «rebota» para indicarlo. */
  @Prop() persistent: boolean = false;

  /**
   * `danger` o `critical` para confirmar acciones destructivas: icono de aviso y
   * `role="alertdialog"`. Acepta también los estados de `utils/status`
   * (`forbidden`, `expired`, `maintenance`…), con su icono.
   */
  @Prop() tone: 'default' | 'danger' | 'warning' | 'critical' | ToneOrStatus = 'default';

  /** Icono junto al título. */
  @Prop() icon?: string;

  /** Oculta la X (el diálogo debe ofrecer otra forma de cerrar en el pie). */
  @Prop() hideClose: boolean = false;

  /** Se emite al cerrar (Esc, fondo, botón X o close()). */
  @Event() samiClose: EventEmitter<void>;

  /** Se emite al abrir. */
  @Event() samiOpen: EventEmitter<void>;

  /**
   * Antes de cerrar por Esc, fondo o X; detalle: el motivo. Cancelable: con
   * `preventDefault()` el diálogo sigue abierto (p. ej. «¿Descartar cambios?»).
   */
  @Event({ cancelable: true }) samiRequestClose: EventEmitter<'escape' | 'backdrop' | 'close-button'>;

  private dialogEl?: HTMLDialogElement;
  private titleId = uniqueId('sami-modal-title');
  private descId = uniqueId('sami-modal-desc');

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      openDialog(dlg, () => this.request('backdrop'));
      lockScroll(this);
      this.samiOpen.emit();
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  componentDidLoad() {
    // `cancel` (Esc) no está en los tipos JSX de Stencil: se escucha a mano
    this.dialogEl?.addEventListener('cancel', this.onCancel);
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
    unlockScroll(this);
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  /** Cierre pedido por el usuario: respeta `persistent` y `samiRequestClose`. */
  private request(reason: 'escape' | 'backdrop' | 'close-button') {
    if (this.persistent && reason === 'backdrop') {
      this.bounce();
      return;
    }
    const ev = this.samiRequestClose.emit(reason);
    if (ev.defaultPrevented) {
      this.bounce();
      return;
    }
    this.open = false;
  }

  /** Pequeño rebote: «este diálogo no se cierra así». */
  private bounce() {
    const box = this.dialogEl;
    if (!box) return;
    box.classList.remove('is-bounce');
    void box.offsetWidth;
    box.classList.add('is-bounce');
  }

  private onBackdrop = (ev: MouseEvent) => {
    // El clic cae en el propio <dialog> solo fuera de la caja interior
    if (ev.target === this.dialogEl) this.request('backdrop');
  };

  /** Esc en <dialog> nativo dispara `cancel`: se decide aquí si se cierra. */
  private onCancel = (ev: Event) => {
    ev.preventDefault();
    this.request('escape');
  };

  render() {
    const toned = !!this.tone && this.tone !== 'default';
    const tone = toned ? resolveTone(this.tone, 'accent') : 'default';
    const icon = this.icon || (toned ? (this.tone === 'danger' || this.tone === 'warning' ? 'alert-triangle' : statusIcon(this.tone) || 'alert-triangle') : undefined);
    return (
      <Host>
        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class={{ 'sami-modal': true, [`sami-modal--${this.size}`]: true, [`sami-modal--fs-${this.fullscreenBelow}`]: !!this.fullscreenBelow, [`sami-modal--${tone}`]: toned }}
          role={tone === 'danger' || tone === 'critical' ? 'alertdialog' : undefined}
          aria-labelledby={this.titleId}
          aria-describedby={this.description ? this.descId : undefined}
          onClose={this.handleNativeClose}
          onAnimationEnd={(ev: AnimationEvent) => ev.animationName === 'sami-modal-bounce' && this.dialogEl?.classList.remove('is-bounce')}
          onClick={this.onBackdrop}
        >
          <div class="sami-modal__box">
            <header class="sami-modal__head">
              {icon ? (
                <span class={`sami-modal__icon sami-modal__icon--${tone}`} aria-hidden="true">
                  <sami-icon name={icon} size={18}></sami-icon>
                </span>
              ) : null}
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
              {this.hideClose ? null : <sami-button class="sami-modal__close" variant="ghost" size="sm" iconOnly icon="x" label={t('close')} onClick={() => this.request('close-button')}></sami-button>}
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
