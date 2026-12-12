import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { shuffled } from '../../../utils/calc';
import { getLocale, t } from '../../../utils/i18n';

export type VirtualKeyboardLayout = 'text' | 'numeric';
export type VirtualKeyboardShuffle = 'off' | 'load' | 'press';

const LETTERS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
const SYMBOLS = ['1234567890', '@#$%&*-+()', '_!"\':;/?'];
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

/**
 * Teclado en pantalla, con números o con texto:
 *
 * - `layout="text"`: letras QWERTY con ñ, mayúsculas (una pulsación: una letra;
 *   dos: bloqueo), página de números y símbolos, espacio e Intro.
 * - `layout="numeric"`: 1-2-3 arriba y 0 abajo, con separador decimal si `decimal`.
 * - `shuffle="load"` o `"press"` cambia las teclas de lugar (al abrir o tras cada
 *   pulsación), como en la banca en línea; `off` (por defecto) las deja ordenadas.
 * - Con `target="id"` escribe en ese campo (`input`, `textarea` o un campo de SAMI)
 *   donde está el cursor y lanza su evento `input`. Para que el teléfono no abra su
 *   propio teclado, pon `inputmode="none"` en el campo. Sin `target`, muestra lo
 *   escrito (con puntos si `masked`).
 * - Las teclas no quitan el foco al campo.
 */
@Component({
  tag: 'sami-virtual-keyboard',
  styleUrl: 'virtual-keyboard.scss',
})
export class VirtualKeyboard {
  @Element() host!: HTMLElement;

  /** Teclas: `text` (letras y símbolos) o `numeric` (números). */
  @Prop({ reflect: true }) layout: VirtualKeyboardLayout = 'text';

  /** Id del campo en el que escribe. Sin él, guarda el texto en `value` y lo muestra. */
  @Prop() target?: string;

  /** Texto escrito (sin `target`). */
  @Prop({ mutable: true }) value: string = '';

  /** Orden de las teclas: `off` (ordenadas), `load` (al azar al abrir) o `press` (al azar tras cada pulsación). */
  @Prop({ reflect: true }) shuffle: VirtualKeyboardShuffle = 'off';

  /** Tecla de separador decimal (solo `numeric`). */
  @Prop() decimal: boolean = false;

  /** Muestra la tecla Intro. */
  @Prop() enterKey: boolean = true;

  /** Máximo de caracteres (además del `maxlength` del campo). */
  @Prop() maxlength?: number;

  /** Sin `target`: muestra lo escrito como puntos (claves). */
  @Prop() masked: boolean = false;

  /** Título visible. */
  @Prop() heading?: string;

  /** Nombre accesible. Por defecto, el título o «Teclado en pantalla». */
  @Prop() label?: string;

  /** Deshabilitado. */
  @Prop({ reflect: true }) disabled: boolean = false;

  /** Tamaño de las teclas. */
  @Prop({ reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';

  /** Cada tecla pulsada: el carácter o `Backspace`, `Enter`. */
  @Event() samiKey: EventEmitter<{ key: string }>;

  /** El texto cambió. */
  @Event() samiInput: EventEmitter<{ value: string }>;

  /** Se pulsó Intro (en un `textarea` además escribe un salto de línea). */
  @Event() samiEnter: EventEmitter<{ value: string }>;

  @State() shift: 'off' | 'once' | 'lock' = 'off';
  @State() symbols = false;
  /** Orden de los caracteres de la página actual (letras o símbolos) o de los dígitos. */
  @State() letters: string[] = [];
  @State() syms: string[] = [];
  @State() digits: string[] = DIGITS.slice();
  @State() announce = '';

  @Watch('shuffle')
  @Watch('layout')
  onShuffle() {
    this.mix(this.shuffle !== 'off');
  }

  componentWillLoad() {
    this.onShuffle();
  }

  private mix(random: boolean) {
    const letters = LETTERS.join('').split('');
    const syms = SYMBOLS.join('').split('');
    this.letters = random ? shuffled(letters) : letters;
    this.syms = random ? shuffled(syms) : syms;
    this.digits = random ? shuffled(DIGITS) : DIGITS.slice();
  }

  /** Borra todo el texto. */
  @Method()
  async clear() {
    const field = this.field();
    if (field) this.write(field, '', 0, field.value.length);
    else this.setValue('');
  }

  /** Texto actual (del campo destino o propio). */
  @Method()
  async getValue(): Promise<string> {
    const field = this.field();
    return field ? field.value : this.value;
  }

  /** Vuelve a mezclar las teclas (solo con `shuffle`). */
  @Method()
  async reshuffle() {
    if (this.shuffle === 'off') return;
    this.mix(true);
    this.announce = t('vkShuffled');
  }

  /* ---------------------------------------------------------- escritura */

  private field(): HTMLInputElement | HTMLTextAreaElement | null {
    if (!this.target || typeof document === 'undefined') return null;
    const el = document.getElementById(this.target);
    if (!el) return null;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return el as HTMLInputElement;
    return el.querySelector('input, textarea');
  }

  private limit(field?: HTMLInputElement | HTMLTextAreaElement | null): number {
    const own = Number(this.maxlength) > 0 ? Number(this.maxlength) : Infinity;
    const theirs = field && field.maxLength > 0 ? field.maxLength : Infinity;
    return Math.min(own, theirs);
  }

  private setValue(v: string) {
    this.value = v;
    this.samiInput.emit({ value: v });
  }

  /** Escribe `text` en lugar de [start, end) y deja el cursor detrás. */
  private write(field: HTMLInputElement | HTMLTextAreaElement, text: string, start: number, end: number) {
    const cur = field.value;
    const next = cur.slice(0, start) + text + cur.slice(end);
    field.value = next;
    const caret = start + text.length;
    try {
      field.setSelectionRange(caret, caret);
    } catch (e) {
      /* type="email" o "number": sin selección */
    }
    const Ev: any = (window as any).Event;
    field.dispatchEvent(new Ev('input', { bubbles: true }));
    this.samiInput.emit({ value: next });
  }

  private range(field: HTMLInputElement | HTMLTextAreaElement): [number, number] {
    let s: number | null = null;
    let e: number | null = null;
    try {
      s = field.selectionStart;
      e = field.selectionEnd;
    } catch (err) {
      /* sin selección */
    }
    const len = field.value.length;
    return s === null || e === null ? [len, len] : [s, e];
  }

  private type(ch: string) {
    const field = this.field();
    if (field) {
      const [s, e] = this.range(field);
      if (field.value.length - (e - s) + ch.length > this.limit(field)) return;
      this.write(field, ch, s, e);
    } else {
      if (this.value.length + ch.length > this.limit()) return;
      this.setValue(this.value + ch);
    }
  }

  private backspace() {
    const field = this.field();
    if (field) {
      const [s, e] = this.range(field);
      if (s !== e) this.write(field, '', s, e);
      else if (s > 0) this.write(field, '', s - 1, s);
    } else if (this.value) {
      this.setValue(this.value.slice(0, -1));
    }
  }

  private press(key: string) {
    if (this.disabled) return;
    if (key === 'shift') {
      this.shift = this.shift === 'off' ? 'once' : this.shift === 'once' ? 'lock' : 'off';
      this.announce = this.shift === 'lock' ? t('vkCaps') : '';
      return;
    }
    if (key === 'mode') {
      this.symbols = !this.symbols;
      return;
    }
    if (key === 'Backspace') {
      this.backspace();
    } else if (key === 'Enter') {
      const field = this.field();
      if (field && field.tagName === 'TEXTAREA') this.type('\n');
      this.samiEnter.emit({ value: field ? field.value : this.value });
    } else {
      let ch = key;
      if (isLetter(ch) && this.shift !== 'off') ch = ch.toLocaleUpperCase(getLocale() || 'es');
      this.type(ch);
      if (this.shift === 'once' && isLetter(key)) this.shift = 'off';
    }
    this.samiKey.emit({ key });
    if (this.shuffle === 'press' && key !== 'Backspace' && key !== 'Enter') this.mix(true);
  }

  /* -------------------------------------------------------------- dibujo */

  /** Las teclas no roban el foco al campo destino. */
  private keep = (ev: MouseEvent) => ev.preventDefault();

  private key(key: string, content: any, opts: { label?: string; kind?: string; wide?: number; pressed?: boolean } = {}) {
    const kind = opts.kind || 'char';
    return (
      <button
        type="button"
        class={{ 'sami-vk__key': true, [`sami-vk__key--${kind}`]: true, 'is-on': !!opts.pressed }}
        style={opts.wide ? { flexGrow: String(opts.wide) } : undefined}
        aria-label={opts.label}
        aria-pressed={opts.pressed === undefined ? undefined : opts.pressed ? 'true' : 'false'}
        data-key={key}
        disabled={this.disabled}
        onMouseDown={this.keep}
        onClick={() => this.press(key)}
      >
        {content}
      </button>
    );
  }

  private icon(name: string) {
    return <sami-icon name={name} size={18}></sami-icon>;
  }

  private charKey(ch: string) {
    const upper = this.shift !== 'off' && isLetter(ch);
    const shown = upper ? ch.toLocaleUpperCase(getLocale() || 'es') : ch;
    return this.key(ch, <span aria-hidden="true">{shown}</span>, { label: shown === ' ' ? t('vkSpace') : shown });
  }

  private renderText() {
    const page = this.symbols ? this.syms : this.letters;
    const sizes = this.symbols ? [10, 10, 8] : [10, 10, 7];
    const rows: string[][] = [];
    let i = 0;
    sizes.forEach(n => {
      rows.push(page.slice(i, i + n));
      i += n;
    });
    const shiftOn = this.shift !== 'off';
    return [
      <div class="sami-vk__row">{rows[0].map(c => this.charKey(c))}</div>,
      <div class="sami-vk__row sami-vk__row--indent">{rows[1].map(c => this.charKey(c))}</div>,
      <div class="sami-vk__row">
        {this.symbols
          ? null
          : this.key('shift', this.icon('arrow-big-up'), {
              label: this.shift === 'lock' ? t('vkCaps') : t('vkShift'),
              kind: 'fn',
              wide: 1.5,
              pressed: shiftOn,
            })}
        {rows[2].map(c => this.charKey(c))}
        {this.key('Backspace', this.icon('delete'), { label: t('vkBack'), kind: 'fn', wide: 1.5 })}
      </div>,
      <div class="sami-vk__row">
        {this.key('mode', <span aria-hidden="true">{this.symbols ? 'ABC' : '?123'}</span>, {
          label: this.symbols ? t('vkLetters') : t('vkSymbols'),
          kind: 'fn',
          wide: 1.5,
        })}
        {this.charKey(',')}
        {this.key(' ', this.icon('space'), { label: t('vkSpace'), kind: 'space', wide: 5 })}
        {this.charKey('.')}
        {this.enterKey ? this.key('Enter', this.icon('corner-down-left'), { label: t('vkEnter'), kind: 'enter', wide: 1.5 }) : null}
      </div>,
    ];
  }

  private decimalSep(): string {
    try {
      return (1.5).toLocaleString(getLocale() || 'es').charAt(1) || '.';
    } catch (e) {
      return '.';
    }
  }

  private renderNumeric() {
    const d = this.digits;
    const dec = this.decimalSep();
    return (
      <div class="sami-vk__grid">
        {d.slice(0, 9).map(c => this.charKey(c))}
        {this.decimal ? this.key(dec, <span aria-hidden="true">{dec}</span>, { label: t('calcDecimal') }) : <span class="sami-vk__blank" aria-hidden="true"></span>}
        {this.charKey(d[9])}
        {this.key('Backspace', this.icon('delete'), { label: t('vkBack'), kind: 'fn' })}
        {this.enterKey ? this.key('Enter', [this.icon('corner-down-left'), <span>{t('vkEnter')}</span>], { kind: 'enter' }) : null}
      </div>
    );
  }

  render() {
    const name = this.label || this.heading || t('vkLabel');
    const shuffleOn = this.shuffle !== 'off';
    const showValue = !this.target;
    const shown = this.masked ? this.value.replace(/./g, '•') : this.value;
    return (
      <Host>
        <div class={{ 'sami-vk': true, [`sami-vk--${this.layout === 'numeric' ? 'numeric' : 'text'}`]: true }} role="group" aria-label={name}>
          {this.heading || shuffleOn ? (
            <div class="sami-vk__head">
              {this.heading ? <p class="sami-vk__title">{this.heading}</p> : <span></span>}
              {shuffleOn ? (
                <button type="button" class="sami-vk__reshuffle" disabled={this.disabled} onMouseDown={this.keep} onClick={() => this.reshuffle()}>
                  <sami-icon name="shuffle" size={14}></sami-icon>
                  <span>{t('calcShuffle')}</span>
                </button>
              ) : null}
            </div>
          ) : null}
          {showValue ? (
            <output class={{ 'sami-vk__value': true, 'is-empty': !this.value }} aria-live="off">
              {shown || ' '}
            </output>
          ) : null}
          {shuffleOn ? <p class="sami-vk__hint">{t(this.shuffle === 'press' ? 'vkHintPress' : 'vkHintLoad')}</p> : null}
          <p class="sami-visually-hidden" aria-live="polite" aria-atomic="true">
            {this.announce}
          </p>
          <div class="sami-vk__keys" ref={noTranslate}>{this.layout === 'numeric' ? this.renderNumeric() : this.renderText()}</div>
        </div>
      </Host>
    );
  }
}

/** ¿Tiene mayúscula y minúscula? (letras con tilde y ñ incluidas, sin regex Unicode). */
function isLetter(ch: string): boolean {
  return ch.length === 1 && ch.toLowerCase() !== ch.toUpperCase();
}

/** Las teclas no se traducen (traductores del navegador o de la página): `translate="no"`. */
function noTranslate(el?: HTMLElement) {
  if (el) el.setAttribute('translate', 'no');
}
