import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { formatValue, parseJson, uniqueId } from '../../../utils/format';

export interface ChipOption {
  value: string;
  label: string;
  /** Recuento junto al texto (p. ej. resultados por filtro). */
  count?: number;
  icon?: string;
  disabled?: boolean;
}

/**
 * Chips de filtro que se activan y desactivan (botones con aria-pressed).
 * Con `multiple` se combinan; sin él, uno a la vez (y se puede desmarcar).
 *
 * Para valores que escribe el usuario (correos, etiquetas) usa sami-chips-input.
 */
@Component({
  tag: 'sami-chip-group',
  styleUrl: 'chip-group.scss',
})
export class ChipGroup {
  /** Nombre accesible del grupo. */
  @Prop() label?: string;

  /** Muestra el nombre como título visible. */
  @Prop() showLabel: boolean = false;

  /** Opciones: array o JSON `[{ "value": "a", "label": "A", "count": 12 }]`. */
  @Prop() options: string | Array<ChipOption | string> = [];

  /** Valor: string, o array/JSON con `multiple`. */
  @Prop({ mutable: true }) value: string | string[] = '';

  /** Permite varias activas. */
  @Prop() multiple: boolean = false;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Se emite al cambiar: string, o string[] con `multiple`. */
  @Event() samiChange: EventEmitter<string | string[]>;

  private id = uniqueId('sami-chips');

  private selected(): string[] {
    if (this.multiple) {
      const v = parseJson<string[] | string>(this.value, []);
      return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
    }
    return this.value ? [String(this.value)] : [];
  }

  private toggle(opt: ChipOption) {
    const cur = this.selected();
    const on = cur.indexOf(opt.value) >= 0;
    if (this.multiple) {
      const next = on ? cur.filter(v => v !== opt.value) : cur.concat(opt.value);
      this.value = next;
      this.samiChange.emit(next.slice());
    } else {
      this.value = on ? '' : opt.value;
      this.samiChange.emit(this.value as string);
    }
  }

  render() {
    const sel = this.selected();
    const options = parseJson<Array<ChipOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
    return (
      <Host>
        <div class={{ 'sami-chip-group': true, [`sami-chip-group--${this.size}`]: true }} role="group" aria-label={this.showLabel ? undefined : this.label} aria-labelledby={this.showLabel && this.label ? `${this.id}-label` : undefined}>
          {this.showLabel && this.label ? <span class="sami-chip-group__label" id={`${this.id}-label`}>{this.label}</span> : null}
          {options.map(opt => {
            const on = sel.indexOf(opt.value) >= 0;
            return (
              <button type="button" class={{ 'sami-chip': true, 'is-on': on }} aria-pressed={on ? 'true' : 'false'} disabled={opt.disabled} onClick={() => this.toggle(opt)}>
                {on ? <sami-icon class="sami-chip__check" name="check" size={14}></sami-icon> : opt.icon ? <sami-icon name={opt.icon} size={14}></sami-icon> : null}
                <span>{opt.label}</span>
                {opt.count !== undefined ? <span class="sami-chip__count">{formatValue(opt.count, 'compact')}</span> : null}
              </button>
            );
          })}
        </div>
      </Host>
    );
  }
}
