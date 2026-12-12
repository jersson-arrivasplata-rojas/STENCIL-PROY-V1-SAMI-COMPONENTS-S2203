import { Component, Element, Event, EventEmitter, h, Host, Prop, Watch } from '@stencil/core';

/** Atributos que el botón nunca modifica en el destino (seguridad y estabilidad). */
const BLOCKED = /^(on|id$|style$|src$|href$|action$|formaction$|srcdoc$|xlink:href$)/i;

/**
 * Botón de dos estados (`aria-pressed`): negrita, favorito, «mostrar detalles».
 * Con `target` además alterna una clase o un atributo de otro elemento, sin
 * escribir JavaScript (equivale al «toggler»):
 *
 *   <sami-toggle-button label="Modo compacto" target="#tabla" value="is-compact"></sami-toggle-button>
 *   <sami-toggle-button label="Ver filtros" target="#filtros" attribute="hidden" pressed></sami-toggle-button>
 *
 * Con `attribute="hidden"` el estado se invierte: pulsado = visible.
 */
@Component({
  tag: 'sami-toggle-button',
  styleUrl: 'toggle-button.scss',
})
export class ToggleButton {
  @Element() host: HTMLElement;

  /** Texto (y nombre accesible). */
  @Prop() label: string = '';

  /** Texto cuando está pulsado (opcional; el nombre accesible no cambia). */
  @Prop() labelPressed?: string;

  /** Icono. */
  @Prop() icon?: string;

  /** Icono cuando está pulsado (p. ej. `star` → `star-filled`). */
  @Prop() iconPressed?: string;

  /** Solo icono (`label` queda como nombre accesible). */
  @Prop() iconOnly: boolean = false;

  /** Estado. */
  @Prop({ mutable: true, reflect: true }) pressed: boolean = false;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Deshabilitado. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Selector del elemento que se modifica al alternar. */
  @Prop() target?: string;

  /** Atributo que se alterna en el destino: `class` (por defecto) u otro (`hidden`, `open`, `data-*`, `aria-*`). */
  @Prop() attribute: string = 'class';

  /** Valor: la clase que se alterna, o el valor del atributo (vacío = atributo booleano). */
  @Prop() value: string = '';

  /** Cambio de estado; detalle: pulsado. */
  @Event() samiChange: EventEmitter<boolean>;

  componentDidLoad() {
    this.apply();
  }

  @Watch('pressed')
  onPressed() {
    this.apply();
  }

  private targets(): HTMLElement[] {
    if (!this.target) return [];
    try {
      return Array.from(document.querySelectorAll(this.target)) as HTMLElement[];
    } catch (e) {
      return [];
    }
  }

  private apply() {
    const attr = (this.attribute || 'class').trim();
    if (BLOCKED.test(attr)) return;
    this.targets().forEach(el => {
      if (attr === 'class') {
        if (!this.value) return;
        this.value
          .split(/\s+/)
          .filter(Boolean)
          .forEach(c => el.classList.toggle(c, this.pressed));
      } else if (attr === 'hidden') {
        // pulsado = visible
        if (this.pressed) el.removeAttribute('hidden');
        else el.setAttribute('hidden', '');
      } else if (this.pressed) el.setAttribute(attr, this.value);
      else el.removeAttribute(attr);
    });
  }

  private toggle = () => {
    if (this.disabled) return;
    this.pressed = !this.pressed;
    this.samiChange.emit(this.pressed);
  };

  render() {
    const icon = this.pressed && this.iconPressed ? this.iconPressed : this.icon;
    const text = this.pressed && this.labelPressed ? this.labelPressed : this.label;
    const ids = this.targets()
      .map(el => el.id)
      .filter(Boolean)
      .join(' ');
    return (
      <Host>
        <button
          type="button"
          class={{ 'sami-toggle': true, [`sami-toggle--${this.size}`]: true, 'sami-toggle--icon-only': this.iconOnly, 'is-pressed': this.pressed }}
          aria-pressed={this.pressed ? 'true' : 'false'}
          aria-label={this.iconOnly || this.labelPressed ? this.label : undefined}
          aria-controls={ids || undefined}
          disabled={this.disabled}
          onClick={this.toggle}
        >
          {icon ? <sami-icon name={icon} size={this.size === 'sm' ? 14 : 16}></sami-icon> : null}
          {this.iconOnly ? null : <span>{text}</span>}
        </button>
      </Host>
    );
  }
}
