import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { matchesPattern } from '../../../utils/pattern';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface ChipsOption {
  /** Lo que se guarda (p. ej. el correo). */
  value: string;
  /** Nombre visible en el chip y en la lista. */
  label: string;
  /** Segunda línea en la lista (cargo, correo). */
  sub?: string;
  /** Foto para el avatar. */
  avatar?: string;
}

const fold = (s: string) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * Lista de destinatarios como chips. Enter o coma añaden, Retroceso en vacío
 * quita el último, pegar "a@x.com, b@y.com" añade varios. Valida correos
 * y explica el error junto al campo.
 */
@Component({
  tag: 'sami-chips-input',
  styleUrl: 'chips-input.scss',
})
export class ChipsInput {
  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  /** Error externo (p. ej. "Añade al menos una persona"). */
  @Prop({ mutable: true }) error?: string;

  /** Valores (array o JSON). */
  @Prop({ mutable: true }) value: string | string[] = [];

  /** Placeholder. */
  @Prop() placeholder?: string;

  /**
   * Valida cada entrada como correo (`email`), la acepta tal cual (`text`) o
   * acepta una persona de `options` o un correo (`person`).
   */
  @Prop() type: 'email' | 'text' | 'person' = 'email';

  /** Sugerencias mientras se escribe (array o JSON). Con `type="person"`, el chip muestra el nombre y guarda el `value`. */
  @Prop() options: string | ChipsOption[] = [];

  /** Oculta la etiqueta (sigue disponible para lectores de pantalla). */
  @Prop() hideLabel: boolean = false;

  /** Máximo de elementos. */
  @Prop() max?: number;

  /** Patrón que debe cumplir cada valor (expresión regular sin `/`), p. ej. `[A-Z]{3}-[0-9]{3}`. */
  @Prop() pattern?: string;

  /** Mensaje si un valor no cumple `pattern`. `{v}` es el valor. */
  @Prop() patternMessage?: string;

  @State() draft = '';
  @State() localError?: string;
  @State() open = false;
  @State() active = -1;

  /** Se emite con la lista completa al cambiar. */
  @Event() samiChange: EventEmitter<string[]>;

  private id = uniqueId('sami-chips');
  private inputEl?: HTMLInputElement;

  private list(): string[] {
    return parseJson<string[]>(this.value, []);
  }

  private opts(): ChipsOption[] {
    return parseJson<ChipsOption[]>(this.options, []).filter(o => o && o.value);
  }

  /** Busca una opción por valor o nombre exactos (sin distinguir mayúsculas ni tildes). */
  private match(raw: string): ChipsOption | undefined {
    const k = fold(raw.trim());
    return this.opts().find(o => fold(o.value) === k || fold(o.label) === k);
  }

  /** Sugerencias que encajan con lo escrito y aún no están en la lista. */
  private suggestions(): ChipsOption[] {
    const q = fold(this.draft.trim());
    if (!q) return [];
    const taken = this.list().map(fold);
    return this.opts()
      .filter(o => taken.indexOf(fold(o.value)) < 0)
      .filter(o => fold(o.label).indexOf(q) >= 0 || fold(o.value).indexOf(q) >= 0 || fold(o.sub || '').indexOf(q) >= 0)
      .slice(0, 6);
  }

  private labelOf(v: string): string {
    const o = this.opts().find(x => x.value === v);
    return o ? o.label : v;
  }

  /** Devuelve los valores actuales. */
  @Method()
  async getValues(): Promise<string[]> {
    return this.list();
  }

  private commit(raw: string): boolean {
    const parts = raw
      .split(/[,;\n]/)
      .map(s => s.trim())
      .filter(Boolean);
    if (!parts.length) return true;
    const current = this.list();
    let next = [...current];
    for (const raw of parts) {
      const known = this.type !== 'text' ? this.match(raw) : undefined;
      const p = known ? known.value : raw;
      const badFormat = !known && this.type !== 'text' && !EMAIL_RE.test(p);
      const badPattern = !known && !matchesPattern(p, this.pattern);
      if (badFormat || badPattern) {
        this.localError = badFormat ? t(this.type === 'person' ? 'personInvalid' : 'invalidEmail', { v: p }) : (this.patternMessage || t('chipsPattern')).replace('{v}', p);
        this.draft = p;
        this.value = next;
        if (next.length !== current.length) this.samiChange.emit(next);
        return false;
      }
      if (next.some(v => v.toLowerCase() === p.toLowerCase())) {
        this.localError = t('alreadyAdded', { v: known ? known.label : p });
        continue;
      }
      if (this.max && next.length >= this.max) break;
      next = [...next, p];
    }
    this.draft = '';
    this.open = false;
    this.active = -1;
    if (next.length !== current.length) {
      this.localError = undefined;
      this.error = undefined;
      this.value = next;
      this.samiChange.emit(next);
    }
    return true;
  }

  private remove(item: string) {
    const next = this.list().filter(v => v !== item);
    this.value = next;
    this.samiChange.emit(next);
    this.inputEl?.focus();
  }

  private pickOption(o: ChipsOption) {
    this.commit(o.value);
    this.inputEl?.focus();
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    const input = ev.target as HTMLInputElement;
    const sugg = this.open ? this.suggestions() : [];
    if (sugg.length && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) {
      ev.preventDefault();
      const step = ev.key === 'ArrowDown' ? 1 : -1;
      this.active = (this.active + step + sugg.length) % sugg.length;
      return;
    }
    if (ev.key === 'Escape' && this.open && sugg.length) {
      ev.preventDefault();
      ev.stopPropagation();
      this.open = false;
      this.active = -1;
      return;
    }
    if (ev.key === 'Enter' && sugg.length && this.active >= 0 && sugg[this.active]) {
      ev.preventDefault();
      this.pickOption(sugg[this.active]);
      return;
    }
    if (ev.key === 'Enter' || ev.key === ',' || ev.key === ';') {
      if (input.value.trim()) {
        ev.preventDefault();
        this.commit(input.value);
      } else if (ev.key !== 'Enter') ev.preventDefault();
    } else if (ev.key === 'Backspace' && !input.value) {
      const list = this.list();
      if (list.length) this.remove(list[list.length - 1]);
    }
  };

  private onPaste = (ev: ClipboardEvent) => {
    const text = ev.clipboardData?.getData('text') || '';
    if (/[,;\n]/.test(text)) {
      ev.preventDefault();
      this.commit(this.draft + text);
    }
  };

  render() {
    const items = this.list();
    const err = this.localError || this.error;
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [err ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const sugg = this.open ? this.suggestions() : [];
    const listId = `${this.id}-list`;
    const person = this.type === 'person';
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-chips': true, 'sami-field--invalid': !!err }}>
          {this.label ? (
            <label class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }} htmlFor={this.id}>
              {this.label}
            </label>
          ) : null}
          <div class="sami-field__control sami-chips__control" onClick={() => this.inputEl?.focus()}>
            <ul class="sami-chips__list" aria-label={this.label}>
              {items.map(item => (
                <li class={{ 'sami-chips__chip': true, 'sami-chips__chip--person': person }}>
                  {person ? <sami-avatar name={this.labelOf(item)} src={(this.opts().find(o => o.value === item) || ({} as ChipsOption)).avatar} size={20} decorative></sami-avatar> : null}
                  <span class="sami-chips__text" title={person && this.labelOf(item) !== item ? item : undefined}>
                    {this.labelOf(item)}
                  </span>
                  <button
                    type="button"
                    class="sami-chips__remove"
                    aria-label={t('remove', { item: this.labelOf(item) })}
                    onClick={(ev: MouseEvent) => {
                      ev.stopPropagation();
                      this.remove(item);
                    }}
                  >
                    <sami-icon name="x" size={12} strokeWidth={2.5}></sami-icon>
                  </button>
                </li>
              ))}
            </ul>
            <input
              ref={el => (this.inputEl = el)}
              id={this.id}
              class="sami-chips__input"
              type={this.type === 'email' ? 'email' : 'text'}
              inputMode={this.type === 'email' ? 'email' : undefined}
              autoComplete="off"
              maxLength={256}
              {...((this.type === 'email' ? { autocapitalize: 'off', spellcheck: 'false', inputmode: 'email' } : {}) as any)}
              role={this.opts().length ? 'combobox' : undefined}
              aria-autocomplete={this.opts().length ? 'list' : undefined}
              aria-expanded={this.opts().length ? (sugg.length ? 'true' : 'false') : undefined}
              aria-controls={this.opts().length ? listId : undefined}
              aria-activedescendant={sugg.length && this.active >= 0 ? `${listId}-${this.active}` : undefined}
              value={this.draft}
              placeholder={items.length ? '' : this.placeholder}
              aria-invalid={err ? 'true' : undefined}
              aria-describedby={describedBy}
              onInput={(ev: Event) => {
                this.draft = (ev.target as HTMLInputElement).value;
                this.open = true;
                this.active = this.suggestions().length ? 0 : -1;
                if (this.localError) this.localError = undefined;
              }}
              onKeyDown={this.onKeyDown}
              onPaste={this.onPaste}
              onBlur={() => {
                this.open = false;
                this.active = -1;
                if (this.draft.trim()) this.commit(this.draft);
              }}
            />
            {this.opts().length ? (
              <ul class="sami-chips__menu" id={listId} role="listbox" aria-label={this.label} hidden={!sugg.length}>
                {sugg.map((o, i) => (
                  <li
                    id={`${listId}-${i}`}
                    key={o.value}
                    role="option"
                    aria-selected={i === this.active ? 'true' : 'false'}
                    class={{ 'sami-chips__option': true, 'is-active': i === this.active }}
                    onMouseDown={(ev: MouseEvent) => ev.preventDefault()}
                    onClick={() => this.pickOption(o)}
                    onMouseEnter={() => (this.active = i)}
                  >
                    <sami-avatar name={o.label} src={o.avatar} size={28} decorative></sami-avatar>
                    <span class="sami-chips__option-text">
                      <span class="sami-chips__option-label">{o.label}</span>
                      {o.sub || o.value !== o.label ? <span class="sami-chips__option-sub">{o.sub || o.value}</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {err ? (
            <p class="sami-field__error" id={errId} role="alert">
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>{err}</span>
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
