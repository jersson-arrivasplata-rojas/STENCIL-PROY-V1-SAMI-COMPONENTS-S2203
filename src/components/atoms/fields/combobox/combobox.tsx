import { Component, Element, Event, EventEmitter, h, Host, Listen, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';
import { onOutsidePointer, placeBelow } from '../../../../utils/position';

export interface ComboboxOption {
  value: string;
  label: string;
  /** Texto secundario en la lista. */
  hint?: string;
  /** Agrupa opciones bajo un encabezado. */
  group?: string;
  disabled?: boolean;
}

/** Quita tildes y mayúsculas para que «Perú» coincida con «peru». */
function fold(s: string): string {
  const base = (s || '').toLowerCase();
  return typeof base.normalize === 'function' ? base.normalize('NFD').replace(/[̀-ͯ]/g, '') : base;
}

/**
 * Select con búsqueda (patrón combobox ARIA 1.2): se escribe para filtrar,
 * flechas para recorrer, Enter para elegir y Esc para cerrar. Con `multiple`
 * las elecciones se muestran como chips y Retroceso quita la última.
 *
 * Úsalo cuando la lista pasa de ~10 opciones o se elige más de una; para
 * listas cortas un sami-select nativo es más rápido en móvil.
 */
@Component({
  tag: 'sami-combobox',
  styleUrl: 'combobox.scss',
})
export class Combobox {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente (sigue siendo el nombre accesible). */
  @Prop() hideLabel: boolean = false;

  /** Opciones: array o JSON. Acepta strings o `{ value, label, hint, group, disabled }`. */
  @Prop() options: string | Array<ComboboxOption | string> = [];

  /** Valor: string, o array/JSON de strings con `multiple`. */
  @Prop({ mutable: true }) value: string | string[] = '';

  /** Permite elegir varias opciones. */
  @Prop() multiple: boolean = false;

  /** Texto cuando no hay nada elegido. */
  @Prop() placeholder?: string;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** name para formularios: se envía un input oculto por valor. */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Muestra un botón para vaciar la selección. */
  @Prop() clearable: boolean = false;

  /** Límite de elecciones con `multiple` (0 = sin límite). */
  @Prop() max: number = 0;

  /** Se emite al cambiar la selección: string, o string[] con `multiple`. */
  @Event() samiChange: EventEmitter<string | string[]>;

  @State() open = false;
  @State() query = '';
  @State() active = -1;
  @State() pos = { top: 0, left: 0, width: 0 };

  private id = uniqueId('sami-cbx');
  private inputEl?: HTMLInputElement;
  private controlEl?: HTMLElement;
  private listEl?: HTMLElement;
  private offOutside?: () => void;

  private allOptions(): ComboboxOption[] {
    return parseJson<Array<ComboboxOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  }

  private selected(): string[] {
    if (this.multiple) {
      const v = parseJson<string[] | string>(this.value, []);
      return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
    }
    return this.value ? [String(this.value)] : [];
  }

  private filtered(): ComboboxOption[] {
    const q = fold(this.query.trim());
    const all = this.allOptions();
    return q ? all.filter(o => fold(o.label).indexOf(q) >= 0 || fold(o.hint || '').indexOf(q) >= 0) : all;
  }

  private labelOf(value: string): string {
    const o = this.allOptions().find(x => x.value === value);
    return o ? o.label : value;
  }

  @Watch('open')
  onOpen(open: boolean) {
    if (open) {
      this.offOutside = onOutsidePointer(this.host, () => this.close(false));
      window.addEventListener('scroll', this.reposition, { capture: true, passive: true });
      requestAnimationFrame(() => this.reposition());
    } else {
      this.offOutside && this.offOutside();
      window.removeEventListener('scroll', this.reposition, true);
    }
  }

  @Listen('resize', { target: 'window' })
  onResize() {
    if (this.open) this.reposition();
  }

  disconnectedCallback() {
    this.offOutside && this.offOutside();
    window.removeEventListener('scroll', this.reposition, true);
  }

  private reposition = () => {
    if (!this.controlEl || !this.listEl) return;
    const p = placeBelow(this.controlEl, this.listEl);
    this.pos = { top: p.top, left: p.left, width: this.controlEl.offsetWidth };
  };

  private openList() {
    if (this.disabled || this.open) return;
    this.open = true;
    const list = this.filtered();
    const current = this.selected()[0];
    const idx = current ? list.findIndex(o => o.value === current) : -1;
    this.active = idx >= 0 ? idx : this.firstEnabled(list, 0, 1);
  }

  private close(clearQuery = true) {
    this.open = false;
    this.active = -1;
    if (clearQuery) this.query = '';
  }

  private firstEnabled(list: ComboboxOption[], from: number, dir: 1 | -1): number {
    for (let i = 0; i < list.length; i++) {
      const idx = (from + i * dir + list.length * 2) % list.length;
      if (!list[idx].disabled) return idx;
    }
    return -1;
  }

  private commit(values: string[]) {
    this.value = this.multiple ? values : values[0] || '';
    this.samiChange.emit(this.multiple ? values.slice() : (this.value as string));
  }

  private choose(opt: ComboboxOption) {
    if (!opt || opt.disabled) return;
    if (this.multiple) {
      const cur = this.selected();
      const has = cur.indexOf(opt.value) >= 0;
      if (!has && this.max > 0 && cur.length >= this.max) return;
      this.commit(has ? cur.filter(v => v !== opt.value) : cur.concat(opt.value));
      this.query = '';
      this.inputEl?.focus();
    } else {
      this.commit([opt.value]);
      this.close();
      this.inputEl?.focus();
    }
  }

  private removeValue(v: string) {
    this.commit(this.selected().filter(x => x !== v));
    this.inputEl?.focus();
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    const list = this.filtered();
    switch (ev.key) {
      case 'ArrowDown':
        ev.preventDefault();
        if (!this.open) this.openList();
        else this.active = this.firstEnabled(list, this.active + 1, 1);
        break;
      case 'ArrowUp':
        ev.preventDefault();
        if (!this.open) this.openList();
        else this.active = this.firstEnabled(list, this.active - 1, -1);
        break;
      case 'Home':
        if (this.open && !this.query) {
          ev.preventDefault();
          this.active = this.firstEnabled(list, 0, 1);
        }
        break;
      case 'End':
        if (this.open && !this.query) {
          ev.preventDefault();
          this.active = this.firstEnabled(list, list.length - 1, -1);
        }
        break;
      case 'Enter':
        if (this.open && this.active >= 0 && list[this.active]) {
          ev.preventDefault();
          this.choose(list[this.active]);
        }
        break;
      case 'Escape':
      case 'Esc':
        if (this.open) {
          ev.preventDefault();
          ev.stopPropagation();
          this.close();
        } else if (this.query) {
          this.query = '';
        }
        break;
      case 'Tab':
        if (this.open) this.close();
        break;
      case 'Backspace':
        if (this.multiple && !this.query) {
          const cur = this.selected();
          if (cur.length) this.commit(cur.slice(0, -1));
        }
        break;
    }
  };

  private onInput = (ev: Event) => {
    this.query = (ev.target as HTMLInputElement).value;
    if (!this.open) this.open = true;
    this.active = this.firstEnabled(this.filtered(), 0, 1);
    requestAnimationFrame(() => this.reposition());
  };

  componentDidRender() {
    if (!this.open || this.active < 0 || !this.listEl) return;
    const el = this.listEl.querySelector(`#${this.id}-opt-${this.active}`) as HTMLElement | null;
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  render() {
    const sel = this.selected();
    const list = this.filtered();
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const listId = `${this.id}-list`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const single = !this.multiple && sel.length ? this.labelOf(sel[0]) : '';
    const inputValue = this.open || this.multiple ? this.query : single;
    const showPlaceholder = this.multiple ? !sel.length : true;
    let lastGroup: string | undefined;

    return (
      <Host>
        <div
          class={{
            'sami-field': true,
            'sami-combobox': true,
            'sami-combobox--multiple': this.multiple,
            'sami-field--invalid': !!this.error,
            'sami-field--disabled': this.disabled,
          }}
        >
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={`${this.id}-input`}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div
            ref={el => (this.controlEl = el)}
            class={`sami-field__control sami-field__control--${this.size} sami-combobox__control`}
            onClick={(ev: MouseEvent) => {
              if ((ev.target as HTMLElement).closest('.sami-combobox__chip-x, .sami-combobox__clear')) return;
              this.inputEl?.focus();
              this.open ? null : this.openList();
            }}
          >
            {this.multiple && sel.length ? (
              <ul class="sami-combobox__chips" aria-label={t(sel.length === 1 ? 'nSelectedOne' : 'nSelected', { n: sel.length })}>
                {sel.map(v => (
                  <li class="sami-combobox__chip">
                    <span>{this.labelOf(v)}</span>
                    <button type="button" class="sami-combobox__chip-x" aria-label={t('remove', { item: this.labelOf(v) })} disabled={this.disabled} onClick={() => this.removeValue(v)}>
                      <sami-icon name="x" size={12}></sami-icon>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <input
              ref={el => (this.inputEl = el)}
              id={`${this.id}-input`}
              class="sami-field__input sami-combobox__input"
              type="text"
              role="combobox"
              autocomplete="off"
              spellcheck={false}
              aria-autocomplete="list"
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls={listId}
              aria-activedescendant={this.open && this.active >= 0 ? `${this.id}-opt-${this.active}` : undefined}
              aria-invalid={this.error ? 'true' : undefined}
              aria-required={this.required ? 'true' : undefined}
              aria-describedby={describedBy}
              placeholder={showPlaceholder ? (this.open && single ? single : this.placeholder) : undefined}
              value={inputValue}
              disabled={this.disabled}
              onInput={this.onInput}
              onKeyDown={this.onKeyDown}
              onBlur={() => {
                // Si el foco sale del componente, cierra (el clic en una opción usa mousedown y no lo quita)
                setTimeout(() => {
                  if (this.open && !this.host.contains(document.activeElement)) this.close();
                }, 0);
              }}
            />
            {this.clearable && sel.length && !this.disabled ? (
              <button type="button" class="sami-combobox__clear" aria-label={t('clearSelection')} onClick={() => this.commit([])}>
                <sami-icon name="x" size={14}></sami-icon>
              </button>
            ) : null}
            <sami-icon class="sami-combobox__chevron" name="chevron-down" size={16}></sami-icon>
          </div>
          <ul
            ref={el => (this.listEl = el)}
            id={listId}
            class="sami-combobox__list"
            role="listbox"
            aria-label={this.label}
            aria-multiselectable={this.multiple ? 'true' : undefined}
            data-open={this.open ? 'true' : 'false'}
            style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px`, minWidth: `${this.pos.width}px` }}
          >
            {list.length === 0 ? (
              <li class="sami-combobox__empty" role="presentation">
                {t('noOptions')}
              </li>
            ) : (
              list.map((opt, i) => {
                const isSel = sel.indexOf(opt.value) >= 0;
                const header =
                  opt.group && opt.group !== lastGroup ? (
                    <li class="sami-combobox__group" role="presentation" aria-hidden="true">
                      {opt.group}
                    </li>
                  ) : null;
                lastGroup = opt.group;
                return [
                  header,
                  <li
                    id={`${this.id}-opt-${i}`}
                    role="option"
                    class={{ 'sami-combobox__option': true, 'is-active': i === this.active, 'is-selected': isSel }}
                    aria-selected={isSel ? 'true' : 'false'}
                    aria-disabled={opt.disabled ? 'true' : undefined}
                    onMouseDown={(ev: MouseEvent) => ev.preventDefault()}
                    onMouseMove={() => {
                      if (!opt.disabled && this.active !== i) this.active = i;
                    }}
                    onClick={() => this.choose(opt)}
                  >
                    <span class="sami-combobox__check" aria-hidden="true">
                      {isSel ? <sami-icon name="check" size={14}></sami-icon> : null}
                    </span>
                    <span class="sami-combobox__text">
                      <span class="sami-combobox__label">{opt.label}</span>
                      {opt.hint ? <span class="sami-combobox__hint">{opt.hint}</span> : null}
                    </span>
                  </li>,
                ];
              })
            )}
          </ul>
          <span class="sami-visually-hidden" role="status" aria-live="polite">
            {this.open && this.query ? t('optionsAvailable', { n: list.length }) : ''}
          </span>
          {this.name ? sel.map(v => <input type="hidden" name={this.name} value={v} />) : null}
          {this.error ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{this.error}</span>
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
