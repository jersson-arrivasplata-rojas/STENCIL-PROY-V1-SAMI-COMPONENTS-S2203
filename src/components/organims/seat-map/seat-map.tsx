import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { moneyFormat, parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface SeatZone {
  id: string;
  label: string;
  price: number;
  /** Color CSS (por defecto, la serie categórica de SAMI en orden). */
  color?: string;
}

export interface SeatRow {
  /** Nombre de la fila («A», «B»…). */
  label: string;
  /** Zona de la fila. */
  zone: string;
  /** Número de asientos, o patrón: `o` asiento, `_` pasillo («oooo__oooo»). */
  seats: number | string;
}

export interface SeatInfo {
  id: string;
  row: string;
  number: number;
  zone: string;
  zoneLabel: string;
  price: number;
}

interface Cell {
  seat?: SeatInfo;
  col: number;
}

/**
 * Mapa de asientos para teatros, cines, conciertos y transporte: escenario,
 * filas con pasillos, zonas con precio y color, asientos ocupados y
 * accesibles, máximo por compra, resumen con total y quitar. Se maneja con
 * ratón, táctil y teclado (flechas entre asientos, Intro o Espacio para
 * elegir) y cada asiento se anuncia con fila, número, zona y precio.
 */
@Component({
  tag: 'sami-seat-map',
  styleUrl: 'seat-map.scss',
})
export class SeatMap {
  @Element() el: HTMLElement;

  /** Zonas (array o JSON). */
  @Prop() zones: string | SeatZone[] = [];

  /** Filas, de la más cercana al escenario a la más lejana (array o JSON). */
  @Prop() rows: string | SeatRow[] = [];

  /** Asientos ocupados (ids «A5», array o lista separada por comas). */
  @Prop() taken: string | string[] = [];

  /** Asientos accesibles (silla de ruedas). */
  @Prop() accessible: string | string[] = [];

  /** Asientos elegidos. */
  @Prop({ mutable: true }) value: string[] | string = [];

  /** Máximo por compra. */
  @Prop() max: number = 8;

  /** Moneda ISO 4217. */
  @Prop() currency: string = 'PEN';

  /** Texto del escenario (vacío: sin escenario). */
  @Prop() stage?: string;

  /** Nombre accesible. */
  @Prop() label?: string;

  /** Oculta el resumen de la selección. */
  @Prop() hideSummary: boolean = false;

  /** Al cambiar la selección. */
  @Event() samiChange: EventEmitter<{ value: string[]; seats: SeatInfo[]; total: number }>;

  @State() focusId?: string;
  @State() notice = '';

  private id = uniqueId('sami-seats');

  /** En pantallas angostas el mapa hace scroll: arranca centrado frente al escenario */
  componentDidLoad() {
    const sc = this.el.querySelector('.sami-seats__scroll') as HTMLElement | null;
    if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
  }

  private ids(v: string | string[]): string[] {
    if (Array.isArray(v)) return v;
    const s = String(v || '').trim();
    if (s.startsWith('[')) return parseJson<string[]>(s, []);
    return s ? s.split(',').map(x => x.trim()).filter(Boolean) : [];
  }

  private zoneList(): SeatZone[] {
    return parseJson<SeatZone[]>(this.zones, []);
  }

  private zoneColor(z: SeatZone | undefined, i: number) {
    return z?.color || `var(--sami-series-${(i % 8) + 1})`;
  }

  private grid(): { label: string; zone: string; cells: Cell[] }[] {
    const zones = this.zoneList();
    return parseJson<SeatRow[]>(this.rows, []).map(r => {
      const pattern = typeof r.seats === 'number' ? 'o'.repeat(r.seats) : String(r.seats);
      const z = zones.find(x => x.id === r.zone);
      let n = 0;
      const cells: Cell[] = pattern.split('').map((ch, col) => {
        if (ch === '_' || ch === ' ') return { col };
        n++;
        return { col, seat: { id: `${r.label}${n}`, row: r.label, number: n, zone: r.zone, zoneLabel: z?.label || r.zone, price: z?.price || 0 } };
      });
      return { label: r.label, zone: r.zone, cells };
    });
  }

  private money(n: number) {
    return moneyFormat(this.currency, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
  }

  private seatsOf(ids: string[]): SeatInfo[] {
    const all: Record<string, SeatInfo> = {};
    this.grid().forEach(r => r.cells.forEach(c => c.seat && (all[c.seat.id] = c.seat)));
    return ids.map(i => all[i]).filter(Boolean);
  }

  /** Asientos elegidos con su información. */
  @Method()
  async getSelection(): Promise<{ value: string[]; seats: SeatInfo[]; total: number }> {
    const seats = this.seatsOf(this.ids(this.value));
    return { value: seats.map(s => s.id), seats, total: seats.reduce((s, x) => s + x.price, 0) };
  }

  private toggle(seat: SeatInfo) {
    const taken = this.ids(this.taken);
    if (taken.includes(seat.id)) return;
    let v = this.ids(this.value);
    if (v.includes(seat.id)) {
      v = v.filter(x => x !== seat.id);
      this.notice = t('seatRemoved', { seat: t('seatShort', { row: seat.row, n: seat.number }) });
    } else {
      if (v.length >= this.max) {
        this.notice = t('seatMax', { n: this.max });
        return;
      }
      v = [...v, seat.id];
      this.notice = t('seatAdded', { seat: t('seatShort', { row: seat.row, n: seat.number }), n: v.length, max: this.max });
    }
    this.value = v;
    const seats = this.seatsOf(v);
    this.samiChange.emit({ value: v, seats, total: seats.reduce((s, x) => s + x.price, 0) });
  }

  private onKey(ev: KeyboardEvent, ri: number, col: number) {
    const g = this.grid();
    const row = g[ri];
    const seatsIn = (r: { cells: Cell[] }) => r.cells.filter(c => c.seat);
    let target: Cell | undefined;
    let tr = ri;
    switch (ev.key) {
      case 'ArrowRight':
        target = seatsIn(row).find(c => c.col > col);
        break;
      case 'ArrowLeft':
        target = seatsIn(row)
          .reverse()
          .find(c => c.col < col);
        break;
      case 'ArrowUp':
      case 'ArrowDown': {
        const step = ev.key === 'ArrowUp' ? -1 : 1;
        for (tr = ri + step; tr >= 0 && tr < g.length; tr += step) {
          const s = seatsIn(g[tr]);
          if (s.length) {
            target = s.reduce((a, b) => (Math.abs(b.col - col) < Math.abs(a.col - col) ? b : a));
            break;
          }
        }
        break;
      }
      case 'Home':
        target = seatsIn(row)[0];
        break;
      case 'End':
        target = seatsIn(row).slice(-1)[0];
        break;
      default:
        return;
    }
    ev.preventDefault();
    if (!target?.seat) return;
    this.focusId = target.seat.id;
    requestAnimationFrame(() => (this.el.querySelector(`[data-seat="${target!.seat!.id}"]`) as HTMLElement)?.focus());
  }

  render() {
    const g = this.grid();
    const zones = this.zoneList();
    const taken = this.ids(this.taken);
    const acc = this.ids(this.accessible);
    const sel = this.ids(this.value);
    const firstFree = g.reduce<string | undefined>((f, r) => f || r.cells.find(c => c.seat && !taken.includes(c.seat.id))?.seat?.id, undefined);
    const tabId = this.focusId || sel[0] || firstFree;
    const seats = this.seatsOf(sel);
    const total = seats.reduce((s, x) => s + x.price, 0);
    return (
      <Host>
        <div class="sami-seats">
          <ul class="sami-seats__legend" aria-label={t('seatLegend')}>
            {zones.map((z, i) => (
              <li>
                <i style={{ background: this.zoneColor(z, i) }} aria-hidden="true"></i>
                {z.label} <span>{this.money(z.price)}</span>
              </li>
            ))}
            <li>
              <i class="is-selected" aria-hidden="true"></i>
              {t('seatSelected')}
            </li>
            <li>
              <i class="is-taken" aria-hidden="true"></i>
              {t('seatTaken')}
            </li>
            {acc.length ? (
              <li>
                <i class="is-acc" aria-hidden="true">
                  <sami-icon name="accessibility" size={10}></sami-icon>
                </i>
                {t('seatAccessible')}
              </li>
            ) : null}
          </ul>

          <div class="sami-seats__scroll">
            <div class="sami-seats__map" role="group" aria-label={this.label || t('seatMap')} aria-describedby={`${this.id}-hint`}>
              {this.stage ? <div class="sami-seats__stage">{this.stage}</div> : null}
              {g.map((r, ri) => {
                const zi = zones.findIndex(z => z.id === r.zone);
                const color = this.zoneColor(zones[zi], Math.max(0, zi));
                return (
                  <div class="sami-seats__row" role="group" aria-label={t('seatRow', { row: r.label })} style={{ '--sami-seat-zone': color }}>
                    <span class="sami-seats__rl" aria-hidden="true">
                      {r.label}
                    </span>
                    {r.cells.map(c => {
                      if (!c.seat) return <span class="sami-seats__gap" aria-hidden="true"></span>;
                      const s = c.seat;
                      const isTaken = taken.includes(s.id);
                      const isSel = sel.includes(s.id);
                      const isAcc = acc.includes(s.id);
                      const state = isTaken ? t('seatTaken') : isSel ? t('seatSelected') : t('seatFree');
                      return (
                        <button
                          type="button"
                          class={{ 'sami-seats__seat': true, 'is-taken': isTaken, 'is-selected': isSel, 'is-acc': isAcc }}
                          data-seat={s.id}
                          tabindex={s.id === tabId ? 0 : -1}
                          aria-pressed={isTaken ? undefined : isSel ? 'true' : 'false'}
                          aria-disabled={isTaken ? 'true' : undefined}
                          aria-label={t('seatLabel', { row: s.row, n: s.number, zone: s.zoneLabel, price: this.money(s.price), state }) + (isAcc ? `, ${t('seatAccessible')}` : '')}
                          title={`${t('seatShort', { row: s.row, n: s.number })} · ${s.zoneLabel} · ${this.money(s.price)}`}
                          onClick={() => {
                            this.focusId = s.id;
                            this.toggle(s);
                          }}
                          onKeyDown={(ev: KeyboardEvent) => this.onKey(ev, ri, c.col)}
                        >
                          {isAcc && !isSel ? <sami-icon name="accessibility" size={12}></sami-icon> : isSel ? <sami-icon name="check" size={12}></sami-icon> : null}
                        </button>
                      );
                    })}
                    <span class="sami-seats__rl" aria-hidden="true">
                      {r.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <p id={`${this.id}-hint`} class="sami-visually-hidden">
            {t('seatHint', { n: this.max })}
          </p>
          <p class="sami-visually-hidden" aria-live="polite">
            {this.notice}
          </p>

          {this.hideSummary ? null : (
            <div class="sami-seats__summary">
              <p class="sami-seats__count">
                {t('seatCount', { n: sel.length, max: this.max })}
                {this.notice === t('seatMax', { n: this.max }) ? <span class="sami-seats__warn"> · {this.notice}</span> : null}
              </p>
              {seats.length ? (
                <ul class="sami-seats__chips">
                  {seats.map(s => {
                    const zi = zones.findIndex(z => z.id === s.zone);
                    return (
                      <li>
                        <i style={{ background: this.zoneColor(zones[zi], Math.max(0, zi)) }} aria-hidden="true"></i>
                        <span>
                          {t('seatShort', { row: s.row, n: s.number })} · {s.zoneLabel}
                        </span>
                        <strong>{this.money(s.price)}</strong>
                        <button type="button" aria-label={t('seatRemove', { seat: t('seatShort', { row: s.row, n: s.number }) })} onClick={() => this.toggle(s)}>
                          <sami-icon name="x" size={14}></sami-icon>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              {seats.length ? (
                <p class="sami-seats__total">
                  <span>{t('total')}</span>
                  <strong>{this.money(total)}</strong>
                </p>
              ) : null}
            </div>
          )}
        </div>
      </Host>
    );
  }
}
