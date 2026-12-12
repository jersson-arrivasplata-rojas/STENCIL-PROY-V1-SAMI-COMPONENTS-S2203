import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { patternError } from '../../../utils/pattern';

export interface PromoResult {
  ok: boolean;
  /** Texto bajo el campo («−S/ 10.00 en tu pedido» o el motivo del rechazo). */
  message?: string;
}

/**
 * Campo de cupón o código de descuento: escribir, «Aplicar», comprobando,
 * aplicado (con quitar) o error. Con `validate` (función que devuelve
 * `{ ok, message }` o una promesa) el componente resuelve solo; sin ella,
 * el código se acepta y la página escucha `samiApply`.
 * `collapsed` lo esconde tras el enlace «¿Tienes un cupón?».
 */
@Component({
  tag: 'sami-promo-code',
  styleUrl: 'promo-code.scss',
})
export class PromoCode {
  @Element() el: HTMLElement;

  /** Código (el aplicado, si `status="applied"`). */
  @Prop({ mutable: true }) value: string = '';

  /** Estado. */
  @Prop({ mutable: true, reflect: true }) status: 'idle' | 'loading' | 'applied' | 'error' = 'idle';

  /** Mensaje de éxito o de error. */
  @Prop({ mutable: true }) message?: string;

  /** Etiqueta del campo. */
  @Prop() label?: string;

  /** Texto de ejemplo. */
  @Prop() placeholder?: string;

  /** Texto del botón. */
  @Prop() applyLabel?: string;

  /** Oculto tras un enlace hasta que se pulsa. */
  @Prop({ mutable: true }) collapsed: boolean = false;

  /** Convierte el código a mayúsculas al escribir. */
  @Prop() uppercase: boolean = true;

  /** Formato del código (expresión regular sin `/`), p. ej. `[A-Z0-9]{6,12}`. Se comprueba antes de `validate`. */
  @Prop() pattern?: string;

  /** Mensaje si el código no cumple `pattern`. */
  @Prop() patternMessage?: string;

  /** Valida el código: `(code) => ({ ok, message })` o una promesa. */
  @Prop() validate?: (code: string) => PromoResult | Promise<PromoResult>;

  /** Al aplicar un código válido (o al pulsar «Aplicar» si no hay `validate`). */
  @Event() samiApply: EventEmitter<{ code: string }>;

  /** Al quitar el código aplicado. */
  @Event() samiRemove: EventEmitter<{ code: string }>;

  @State() draft = '';

  private id = uniqueId('sami-promo');

  componentWillLoad() {
    if (this.status !== 'applied') this.draft = this.value || '';
  }

  /** Quita el código aplicado. */
  @Method()
  async clear() {
    const code = this.value;
    this.value = '';
    this.draft = '';
    this.status = 'idle';
    this.message = undefined;
    if (code) this.samiRemove.emit({ code });
  }

  private async apply(ev?: Event) {
    ev?.preventDefault();
    const code = this.draft.trim();
    if (!code || this.status === 'loading') {
      if (!code) {
        this.status = 'error';
        this.message = t('promoEmpty');
        (this.el.querySelector('input') as HTMLInputElement)?.focus();
      }
      return;
    }
    const bad = patternError(code, this.pattern, this.patternMessage);
    if (bad) {
      this.status = 'error';
      this.message = bad;
      return;
    }
    if (!this.validate) {
      this.value = code;
      this.status = 'applied';
      this.samiApply.emit({ code });
      return;
    }
    this.status = 'loading';
    this.message = undefined;
    try {
      const r = await this.validate(code);
      if (r && r.ok) {
        this.value = code;
        this.status = 'applied';
        this.message = r.message;
        this.samiApply.emit({ code });
        requestAnimationFrame(() => (this.el.querySelector('.sami-promo__remove') as HTMLElement)?.focus());
      } else {
        this.status = 'error';
        this.message = (r && r.message) || t('promoInvalid');
        requestAnimationFrame(() => (this.el.querySelector('input') as HTMLInputElement)?.focus());
      }
    } catch (e) {
      this.status = 'error';
      this.message = t('promoInvalid');
    }
  }

  render() {
    const label = this.label || t('promoCode');
    if (this.collapsed && this.status !== 'applied') {
      return (
        <Host>
          <button
            type="button"
            class="sami-promo__reveal"
            onClick={() => {
              this.collapsed = false;
              requestAnimationFrame(() => (this.el.querySelector('input') as HTMLInputElement)?.focus());
            }}
          >
            <sami-icon name="tag" size={16}></sami-icon>
            {t('promoHave')}
          </button>
        </Host>
      );
    }
    if (this.status === 'applied') {
      return (
        <Host>
          <div class="sami-promo__applied" role="status">
            <sami-icon name="tag" size={16}></sami-icon>
            <span class="sami-promo__code">{this.value}</span>
            <span class="sami-promo__ok">{this.message || t('promoApplied')}</span>
            <button type="button" class="sami-promo__remove" aria-label={t('promoRemove', { code: this.value })} onClick={() => this.clear()}>
              <sami-icon name="x" size={16}></sami-icon>
            </button>
          </div>
        </Host>
      );
    }
    const err = this.status === 'error';
    const msgId = `${this.id}-msg`;
    return (
      <Host>
        <form class={{ 'sami-field': true, 'sami-promo': true, 'sami-field--invalid': err }} onSubmit={ev => this.apply(ev)} noValidate>
          <label class="sami-field__label" htmlFor={`${this.id}-in`}>
            {label}
          </label>
          <div class="sami-promo__row">
            <div class="sami-field__control">
              <sami-icon class="sami-field__icon" name="tag" size={16}></sami-icon>
              <input
                id={`${this.id}-in`}
                class="sami-field__input sami-field__input--icon sami-promo__input"
                type="text"
                autocomplete="off"
                autoCapitalize="characters"
                maxLength={64}
                spellcheck={false}
                placeholder={this.placeholder || t('promoPlaceholder')}
                value={this.draft}
                aria-invalid={err ? 'true' : undefined}
                aria-describedby={this.message ? msgId : undefined}
                disabled={this.status === 'loading'}
                onInput={(e: any) => {
                  const v = this.uppercase ? String(e.target.value).toUpperCase() : e.target.value;
                  if (this.uppercase && e.target.value !== v) {
                    const pos = e.target.selectionStart;
                    e.target.value = v;
                    if (typeof e.target.setSelectionRange === 'function') e.target.setSelectionRange(pos, pos);
                  }
                  this.draft = v;
                  if (err) {
                    this.status = 'idle';
                    this.message = undefined;
                  }
                }}
              />
            </div>
            <sami-button type="submit" variant="secondary" loading={this.status === 'loading'}>
              {this.applyLabel || t('promoApply')}
            </sami-button>
          </div>
          {this.message ? (
            <p id={msgId} class={err ? 'sami-field__error' : 'sami-field__hint'} role={err ? 'alert' : undefined}>
              {err ? <sami-icon name="alert-triangle" size={14}></sami-icon> : null}
              {this.message}
            </p>
          ) : null}
        </form>
      </Host>
    );
  }
}
