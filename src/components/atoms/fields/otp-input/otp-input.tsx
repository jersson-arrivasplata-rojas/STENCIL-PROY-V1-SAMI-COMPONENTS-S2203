import { Component, Element, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';
import { matchesPattern } from '../../../../utils/pattern';

/**
 * Código de verificación (OTP) en casillas: avanza solo al escribir, Retroceso
 * vuelve atrás, flechas se mueven y pegar el código completo lo reparte.
 * Usa autocomplete="one-time-code" para que el móvil sugiera el SMS.
 */
@Component({
  tag: 'sami-otp-input',
  styleUrl: 'otp-input.scss',
})
export class OtpInput {
  @Element() host: HTMLElement;

  /** Etiqueta del grupo. */
  @Prop() label?: string;

  /** Número de casillas. */
  @Prop() length: number = 6;

  /** Valor actual. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Solo dígitos (teclado numérico en móvil) o alfanumérico. */
  @Prop() type: 'numeric' | 'alphanumeric' = 'numeric';

  /** Caracteres permitidos en cada casilla (patrón de UN carácter), p. ej. `[0-9A-F]`. Sustituye al filtro de `type`. */
  @Prop() pattern?: string;

  /** Oculta los caracteres (como una contraseña). */
  @Prop() mask: boolean = false;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** Mensaje de error. */
  @Prop() error?: string;

  /** name para formularios (input oculto con el código completo). */
  @Prop() name?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Cada cambio; detalle: el valor parcial. */
  @Event() samiInput: EventEmitter<string>;

  /** Se emite cuando están todas las casillas; detalle: el código. */
  @Event() samiComplete: EventEmitter<string>;

  private id = uniqueId('sami-otp');

  /** Enfoca la primera casilla vacía. */
  @Method()
  async setFocus() {
    const i = Math.min(this.value.length, this.length - 1);
    this.box(i)?.focus();
  }

  private box(i: number): HTMLInputElement | null {
    return this.host.querySelectorAll<HTMLInputElement>('.sami-otp__box')[i] || null;
  }

  private clean(s: string): string {
    if (this.pattern) {
      const out: string[] = [];
      (s || '').split('').forEach(c => {
        if (matchesPattern(c, this.pattern)) out.push(c);
      });
      return out.join('');
    }
    const re = this.type === 'numeric' ? /[^0-9]/g : /[^0-9a-zA-Z]/g;
    return (s || '').replace(re, '');
  }

  private chars(): string[] {
    const v = this.clean(this.value).slice(0, this.length);
    const arr: string[] = [];
    for (let i = 0; i < this.length; i++) arr.push(v[i] || '');
    return arr;
  }

  private set(chars: string[], focusIndex?: number) {
    // Compacta: no deja huecos en medio
    const next = chars.join('').slice(0, this.length);
    this.value = next;
    this.samiInput.emit(next);
    if (next.length === this.length) this.samiComplete.emit(next);
    if (focusIndex !== undefined) {
      const i = Math.max(0, Math.min(focusIndex, this.length - 1));
      requestAnimationFrame(() => {
        const el = this.box(i);
        if (el) {
          el.focus();
          el.select && el.select();
        }
      });
    }
  }

  private onInput(i: number, ev: Event) {
    const el = ev.target as HTMLInputElement;
    const typed = this.clean(el.value);
    const chars = this.chars();
    if (!typed) {
      el.value = chars[i];
      return;
    }
    if (typed.length > 1) {
      // Autocompletado del sistema o pegado sin evento paste
      this.fill(i, typed);
      return;
    }
    chars[i] = typed;
    // Si escribe en una casilla posterior a la primera vacía, se coloca en la primera vacía
    const firstEmpty = chars.indexOf('');
    if (firstEmpty >= 0 && firstEmpty < i) {
      chars[i] = '';
      chars[firstEmpty] = typed;
      this.set(chars, firstEmpty + 1);
      return;
    }
    this.set(chars, i + 1);
  }

  private fill(from: number, text: string) {
    const chars = this.chars();
    const start = Math.min(from, chars.indexOf('') >= 0 ? chars.indexOf('') : from);
    for (let k = 0; k < text.length && start + k < this.length; k++) chars[start + k] = text[k];
    this.set(chars, start + text.length);
  }

  private onKey(i: number, ev: KeyboardEvent) {
    const chars = this.chars();
    switch (ev.key) {
      case 'Backspace':
        ev.preventDefault();
        if (chars[i]) {
          chars.splice(i, 1);
          this.set(chars, i);
        } else if (i > 0) {
          chars.splice(i - 1, 1);
          this.set(chars, i - 1);
        }
        break;
      case 'Delete':
        ev.preventDefault();
        chars.splice(i, 1);
        this.set(chars, i);
        break;
      case 'ArrowLeft':
        ev.preventDefault();
        this.box(i - 1)?.focus();
        break;
      case 'ArrowRight':
        ev.preventDefault();
        if (chars[i]) this.box(i + 1)?.focus();
        break;
      case 'Home':
        ev.preventDefault();
        this.box(0)?.focus();
        break;
      case 'End':
        ev.preventDefault();
        this.box(Math.min(this.clean(this.value).length, this.length - 1))?.focus();
        break;
    }
  }

  render() {
    const chars = this.chars();
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div
          class={{ 'sami-field': true, 'sami-otp': true, 'sami-field--invalid': !!this.error, 'sami-field--disabled': this.disabled }}
          role="group"
          aria-labelledby={this.label ? `${this.id}-label` : undefined}
          aria-describedby={describedBy}
        >
          {this.label ? (
            <span class="sami-field__label" id={`${this.id}-label`}>
              {this.label}
            </span>
          ) : null}
          <div class="sami-otp__boxes">
            {chars.map((c, i) => (
              <input
                class={{ 'sami-otp__box': true, 'is-filled': !!c }}
                type={this.mask ? 'password' : 'text'}
                inputmode={this.type === 'numeric' ? 'numeric' : 'text'}
                pattern={this.type === 'numeric' ? '[0-9]*' : undefined}
                autocomplete={i === 0 ? 'one-time-code' : 'off'}
                autocapitalize="characters"
                spellcheck={false}
                maxlength={i === 0 ? this.length : 1}
                value={c}
                disabled={this.disabled}
                aria-label={t('otpDigit', { n: i + 1, total: this.length })}
                aria-invalid={this.error ? 'true' : undefined}
                onInput={(ev: Event) => this.onInput(i, ev)}
                onKeyDown={(ev: KeyboardEvent) => this.onKey(i, ev)}
                onFocus={(ev: FocusEvent) => {
                  // No deja saltar huecos: el foco va a la primera vacía
                  const firstEmpty = this.chars().indexOf('');
                  if (firstEmpty >= 0 && i > firstEmpty) this.box(firstEmpty)?.focus();
                  else (ev.target as HTMLInputElement).select();
                }}
                onPaste={(ev: ClipboardEvent) => {
                  const text = this.clean(ev.clipboardData ? ev.clipboardData.getData('text') : '');
                  if (!text) return;
                  ev.preventDefault();
                  this.fill(i, text);
                }}
              />
            ))}
          </div>
          {this.name ? <input type="hidden" name={this.name} value={this.clean(this.value)} /> : null}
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
