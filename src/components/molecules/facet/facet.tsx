import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface FacetOption {
  value: string;
  label: string;
  /** Resultados que quedarían con esta opción. */
  count?: number;
  icon?: string;
  disabled?: boolean;
}

/**
 * Grupo de filtros plegable para un panel de «Filtros avanzados»: título,
 * opciones con su número de resultados («Tours y excursiones (18)») y
 * «Ver más» cuando hay muchas. Casillas (`multiple`) o una sola opción.
 * Las opciones con 0 resultados se atenúan.
 */
@Component({
  tag: 'sami-facet',
  styleUrl: 'facet.scss',
})
export class Facet {
  /** Título del grupo. */
  @Prop() heading!: string;

  /** Icono junto al título. */
  @Prop() icon?: string;

  /** Opciones (array o JSON). */
  @Prop() options: string | FacetOption[] = [];

  /** Valores elegidos (array, JSON o separados por comas). */
  @Prop({ mutable: true }) value: string | string[] = [];

  /** Varias opciones (casillas) o una (radio). */
  @Prop() multiple: boolean = true;

  /** Opciones visibles antes de «Ver más» (0 = todas). */
  @Prop() limit: number = 5;

  /** Plegado. */
  @Prop({ mutable: true, reflect: true }) collapsed: boolean = false;

  /** Se puede plegar. */
  @Prop() collapsible: boolean = true;

  /** Oculta los recuentos. */
  @Prop() hideCounts: boolean = false;

  @State() expanded = false;

  /** Al cambiar; detalle: valores elegidos. */
  @Event() samiChange: EventEmitter<string[]>;

  private id = uniqueId('sami-facet');

  private list(): FacetOption[] {
    return parseJson<FacetOption[]>(this.options, []);
  }

  private selected(): string[] {
    if (Array.isArray(this.value)) return this.value;
    const s = String(this.value || '').trim();
    if (!s) return [];
    if (s[0] === '[') return parseJson<string[]>(s, []);
    return s.split(',').map(x => x.trim()).filter(Boolean);
  }

  /** Quita todo lo elegido. */
  @Method()
  async clear() {
    this.value = [];
    this.samiChange.emit([]);
  }

  private set(v: string, on: boolean) {
    const cur = this.selected();
    const next = this.multiple ? (on ? [...cur.filter(x => x !== v), v] : cur.filter(x => x !== v)) : on ? [v] : [];
    this.value = next;
    this.samiChange.emit(next);
  }

  render() {
    const list = this.list();
    const sel = this.selected();
    const nf = new Intl.NumberFormat(getLocale());
    const limit = this.limit > 0 && !this.expanded ? this.limit : list.length;
    // Lo elegido siempre a la vista aunque esté más allá del límite
    const shown = list.filter((o, i) => i < limit || sel.includes(o.value));
    const hidden = list.length - shown.length;
    const bodyId = `${this.id}-b`;
    const n = sel.length;
    return (
      <Host>
        <fieldset class={{ 'sami-facet': true, 'is-collapsed': this.collapsed }}>
          <legend class="sami-visually-hidden">{this.heading}</legend>
          <div class="sami-facet__head" aria-hidden="true" hidden={this.collapsible}>
            {this.icon ? <sami-icon name={this.icon} size={16}></sami-icon> : null}
            <span class="sami-facet__title">{this.heading}</span>
          </div>
          {this.collapsible ? (
            <button type="button" class="sami-facet__toggle" aria-expanded={this.collapsed ? 'false' : 'true'} aria-controls={bodyId} onClick={() => (this.collapsed = !this.collapsed)}>
              {this.icon ? <sami-icon name={this.icon} size={16}></sami-icon> : null}
              <span class="sami-facet__title">{this.heading}</span>
              {n > 0 ? <span class="sami-facet__badge">{t(n === 1 ? 'filterSelectedOne' : 'filterSelected', { n })}</span> : null}
              <sami-icon class="sami-facet__chev" name="chevron-down" size={16}></sami-icon>
            </button>
          ) : null}
          <div class="sami-facet__body" id={bodyId} hidden={this.collapsed}>
            {shown.map(o => {
              const on = sel.includes(o.value);
              const zero = o.count === 0 && !on;
              const oid = `${this.id}-${o.value}`.replace(/[^\w-]/g, '_');
              return (
                <label class={{ 'sami-facet__opt': true, 'is-on': on, 'is-zero': zero, 'is-disabled': !!o.disabled }} htmlFor={oid}>
                  <input
                    id={oid}
                    type={this.multiple ? 'checkbox' : 'radio'}
                    name={this.multiple ? undefined : this.id}
                    class={this.multiple ? 'sami-facet__check' : 'sami-facet__radio'}
                    checked={on}
                    disabled={o.disabled}
                    onChange={(ev: Event) => this.set(o.value, (ev.target as HTMLInputElement).checked)}
                  />
                  {o.icon ? <sami-icon name={o.icon} size={16}></sami-icon> : null}
                  <span class="sami-facet__label">{o.label}</span>
                  {!this.hideCounts && o.count != null ? <span class="sami-facet__count">{nf.format(o.count)}</span> : null}
                </label>
              );
            })}
            {hidden > 0 || (this.expanded && this.limit > 0 && list.length > this.limit) ? (
              <button type="button" class="sami-facet__more" aria-expanded={this.expanded ? 'true' : 'false'} onClick={() => (this.expanded = !this.expanded)}>
                {this.expanded ? t('showLess') : t('showMoreN', { n: hidden })}
              </button>
            ) : null}
          </div>
        </fieldset>
      </Host>
    );
  }
}
