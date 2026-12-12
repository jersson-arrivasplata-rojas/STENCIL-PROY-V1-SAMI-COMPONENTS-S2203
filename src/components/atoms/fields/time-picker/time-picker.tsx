import { Component, Element, Event, EventEmitter, h, Host, Listen, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { getLocale, t } from '../../../../utils/i18n';
import { onOutsidePointer, placeBelow } from '../../../../utils/position';
import { fromTimeValue, parseTime, toTimeValue } from '../../../../utils/time';

/**
 * Campo de hora con lista de horas propia (no el selector nativo, cuyo estilo
 * cambia en cada navegador). Se puede escribir la hora con el formato que sea
 * o elegirla de la lista con ratón o flechas. Patrón combobox de ARIA 1.2.
 *
 * El valor siempre es "HH:MM" en 24 h; lo que se muestra sigue el idioma
 * (24 h en español, 12 h en inglés de EE. UU.) o `hour-cycle`.
 */
@Component({
  tag: 'sami-time-picker',
  styleUrl: 'time-picker.scss',
})
export class TimePicker {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta (sigue disponible para lectores de pantalla). */
  @Prop() hideLabel: boolean = false;

  /** Valor "HH:MM" (24 h). */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Minutos entre opciones de la lista. */
  @Prop() step: number = 30;

  /** Hora mínima "HH:MM". */
  @Prop() min?: string;

  /** Hora máxima "HH:MM". */
  @Prop() max?: string;

  /** Reloj de 12 o 24 horas; `auto` sigue el idioma de la página. */
  @Prop() hourCycle: 'auto' | '12' | '24' = 'auto';

  /** Texto de ejemplo. */
  @Prop() placeholder?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Mensaje de error; activa aria-invalid. */
  @Prop() error?: string;

  /** Nombre para formularios (se envía "HH:MM"). */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Se emite al elegir o escribir una hora válida; detalle "HH:MM" (o "" al borrar). */
  @Event() samiChange: EventEmitter<string>;

  @State() open = false;
  @State() active = -1;
  @State() text = '';
  @State() invalid = false;
  @State() pos = { top: 0, left: 0, width: 0 };

  private id = uniqueId('sami-time');
  private inputEl?: HTMLInputElement;
  private controlEl?: HTMLElement;
  private listEl?: HTMLElement;
  private offOutside?: () => void;
  /** La opción activa se movió con el teclado (Intro la elige en vez de lo escrito). */
  private navigated = false;

  componentWillLoad() {
    this.text = this.format(fromTimeValue(this.value));
  }

  @Watch('value')
  onValue(v: string) {
    this.text = this.format(fromTimeValue(v));
    this.invalid = false;
  }

  @Watch('open')
  onOpen(open: boolean) {
    if (open) {
      this.offOutside = onOutsidePointer(this.host, () => this.close(false));
      window.addEventListener('scroll', this.reposition, { capture: true, passive: true });
      requestAnimationFrame(() => {
        this.reposition();
        this.scrollActive('center');
      });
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

  private hour12(): boolean {
    if (this.hourCycle !== 'auto') return this.hourCycle === '12';
    try {
      return !!new Intl.DateTimeFormat(getLocale(), { hour: 'numeric' }).resolvedOptions().hour12;
    } catch (e) {
      return false;
    }
  }

  private format(min: number | null): string {
    if (min === null) return '';
    const d = new Date(2000, 0, 1, Math.floor(min / 60), min % 60);
    try {
      return new Intl.DateTimeFormat(getLocale(), { hour: 'numeric', minute: '2-digit', hour12: this.hour12() }).format(d);
    } catch (e) {
      return toTimeValue(min);
    }
  }

  private slots(): number[] {
    const lo = fromTimeValue(this.min) ?? 0;
    const hi = fromTimeValue(this.max) ?? 24 * 60 - 1;
    const step = Math.max(1, Math.round(this.step) || 30);
    const out: number[] = [];
    for (let m = lo; m <= hi; m += step) out.push(m);
    return out;
  }

  /** Índice de la opción más cercana a una hora (para resaltar mientras se escribe). */
  private nearest(min: number | null, slots: number[]): number {
    if (min === null || !slots.length) return -1;
    let best = 0;
    slots.forEach((s, i) => {
      if (Math.abs(s - min) < Math.abs(slots[best] - min)) best = i;
    });
    return best;
  }

  private reposition = () => {
    if (!this.controlEl || !this.listEl) return;
    const p = placeBelow(this.controlEl, this.listEl);
    this.pos = { top: p.top, left: p.left, width: Math.max(160, this.controlEl.offsetWidth) };
  };

  private scrollActive(block: 'center' | 'nearest' = 'nearest') {
    const el = this.listEl && (this.listEl.querySelector('.is-active') as HTMLElement | null);
    if (!el || !this.listEl) return;
    if (block === 'center') this.listEl.scrollTop = el.offsetTop - this.listEl.clientHeight / 2 + el.offsetHeight / 2;
    else if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  private show() {
    if (this.disabled || this.open) return;
    const slots = this.slots();
    const cur = parseTime(this.text) ?? fromTimeValue(this.value);
    // Sin valor: la lista se abre en la hora actual
    const now = new Date();
    this.active = this.nearest(cur ?? now.getHours() * 60 + now.getMinutes(), slots);
    this.navigated = false;
    this.open = true;
  }

  private close(refocus = true) {
    this.open = false;
    if (refocus) this.inputEl?.focus();
  }

  private outOfRange(min: number): boolean {
    const lo = fromTimeValue(this.min);
    const hi = fromTimeValue(this.max);
    return (lo !== null && min < lo) || (hi !== null && min > hi);
  }

  private commit(min: number | null) {
    const next = min === null ? '' : toTimeValue(min);
    this.invalid = false;
    this.text = this.format(min);
    if (next !== this.value) {
      this.value = next;
      this.samiChange.emit(next);
    }
  }

  /** Al salir del campo: valida lo escrito. Si no es una hora, se avisa y se conserva el texto. */
  private commitTyped() {
    const raw = this.text.trim();
    if (!raw) {
      this.commit(null);
      return;
    }
    const min = parseTime(raw);
    if (min === null || this.outOfRange(min)) {
      this.invalid = true;
      return;
    }
    this.commit(min);
  }

  private onInput = (ev: Event) => {
    this.text = (ev.target as HTMLInputElement).value;
    this.invalid = false;
    this.navigated = false;
    if (!this.open) this.show();
    const idx = this.nearest(parseTime(this.text), this.slots());
    if (idx >= 0) {
      this.active = idx;
      requestAnimationFrame(() => this.scrollActive('center'));
    }
  };

  private onKey = (ev: KeyboardEvent) => {
    const slots = this.slots();
    const move = (i: number) => {
      ev.preventDefault();
      if (!this.open) {
        this.show();
        return;
      }
      this.active = Math.max(0, Math.min(slots.length - 1, i));
      this.navigated = true;
      requestAnimationFrame(() => this.scrollActive());
    };
    switch (ev.key) {
      case 'ArrowDown':
        if (ev.altKey) {
          ev.preventDefault();
          this.show();
          return;
        }
        move(this.active + 1);
        break;
      case 'ArrowUp':
        move(this.active < 0 ? slots.length - 1 : this.active - 1);
        break;
      case 'PageDown':
        move(this.active + 4);
        break;
      case 'PageUp':
        move(this.active - 4);
        break;
      case 'Home':
      case 'End':
        if (this.open) move(ev.key === 'Home' ? 0 : slots.length - 1);
        break;
      case 'Enter':
        if (this.open && this.navigated && this.active >= 0) {
          // Se eligió con flechas: manda la opción resaltada
          ev.preventDefault();
          this.pick(slots[this.active]);
        } else {
          this.commitTyped();
          if (this.open && !this.invalid) {
            ev.preventDefault();
            this.close();
          }
        }
        break;
      case 'Escape':
        if (this.open) {
          ev.preventDefault();
          ev.stopPropagation();
          this.close();
        }
        break;
      case 'Tab':
        if (this.open) this.close(false);
        break;
    }
  };

  private pick(min: number) {
    this.commit(min);
    this.close();
  }

  render() {
    const slots = this.slots();
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const listId = `${this.id}-list`;
    const errorText = this.error || (this.invalid ? t('invalidTime') : '');
    const describedBy = [errorText ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const selected = fromTimeValue(this.value);
    const activeId = this.open && this.active >= 0 ? `${this.id}-opt-${this.active}` : undefined;

    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-time': true, 'sami-field--invalid': !!errorText, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={`${this.id}-input`}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </label>
          ) : null}
          <div ref={el => (this.controlEl = el)} class={`sami-field__control sami-field__control--${this.size} sami-time__control`}>
            <sami-icon class="sami-field__icon" name="clock" size={16}></sami-icon>
            <input
              ref={el => (this.inputEl = el)}
              id={`${this.id}-input`}
              class="sami-field__input sami-field__input--icon sami-time__input"
              type="text"
              inputMode="text"
              autocomplete="off"
              spellcheck={false}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls={listId}
              aria-activedescendant={activeId}
              aria-label={this.label ? undefined : t('chooseTime')}
              aria-describedby={describedBy}
              aria-invalid={errorText ? 'true' : undefined}
              aria-required={this.required ? 'true' : undefined}
              placeholder={this.placeholder || this.format(9 * 60)}
              value={this.text}
              disabled={this.disabled}
              onInput={this.onInput}
              onKeyDown={this.onKey}
              onClick={() => this.show()}
              onBlur={() => {
                // Si el foco pasa a la lista (clic en una opción), la opción manda
                setTimeout(() => {
                  if (!this.host.contains(document.activeElement) || document.activeElement === this.inputEl) this.commitTyped();
                }, 120);
              }}
            />
            <button
              type="button"
              class="sami-time__toggle"
              tabindex={-1}
              aria-label={t('chooseTime')}
              disabled={this.disabled}
              onClick={() => (this.open ? this.close() : (this.show(), this.inputEl?.focus()))}
            >
              <sami-icon name="chevron-down" size={16}></sami-icon>
            </button>
          </div>
          {this.name ? <input type="hidden" name={this.name} value={this.value} /> : null}
          <ul
            ref={el => (this.listEl = el)}
            id={listId}
            class="sami-time__list"
            role="listbox"
            aria-label={this.label || t('chooseTime')}
            data-open={this.open ? 'true' : 'false'}
            style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px`, width: `${this.pos.width}px` }}
          >
            {slots.map((m, i) => (
              <li
                id={`${this.id}-opt-${i}`}
                class={{ 'sami-time__option': true, 'is-active': i === this.active, 'is-selected': m === selected }}
                role="option"
                aria-selected={m === selected ? 'true' : 'false'}
                onPointerDown={(ev: PointerEvent) => ev.preventDefault()}
                onPointerEnter={() => (this.active = i)}
                onClick={() => this.pick(m)}
              >
                <span class="sami-time__label">{this.format(m)}</span>
                {m === selected ? <sami-icon class="sami-time__check" name="check" size={14}></sami-icon> : null}
              </li>
            ))}
          </ul>
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
          {errorText ? (
            <p class="sami-field__error" id={errId}>
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{errorText}</span>
            </p>
          ) : null}
        </div>
      </Host>
    );
  }
}
