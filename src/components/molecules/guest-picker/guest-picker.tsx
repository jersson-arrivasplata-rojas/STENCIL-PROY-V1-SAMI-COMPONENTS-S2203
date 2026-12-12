import { Component, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';

export interface GuestRow {
  /** Clave en el valor (adults, children, infants, pets, rooms…). */
  key: string;
  label: string;
  /** Segunda línea («13 años o más»). */
  description?: string;
  min?: number;
  max?: number;
  /** Nombre en singular y plural para el resumen («adulto» / «adultos»). */
  one?: string;
  other?: string;
}

export type GuestValue = Record<string, number>;

const DEFAULT_ROWS = (): GuestRow[] => [
  { key: 'adults', label: t('guestAdults'), description: t('guestAdultsHint'), min: 1, max: 16, one: t('guestAdultOne'), other: t('guestAdultOther') },
  { key: 'children', label: t('guestChildren'), description: t('guestChildrenHint'), min: 0, max: 8, one: t('guestChildOne'), other: t('guestChildOther') },
  { key: 'infants', label: t('guestInfants'), description: t('guestInfantsHint'), min: 0, max: 5, one: t('guestInfantOne'), other: t('guestInfantOther') },
];

/**
 * Selector de viajeros, huéspedes o pasajeros: una fila por tipo (adultos,
 * niños, bebés, mascotas, habitaciones…) con botones − y +. Pensado para ir
 * dentro de un buscador (`sami-search-bar`) o de un panel, pero funciona solo.
 * `getSummary()` devuelve el texto corto: «2 adultos · 1 niño».
 */
@Component({
  tag: 'sami-guest-picker',
  styleUrl: 'guest-picker.scss',
})
export class GuestPicker {
  /** Filas (array o JSON). Por defecto: adultos, niños y bebés. */
  @Prop() rows: string | GuestRow[] = [];

  /** Valor: `{ "adults": 2, "children": 1 }` (objeto o JSON). */
  @Prop({ mutable: true }) value: string | GuestValue = {};

  /** Máximo de personas sumando todas las filas que cuentan (0 = sin límite). */
  @Prop() maxTotal: number = 0;

  /** Claves que no cuentan para `max-total` (p. ej. `infants,pets,rooms`). */
  @Prop() excludeFromTotal: string = 'infants,pets,rooms';

  /** Nombre accesible del grupo. */
  @Prop() label?: string;

  /** Nota bajo las filas (p. ej. política de mascotas). */
  @Prop() note?: string;

  /** Al cambiar; detalle: valor y resumen. */
  @Event() samiChange: EventEmitter<{ value: GuestValue; summary: string }>;

  private id = uniqueId('sami-guests');

  private list(): GuestRow[] {
    const r = parseJson<GuestRow[]>(this.rows, []);
    return r.length ? r : DEFAULT_ROWS();
  }

  private current(): GuestValue {
    const v = parseJson<GuestValue>(this.value, {});
    const out: GuestValue = {};
    this.list().forEach(r => (out[r.key] = Math.max(r.min ?? 0, Math.min(r.max ?? 99, Number(v[r.key]) || (r.min ?? 0)))));
    return out;
  }

  private total(v: GuestValue) {
    const skip = this.excludeFromTotal.split(',').map(s => s.trim());
    return Object.keys(v).reduce((s, k) => (skip.includes(k) ? s : s + v[k]), 0);
  }

  private summaryOf(v: GuestValue) {
    const nf = new Intl.NumberFormat(getLocale());
    return this.list()
      .filter(r => v[r.key] > 0)
      .map(r => `${nf.format(v[r.key])} ${v[r.key] === 1 ? r.one || r.label : r.other || r.label}`.toLowerCase())
      .join(' · ');
  }

  /** Resumen corto: «2 adultos · 1 niño». */
  @Method()
  async getSummary(): Promise<string> {
    return this.summaryOf(this.current());
  }

  private change(row: GuestRow, delta: number) {
    const v = this.current();
    const next = v[row.key] + delta;
    if (next < (row.min ?? 0) || next > (row.max ?? 99)) return;
    const skip = this.excludeFromTotal.split(',').map(s => s.trim());
    if (delta > 0 && this.maxTotal > 0 && !skip.includes(row.key) && this.total(v) >= this.maxTotal) return;
    v[row.key] = next;
    this.value = { ...v };
    this.samiChange.emit({ value: { ...v }, summary: this.summaryOf(v) });
  }

  render() {
    const v = this.current();
    const total = this.total(v);
    const skip = this.excludeFromTotal.split(',').map(s => s.trim());
    const nf = new Intl.NumberFormat(getLocale());
    return (
      <Host>
        <div class="sami-guests" role="group" aria-label={this.label || t('guests')}>
          {this.list().map(r => {
            const n = v[r.key];
            const atMax = n >= (r.max ?? 99) || (this.maxTotal > 0 && !skip.includes(r.key) && total >= this.maxTotal);
            const rid = `${this.id}-${r.key}`;
            return (
              <div class="sami-guests__row">
                <div class="sami-guests__label" id={`${rid}-l`}>
                  <span class="sami-guests__name">{r.label}</span>
                  {r.description ? <span class="sami-guests__desc">{r.description}</span> : null}
                </div>
                <div class="sami-guests__ctrl">
                  <button
                    type="button"
                    class="sami-guests__btn"
                    aria-label={t('guestLess', { name: r.label })}
                    disabled={n <= (r.min ?? 0)}
                    onClick={() => this.change(r, -1)}
                  >
                    <sami-icon name="minus" size={16}></sami-icon>
                  </button>
                  <output class="sami-guests__n" aria-live="polite" aria-labelledby={`${rid}-l`}>
                    {nf.format(n)}
                  </output>
                  <button type="button" class="sami-guests__btn" aria-label={t('guestMore', { name: r.label })} disabled={atMax} onClick={() => this.change(r, 1)}>
                    <sami-icon name="plus" size={16}></sami-icon>
                  </button>
                </div>
              </div>
            );
          })}
          {this.note ? <p class="sami-guests__note">{this.note}</p> : null}
        </div>
      </Host>
    );
  }
}
