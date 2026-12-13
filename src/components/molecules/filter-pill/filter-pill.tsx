import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, Watch } from '@stencil/core';
import { Floating, focusables } from '../../../utils/floating';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Filtro rápido en forma de píldora («Precio ▾», «Duración ▾») que abre un
 * panel con cualquier control dentro (casillas, rango, radio…). Si está
 * activo se rellena y muestra el resumen o el número de opciones elegidas.
 * Una fila de píldoras + `sami-facet` en un lateral es el patrón de
 * filtros «rápidos + avanzados» de los buscadores de viajes o inmuebles.
 *
 * Sin panel (`toggle`), es un filtro de un toque («Wifi», «Piscina»).
 *
 * @slot - Contenido del panel.
 */
@Component({
  tag: 'sami-filter-pill',
  styleUrl: 'filter-pill.scss',
})
export class FilterPill {
  @Element() host!: HTMLElement;

  /** Texto de la píldora. */
  @Prop() label!: string;

  /** Icono a la izquierda. */
  @Prop() icon?: string;

  /** Resumen cuando está activo («S/ 50 – S/ 300»). Sustituye a la etiqueta. */
  @Prop() summary?: string;

  /** Número de opciones elegidas (se muestra como contador). */
  @Prop() count: number = 0;

  /** Activo (relleno). Por defecto: hay `summary` o `count`. */
  @Prop({ mutable: true, reflect: true }) active?: boolean;

  /** Píldora de un toque, sin panel: alterna `active`. */
  @Prop() toggle: boolean = false;

  /** Abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Ancho del panel. */
  @Prop() panelWidth: string = '320px';

  /** Pie con «Borrar» y «Aplicar». */
  @Prop() actions: boolean = false;

  /** Texto del botón de aplicar (p. ej. «Mostrar 36 resultados»). */
  @Prop() applyLabel?: string;

  /** Alineación del panel. */
  @Prop() align: 'start' | 'end' = 'start';

  /** Abierto o cerrado. */
  @Event() samiOpen: EventEmitter<void>;
  @Event() samiClose: EventEmitter<void>;

  /** «Aplicar» (y cierra). */
  @Event() samiApply: EventEmitter<void>;

  /** «Borrar». */
  @Event() samiClear: EventEmitter<void>;

  /** Cambió `active` en modo `toggle`; detalle: activo. */
  @Event() samiToggle: EventEmitter<boolean>;

  private id = uniqueId('sami-fpill');
  private btn?: HTMLButtonElement;
  private panel?: HTMLElement;
  private floating!: Floating;

  componentWillLoad() {
    this.floating = new Floating({
      host: this.host,
      anchor: () => this.btn,
      panel: () => this.panel,
      align: () => this.align,
      onRequestClose: reason => {
        this.open = false;
        if (reason === 'escape') this.btn?.focus();
      },
    });
  }

  disconnectedCallback() {
    this.floating?.stop();
  }

  @Watch('open')
  onOpen(v: boolean) {
    if (v) {
      requestAnimationFrame(() => {
        this.floating.start();
        focusables(this.panel)[0]?.focus();
      });
      this.samiOpen.emit();
    } else {
      this.floating.stop();
      this.samiClose.emit();
    }
  }

  /** Abre el panel. */
  @Method()
  async show() {
    if (!this.toggle) this.open = true;
  }

  /** Cierra el panel. */
  @Method()
  async hide() {
    this.open = false;
  }

  private isActive() {
    return this.active !== undefined && this.active !== null ? this.active : !!this.summary || this.count > 0;
  }

  private onClick = () => {
    if (this.toggle) {
      this.active = !this.isActive();
      this.samiToggle.emit(this.active);
      return;
    }
    this.open = !this.open;
  };

  render() {
    const on = this.isActive();
    const text = on && this.summary ? this.summary : this.label;
    return (
      <Host>
        <button
          ref={el => (this.btn = el as HTMLButtonElement)}
          type="button"
          class={{ 'sami-fpill': true, 'is-on': on, 'is-open': this.open }}
          aria-pressed={this.toggle ? (on ? 'true' : 'false') : undefined}
          aria-haspopup={this.toggle ? undefined : 'dialog'}
          aria-expanded={this.toggle ? undefined : this.open ? 'true' : 'false'}
          aria-controls={this.toggle ? undefined : `${this.id}-p`}
          aria-label={on && this.summary ? `${this.label}: ${this.summary}` : this.count > 0 ? `${this.label}, ${t(this.count === 1 ? 'filterSelectedOne' : 'filterSelected', { n: this.count })}` : undefined}
          onClick={this.onClick}
        >
          {this.icon ? <sami-icon name={this.icon} size={16}></sami-icon> : null}
          <span class="sami-fpill__text">{text}</span>
          {this.count > 0 && !this.summary ? (
            <span class="sami-fpill__count" aria-hidden="true">
              {this.count}
            </span>
          ) : null}
          {this.toggle ? null : <sami-icon class="sami-fpill__chev" name="chevron-down" size={14}></sami-icon>}
        </button>
        {this.toggle ? null : (
          <div
            ref={el => (this.panel = el as HTMLElement)}
            id={`${this.id}-p`}
            class="sami-fpill__panel"
            role="dialog"
            aria-label={this.label}
            hidden={!this.open}
            style={{ width: `min(${this.panelWidth}, calc(100vw - 16px))` }}
          >
            <div class="sami-fpill__body">
              <slot></slot>
            </div>
            {this.actions ? (
              <div class="sami-fpill__foot">
                <sami-button
                  variant="ghost"
                  size="sm"
                  label={t('clear')}
                  onClick={() => {
                    this.samiClear.emit();
                  }}
                ></sami-button>
                <sami-button
                  variant="primary"
                  size="sm"
                  label={this.applyLabel || t('apply')}
                  onClick={() => {
                    this.samiApply.emit();
                    this.open = false;
                    this.btn?.focus();
                  }}
                ></sami-button>
              </div>
            ) : null}
          </div>
        )}
      </Host>
    );
  }
}
