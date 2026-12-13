import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import type { WheelColumn } from '../wheel-picker/wheel-picker';

type Kind = 'date' | 'time' | 'datetime';

const pad = (n: number) => (n < 10 ? '0' : '') + n;
const daysIn = (y: number, m: number) => new Date(y, m, 0).getDate();

/**
 * Botón de fecha u hora para móvil: muestra el valor como un campo y, al tocarlo, abre
 * una hoja inferior con un selector de rueda (día, mes y año; hora y minutos).
 * «Listo» guarda; «Cancelar», Esc, el fondo o el botón «atrás» descartan.
 * El valor es ISO: `2026-12-24`, `18:30` o `2026-12-24T18:30`. Con `name` se envía en formularios.
 */
@Component({
  tag: 'sami-datetime-button',
  styleUrl: 'datetime-button.scss',
})
export class DatetimeButton {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Qué se elige. */
  @Prop() type: Kind = 'date';

  /** Valor ISO (`YYYY-MM-DD`, `HH:MM` o `YYYY-MM-DDTHH:MM`). */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Texto cuando no hay valor. */
  @Prop() placeholder?: string;

  /** Primer año de la rueda (por defecto, hace 100 años). */
  @Prop() minYear?: number;

  /** Último año de la rueda (por defecto, dentro de 10 años). */
  @Prop() maxYear?: number;

  /** Paso de los minutos (1, 5, 15…). */
  @Prop() minuteStep: number = 1;

  /** Nombre para formularios. */
  @Prop() name?: string;

  /** Ayuda bajo el campo. */
  @Prop() hint?: string;

  @Prop() disabled: boolean = false;

  /** Se emite al confirmar con «Listo»: el valor ISO. */
  @Event() samiChange: EventEmitter<string>;

  @State() draft: Record<string, string> = {};
  @State() isOpen = false;

  private uid = uniqueId('sami-dtb');
  private sheetEl?: HTMLSamiSheetElement;
  private btnEl?: HTMLButtonElement;

  /** Abre el selector. */
  @Method()
  async open() {
    if (this.disabled) return;
    this.draft = this.parts();
    this.isOpen = true;
    if (this.sheetEl) await this.sheetEl.present();
  }

  /** Cierra el selector sin guardar. */
  @Method()
  async close() {
    if (this.sheetEl) await this.sheetEl.dismiss();
  }

  /** Partes del valor actual (o de ahora si está vacío). */
  private parts(): Record<string, string> {
    const now = new Date();
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(this.value || '');
    const tm = /(?:^|T)(\d{2}):(\d{2})/.exec(this.value || '');
    const step = Math.max(1, this.minuteStep | 0);
    const min = tm ? +tm[2] : now.getMinutes();
    return {
      year: m ? String(+m[1]) : String(now.getFullYear()),
      month: m ? String(+m[2]) : String(now.getMonth() + 1),
      day: m ? String(+m[3]) : String(now.getDate()),
      hour: tm ? String(+tm[1]) : String(now.getHours()),
      minute: String(Math.min(59, Math.round(min / step) * step)),
    };
  }

  private hasDate() {
    return this.type !== 'time';
  }

  private hasTime() {
    return this.type !== 'date';
  }

  private columns(): WheelColumn[] {
    const d = this.draft;
    const lang = getLocale();
    const cols: WheelColumn[] = [];
    if (this.hasDate()) {
      const y = +d.year || new Date().getFullYear();
      const mo = +d.month || 1;
      const nowY = new Date().getFullYear();
      const minY = this.minYear || nowY - 100;
      const maxY = Math.max(minY, this.maxYear || nowY + 10);
      const fmtM = new Intl.DateTimeFormat(lang, { month: 'long' });
      const days = Array.from({ length: daysIn(y, mo) }, (_, i) => String(i + 1));
      const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: fmtM.format(new Date(2000, i, 1)) }));
      const years = Array.from({ length: maxY - minY + 1 }, (_, i) => String(minY + i));
      cols.push({ name: 'day', label: t('dtDay'), options: days, value: String(Math.min(+d.day || 1, days.length)), flex: 1 });
      cols.push({ name: 'month', label: t('dtMonth'), options: months, value: String(mo), flex: 2 });
      cols.push({ name: 'year', label: t('dtYear'), options: years, value: String(y), flex: 1.3 });
    }
    if (this.hasTime()) {
      const step = Math.max(1, this.minuteStep | 0);
      cols.push({ name: 'hour', label: t('dtHour'), options: Array.from({ length: 24 }, (_, i) => ({ value: String(i), label: pad(i) })), value: d.hour, flex: 1 });
      cols.push({ name: 'minute', label: t('dtMinute'), options: Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: String(i * step), label: pad(i * step) })), value: d.minute, flex: 1 });
    }
    return cols;
  }

  private iso(p: Record<string, string>): string {
    const date = `${p.year}-${pad(+p.month)}-${pad(Math.min(+p.day, daysIn(+p.year, +p.month)))}`;
    const time = `${pad(+p.hour)}:${pad(+p.minute)}`;
    return this.type === 'date' ? date : this.type === 'time' ? time : `${date}T${time}`;
  }

  /** Texto del botón, en el idioma de la página. */
  private display(): string {
    if (!this.value) return '';
    const p = this.parts();
    const dt = new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    const opts: Intl.DateTimeFormatOptions =
      this.type === 'date' ? { day: 'numeric', month: 'short', year: 'numeric' } : this.type === 'time' ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    try {
      return new Intl.DateTimeFormat(getLocale(), opts).format(dt);
    } catch (e) {
      return this.value;
    }
  }

  private onWheel = (ev: CustomEvent<{ name: string; value: string; values: Record<string, string> }>) => {
    ev.stopPropagation();
    this.draft = { ...this.draft, ...ev.detail.values };
  };

  private done = () => {
    const next = this.iso(this.draft);
    const changed = next !== this.value;
    this.value = next;
    this.close();
    if (changed) this.samiChange.emit(next);
  };

  private onSheetClose = (ev: Event) => {
    ev.stopPropagation();
    this.isOpen = false;
    if (this.btnEl) this.btnEl.focus();
  };

  render() {
    const shown = this.display();
    const icon = this.type === 'time' ? 'clock' : 'calendar';
    const hintId = this.hint ? `${this.uid}-hint` : undefined;
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-dtb': true, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <label class="sami-field__label" htmlFor={this.uid}>
              {this.label}
            </label>
          ) : null}
          <div class="sami-field__control sami-field__control--md">
            <button
              type="button"
              id={this.uid}
              ref={el => (this.btnEl = el)}
              class={{ 'sami-field__input': true, 'sami-dtb__trigger': true, 'is-placeholder': !shown }}
              aria-haspopup="dialog"
              aria-expanded={this.isOpen ? 'true' : 'false'}
              aria-describedby={hintId}
              disabled={this.disabled}
              onClick={() => this.open()}
            >
              <span class="sami-dtb__value">{shown || this.placeholder || t(this.type === 'time' ? 'dtPickTime' : 'dtPickDate')}</span>
              <sami-icon name={icon} size={18} class="sami-dtb__icon"></sami-icon>
            </button>
          </div>
          {this.hint ? (
            <p class="sami-field__hint" id={hintId}>
              {this.hint}
            </p>
          ) : null}
          {this.name ? <input type="hidden" name={this.name} value={this.value} /> : null}
        </div>
        <sami-sheet ref={el => (this.sheetEl = el)} heading={this.label || t(this.type === 'time' ? 'dtPickTime' : 'dtPickDate')} breakpoints="auto" onSamiClose={this.onSheetClose} class="sami-dtb__sheet">
          {this.isOpen ? <sami-wheel-picker columns={this.columns()} label={this.label} onSamiChange={this.onWheel}></sami-wheel-picker> : null}
          <div slot="footer" class="sami-dtb__actions">
            <sami-button variant="secondary" block label={t('cancel')} onClick={() => this.close()}></sami-button>
            <sami-button variant="primary" block label={t('dtDone')} onClick={this.done}></sami-button>
          </div>
        </sami-sheet>
      </Host>
    );
  }
}
