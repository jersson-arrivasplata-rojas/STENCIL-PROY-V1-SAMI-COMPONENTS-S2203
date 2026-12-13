import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { closeDialog, isDialogOpen, openDialog } from '../../../utils/dialog';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { haptic, onBackButton } from '../../../utils/platform';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

export interface ActionSheetButton {
  /** Texto del botón. */
  label: string;
  /** Valor que llega en `samiSelect` (por defecto, el texto). */
  value?: string;
  /** Icono a la izquierda. */
  icon?: string;
  /** `destructive`: en rojo (eliminar, salir). `cancel`: va aparte, al final. */
  role?: 'destructive' | 'cancel';
  disabled?: boolean;
}

export interface ActionSheetResult {
  /** Valor del botón elegido; vacío si se canceló. */
  value?: string;
  /** `cancel` si se cerró sin elegir (botón Cancelar, fondo, Esc o «atrás»). */
  role?: 'destructive' | 'cancel' | 'selected';
  index?: number;
}

/**
 * Hoja de acciones (action sheet): lista de opciones que sube desde abajo, con
 * Cancelar aparte. Tiene el mismo diseño de SAMI en Android, iOS y escritorio; en
 * pantallas anchas no pasa de 640 px y queda centrada.
 * Atrapa el foco, se cierra con Esc, con el fondo o con el botón «atrás» de Android,
 * y devuelve el foco al elemento que la abrió.
 *
 * Desde código: `const { value } = await sami.actionSheet({ heading, buttons })`.
 */
@Component({
  tag: 'sami-action-sheet',
  styleUrl: 'action-sheet.scss',
})
export class ActionSheet {
  @Element() host: HTMLElement;

  /** Título (opcional) sobre las acciones. */
  @Prop() heading?: string;

  /** Texto bajo el título. */
  @Prop() description?: string;

  /** Acciones: JSON o array de `{ label, value?, icon?, role?, disabled? }`. */
  @Prop() buttons: string | ActionSheetButton[] = [];

  /** Abierta. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Texto del botón Cancelar si `buttons` no trae uno con `role: 'cancel'`. Vacío para quitarlo. */
  @Prop() cancelLabel?: string;

  /** Se emite al elegir una acción: `{ value, role, index }`. */
  @Event() samiSelect: EventEmitter<ActionSheetResult>;

  /** Se emite al cerrar, con lo elegido o `{ role: 'cancel' }`. */
  @Event() samiClose: EventEmitter<ActionSheetResult>;

  private dialogEl?: HTMLDialogElement;
  private titleId = uniqueId('sami-as-title');
  private result: ActionSheetResult = { role: 'cancel' };
  private offBack?: () => void;

  componentDidLoad() {
    if (this.open) this.onOpen(true);
  }

  disconnectedCallback() {
    unlockScroll(this);
    if (this.offBack) this.offBack();
  }

  @Watch('open')
  onOpen(open: boolean) {
    const dlg = this.dialogEl;
    if (!dlg) return;
    if (open && !isDialogOpen(dlg)) {
      this.result = { role: 'cancel' };
      openDialog(dlg, () => (this.open = false));
      lockScroll(this);
      this.offBack = onBackButton(() => {
        this.open = false;
      }, 100);
    } else if (!open && isDialogOpen(dlg)) {
      closeDialog(dlg);
    }
  }

  /** Abre la hoja. */
  @Method()
  async present() {
    this.open = true;
  }

  /** Cierra la hoja (como cancelar). */
  @Method()
  async dismiss() {
    this.open = false;
  }

  private list(): ActionSheetButton[] {
    const list = parseJson<ActionSheetButton[]>(this.buttons, []);
    return Array.isArray(list) ? list.filter(b => b && typeof b.label === 'string') : [];
  }

  private onNativeClose = () => {
    unlockScroll(this);
    if (this.offBack) this.offBack();
    this.offBack = undefined;
    if (this.open) this.open = false;
    this.samiClose.emit(this.result);
  };

  private onBackdrop = (ev: MouseEvent) => {
    if (ev.target === this.dialogEl) this.open = false;
  };

  private choose(b: ActionSheetButton, index: number) {
    if (b.disabled) return;
    haptic('selection');
    this.result = { value: b.value !== undefined ? b.value : b.label, role: b.role === 'cancel' ? 'cancel' : b.role || 'selected', index };
    if (b.role !== 'cancel') this.samiSelect.emit(this.result);
    this.open = false;
  }

  private btn(b: ActionSheetButton, index: number) {
    return (
      <button
        type="button"
        class={{ 'sami-action-sheet__btn': true, 'is-destructive': b.role === 'destructive', 'is-cancel': b.role === 'cancel' }}
        disabled={b.disabled}
        onClick={() => this.choose(b, index)}
      >
        {b.icon ? <sami-icon name={b.icon} size={20}></sami-icon> : null}
        <span>{b.label}</span>
      </button>
    );
  }

  render() {
    const all = this.list();
    const actions = all.map((b, i) => ({ b, i })).filter(x => x.b.role !== 'cancel');
    const own = all.map((b, i) => ({ b, i })).find(x => x.b.role === 'cancel');
    const cancelLabel = this.cancelLabel === undefined ? t('cancel') : this.cancelLabel;
    const cancel = own || (cancelLabel ? { b: { label: cancelLabel, role: 'cancel' as const }, i: -1 } : undefined);
    return (
      <Host>
        <dialog
          ref={el => (this.dialogEl = el as HTMLDialogElement)}
          class="sami-action-sheet"
          aria-labelledby={this.heading ? this.titleId : undefined}
          aria-label={this.heading ? undefined : t('asLabel')}
          onClose={this.onNativeClose}
          onClick={this.onBackdrop}
        >
          <div class="sami-action-sheet__wrap">
            <div class="sami-action-sheet__group" role="group">
              {this.heading || this.description ? (
                <header class="sami-action-sheet__head">
                  {this.heading ? (
                    <h2 class="sami-action-sheet__title" id={this.titleId}>
                      {this.heading}
                    </h2>
                  ) : null}
                  {this.description ? <p class="sami-action-sheet__desc">{this.description}</p> : null}
                </header>
              ) : null}
              {actions.map(x => this.btn(x.b, x.i))}
            </div>
            {cancel ? <div class="sami-action-sheet__group is-cancel">{this.btn(cancel.b, cancel.i)}</div> : null}
          </div>
        </dialog>
      </Host>
    );
  }
}
