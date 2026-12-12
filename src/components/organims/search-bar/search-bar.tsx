import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop } from '@stencil/core';
import { t } from '../../../utils/i18n';

/**
 * Buscador de varios campos en una sola barra (destino · fechas · viajeros ·
 * servicio + «Buscar»), como el de los sitios de viajes, reservas o
 * inmobiliarias. Cada segmento es un `sami-search-field`.
 *
 * - Solo un segmento abierto a la vez; el activo se resalta.
 * - Al elegir un destino o completar las fechas pasa solo al siguiente segmento.
 * - En pantallas estrechas los segmentos se apilan.
 * - Enviar (botón o Intro) emite `samiSearch` con `{ name: valor }` de cada segmento.
 *
 * @slot - Segmentos `sami-search-field`.
 */
@Component({
  tag: 'sami-search-bar',
  styleUrl: 'search-bar.scss',
})
export class SearchBar {
  @Element() host!: HTMLElement;

  /** Nombre accesible del buscador. */
  @Prop() label?: string;

  /** Texto del botón. */
  @Prop() submitLabel?: string;

  /** Botón solo con icono (barra compacta). */
  @Prop() iconOnly: boolean = false;

  /** Tamaño. */
  @Prop({ reflect: true }) size: 'md' | 'lg' = 'lg';

  /** Pasa al siguiente segmento al completar uno. */
  @Prop() autoAdvance: boolean = true;

  /** Enviaron la búsqueda; detalle: valores por `name` (y `data` si el segmento la tiene). */
  @Event() samiSearch: EventEmitter<Record<string, unknown>>;

  private fields(): any[] {
    return Array.from(this.host.querySelectorAll('sami-search-field'));
  }

  /** Valores actuales por `name`. */
  @Method()
  async getValues(): Promise<Record<string, unknown>> {
    const out: Record<string, unknown> = {};
    this.fields().forEach((f, i) => {
      const key = f.name || `field${i + 1}`;
      out[key] = f.data !== undefined && f.data !== null ? f.data : f.value;
      out[`${key}Text`] = f.value;
    });
    return out;
  }

  @Listen('samiOpen')
  onFieldOpen(ev: Event) {
    const src = ev.target as HTMLElement;
    if (src.tagName !== 'SAMI-SEARCH-FIELD') return;
    this.fields().forEach(f => f !== src && f.open && (f.open = false));
    this.host.classList.add('has-open');
  }

  @Listen('samiClose')
  onFieldClose() {
    requestAnimationFrame(() => {
      if (!this.fields().some(f => f.open)) this.host.classList.remove('has-open');
    });
  }

  @Listen('samiAdvance')
  onAdvance(ev: Event) {
    if (!this.autoAdvance) return;
    const list = this.fields();
    const i = list.indexOf(ev.target);
    const next = list[i + 1];
    if (next) {
      next.show(true);
    } else {
      this.host.querySelector<HTMLElement>('.sami-sbar__submit button')?.focus();
    }
  }

  private submit = async (ev?: Event) => {
    ev?.preventDefault();
    this.fields().forEach(f => (f.open = false));
    this.samiSearch.emit(await this.getValues());
  };

  render() {
    const label = this.submitLabel || t('search');
    return (
      <Host>
        <form class="sami-sbar" role="search" aria-label={this.label || t('search')} onSubmit={this.submit} novalidate>
          <div class="sami-sbar__fields">
            <slot></slot>
          </div>
          <sami-button class="sami-sbar__submit" type="submit" variant="primary" shape="pill" icon="search" iconOnly={this.iconOnly} label={label} size={this.size === 'lg' ? 'lg' : 'md'}></sami-button>
        </form>
      </Host>
    );
  }
}
