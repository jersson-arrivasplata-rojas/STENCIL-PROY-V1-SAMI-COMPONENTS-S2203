import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { evaluate, press, shuffled, toNum, CalcNum, CalcToken } from '../../../utils/calc';
import { getLocale, t } from '../../../utils/i18n';
import { numberFormat } from '../../../utils/format';

export type CalculatorShuffle = 'off' | 'load' | 'press';

export interface CalculatorDetail {
  /** Expresión legible («12 × 3 + 4»). */
  expression: string;
  /** Resultado (o vista previa); `null` sin números y `NaN` si hay error. */
  value: number | null;
}

const DIGITS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'];
const OP_GLYPH: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };

/**
 * Calculadora: suma, resta, multiplicación, división, porcentaje y cambio de signo,
 * con precedencia (× ÷ antes que + −), sin `eval` y sin ruido de coma flotante.
 * Funciona con ratón, táctil y teclado (dígitos, + − * / x, %, Enter o =,
 * Retroceso y Esc), anuncia el resultado a los lectores de pantalla y usa el
 * separador decimal del idioma de la página.
 *
 * `shuffle` activa el **teclado aleatorio**: los dígitos cambian de posición al
 * cargar (`load`) o tras cada pulsación (`press`), como en los teclados de banca
 * segura. Así, quien mire la pantalla o registre dónde se hace clic no puede
 * deducir los números.
 */
@Component({
  tag: 'sami-calculator',
  styleUrl: 'calculator.scss',
})
export class Calculator {
  @Element() host!: HTMLElement;

  /** Título visible (opcional). */
  @Prop() heading?: string;

  /** Nombre accesible del grupo. Por defecto, «Calculadora». */
  @Prop() label?: string;

  /** Valor inicial. */
  @Prop() value?: number;

  /** Teclado aleatorio: `off`, `load` (al cargar) o `press` (tras cada pulsación). */
  @Prop({ reflect: true }) shuffle: CalculatorShuffle = 'off';

  /** Decimales máximos del resultado. */
  @Prop() precision: number = 10;

  /** Acepta el teclado físico cuando el foco está dentro. */
  @Prop() keyboard: boolean = true;

  /** Tamaño de las teclas. */
  @Prop({ reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';

  /** En cada cambio de la expresión (con la vista previa del resultado). */
  @Event() samiInput: EventEmitter<CalculatorDetail>;

  /** Al pulsar «=». */
  @Event() samiCalculate: EventEmitter<CalculatorDetail>;

  @State() tokens: CalcToken[] = [];
  @State() lastExpression = '';
  @State() error = false;
  @State() order: string[] = DIGITS.slice();
  @State() announce = '';
  @State() flash = '';

  /** Tras «=», un dígito empieza una cuenta nueva. */
  private justEvaluated = false;
  private flashTimer?: number;

  @Watch('value')
  onValue() {
    this.tokens = typeof this.value === 'number' && isFinite(this.value) ? [toNum(this.value)] : [];
  }

  @Watch('shuffle')
  onShuffle() {
    this.order = this.shuffle === 'off' ? DIGITS.slice() : shuffled(DIGITS);
  }

  componentWillLoad() {
    this.onValue();
    this.onShuffle();
  }

  disconnectedCallback() {
    window.clearTimeout(this.flashTimer);
  }

  /** Borra todo. */
  @Method()
  async clear() {
    this.input('clear');
  }

  /** Resultado actual (o la vista previa de la expresión). */
  @Method()
  async getValue(): Promise<number | null> {
    return evaluate(this.tokens);
  }

  /** Vuelve a mezclar las teclas numéricas (solo con `shuffle`). */
  @Method()
  async reshuffle() {
    if (this.shuffle === 'off') return;
    this.order = shuffled(DIGITS);
    this.announce = t('calcShuffled');
  }

  /* ------------------------------------------------------------ formato */

  private locale(): string {
    return getLocale() || 'es';
  }

  private separators(): { dec: string; group: string } {
    let dec = '.';
    let group = ',';
    try {
      dec = (1.5).toLocaleString(this.locale()).charAt(1) || '.';
      const g = (12345).toLocaleString(this.locale());
      group = g.length > 5 ? g.charAt(2) : '';
    } catch (e) {
      /* Intl ausente: valores por defecto */
    }
    return { dec, group };
  }

  /** Número tal como se escribió, con separadores del idioma («1.234,5»). */
  private fmtTyped(n: CalcNum): string {
    const { dec, group } = this.separators();
    const parts = n.v.split('.');
    let int = parts[0] || '0';
    if (group) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, group);
    let s = parts.length > 1 ? int + dec + parts[1] : int;
    if (n.neg) s = '−' + s;
    if (n.pct) s += ' %';
    return s;
  }

  private fmtResult(v: number): string {
    const abs = Math.abs(v);
    const { dec } = this.separators();
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) return v.toExponential(6).replace('.', dec).replace('-', '−');
    try {
      return numberFormat({ maximumFractionDigits: Math.max(0, Math.min(20, this.precision)) }, this.locale()).format(v).replace('-', '−');
    } catch (e) {
      return String(v);
    }
  }

  private expression(tokens: CalcToken[] = this.tokens): string {
    return tokens.map(tk => (tk.t === 'num' ? this.fmtTyped(tk) : OP_GLYPH[tk.v])).join(' ');
  }

  /* ------------------------------------------------------------- entrada */

  private input(key: string) {
    this.error = false;
    if (key === '=') {
      const v = evaluate(this.tokens);
      if (v === null) return;
      const expression = this.expression();
      if (isNaN(v)) {
        this.error = true;
        this.lastExpression = expression;
        this.tokens = [];
        this.announce = t('calcError');
        this.samiCalculate.emit({ expression, value: v });
        return;
      }
      this.lastExpression = `${expression} =`;
      this.tokens = [toNum(v)];
      this.justEvaluated = true;
      this.announce = t('calcResult', { v: this.fmtResult(v) });
      this.samiCalculate.emit({ expression, value: v });
      this.afterPress();
      return;
    }
    let base = this.tokens;
    if (this.justEvaluated && (/^[0-9]$/.test(key) || key === '.')) {
      base = [];
      this.lastExpression = '';
    }
    this.justEvaluated = false;
    if (key === 'clear') this.lastExpression = '';
    this.tokens = press(base, key);
    this.announce = '';
    this.samiInput.emit({ expression: this.expression(), value: evaluate(this.tokens) });
    this.afterPress();
  }

  private afterPress() {
    if (this.shuffle === 'press') this.order = shuffled(DIGITS);
  }

  private onKeyDown = (ev: KeyboardEvent) => {
    if (!this.keyboard || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const onButton = (ev.target as HTMLElement).tagName === 'BUTTON';
    const k = ev.key;
    let key = '';
    if (/^[0-9]$/.test(k)) key = k;
    else if (k === '.' || k === ',' || k === 'Decimal') key = '.';
    else if (k === '+' || k === '-' || k === '*' || k === '/') key = k;
    else if (k === 'x' || k === 'X') key = '*';
    else if (k === '%') key = '%';
    else if (k === '=' || (k === 'Enter' && !onButton)) key = '=';
    else if (k === 'Backspace') key = 'back';
    else if (k === 'Escape' || k === 'Delete') key = 'clear';
    if (!key) return;
    ev.preventDefault();
    this.flashKey(key);
    this.input(key);
  };

  private flashKey(key: string) {
    this.flash = key;
    window.clearTimeout(this.flashTimer);
    this.flashTimer = window.setTimeout(() => (this.flash = ''), 140);
  }

  /* ------------------------------------------------------------- dibujo */

  private key(key: string, text: string, label: string, kind: 'digit' | 'op' | 'fn' | 'eq' = 'fn', icon?: string) {
    return (
      <button
        type="button"
        class={{ 'sami-calc__key': true, [`sami-calc__key--${kind}`]: true, 'is-pressed': this.flash === key }}
        aria-label={label}
        data-key={key}
        onClick={() => this.input(key)}
      >
        {icon ? <sami-icon name={icon} size={20}></sami-icon> : <span aria-hidden="true">{text}</span>}
      </button>
    );
  }

  render() {
    const preview = evaluate(this.tokens);
    const expr = this.expression();
    const hasOps = this.tokens.some(tk => tk.t === 'op');
    const main = this.error ? t('calcError') : this.tokens.length ? expr : '0';
    const live = !this.error && hasOps && preview !== null && !isNaN(preview) ? this.fmtResult(preview) : '';
    const result = preview !== null && !isNaN(preview) ? this.fmtResult(preview) : '';
    const { dec } = this.separators();
    const o = this.order;
    const shuffleOn = this.shuffle !== 'off';
    return (
      <Host>
        <div class={`sami-calc sami-calc--${this.size}`} role="group" aria-label={this.label || this.heading || t('calcLabel')} onKeyDown={this.onKeyDown}>
          {this.heading || shuffleOn ? (
            <div class="sami-calc__head">
              {this.heading ? <p class="sami-calc__title">{this.heading}</p> : <span></span>}
              {shuffleOn ? (
                <button type="button" class="sami-calc__reshuffle" onClick={() => this.reshuffle()}>
                  <sami-icon name="shuffle" size={14}></sami-icon>
                  <span>{t('calcShuffle')}</span>
                </button>
              ) : null}
            </div>
          ) : null}
          <div class={{ 'sami-calc__display': true, 'is-error': this.error }}>
            <p class="sami-calc__prev" aria-hidden="true">
              {this.lastExpression || ' '}
            </p>
            <output class="sami-calc__main" aria-live="off">
              {main}
            </output>
            <p class="sami-calc__live" aria-hidden="true">
              {live ? `= ${live}` : ' '}
            </p>
            {result ? (
              <sami-copy-button class="sami-calc__copy" text={result.replace('−', '-')} size="sm" variant="ghost" iconOnly label={t('calcCopy')} copiedLabel={t('calcCopied')}></sami-copy-button>
            ) : null}
          </div>
          <p class="sami-visually-hidden" aria-live="polite" aria-atomic="true">
            {this.announce}
          </p>
          {shuffleOn ? <p class="sami-calc__hint">{t(this.shuffle === 'press' ? 'calcShuffleHintPress' : 'calcShuffleHintLoad')}</p> : null}
          <div class="sami-calc__keys" role="group" aria-label={t('calcKeypad')}>
            {this.key('clear', 'AC', t('calcClear'))}
            {this.key('neg', '±', t('calcNegate'))}
            {this.key('%', '%', t('calcPercent'))}
            {this.key('/', '÷', t('calcDivide'), 'op')}
            {this.key(o[0], o[0], o[0], 'digit')}
            {this.key(o[1], o[1], o[1], 'digit')}
            {this.key(o[2], o[2], o[2], 'digit')}
            {this.key('*', '×', t('calcMultiply'), 'op')}
            {this.key(o[3], o[3], o[3], 'digit')}
            {this.key(o[4], o[4], o[4], 'digit')}
            {this.key(o[5], o[5], o[5], 'digit')}
            {this.key('-', '−', t('calcSubtract'), 'op')}
            {this.key(o[6], o[6], o[6], 'digit')}
            {this.key(o[7], o[7], o[7], 'digit')}
            {this.key(o[8], o[8], o[8], 'digit')}
            {this.key('+', '+', t('calcAdd'), 'op')}
            {this.key(o[9], o[9], o[9], 'digit')}
            {this.key('.', dec, t('calcDecimal'))}
            {this.key('back', '', t('calcBack'), 'fn', 'delete')}
            {this.key('=', '=', t('calcEquals'), 'eq')}
          </div>
        </div>
      </Host>
    );
  }
}
