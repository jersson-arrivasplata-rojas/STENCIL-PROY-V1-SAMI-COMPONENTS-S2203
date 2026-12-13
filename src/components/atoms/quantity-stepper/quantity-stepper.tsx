import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { t } from '../../../utils/i18n';
import { numberFormat } from '../../../utils/format';

/**
 * Cantidad con − y + para carritos, menús y entradas. Con `collapsible`
 * (por defecto) y cantidad 0 se ve como un botón «Agregar»; al pulsarlo pasa a
 * − 1 +, y en 1 el − se convierte en papelera. El foco sigue al control que
 * aparece, para no perderse con teclado.
 */
@Component({
  tag: 'sami-quantity-stepper',
  styleUrl: 'quantity-stepper.scss',
})
export class QuantityStepper {
  @Element() el: HTMLElement;

  /** Cantidad actual. */
  @Prop({ mutable: true, reflect: true }) value: number = 0;

  /** Mínimo (con `collapsible`, 0 muestra el botón «Agregar»). */
  @Prop() min: number = 0;

  /** Máximo. */
  @Prop() max: number = 99;

  /** Paso de cada pulsación. */
  @Prop() step: number = 1;

  /** Con cantidad 0 muestra un botón «Agregar» en lugar de − 0 +. */
  @Prop() collapsible: boolean = true;

  /** Texto del botón de agregar. */
  @Prop() addLabel?: string;

  /** Nombre del producto, para los nombres accesibles («Quitar un Lomo saltado»). */
  @Prop() name?: string;

  /** Nombre accesible del grupo (por defecto «Cantidad de …» con `name`, o «Cantidad»). */
  @Prop() label?: string;

  /** Tamaño. */
  @Prop({ reflect: true }) size: 'sm' | 'md' = 'md';

  /** `solid`: botón de acento; `outline`: borde. */
  @Prop({ reflect: true }) variant: 'solid' | 'outline' = 'solid';

  /** Deshabilitado (p. ej. producto agotado). */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Al cambiar la cantidad. */
  @Event() samiChange: EventEmitter<number>;

  private focusAfter: 'add' | 'plus' | null = null;

  @Watch('value')
  clamp() {
    const v = Number(this.value) || 0;
    const c = Math.max(this.collapsible ? Math.min(0, this.min) : this.min, Math.min(this.max, v));
    if (c !== v) this.value = c;
  }

  /** Lleva el foco al control visible. */
  @Method()
  async setFocus() {
    (this.el.querySelector('.sami-qty__add, .sami-qty__btn--plus') as HTMLElement)?.focus();
  }

  private set(next: number, focus: 'add' | 'plus' | null = null) {
    const floor = this.collapsible ? 0 : this.min;
    if (this.collapsible && next > 0 && next < this.min) next = this.min;
    if (this.collapsible && next < this.min) next = 0;
    next = Math.max(floor, Math.min(this.max, next));
    if (next === this.value) return;
    this.value = next;
    this.focusAfter = focus;
    this.samiChange.emit(next);
  }

  componentDidRender() {
    if (!this.focusAfter) return;
    const sel = this.focusAfter === 'add' ? '.sami-qty__add' : '.sami-qty__btn--plus';
    this.focusAfter = null;
    (this.el.querySelector(sel) as HTMLElement)?.focus();
  }

  render() {
    const v = Number(this.value) || 0;
    const nf = numberFormat();
    const name = this.name || '';
    const iconSize = this.size === 'sm' ? 14 : 16;
    if (this.collapsible && v <= 0) {
      return (
        <Host>
          <button
            type="button"
            class="sami-qty__add"
            disabled={this.disabled}
            aria-label={name ? t('qtyAddName', { name }) : undefined}
            onClick={() => this.set(Math.max(this.min, this.step), 'plus')}
          >
            <sami-icon name="plus" size={iconSize}></sami-icon>
            <span>{this.addLabel || t('qtyAdd')}</span>
          </button>
        </Host>
      );
    }
    const removes = this.collapsible && v - this.step < Math.max(1, this.min);
    return (
      <Host>
        <div class="sami-qty" role="group" aria-label={this.label || (name ? t('qtyOf', { name }) : t('quantity'))}>
          <button
            type="button"
            class="sami-qty__btn sami-qty__btn--minus"
            disabled={this.disabled || (!this.collapsible && v <= this.min)}
            aria-label={removes ? (name ? t('qtyRemoveName', { name }) : t('qtyRemove')) : name ? t('qtyLessName', { name }) : t('qtyLess')}
            onClick={() => this.set(removes ? 0 : v - this.step, removes ? 'add' : null)}
          >
            <sami-icon name={removes ? 'trash' : 'minus'} size={iconSize}></sami-icon>
          </button>
          <output class="sami-qty__n" aria-live="polite">
            {nf.format(v)}
          </output>
          <button
            type="button"
            class="sami-qty__btn sami-qty__btn--plus"
            disabled={this.disabled || v >= this.max}
            aria-label={name ? t('qtyMoreName', { name }) : t('qtyMore')}
            onClick={() => this.set(v + this.step)}
          >
            <sami-icon name="plus" size={iconSize}></sami-icon>
          </button>
        </div>
      </Host>
    );
  }
}
