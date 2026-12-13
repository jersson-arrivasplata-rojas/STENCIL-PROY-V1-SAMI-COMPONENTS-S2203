import { Component, Element, Event, EventEmitter, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';
import { onOutsidePointer } from '../../../../utils/position';
import { actionSheet } from '../../../../utils/action-sheet';
import { ValidationMode, fieldError, shouldValidate, validationMode } from '../../../../utils/validation';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Texto secundario bajo la etiqueta (solo en la lista propia). */
  description?: string;
  /** Icono a la izquierda (solo en la lista propia). */
  icon?: string;
}

/**
 * Selector de una opción con lista propia (mismo estilo en todos los navegadores y temas).
 * Sigue el patrón «combobox de solo selección» de WAI-ARIA:
 * ↓ ↑ Enter o Espacio abren; dentro, ↑ ↓ Inicio Fin Re Pág Av Pág recorren,
 * Enter o Espacio eligen, Esc cierra sin cambiar y escribir salta a la opción que empieza así.
 * Con `native` usa el <select> del sistema (útil en formularios muy largos en móvil).
 * Con `interface="action-sheet"` las opciones salen en una hoja de acciones desde abajo (apps móviles).
 */
@Component({
  tag: 'sami-select',
  styleUrl: 'select.scss',
})
export class Select {
  @Element() host: HTMLElement;

  /** Obligatorio: sin opción elegida, `checkValidity()` muestra el error. */
  @Prop() required: boolean = false;

  /** Mensaje si el campo es obligatorio y está vacío. Por defecto: «Elige una opción». */
  @Prop() requiredMessage?: string;

  /**
   * Cómo se valida. `proactive` (por defecto): tras el primer intento, el error desaparece
   * en cuanto el valor es correcto. `reactive`: solo al pedirlo (`checkValidity()` o el envío
   * de `sami-form`); el error se queda hasta entonces. Si se omite, se hereda del `sami-form`
   * (o del contenedor con `validation`) más cercano.
   */
  @Prop() validation?: ValidationMode;

  /** Error calculado (obligatorio o rango); se muestra si no hay `error`. */
  @State() autoError?: string;

  /** Ya se validó una vez: desde entonces el modo proactivo valida en cada cambio. */
  private touched = false;

  private get shownError(): string | undefined {
    return this.error || this.autoError;
  }

  private validate(): boolean {
    this.autoError = fieldError({ value: this.value, required: this.required, requiredMessage: this.requiredMessage, kind: 'choice' });
    return !this.autoError;
  }

  @Watch('value')
  onValidityChange() {
    if (shouldValidate(validationMode(this.host, this.validation), 'input', this.touched)) this.validate();
  }

  /** Valida ahora y muestra el error si lo hay. Devuelve si es válido. */
  @Method()
  async checkValidity(): Promise<boolean> {
    this.touched = true;
    return this.validate();
  }

  /** Quita el error calculado y vuelve al estado inicial. */
  @Method()
  async resetValidation() {
    this.touched = false;
    this.autoError = undefined;
  }


  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente. */
  @Prop() hideLabel: boolean = false;

  /** Disposición de la etiqueta: arriba o a la izquierda (barras de filtros). */
  @Prop() labelPosition: 'top' | 'inline' = 'top';

  /** Opciones: array o JSON. Acepta strings o {value,label,disabled,description,icon}. */
  @Prop() options: string | Array<SelectOption | string> = [];

  /** Valor seleccionado. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Opción vacía inicial (p. ej. "Todos los planes"). */
  @Prop() placeholder?: string;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** Error. */
  @Prop() error?: string;

  /** name para formularios. */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Usa el <select> nativo del sistema en lugar de la lista propia. */
  @Prop() native: boolean = false;

  /** Cómo se muestran las opciones: lista bajo el campo o hoja de acciones desde abajo (móvil). */
  @Prop() interface: 'list' | 'action-sheet' = 'list';

  /** Se emite al cambiar la selección. */
  @Event() samiChange: EventEmitter<string>;

  @State() open = false;
  /** Opción resaltada en la lista abierta (índice en items()). */
  @State() active = -1;
  @State() pos = { top: -9999, left: -9999, minWidth: 0, maxHeight: 300 };

  private selectId = uniqueId('sami-select');
  private triggerEl?: HTMLElement;
  private listEl?: HTMLElement;
  private fieldEl?: HTMLElement;
  private offOutside?: () => void;
  private typed = '';
  private typedAt = 0;
  private scrollActive = false;

  private getOptions(): SelectOption[] {
    return parseJson<Array<SelectOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  }

  /** Opciones de la lista, con la de «placeholder» al principio si la hay. */
  private items(): SelectOption[] {
    const opts = this.getOptions();
    return this.placeholder !== undefined ? [{ value: '', label: this.placeholder }, ...opts] : opts;
  }

  /** Lleva el foco al control. */
  @Method()
  async setFocus() {
    this.triggerEl?.focus();
  }

  @Watch('open')
  onOpen(open: boolean) {
    if (open) {
      this.offOutside = onOutsidePointer(this.host, () => (this.open = false));
      window.addEventListener('scroll', this.onScroll, { capture: true, passive: true });
      requestAnimationFrame(() => this.reposition());
    } else {
      this.offOutside && this.offOutside();
      this.offOutside = undefined;
      window.removeEventListener('scroll', this.onScroll, true);
    }
  }

  @Listen('resize', { target: 'window' })
  onResize() {
    if (this.open) this.reposition();
  }

  disconnectedCallback() {
    this.offOutside && this.offOutside();
    window.removeEventListener('scroll', this.onScroll, true);
  }

  private onScroll = (ev: Event) => {
    // Desplazar la propia lista no la recoloca
    if (this.listEl && ev.target === this.listEl) return;
    if (this.open) this.reposition();
  };

  private reposition() {
    const anchor = this.labelPosition === 'inline' ? this.fieldEl : this.triggerEl?.parentElement;
    if (!anchor || !this.listEl) return;
    const r = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 4;
    const below = vh - r.bottom - gap - 8;
    const above = r.top - gap - 8;
    const natural = Math.min(this.listEl.scrollHeight, 300);
    const up = natural > below && above > below;
    const maxHeight = Math.max(120, Math.min(300, up ? above : below));
    const ph = Math.min(natural, maxHeight);
    const pw = Math.max(this.listEl.offsetWidth, r.width);
    const top = up ? r.top - gap - ph : r.bottom + gap;
    const left = Math.max(8, Math.min(r.left, vw - pw - 8));
    this.pos = { top: Math.round(top), left: Math.round(left), minWidth: Math.round(r.width), maxHeight: Math.round(maxHeight) };
  }

  private selectedIndex(items = this.items()): number {
    return items.findIndex(o => o.value === this.value);
  }

  private step(from: number, dir: 1 | -1, items = this.items()): number {
    for (let i = from + dir; i >= 0 && i < items.length; i += dir) if (!items[i].disabled) return i;
    return from;
  }

  private firstEnabled(items = this.items()): number {
    return this.step(-1, 1, items);
  }

  private lastEnabled(items = this.items()): number {
    return this.step(items.length, -1, items);
  }

  private show(at?: number) {
    if (this.disabled) return;
    const items = this.items();
    if (!items.length) return;
    if (this.interface === 'action-sheet') {
      this.showSheet(items);
      return;
    }
    const sel = this.selectedIndex(items);
    this.active = at !== undefined ? at : sel >= 0 && !items[sel].disabled ? sel : this.firstEnabled(items);
    this.open = true;
    this.scrollActive = true;
  }

  @State() sheetOpen = false;

  /**
   * Opciones en una hoja de acciones: la elegida lleva una marca. El placeholder no es una
   * opción de la hoja (para eso está Cancelar), salvo con la etiqueta en línea, donde «Todos» es un valor.
   */
  private showSheet(items: SelectOption[]) {
    if (this.sheetOpen) return;
    this.sheetOpen = true;
    const skip = this.placeholder !== undefined && this.labelPosition !== 'inline' ? 1 : 0;
    actionSheet({
      heading: this.label || this.placeholder,
      buttons: items.slice(skip).map(o => ({ label: o.label, value: o.value, icon: o.value === this.value ? 'check' : o.icon, disabled: o.disabled })),
    }).then(r => {
      this.sheetOpen = false;
      if (r.role !== 'cancel' && r.index !== undefined) this.choose(r.index + skip);
      else this.triggerEl?.focus();
    });
  }

  private close(returnFocus = true) {
    this.open = false;
    if (returnFocus) this.triggerEl?.focus();
  }

  private choose(index: number) {
    const o = this.items()[index];
    if (!o || o.disabled) return;
    const changed = o.value !== this.value;
    this.value = o.value;
    this.close();
    if (changed) this.samiChange.emit(this.value);
  }

  private moveTo(index: number) {
    this.active = index;
    this.scrollActive = true;
  }

  /** Busca la siguiente opción que empieza por lo tecleado (ignora mayúsculas y tildes). */
  private typeAhead(ch: string): number {
    const now = Date.now();
    this.typed = now - this.typedAt > 600 ? ch : this.typed + ch;
    this.typedAt = now;
    const fold = (s: string) =>
      s
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();
    const q = fold(this.typed);
    const items = this.items();
    const start = this.open ? this.active : this.selectedIndex(items);
    // Repetir la misma letra recorre las opciones que empiezan por ella
    const same = q.length > 1 && q.split('').every(c => c === q[0]);
    const needle = same ? q[0] : q;
    const from = same || q.length === 1 ? start + 1 : Math.max(start, 0);
    for (let k = 0; k < items.length; k++) {
      const i = (((from + k) % items.length) + items.length) % items.length;
      if (!items[i].disabled && fold(items[i].label).indexOf(needle) === 0) return i;
    }
    return -1;
  }

  private onKey = (ev: KeyboardEvent) => {
    const items = this.items();
    const k = ev.key;
    if (!this.open) {
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ' || k === 'Spacebar') {
        ev.preventDefault();
        this.show();
      } else if (k === 'Home') {
        ev.preventDefault();
        this.show(this.firstEnabled(items));
      } else if (k === 'End') {
        ev.preventDefault();
        this.show(this.lastEnabled(items));
      } else if (k.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const i = this.typeAhead(k);
        if (i >= 0) this.show(i);
      }
      return;
    }
    switch (k) {
      case 'ArrowDown':
        ev.preventDefault();
        if (ev.altKey) this.choose(this.active);
        else this.moveTo(this.step(this.active, 1, items));
        return;
      case 'ArrowUp':
        ev.preventDefault();
        if (ev.altKey) this.choose(this.active);
        else this.moveTo(this.step(this.active, -1, items));
        return;
      case 'Home':
        ev.preventDefault();
        this.moveTo(this.firstEnabled(items));
        return;
      case 'End':
        ev.preventDefault();
        this.moveTo(this.lastEnabled(items));
        return;
      case 'PageDown': {
        ev.preventDefault();
        let i = this.active;
        for (let n = 0; n < 10; n++) i = this.step(i, 1, items);
        this.moveTo(i);
        return;
      }
      case 'PageUp': {
        ev.preventDefault();
        let i = this.active;
        for (let n = 0; n < 10; n++) i = this.step(i, -1, items);
        this.moveTo(i);
        return;
      }
      case 'Enter':
        ev.preventDefault();
        this.choose(this.active);
        return;
      case ' ':
      case 'Spacebar':
        ev.preventDefault();
        // Mientras se teclea un nombre con espacios, el espacio sigue buscando
        if (Date.now() - this.typedAt < 600 && this.typed) {
          const i = this.typeAhead(' ');
          if (i >= 0) this.moveTo(i);
        } else this.choose(this.active);
        return;
      case 'Escape':
      case 'Esc':
        ev.preventDefault();
        ev.stopPropagation();
        this.close();
        return;
      case 'Tab':
        // Como el select nativo: Tab confirma la opción resaltada y deja seguir
        if (this.active >= 0 && items[this.active] && items[this.active].value !== this.value && !items[this.active].disabled) {
          this.value = items[this.active].value;
          this.samiChange.emit(this.value);
        }
        this.open = false;
        return;
      default:
        if (k.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          const i = this.typeAhead(k);
          if (i >= 0) this.moveTo(i);
        }
    }
  };

  componentDidRender() {
    if (!this.open || !this.scrollActive || !this.listEl) return;
    this.scrollActive = false;
    const el = this.listEl.querySelector('.is-active') as HTMLElement | null;
    if (!el) return;
    const list = this.listEl;
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 4;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 4;
  }

  private renderNative(describedBy?: string) {
    return [
      <select
        id={this.selectId}
        class="sami-field__input sami-select__native"
        name={this.name}
        disabled={this.disabled}
        required={this.required}
        aria-invalid={this.shownError ? 'true' : undefined}
        aria-describedby={describedBy}
        ref={el => (this.triggerEl = el)}
        onChange={(ev: Event) => {
          this.value = (ev.target as HTMLSelectElement).value;
          this.samiChange.emit(this.value);
        }}
      >
        {this.items().map(o => (
          <option value={o.value} disabled={o.disabled} selected={o.value === this.value}>
            {o.label}
          </option>
        ))}
      </select>,
      <sami-icon class="sami-select__chevron" name="chevron-down" size={16}></sami-icon>,
    ];
  }

  private renderCustom(describedBy?: string) {
    const items = this.items();
    const sel = items[this.selectedIndex(items)];
    const listId = `${this.selectId}-list`;
    const optId = (i: number) => `${this.selectId}-opt-${i}`;
    // El texto del placeholder se ve atenuado como en un campo vacío (salvo en la etiqueta en línea, donde «Todos» es un valor)
    const isPlaceholder = (!sel || (sel.value === '' && this.placeholder !== undefined)) && this.labelPosition !== 'inline';
    return [
      <button
        type="button"
        id={this.selectId}
        ref={el => (this.triggerEl = el)}
        class={{ 'sami-field__input': true, 'sami-select__trigger': true, 'is-placeholder': isPlaceholder }}
        role="combobox"
        aria-haspopup={this.interface === 'action-sheet' ? 'dialog' : 'listbox'}
        aria-expanded={this.open || this.sheetOpen ? 'true' : 'false'}
        aria-controls={listId}
        aria-activedescendant={this.open && this.active >= 0 ? optId(this.active) : undefined}
        aria-invalid={this.shownError ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-label={this.label ? undefined : this.placeholder}
        aria-required={this.required ? 'true' : undefined}
        disabled={this.disabled}
        onClick={() => (this.open ? this.close() : this.show())}
        onKeyDown={this.onKey}
        onBlur={(ev: FocusEvent) => {
          // El foco salió a otra parte de la página: cierra
          const to = ev.relatedTarget as Node | null;
          if (this.open && to && !this.host.contains(to)) this.open = false;
        }}
      >
        {sel && sel.icon ? <sami-icon class="sami-select__icon" name={sel.icon} size={16}></sami-icon> : null}
        <span class="sami-select__value">{sel ? sel.label : this.placeholder || ' '}</span>
      </button>,
      <sami-icon class="sami-select__chevron" name="chevron-down" size={16}></sami-icon>,
      <ul
        id={listId}
        ref={el => (this.listEl = el)}
        class="sami-select__list"
        role="listbox"
        aria-labelledby={this.label ? `${this.selectId}-label` : undefined}
        aria-label={this.label ? undefined : this.placeholder}
        tabindex="-1"
        data-open={this.open ? 'true' : 'false'}
        style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px`, minWidth: `${this.pos.minWidth}px`, maxHeight: `${this.pos.maxHeight}px` }}
      >
        {items.map((o, i) => {
          const selected = o.value === this.value;
          return (
            <li
              id={optId(i)}
              role="option"
              class={{ 'sami-select__option': true, 'is-active': i === this.active, 'is-selected': selected }}
              aria-selected={selected ? 'true' : 'false'}
              aria-disabled={o.disabled ? 'true' : undefined}
              // Mantiene el foco en el botón mientras se pulsa una opción
              onMouseDown={(ev: MouseEvent) => ev.preventDefault()}
              onClick={() => this.choose(i)}
              onMouseMove={() => {
                if (this.active !== i && !o.disabled) this.active = i;
              }}
            >
              <span class="sami-select__check" aria-hidden="true">
                {selected ? <sami-icon name="check" size={14}></sami-icon> : null}
              </span>
              {o.icon ? <sami-icon class="sami-select__opt-icon" name={o.icon} size={16}></sami-icon> : null}
              <span class="sami-select__text">
                <span class="sami-select__label">{o.label}</span>
                {o.description ? <span class="sami-select__desc">{o.description}</span> : null}
              </span>
            </li>
          );
        })}
      </ul>,
      this.name ? <input type="hidden" name={this.name} value={this.value} /> : null,
    ];
  }

  render() {
    const hintId = `${this.selectId}-hint`;
    const errId = `${this.selectId}-err`;
    const describedBy = [this.shownError ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div
          ref={el => (this.fieldEl = el)}
          class={{
            'sami-field': true,
            'sami-select': true,
            'sami-select--inline': this.labelPosition === 'inline',
            'sami-select--sm': this.size === 'sm',
            'sami-select--open': this.open,
            'sami-field--invalid': !!this.shownError,
            'sami-field--disabled': this.disabled,
          }}
        >
          {this.label ? (
            <label
              id={`${this.selectId}-label`}
              class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }}
              htmlFor={this.selectId}
              onClick={(ev: MouseEvent) => {
                // La etiqueta enfoca el control sin abrir la lista
                if (!this.native) {
                  ev.preventDefault();
                  this.triggerEl?.focus();
                  // En línea la etiqueta es parte de la caja: abre como el resto
                  if (this.labelPosition === 'inline' && !this.open) this.show();
                }
              }}
            >
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div class={`sami-field__control sami-field__control--${this.size}`}>{this.native ? this.renderNative(describedBy) : this.renderCustom(describedBy)}</div>
          {this.shownError ? (
            <p class="sami-field__error" id={errId}>
              {this.shownError}
            </p>
          ) : null}
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}
