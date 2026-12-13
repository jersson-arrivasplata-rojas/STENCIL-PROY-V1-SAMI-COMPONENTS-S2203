import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { haptic } from '../../../utils/platform';

export interface WheelOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface WheelColumn {
  /** Nombre de la columna (clave en el valor). */
  name: string;
  /** Nombre accesible de la columna («Hora», «Minutos»…). */
  label?: string;
  options: Array<WheelOption | string>;
  /** Valor elegido. */
  value?: string;
  /** Ancho relativo (flex-grow); por defecto 1. */
  flex?: number;
  /** Alineación del texto. */
  align?: 'start' | 'center' | 'end';
}

const ITEM = 40;

/**
 * Selector de rueda: una o varias columnas que se deslizan con el dedo y se detienen en
 * una opción, como el selector de fecha y hora del celular. Cada columna es una lista
 * (`role="listbox"`): con el foco, ↑ ↓ cambian de opción, Re Pág / Av Pág saltan 5,
 * Inicio y Fin van a los extremos, y escribir salta a la opción que empieza así.
 * Un toque en una opción la elige.
 */
@Component({
  tag: 'sami-wheel-picker',
  styleUrl: 'wheel-picker.scss',
})
export class WheelPicker {
  @Element() host: HTMLElement;

  /** Columnas: JSON o array de `{ name, label?, options, value? }`. */
  @Prop() columns: string | WheelColumn[] = [];

  /** Nombre accesible del conjunto. */
  @Prop() label?: string;

  /** Filas visibles (impar: la del centro es la elegida). */
  @Prop() visibleRows: number = 5;

  /** Se emite al detenerse en otra opción: `{ name, value, values }`. */
  @Event() samiChange: EventEmitter<{ name: string; value: string; values: Record<string, string> }>;

  @State() values: Record<string, string> = {};

  private uid = uniqueId('sami-wheel');
  private scrollers: Record<string, HTMLElement> = {};
  private timers: Record<string, number> = {};
  private syncing: Record<string, boolean> = {};
  private typed = '';
  private typedAt = 0;

  componentWillLoad() {
    this.readValues();
  }

  componentDidLoad() {
    this.syncAll();
  }

  @Watch('columns')
  onColumns() {
    this.readValues();
    requestAnimationFrame(() => this.syncAll());
  }

  /** Valores elegidos por columna. */
  @Method()
  async getValues(): Promise<Record<string, string>> {
    return { ...this.values };
  }

  /** Elige un valor en una columna (sin emitir `samiChange`). */
  @Method()
  async setValue(name: string, value: string) {
    this.values = { ...this.values, [name]: value };
    this.sync(name, true);
  }

  private cols(): WheelColumn[] {
    const list = parseJson<WheelColumn[]>(this.columns, []);
    return Array.isArray(list) ? list.filter(c => c && c.name && Array.isArray(c.options)) : [];
  }

  private opts(c: WheelColumn): WheelOption[] {
    return c.options.map(o => (typeof o === 'string' ? { value: o, label: o } : { ...o, value: String(o.value) }));
  }

  private readValues() {
    const next: Record<string, string> = {};
    this.cols().forEach(c => {
      const opts = this.opts(c);
      const want = c.value !== undefined ? String(c.value) : this.values[c.name];
      const hit = opts.find(o => o.value === want && !o.disabled) || opts.find(o => !o.disabled);
      if (hit) next[c.name] = hit.value;
    });
    this.values = next;
  }

  private index(c: WheelColumn): number {
    return Math.max(0, this.opts(c).findIndex(o => o.value === this.values[c.name]));
  }

  private syncAll() {
    this.cols().forEach(c => this.sync(c.name, false));
  }

  /** Coloca el scroll de la columna en la opción elegida. */
  private sync(name: string, smooth: boolean) {
    const el = this.scrollers[name];
    const c = this.cols().find(x => x.name === name);
    if (!el || !c) return;
    const top = this.index(c) * ITEM;
    if (Math.abs(el.scrollTop - top) < 1) return;
    this.syncing[name] = true;
    if (smooth && typeof el.scrollTo === 'function' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) el.scrollTo({ top, behavior: 'smooth' });
    else el.scrollTop = top;
    window.setTimeout(() => (this.syncing[name] = false), smooth ? 400 : 50);
  }

  private pick(c: WheelColumn, i: number, smooth = true) {
    const opts = this.opts(c);
    if (!opts.length) return;
    i = Math.max(0, Math.min(opts.length - 1, i));
    // Opción desactivada: la más cercana activa
    if (opts[i].disabled) {
      let best = -1;
      for (let d = 1; d < opts.length && best < 0; d++) {
        if (opts[i + d] && !opts[i + d].disabled) best = i + d;
        else if (opts[i - d] && !opts[i - d].disabled) best = i - d;
      }
      if (best < 0) return;
      i = best;
    }
    const value = opts[i].value;
    const changed = this.values[c.name] !== value;
    this.values = { ...this.values, [c.name]: value };
    this.sync(c.name, smooth);
    if (changed) {
      haptic('selection');
      this.samiChange.emit({ name: c.name, value, values: { ...this.values } });
    }
  }

  private onScroll(c: WheelColumn) {
    if (this.syncing[c.name]) return;
    window.clearTimeout(this.timers[c.name]);
    // Al detenerse el scroll se elige la opción del centro
    this.timers[c.name] = window.setTimeout(() => {
      const el = this.scrollers[c.name];
      if (!el) return;
      this.pick(c, Math.round(el.scrollTop / ITEM));
    }, 110);
  }

  private onKey(c: WheelColumn, ev: KeyboardEvent) {
    const i = this.index(c);
    const n = this.opts(c).length;
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, PageDown: i + 5, PageUp: i - 5, Home: 0, End: n - 1 };
    if (ev.key in map) {
      ev.preventDefault();
      this.pick(c, map[ev.key]);
      return;
    }
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      const now = Date.now();
      this.typed = now - this.typedAt > 700 ? ev.key : this.typed + ev.key;
      this.typedAt = now;
      const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
      const q = norm(this.typed);
      const j = this.opts(c).findIndex(o => !o.disabled && norm(o.label).indexOf(q) === 0);
      if (j >= 0) this.pick(c, j);
    }
  }

  render() {
    const rows = Math.max(3, this.visibleRows | 1);
    const pad = ((rows - 1) / 2) * ITEM;
    return (
      <Host style={{ '--sami-wheel-rows': String(rows), '--sami-wheel-item': `${ITEM}px` }}>
        <div class="sami-wheel" role="group" aria-label={this.label}>
          <span class="sami-wheel__band" aria-hidden="true"></span>
          {this.cols().map(c => {
            const opts = this.opts(c);
            const sel = this.index(c);
            const optId = (i: number) => `${this.uid}-${c.name}-${i}`;
            return (
              <div
                class={{ 'sami-wheel__col': true, [`is-${c.align || 'center'}`]: true }}
                style={{ flexGrow: String(c.flex || 1) }}
                role="listbox"
                tabIndex={0}
                aria-label={c.label || c.name}
                aria-activedescendant={opts.length ? optId(sel) : undefined}
                onKeyDown={(ev: KeyboardEvent) => this.onKey(c, ev)}
                ref={el => {
                  if (el) this.scrollers[c.name] = el;
                }}
                onScroll={() => this.onScroll(c)}
              >
                <div class="sami-wheel__track" style={{ paddingTop: `${pad}px`, paddingBottom: `${pad}px` }}>
                  {opts.map((o, i) => (
                    <div
                      id={optId(i)}
                      class={{ 'sami-wheel__opt': true, 'is-selected': i === sel, 'is-disabled': !!o.disabled }}
                      role="option"
                      aria-selected={i === sel ? 'true' : 'false'}
                      aria-disabled={o.disabled ? 'true' : undefined}
                      onClick={() => this.pick(c, i)}
                    >
                      {o.label}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Host>
    );
  }
}
