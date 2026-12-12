import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  /** Valida cada entrada como correo. */
  @Prop() type: 'email' | 'text' = 'email';

  /** Máximo de elementos. */
  @Prop() max?: number;

  @State() draft = '';
  @State() localError?: string;

  /** Se emite con la lista completa al cambiar. */
  @Event() samiChange: EventEmitter<string[]>;

  private id = uniqueId('sami-chips');
  private inputEl?: HTMLInputElement;

  private list(): string[] {
    return parseJson<string[]>(this.value, []);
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
    for (const p of parts) {
      if (this.type === 'email' && !EMAIL_RE.test(p)) {
        this.localError = t('invalidEmail', { v: p });
        this.draft = p;
        this.value = next;
        if (next.length !== current.length) this.samiChange.emit(next);
        return false;
      }
      if (next.some(v => v.toLowerCase() === p.toLowerCase())) {
        this.localError = t('alreadyAdded', { v: p });
        continue;
      }
      if (this.max && next.length >= this.max) break;
      next = [...next, p];
    }
    this.draft = '';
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

  private onKeyDown = (ev: KeyboardEvent) => {
    const input = ev.target as HTMLInputElement;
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
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-chips': true, 'sami-field--invalid': !!err }}>
          {this.label ? (
            <label class="sami-field__label" htmlFor={this.id}>
              {this.label}
            </label>
          ) : null}
          <div class="sami-field__control sami-chips__control" onClick={() => this.inputEl?.focus()}>
            <ul class="sami-chips__list" aria-label={this.label}>
              {items.map(item => (
                <li class="sami-chips__chip">
                  <span class="sami-chips__text">{item}</span>
                  <button
                    type="button"
                    class="sami-chips__remove"
                    aria-label={t('remove', { item })}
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
              value={this.draft}
              placeholder={items.length ? '' : this.placeholder}
              aria-invalid={err ? 'true' : undefined}
              aria-describedby={describedBy}
              onInput={(ev: Event) => {
                this.draft = (ev.target as HTMLInputElement).value;
                if (this.localError) this.localError = undefined;
              }}
              onKeyDown={this.onKeyDown}
              onPaste={this.onPaste}
              onBlur={() => {
                if (this.draft.trim()) this.commit(this.draft);
              }}
            />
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
