import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { shuffled } from '../../../utils/calc';
import { t } from '../../../utils/i18n';

export type PinPadShuffle = 'off' | 'load' | 'press';

/** Orden de un cajero o un teléfono: 1-2-3 arriba y el 0 abajo. */
const ORDERED = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

/**
 * Teclado para ingresar una clave numérica (PIN), como el de la banca en línea.
 *
 * - `shuffle="off"` (por defecto): números ordenados, 1-2-3 arriba y 0 abajo.
 * - `shuffle="load"`: se mezclan al abrir; `shuffle="press"`: tras cada pulsación.
 *   Quien mire la pantalla o registre dónde se hace clic no puede deducir la clave.
 *   La mezcla usa `crypto.getRandomValues`.
 * - La clave se ve como puntos. Nunca se escribe en un atributo ni en el DOM:
 *   se lee con `getValue()` o en `samiComplete`. `samiInput` solo dice cuántos dígitos hay.
 * - Con `auto-submit` (por defecto) emite `samiComplete` al llegar a `length`
 *   dígitos; sin él muestra el botón «Confirmar».
 * - Teclado físico (dígitos, Retroceso, Esc, Enter) con el foco dentro, salvo `keyboard="false"`.
 */
@Component({
  tag: 'sami-pin-pad',
  styleUrl: 'pin-pad.scss',
})
export class PinPad {
  @Element() host!: HTMLElement;

  /** Título visible («Ingresa tu clave de internet»). */
  @Prop() heading?: string;

  /** Texto de ayuda bajo el título. */
  @Prop() description?: string;

  /** Nombre accesible del grupo. Por defecto, el título o «Clave». */
  @Prop() label?: string;

  /** Cantidad de dígitos (4 a 12). */
  @Prop({ reflect: true }) length: number = 4;

  /** Orden de los números: `off` (ordenados), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). */
  @Prop({ reflect: true }) shuffle: PinPadShuffle = 'off';

  /** Emite `samiComplete` al completar la clave; si es `false`, muestra «Confirmar». */
  @Prop() autoSubmit: boolean = true;

  /** Texto del botón de confirmar. */
  @Prop() submitLabel?: string;

  /** Botón para ver u ocultar la clave. */
  @Prop() revealable: boolean = false;

  /** Acepta el teclado físico cuando el foco está dentro. */
  @Prop() keyboard: boolean = true;

  /** Mensaje de error (clave incorrecta…). Se anuncia y borra la clave escrita. */
  @Prop({ mutable: true }) error?: string;

  /** Deshabilitado (p. ej. mientras se valida). */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Tamaño de las teclas. */
  @Prop({ reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';

  /** Al escribir o borrar: solo la cantidad de dígitos, nunca la clave. */
  @Event() samiInput: EventEmitter<{ length: number; complete: boolean }>;

  /** Clave completa (con `auto-submit`) o al pulsar «Confirmar». */
  @Event() samiComplete: EventEmitter<{ value: string }>;

  @State() count = 0;
  @State() order: string[] = ORDERED.slice();
  @State() shown = false;
  @State() announce = '';
  @State() flash = '';

  /** La clave vive solo aquí (no en un @State que se pinte). */
  private digits = '';
  private flashTimer?: number;

  @Watch('shuffle')
  onShuffle() {
    this.order = this.shuffle === 'off' ? ORDERED.slice() : shuffled(ORDERED);
  }

  @Watch('error')
  onError() {
    if (this.error) {
      this.digits = '';
      this.count = 0;
      this.shown = false;
      this.announce = this.error;
    }
  }

  componentWillLoad() {
    this.onShuffle();
  }

  disconnectedCallback() {
    window.clearTimeout(this.flashTimer);
    this.digits = '';
  }

  private max(): number {
    const n = Math.round(Number(this.length));
    return n >= 4 && n <= 12 ? n : 4;
  }

  /** Borra la clave escrita (y el error). */
  @Method()
  async clear() {
    this.input('clear');
    this.error = undefined;
  }

  /** La clave escrita (úsala y descártala: no la guardes). */
  @Method()
  async getValue(): Promise<string> {
    return this.digits;
  }

  /** Vuelve a mezclar los números (solo con `shuffle`). */
  @Method()
  async reshuffle() {
    if (this.shuffle === 'off') return;
    this.order = shuffled(ORDERED);
    this.announce = t('calcShuffled');
  }

  private input(key: string) {
    if (this.disabled) return;
    const max = this.max();
    if (/^[0-9]$/.test(key)) {
      if (this.digits.length >= max) return;
      if (this.error) this.error = undefined;
      this.digits += key;
    } else if (key === 'back') {
      this.digits = this.digits.slice(0, -1);
    } else if (key === 'clear') {
      this.digits = '';
    } else if (key === 'submit') {
      if (this.digits.length === max) this.complete();
      return;
    } else return;
    this.count = this.digits.length;
    const complete = this.count === max;
    this.announce = complete ? t('pinComplete') : t('pinProgress', { n: this.count, total: max });
    this.samiInput.emit({ length: this.count, complete });
    if (this.shuffle === 'press' && /^[0-9]$/.test(key)) this.order = shuffled(ORDERED);
    if (complete && this.autoSubmit) this.complete();
  }

  private complete() {
    this.samiComplete.emit({ value: this.digits });
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    if (!this.keyboard || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const onButton = (ev.target as HTMLElement).tagName === 'BUTTON';
    const k = ev.key;
    let key = '';
    if (/^[0-9]$/.test(k)) key = k;
    else if (k === 'Backspace') key = 'back';
    else if (k === 'Escape' || k === 'Delete') key = 'clear';
    else if (k === 'Enter' && !onButton) key = 'submit';
    if (!key) return;
    ev.preventDefault();
    // Con teclado aleatorio no se resalta la tecla: delataría su posición
    if (this.shuffle === 'off') this.flashKey(key);
    this.input(key);
  };

  private flashKey(key: string) {
    this.flash = key;
    window.clearTimeout(this.flashTimer);
    this.flashTimer = window.setTimeout(() => (this.flash = ''), 140);
  }

  private key(key: string, text: string, label: string, kind: 'digit' | 'fn' = 'digit', icon?: string) {
    const disabled = this.disabled || (kind === 'fn' && this.count === 0);
    return (
      <button
        type="button"
        class={{ 'sami-pin__key': true, [`sami-pin__key--${kind}`]: true, 'is-pressed': this.flash === key }}
        aria-label={label}
        data-key={key}
        disabled={disabled}
        onClick={() => this.input(key)}
      >
        {icon ? <sami-icon name={icon} size={20}></sami-icon> : <span aria-hidden="true">{text}</span>}
      </button>
    );
  }

  render() {
    const max = this.max();
    const o = this.order;
    const name = this.label || this.heading || t('pinLabel');
    const shuffleOn = this.shuffle !== 'off';
    const hint = shuffleOn ? t(this.shuffle === 'press' ? 'calcShuffleHintPress' : 'calcShuffleHintLoad') : '';
    const dots = [];
    for (let i = 0; i < max; i++) {
      const filled = i < this.count;
      dots.push(
        <span class={{ 'sami-pin__dot': true, 'is-filled': filled, 'is-next': i === this.count && !this.disabled }} aria-hidden="true">
          {this.shown && filled ? this.digits.charAt(i) : ''}
        </span>,
      );
    }
    return (
      <Host>
        <div class={{ 'sami-pin': true, [`sami-pin--${this.size}`]: true, 'has-error': !!this.error }} role="group" aria-label={name} onKeyDown={this.onKeyDown}>
          {this.heading || shuffleOn ? (
            <div class="sami-pin__head">
              {this.heading ? <p class="sami-pin__title">{this.heading}</p> : <span></span>}
              {shuffleOn ? (
                <button type="button" class="sami-pin__reshuffle" disabled={this.disabled} onClick={() => this.reshuffle()}>
                  <sami-icon name="shuffle" size={14}></sami-icon>
                  <span>{t('calcShuffle')}</span>
                </button>
              ) : null}
            </div>
          ) : null}
          {this.description ? <p class="sami-pin__desc">{this.description}</p> : null}
          <div class="sami-pin__display">
            <div class="sami-pin__dots" role="img" aria-label={t('pinProgress', { n: this.count, total: max })}>
              {dots}
            </div>
            {this.revealable ? (
              <button
                type="button"
                class="sami-pin__reveal"
                aria-pressed={this.shown ? 'true' : 'false'}
                aria-label={this.shown ? t('pinHide') : t('pinShow')}
                title={this.shown ? t('pinHide') : t('pinShow')}
                disabled={this.disabled}
                onClick={() => (this.shown = !this.shown)}
              >
                <sami-icon name={this.shown ? 'eye-off' : 'eye'} size={18}></sami-icon>
              </button>
            ) : null}
          </div>
          <p class="sami-pin__error" role="alert">
            {this.error || ''}
          </p>
          <p class="sami-visually-hidden" aria-live="polite" aria-atomic="true">
            {this.error ? '' : this.announce}
          </p>
          {hint ? <p class="sami-pin__hint">{hint}</p> : null}
          <div class="sami-pin__keys" role="group" aria-label={t('pinKeypad')} ref={noTranslate}>
            {o.slice(0, 9).map(d => this.key(d, d, d))}
            {this.key('clear', '', t('pinClear'), 'fn', 'x')}
            {this.key(o[9], o[9], o[9])}
            {this.key('back', '', t('pinBack'), 'fn', 'delete')}
          </div>
          {!this.autoSubmit ? (
            <sami-button class="sami-pin__submit" variant="primary" block disabled={this.disabled || this.count !== max} onClick={() => this.input('submit')}>
              {this.submitLabel || t('pinConfirm')}
            </sami-button>
          ) : null}
        </div>
      </Host>
    );
  }
}

/** Los números no se traducen (traductores del navegador o de la página): `translate="no"`. */
function noTranslate(el?: HTMLElement) {
  if (el) el.setAttribute('translate', 'no');
}
