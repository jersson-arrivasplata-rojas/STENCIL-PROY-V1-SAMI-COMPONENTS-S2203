import { Component, Element, Event, EventEmitter, h, Host, Listen, Prop, State, Watch } from '@stencil/core';
import { uniqueId } from '../../../../utils/format';
import { t } from '../../../../utils/i18n';
import { addDays, addMonths, formatDate, monthGrid, monthLabel, outOfRange, parseISODate, sameDay, sameMonth, toISODate, today, weekdayNames } from '../../../../utils/date';
import { onOutsidePointer, placeBelow } from '../../../../utils/position';

/**
 * Campo de fecha con calendario desplegable. Una fecha (`2025-03-14`) o un
 * rango con `range` (`2025-03-01/2025-03-31`); el valor siempre va en ISO.
 *
 * Teclado en el calendario: flechas día/semana, Re Pág/Av Pág mes,
 * Mayús + Re Pág/Av Pág año, Inicio/Fin semana, Enter elige, Esc cierra.
 * Para la hora usa un sami-text-field type="time": el selector nativo ya es accesible.
 */
@Component({
  tag: 'sami-date-picker',
  styleUrl: 'date-picker.scss',
})
export class DatePicker {
  @Element() host: HTMLElement;

  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Oculta la etiqueta visualmente. */
  @Prop() hideLabel: boolean = false;

  /** Fecha ISO (`YYYY-MM-DD`) o rango `inicio/fin` con `range`. */
  @Prop({ mutable: true, reflect: true }) value: string = '';

  /** Elegir un rango de dos fechas. */
  @Prop() range: boolean = false;

  /** Fecha mínima elegible (ISO). */
  @Prop() min?: string;

  /** Fecha máxima elegible (ISO). */
  @Prop() max?: string;

  /** Texto cuando no hay fecha. */
  @Prop() placeholder?: string;

  /** Primer día de la semana: 1 = lunes (por defecto), 0 = domingo. */
  @Prop() firstDayOfWeek: number = 1;

  /** Texto de ayuda. */
  @Prop() hint?: string;

  /** Mensaje de error. */
  @Prop() error?: string;

  /** name para formularios (input oculto con el valor ISO). */
  @Prop() name?: string;

  /** Tamaño. */
  @Prop() size: 'sm' | 'md' = 'md';

  /** Obligatorio. */
  @Prop() required: boolean = false;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Se emite al elegir; el detalle es el valor ISO (o `inicio/fin`). */
  @Event() samiChange: EventEmitter<string>;

  @State() open = false;
  /** Día con foco dentro del calendario. */
  @State() cursor: Date = today();
  /** Inicio provisional de un rango a medio elegir. */
  @State() pending: Date | null = null;
  @State() hover: Date | null = null;
  @State() pos = { top: 0, left: 0 };

  private id = uniqueId('sami-date');
  private triggerEl?: HTMLButtonElement;
  private panelEl?: HTMLElement;
  private gridEl?: HTMLElement;
  private focusDay = false;
  private offOutside?: () => void;

  private parts(): [Date | null, Date | null] {
    const [a, b] = (this.value || '').split('/');
    return [parseISODate(a), this.range ? parseISODate(b) : null];
  }

  @Watch('open')
  onOpen(open: boolean) {
    if (open) {
      this.offOutside = onOutsidePointer(this.host, () => (this.open = false));
      window.addEventListener('scroll', this.reposition, { capture: true, passive: true });
      requestAnimationFrame(() => this.reposition());
    } else {
      this.offOutside && this.offOutside();
      window.removeEventListener('scroll', this.reposition, true);
      this.pending = null;
      this.hover = null;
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

  private reposition = () => {
    if (!this.triggerEl || !this.panelEl) return;
    const p = placeBelow(this.triggerEl.parentElement || this.triggerEl, this.panelEl);
    this.pos = { top: p.top, left: p.left };
  };

  private toggle = () => {
    if (this.disabled) return;
    if (this.open) {
      this.open = false;
      return;
    }
    const [a] = this.parts();
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    let start = a || today();
    if (min && toISODate(start) < toISODate(min)) start = min;
    if (max && toISODate(start) > toISODate(max)) start = max;
    this.cursor = start;
    this.open = true;
    this.focusDay = true;
  };

  private close(returnFocus = true) {
    this.open = false;
    if (returnFocus) this.triggerEl?.focus();
  }

  private commit(value: string) {
    this.value = value;
    this.samiChange.emit(value);
  }

  private pick(d: Date) {
    if (outOfRange(d, parseISODate(this.min), parseISODate(this.max))) return;
    if (!this.range) {
      this.commit(toISODate(d));
      this.close();
      return;
    }
    if (!this.pending) {
      this.pending = d;
      this.cursor = d;
      return;
    }
    const [a, b] = toISODate(d) < toISODate(this.pending) ? [d, this.pending] : [this.pending, d];
    this.commit(`${toISODate(a)}/${toISODate(b)}`);
    this.close();
  }

  private move(d: Date) {
    this.cursor = d;
    this.focusDay = true;
  }

  private onGridKey = (ev: KeyboardEvent) => {
    const c = this.cursor;
    const fd = this.firstDayOfWeek;
    const dow = (c.getDay() - fd + 7) % 7;
    let next: Date | null = null;
    switch (ev.key) {
      case 'ArrowLeft':
        next = addDays(c, -1);
        break;
      case 'ArrowRight':
        next = addDays(c, 1);
        break;
      case 'ArrowUp':
        next = addDays(c, -7);
        break;
      case 'ArrowDown':
        next = addDays(c, 7);
        break;
      case 'Home':
        next = addDays(c, -dow);
        break;
      case 'End':
        next = addDays(c, 6 - dow);
        break;
      case 'PageUp':
        next = addMonths(c, ev.shiftKey ? -12 : -1);
        break;
      case 'PageDown':
        next = addMonths(c, ev.shiftKey ? 12 : 1);
        break;
      case 'Enter':
      case ' ':
        ev.preventDefault();
        this.pick(c);
        return;
      default:
        return;
    }
    ev.preventDefault();
    this.move(next);
    if (this.pending) this.hover = next;
  };

  private onPanelKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' || ev.key === 'Esc') {
      ev.preventDefault();
      ev.stopPropagation();
      this.close();
    }
  };

  componentDidRender() {
    if (this.open && this.focusDay && this.gridEl) {
      this.focusDay = false;
      const btn = this.gridEl.querySelector('button[tabindex="0"]') as HTMLButtonElement | null;
      // Espera a que el panel sea visible (visibility) para poder enfocarlo
      if (btn) requestAnimationFrame(() => btn.focus());
    }
  }

  private displayText(): string {
    const [a, b] = this.parts();
    if (!a) return '';
    if (!this.range) return formatDate(a);
    return b ? `${formatDate(a)} – ${formatDate(b)}` : formatDate(a);
  }

  private renderGrid() {
    const fd = this.firstDayOfWeek;
    const days = monthGrid(this.cursor, fd);
    const names = weekdayNames(fd, 'short');
    const longNames = weekdayNames(fd, 'long');
    const now = today();
    const min = parseISODate(this.min);
    const max = parseISODate(this.max);
    const [a, b] = this.parts();
    // Rango visible: el confirmado, o el que se está eligiendo (inicio + hover)
    let rs: Date | null = this.range ? a : null;
    let re: Date | null = this.range ? b : null;
    if (this.pending) {
      const other = this.hover || this.pending;
      [rs, re] = toISODate(other) < toISODate(this.pending) ? [other, this.pending] : [this.pending, other];
    }
    const weeks: Date[][] = [];
    for (let i = 0; i < 6; i++) weeks.push(days.slice(i * 7, i * 7 + 7));

    return (
      <table class="sami-datepicker__grid" role="grid" aria-labelledby={`${this.id}-month`} ref={el => (this.gridEl = el)} onKeyDown={this.onGridKey}>
        <thead>
          <tr>
            {names.map((n, i) => (
              <th scope="col" abbr={longNames[i]}>
                {n.replace('.', '').slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map(week => (
            <tr>
              {week.map(d => {
                const iso = toISODate(d);
                const outside = !sameMonth(d, this.cursor);
                const disabled = outOfRange(d, min, max);
                const selected = this.range ? sameDay(d, rs) || sameDay(d, re) : sameDay(d, a);
                const inRange = !!rs && !!re && iso > toISODate(rs) && iso < toISODate(re);
                const focus = sameDay(d, this.cursor);
                return (
                  <td
                    role="gridcell"
                    aria-selected={selected ? 'true' : undefined}
                    class={{
                      'is-outside': outside,
                      'is-in-range': inRange,
                      'is-range-start': this.range && sameDay(d, rs) && !!re && !sameDay(rs, re),
                      'is-range-end': this.range && sameDay(d, re) && !!rs && !sameDay(rs, re),
                    }}
                  >
                    <button
                      type="button"
                      class={{ 'sami-datepicker__day': true, 'is-selected': selected, 'is-today': sameDay(d, now) }}
                      tabindex={focus ? '0' : '-1'}
                      disabled={disabled}
                      aria-label={formatDate(d, 'long')}
                      aria-current={sameDay(d, now) ? 'date' : undefined}
                      data-date={iso}
                      onClick={() => {
                        this.cursor = d;
                        this.pick(d);
                      }}
                      onMouseEnter={() => {
                        if (this.pending) this.hover = d;
                      }}
                    >
                      {d.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  render() {
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const labelId = `${this.id}-label`;
    const describedBy = [this.error ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    const text = this.displayText();
    const minD = parseISODate(this.min);
    const maxD = parseISODate(this.max);
    const prevDisabled = !!minD && toISODate(addMonths(this.cursor, -1)).slice(0, 7) < toISODate(minD).slice(0, 7);
    const nextDisabled = !!maxD && toISODate(addMonths(this.cursor, 1)).slice(0, 7) > toISODate(maxD).slice(0, 7);
    const todayD = today();

    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-datepicker': true, 'sami-field--invalid': !!this.error, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <span id={labelId} class={{ 'sami-field__label': true, 'sami-visually-hidden': this.hideLabel }}>
              {this.label}
              {this.required ? <span class="sami-field__req" aria-hidden="true"> *</span> : null}
            </span>
          ) : null}
          <div class={`sami-field__control sami-field__control--${this.size}`}>
            <sami-icon class="sami-field__icon" name="calendar" size={16}></sami-icon>
            <button
              ref={el => (this.triggerEl = el)}
              type="button"
              class={{ 'sami-field__input': true, 'sami-field__input--icon': true, 'sami-datepicker__trigger': true, 'is-empty': !text }}
              aria-haspopup="dialog"
              aria-expanded={this.open ? 'true' : 'false'}
              aria-controls={`${this.id}-panel`}
              aria-labelledby={this.label ? `${labelId} ${this.id}-text` : undefined}
              aria-label={this.label ? undefined : t('chooseDate')}
              aria-describedby={describedBy}
              aria-invalid={this.error ? 'true' : undefined}
              aria-required={this.required ? 'true' : undefined}
              disabled={this.disabled}
              onClick={this.toggle}
              onKeyDown={(ev: KeyboardEvent) => {
                if (ev.key === 'ArrowDown' && !this.open) {
                  ev.preventDefault();
                  this.toggle();
                }
              }}
            >
              <span id={`${this.id}-text`}>{text || this.placeholder || t('chooseDate')}</span>
            </button>
          </div>
          <div
            ref={el => (this.panelEl = el)}
            id={`${this.id}-panel`}
            class="sami-datepicker__panel"
            role="dialog"
            aria-modal="false"
            aria-label={this.pending ? t('chooseEndDate') : this.label || t('chooseDate')}
            data-open={this.open ? 'true' : 'false'}
            style={{ top: `${this.pos.top}px`, left: `${this.pos.left}px` }}
            onKeyDown={this.onPanelKey}
          >
            <div class="sami-datepicker__head">
              <button type="button" class="sami-datepicker__nav" aria-label={t('prevMonth')} disabled={prevDisabled} onClick={() => this.move(addMonths(this.cursor, -1))}>
                <sami-icon name="chevron-left" size={16}></sami-icon>
              </button>
              <h2 id={`${this.id}-month`} class="sami-datepicker__month" aria-live="polite">
                {monthLabel(this.cursor)}
              </h2>
              <button type="button" class="sami-datepicker__nav" aria-label={t('nextMonth')} disabled={nextDisabled} onClick={() => this.move(addMonths(this.cursor, 1))}>
                <sami-icon name="chevron-right" size={16}></sami-icon>
              </button>
            </div>
            {this.renderGrid()}
            {this.pending ? <p class="sami-datepicker__status">{t('chooseEndDate')}</p> : null}
            <div class="sami-datepicker__foot">
              <button type="button" class="sami-datepicker__link" disabled={outOfRange(todayD, minD, maxD)} onClick={() => (this.range ? this.move(todayD) : this.pick(todayD))}>
                {t('today')}
              </button>
              {this.value ? (
                <button
                  type="button"
                  class="sami-datepicker__link"
                  onClick={() => {
                    this.commit('');
                    this.close();
                  }}
                >
                  {t('clear')}
                </button>
              ) : null}
            </div>
          </div>
          {this.name ? <input type="hidden" name={this.name} value={this.value} /> : null}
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
