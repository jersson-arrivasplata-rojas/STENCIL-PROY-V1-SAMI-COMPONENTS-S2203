import { Component, Element, Event, EventEmitter, h, Host, Prop, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';

export interface TabItem {
  value: string;
  label: string;
  icon?: string;
  /** Contador junto a la etiqueta (p. ej. pendientes). */
  badge?: string | number;
  disabled?: boolean;
}

/**
 * Pestañas accesibles (patrón WAI-ARIA Tabs).
 * Los paneles son hijos con `data-tab="<value>"`; el componente les asigna
 * role="tabpanel", los enlaza con su pestaña y oculta los inactivos.
 *
 * Teclado: ← → cambian de pestaña, Inicio/Fin van a la primera/última.
 *
 * @slot - Paneles: `<div data-tab="resumen">…</div>`.
 */
@Component({
  tag: 'sami-tabs',
  styleUrl: 'tabs-nav.scss',
})
export class TabsNav {
  @Element() host: HTMLElement;

  /** Pestañas: array o JSON `[{ "value": "resumen", "label": "Resumen" }]`. */
  @Prop() items: string | TabItem[] = [];

  /** Pestaña activa. Por defecto, la primera habilitada. */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Estilo: subrayado (`line`) o píldora (`pill`). */
  @Prop() variant: 'line' | 'pill' = 'line';

  /** Nombre accesible de la lista de pestañas. */
  @Prop() label?: string;

  /** Disposición: pestañas arriba o en columna a la izquierda (ajustes, perfiles). En móvil la vertical pasa a horizontal. */
  @Prop() orientation: 'horizontal' | 'vertical' = 'horizontal';

  /** Se emite al cambiar de pestaña; el detalle es su value. */
  @Event() samiChange: EventEmitter<string>;

  private id = uniqueId('sami-tabs');
  private tabEls: HTMLButtonElement[] = [];

  private getItems(): TabItem[] {
    return parseJson<TabItem[]>(this.items, []);
  }

  private current(): string | undefined {
    const items = this.getItems();
    if (this.value && items.some(i => i.value === this.value)) return this.value;
    const first = items.find(i => !i.disabled);
    return first ? first.value : undefined;
  }

  @Watch('value')
  onValue() {
    this.syncPanels();
  }

  componentDidRender() {
    this.syncPanels();
  }

  /** Enlaza y muestra/oculta los paneles del light DOM. */
  private syncPanels() {
    const active = this.current();
    const panels = Array.prototype.slice.call(this.host.querySelectorAll('[data-tab]')) as HTMLElement[];
    panels.forEach(panel => {
      // Solo paneles propios, no los de unas pestañas anidadas
      if (panel.closest('sami-tabs') !== this.host) return;
      const value = panel.getAttribute('data-tab');
      panel.id = panel.id || `${this.id}-panel-${value}`;
      // Si el autor ya puso un id al panel, la pestaña debe apuntar a ese id
      const tab = this.host.querySelector(`#${this.id}-tab-${value}`);
      if (tab) tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `${this.id}-tab-${value}`);
      if (!panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '0');
      if (value === active) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', '');
    });
  }

  private select(item: TabItem, focus = false) {
    if (item.disabled) return;
    if (item.value !== this.current()) {
      this.value = item.value;
      this.samiChange.emit(item.value);
    }
    if (focus) {
      const idx = this.getItems().indexOf(item);
      if (this.tabEls[idx]) this.tabEls[idx].focus();
    }
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    const items = this.getItems();
    const enabled = items.filter(i => !i.disabled);
    if (!enabled.length) return;
    const pos = enabled.findIndex(i => i.value === this.current());
    let next: TabItem | undefined;
    const vertical = this.orientation === 'vertical';
    const fwd = vertical ? ['ArrowDown', 'Down', 'ArrowRight', 'Right'] : ['ArrowRight', 'Right'];
    const back = vertical ? ['ArrowUp', 'Up', 'ArrowLeft', 'Left'] : ['ArrowLeft', 'Left'];
    if (fwd.indexOf(ev.key) >= 0) next = enabled[(pos + 1) % enabled.length];
    else if (back.indexOf(ev.key) >= 0) next = enabled[(pos - 1 + enabled.length) % enabled.length];
    else if (ev.key === 'Home') next = enabled[0];
    else if (ev.key === 'End') next = enabled[enabled.length - 1];
    if (next) {
      ev.preventDefault();
      this.select(next, true);
    }
  };

  render() {
    const items = this.getItems();
    const active = this.current();
    // Sin paneles hijos (p. ej. pestañas que solo filtran) no se reserva espacio debajo
    const hasPanels = !!this.host.querySelector('[data-tab]');
    this.tabEls = [];
    return (
      <Host>
        <div class={`sami-tabs sami-tabs--${this.variant} sami-tabs--${this.orientation}`}>
          <div class="sami-tabs__list" role="tablist" aria-label={this.label} aria-orientation={this.orientation === 'vertical' ? 'vertical' : undefined} onKeyDown={this.onKeyDown}>
            {items.map((item, i) => {
              const selected = item.value === active;
              return (
                <button
                  ref={el => (this.tabEls[i] = el as HTMLButtonElement)}
                  type="button"
                  role="tab"
                  id={`${this.id}-tab-${item.value}`}
                  class={{ 'sami-tabs__tab': true, 'is-active': selected }}
                  aria-selected={selected ? 'true' : 'false'}
                  aria-controls={`${this.id}-panel-${item.value}`}
                  tabindex={selected ? 0 : -1}
                  disabled={item.disabled}
                  onClick={() => this.select(item)}
                >
                  {item.icon ? <sami-icon name={item.icon} size={16}></sami-icon> : null}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge !== null && item.badge !== '' ? <span class="sami-tabs__badge">{item.badge}</span> : null}
                </button>
              );
            })}
          </div>
          <div class={{ 'sami-tabs__panels': true, 'is-empty': !hasPanels }}>
            <slot></slot>
          </div>
        </div>
      </Host>
    );
  }
}
