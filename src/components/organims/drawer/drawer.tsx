import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { hostChildren } from '../../../utils/slots';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

/**
 * Panel lateral modal (offcanvas) para detalles, filtros o formularios largos
 * sin salir de la página. Atrapa el foco, se cierra con Esc o con clic en el
 * fondo y devuelve el foco al elemento que lo abrió.
 * En móvil ocupa todo el ancho.
 *
 * @slot - Contenido del panel (con scroll propio).
 * @slot footer - Acciones fijas al pie.
 */
@Component({
  tag: 'sami-drawer',
  styleUrl: 'drawer.scss',
})
export class Drawer {
  @Element() host: HTMLElement;

  /** Título del panel. */
  @Prop() heading: string = '';

  /** Texto bajo el título. */
  @Prop() description?: string;

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Lado desde el que entra. top/bottom: hoja horizontal (filtros rápidos, acciones en móvil). */
  @Prop() side: 'right' | 'left' | 'top' | 'bottom' = 'right';

  /** Ancho. */
  @Prop() size: 'sm' | 'md' | 'lg' = 'md';

  /** No se cierra con clic en el fondo (sí con Esc y con el botón cerrar). */
  @Prop() persistent: boolean = false;

  /** Se emite al abrir. */
  @Event() samiOpen: EventEmitter<void>;

  /** Se emite al cerrar. */
  @Event() samiClose: EventEmitter<void>;

  private dialogEl?: HTMLDialogElement;
  private titleId = uniqueId('sami-drawer-title');
  private hasFooter = false;

  disconnectedCallback() {
    unlockScroll(this);
  }

  componentWillLoad() {
    this.hasFooter = hostChildren(this.host).some(c => c.getAttribute('slot') === 'footer');
  }

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      openDialog(dlg, () => {
        if (!this.persistent) this.open = false;
      });
      lockScroll(this);
      this.samiOpen.emit();
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Abre el panel. */
  @Method()
  async show() {
    this.open = true;
  }

  /** Cierra el panel. */
  @Method()
  async close() {
    this.open = false;
  }

  private onNativeClose = () => {
    unlockScroll(this);
    if (this.open) this.open = false;
    this.samiClose.emit();
  };

  private onBackdrop = (ev: MouseEvent) => {
    if (!this.persistent && ev.target === this.dialogEl) this.open = false;
  };

  render() {
    return (
      <Host>
        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class={`sami-drawer sami-drawer--${this.side} sami-drawer--${this.size}`}
          aria-labelledby={this.titleId}
          onClose={this.onNativeClose}
          onClick={this.onBackdrop}
        >
          <div class="sami-drawer__box">
            <header class="sami-drawer__head">
              <div class="sami-drawer__titles">
                <h2 class="sami-drawer__title" id={this.titleId}>
                  {this.heading}
                </h2>
                {this.description ? <p class="sami-drawer__desc">{this.description}</p> : null}
              </div>
              <sami-button variant="ghost" size="sm" iconOnly icon="x" label={t('close')} onClick={() => (this.open = false)}></sami-button>
            </header>
            <div class="sami-drawer__body">
              <slot></slot>
            </div>
            <footer class={{ 'sami-drawer__foot': true, 'is-empty': !this.hasFooter }}>
              <slot name="footer"></slot>
            </footer>
          </div>
        </dialog>
      </Host>
    );
  }
}
