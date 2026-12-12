import { Component, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { formatDelta, formatValue, parseJson, relativeTime } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import type { Tone } from '../../atoms/badge/badge';

export type ColumnType = 'text' | 'number' | 'currency' | 'percent' | 'delta' | 'date' | 'badge' | 'user';

export interface DataTableColumn {
  key: string;
  label: string;
  type?: ColumnType;
  sortable?: boolean;
  /** Alineación; por defecto los números van a la derecha. */
  align?: 'start' | 'end' | 'center';
  /** badge: valor -> tono. */
  tones?: Record<string, Tone>;
  /** delta: true si bajar es bueno. */
  invert?: boolean;
  /** Ancho CSS opcional. */
  width?: string;
  /** Oculta la columna bajo este ancho de viewport (px). */
  hideBelow?: number;
}

export type DataTableRow = Record<string, any>;

/**
 * Tabla de datos: búsqueda, orden por columna (aria-sort), paginación,
 * esqueleto de carga, estado vacío que enseña y filas clicables opcionales.
 * Cifras con tabular-nums y alineadas a la derecha.
 *
 * @slot toolbar - Controles extra a la derecha de la búsqueda (filtros, exportar).
 */
@Component({
  tag: 'sami-data-table',
  styleUrl: 'data-table.scss',
})
export class DataTable {
  /** Columnas (array o JSON). */
  @Prop() columns: string | DataTableColumn[] = [];

  /** Filas (array o JSON). */
  @Prop() rows: string | DataTableRow[] = [];

  /** Título accesible (caption). */
  @Prop() caption?: string;

  /** Muestra el buscador. */
  @Prop() searchable: boolean = true;

  /** Placeholder del buscador. */
  @Prop() searchPlaceholder?: string;

  /** Filas por página (0 = sin paginar). */
  @Prop() pageSize: number = 8;

  /** Estado de carga (esqueleto). */
  @Prop() loading: boolean = false;

  /** Filas clicables: emiten samiRowClick y son accesibles con teclado. */
  @Prop() rowClickable: boolean = false;

  /** Clave única de fila. */
  @Prop() rowKey: string = 'id';

  /** Moneda de las columnas currency. */
  @Prop() currency: string = 'USD';

  /** Titular del estado vacío sin búsqueda. */
  @Prop() emptyHeading: string = 'Aún no hay datos';

  /** Descripción del estado vacío. */
  @Prop() emptyDescription?: string;

  /** Densidad. */
  @Prop() density: 'comfortable' | 'compact' = 'comfortable';

  /** Filas alternas sombreadas (tablas largas de muchas columnas). */
  @Prop() striped: boolean = false;

  /** Bordes entre todas las celdas. */
  @Prop() bordered: boolean = false;

  /** Casillas para seleccionar filas (acciones en lote). Usa `rowKey` como identificador. */
  @Prop() selectable: boolean = false;

  /** Claves de las filas seleccionadas: array o JSON. */
  @Prop({ mutable: true }) selected: string | Array<string | number> = [];

  /** Permite cambiar el ancho de las columnas arrastrando el borde de la cabecera (o con ← → desde su asa). Doble clic restablece. */
  @Prop() resizable: boolean = false;

  /** Anchos en px por clave de columna (se actualiza al redimensionar). */
  @State() widths: Record<string, number> = {};

  @State() query = '';
  @State() sortKey?: string;
  @State() sortDir: 'asc' | 'desc' = 'desc';
  @State() page = 1;
  @State() vw = typeof window !== 'undefined' ? window.innerWidth : 1280;

  /** Clic o Enter sobre una fila. */
  @Event() samiRowClick: EventEmitter<DataTableRow>;

  /** Cambio de orden. */
  @Event() samiSort: EventEmitter<{ key: string; direction: 'asc' | 'desc' }>;

  /** Cambio de selección (con `selectable`); detalle: claves seleccionadas. */
  @Event() samiSelectionChange: EventEmitter<Array<string | number>>;

  /** Se cambió el ancho de una columna. */
  @Event() samiColumnResize: EventEmitter<{ key: string; width: number }>;

  /** Congela el ancho actual de todas las columnas (table-layout: fixed) antes de cambiar una. */
  private freezeWidths(table: HTMLTableElement, cols: DataTableColumn[]) {
    if (Object.keys(this.widths).length) return;
    const ths = Array.from(table.querySelectorAll('thead th[data-key]')) as HTMLElement[];
    const next: Record<string, number> = {};
    ths.forEach(th => (next[th.getAttribute('data-key') as string] = Math.round(th.getBoundingClientRect().width)));
    cols.forEach(c => next[c.key] === undefined && (next[c.key] = 120));
    this.widths = next;
  }

  private setWidth(key: string, w: number) {
    const width = Math.max(64, Math.min(800, Math.round(w)));
    this.widths = { ...this.widths, [key]: width };
    this.samiColumnResize.emit({ key, width });
  }

  private startResize(ev: PointerEvent, c: DataTableColumn, cols: DataTableColumn[]) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    ev.stopPropagation();
    const handle = ev.currentTarget as HTMLElement;
    const th = handle.closest('th') as HTMLElement;
    const table = handle.closest('table') as HTMLTableElement;
    this.freezeWidths(table, cols);
    const startX = ev.clientX;
    const startW = this.widths[c.key] || th.getBoundingClientRect().width;
    const rtl = getComputedStyle(table).direction === 'rtl';
    handle.setPointerCapture && handle.setPointerCapture(ev.pointerId);
    document.documentElement.classList.add('sami-col-resizing');
    const move = (e: PointerEvent) => this.setWidth(c.key, startW + (rtl ? startX - e.clientX : e.clientX - startX));
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      document.documentElement.classList.remove('sami-col-resizing');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  private resizeKey(ev: KeyboardEvent, c: DataTableColumn, cols: DataTableColumn[]) {
    const stepPx = ev.shiftKey ? 48 : 16;
    let delta = 0;
    if (ev.key === 'ArrowRight') delta = stepPx;
    else if (ev.key === 'ArrowLeft') delta = -stepPx;
    else if (ev.key === 'Home' || ev.key === 'Escape') {
      ev.preventDefault();
      this.resetWidth(c);
      return;
    } else return;
    ev.preventDefault();
    const handle = ev.currentTarget as HTMLElement;
    const th = handle.closest('th') as HTMLElement;
    this.freezeWidths(handle.closest('table') as HTMLTableElement, cols);
    this.setWidth(c.key, (this.widths[c.key] || th.getBoundingClientRect().width) + delta);
  }

  private resetWidth(c: DataTableColumn) {
    const next = { ...this.widths };
    delete next[c.key];
    // Si no queda ninguna personalizada, vuelve al reparto automático
    this.widths = Object.keys(next).length ? next : {};
  }

  private selectedKeys(): Array<string | number> {
    return parseJson<Array<string | number>>(this.selected, []);
  }

  private setSelected(keys: Array<string | number>) {
    this.selected = keys;
    this.samiSelectionChange.emit(keys.slice());
  }

  private toggleRow(row: DataTableRow, on: boolean) {
    const k = row[this.rowKey];
    const cur = this.selectedKeys().filter(x => x !== k);
    this.setSelected(on ? cur.concat(k) : cur);
  }

  private toggleAll(rows: DataTableRow[], on: boolean) {
    const keys = rows.map(r => r[this.rowKey]);
    const rest = this.selectedKeys().filter(k => keys.indexOf(k) < 0);
    this.setSelected(on ? rest.concat(keys) : rest);
  }

  @Watch('rows')
  onRows() {
    this.page = 1;
  }

  private onResize = () => {
    this.vw = window.innerWidth;
  };

  connectedCallback() {
    if (typeof window !== 'undefined') window.addEventListener('resize', this.onResize, { passive: true });
  }

  disconnectedCallback() {
    if (typeof window !== 'undefined') window.removeEventListener('resize', this.onResize);
  }

  private cols(): DataTableColumn[] {
    return parseJson<DataTableColumn[]>(this.columns, []).filter(c => !c.hideBelow || this.vw >= c.hideBelow);
  }

  private allRows(): DataTableRow[] {
    return parseJson<DataTableRow[]>(this.rows, []);
  }

  private isNumeric(c: DataTableColumn) {
    return ['number', 'currency', 'percent', 'delta'].includes(c.type || 'text');
  }

  private plain(row: DataTableRow, c: DataTableColumn): string {
    const v = row[c.key];
    if (v === null || v === undefined) return '';
    if (c.type === 'user') return typeof v === 'object' ? `${v.name || ''} ${v.sub || ''}` : String(v);
    return String(v);
  }

  private filtered(): DataTableRow[] {
    const q = this.query.trim().toLowerCase();
    let rows = this.allRows();
    const cols = parseJson<DataTableColumn[]>(this.columns, []);
    if (q) {
      const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      const nq = norm(q);
      rows = rows.filter(r => cols.some(c => norm(this.plain(r, c)).includes(nq)));
    }
    if (this.sortKey) {
      const c = cols.find(x => x.key === this.sortKey);
      const dir = this.sortDir === 'asc' ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        let av = a[this.sortKey];
        let bv = b[this.sortKey];
        if (c?.type === 'user') {
          av = av?.name;
          bv = bv?.name;
        }
        if (c?.type === 'date') {
          av = new Date(av).getTime();
          bv = new Date(bv).getTime();
        }
        if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
        return String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true, sensitivity: 'base' }) * dir;
      });
    }
    return rows;
  }

  private toggleSort(c: DataTableColumn) {
    if (this.sortKey === c.key) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else {
      this.sortKey = c.key;
      this.sortDir = this.isNumeric(c) || c.type === 'date' ? 'desc' : 'asc';
    }
    this.page = 1;
    this.samiSort.emit({ key: c.key, direction: this.sortDir });
  }

  private cell(row: DataTableRow, c: DataTableColumn) {
    const v = row[c.key];
    if (v === null || v === undefined || v === '') return <span class="sami-table__none">—</span>;
    switch (c.type) {
      case 'number':
        return formatValue(Number(v));
      case 'currency':
        return formatValue(Number(v), 'currency', { currency: this.currency, maximumFractionDigits: Math.abs(Number(v)) < 100 ? 2 : 0 });
      case 'percent':
        return formatValue(Number(v), 'percent');
      case 'delta': {
        const n = Number(v);
        const good = n === 0 ? null : c.invert ? n < 0 : n > 0;
        return (
          <span class={`sami-table__delta sami-table__delta--${good === null ? 'flat' : good ? 'good' : 'bad'}`}>
            <sami-icon name={n === 0 ? 'arrow-right' : n > 0 ? 'arrow-up-right' : 'arrow-down-right'} size={13}></sami-icon>
            {formatDelta(n)}
          </span>
        );
      }
      case 'date': {
        const d = new Date(v);
        return (
          <time dateTime={d.toISOString()} title={d.toLocaleString()}>
            {relativeTime(d)}
          </time>
        );
      }
      case 'badge':
        return (
          <sami-badge tone={(c.tones && c.tones[v]) || 'neutral'} dot>
            {String(v)}
          </sami-badge>
        );
      case 'user': {
        const u = typeof v === 'object' ? v : { name: String(v) };
        return (
          <span class="sami-table__user">
            <sami-avatar name={u.name} src={u.src} size={28} decorative></sami-avatar>
            <span class="sami-table__user-text">
              <span class="sami-table__user-name">{u.name}</span>
              {u.sub ? <span class="sami-table__user-sub">{u.sub}</span> : null}
            </span>
          </span>
        );
      }
      default:
        return String(v);
    }
  }

  private alignClass(c: DataTableColumn) {
    const a = c.align || (this.isNumeric(c) ? 'end' : 'start');
    return `is-${a}`;
  }

  render() {
    const cols = this.cols();
    const rows = this.filtered();
    const total = rows.length;
    const paged = this.pageSize > 0 ? rows.slice((this.page - 1) * this.pageSize, this.page * this.pageSize) : rows;
    const hasQuery = this.query.trim().length > 0;
    const selKeys = this.selectable ? this.selectedKeys() : [];
    const pageSel = this.selectable ? paged.filter(r => selKeys.indexOf(r[this.rowKey]) >= 0).length : 0;

    return (
      <Host>
        <div class={{ 'sami-table': true, [`sami-table--${this.density}`]: true, 'sami-table--striped': this.striped, 'sami-table--bordered': this.bordered, 'sami-table--selectable': this.selectable }}>
          {this.searchable ? (
            <div class="sami-table__toolbar">
              <sami-text-field
                class="sami-table__search"
                type="search"
                icon="search"
                size="sm"
                label={t('search')}
                hideLabel
                placeholder={this.searchPlaceholder || t('searchPlaceholder')}
                value={this.query}
                onSamiInput={(ev: CustomEvent<string>) => {
                  this.query = ev.detail;
                  this.page = 1;
                }}
              ></sami-text-field>
              <div class="sami-table__tools">
                {this.selectable && selKeys.length ? (
                  <span class="sami-table__selcount" role="status">
                    {t('nSelected', { n: selKeys.length })}
                  </span>
                ) : null}
                <slot name="toolbar"></slot>
              </div>
            </div>
          ) : null}

          <div class="sami-table__scroll" tabIndex={0} role="region" aria-label={this.caption || t('rows', { n: total })}>
            <table
              class={{ 'sami-table__table': true, 'is-fixed': this.resizable && Object.keys(this.widths).length > 0 }}
              style={this.resizable && Object.keys(this.widths).length ? { width: `${cols.reduce((a, c) => a + (this.widths[c.key] || 120), this.selectable ? 48 : 0)}px` } : undefined}
              aria-busy={this.loading ? 'true' : undefined}
              aria-rowcount={total + 1}
            >
              {this.caption ? <caption class="sami-visually-hidden">{this.caption}</caption> : null}
              <thead>
                <tr>
                  {this.selectable ? (
                    <th scope="col" class="sami-table__select">
                      <sami-checkbox
                        label={t('selectAll')}
                        hideLabel
                        checked={paged.length > 0 && pageSel === paged.length}
                        indeterminate={pageSel > 0 && pageSel < paged.length}
                        disabled={!paged.length || this.loading}
                        onSamiChange={(ev: CustomEvent<boolean>) => {
                          ev.stopPropagation();
                          this.toggleAll(paged, ev.detail);
                        }}
                      ></sami-checkbox>
                    </th>
                  ) : null}
                  {cols.map(c => {
                    const sorted = this.sortKey === c.key;
                    const ariaSort = sorted ? (this.sortDir === 'asc' ? 'ascending' : 'descending') : c.sortable ? 'none' : undefined;
                    return (
                      <th scope="col" class={`${this.alignClass(c) || ''}${this.resizable ? ' is-resizable' : ''}`.trim() || undefined} aria-sort={ariaSort} data-key={c.key} style={{ width: this.resizable && this.widths[c.key] ? `${this.widths[c.key]}px` : c.width }}>
                        {c.sortable ? (
                          <button type="button" class={{ 'sami-table__sort': true, 'is-sorted': sorted }} onClick={() => this.toggleSort(c)}>
                            <span>{c.label}</span>
                            <sami-icon name={sorted ? (this.sortDir === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down'} size={13}></sami-icon>
                          </button>
                        ) : (
                          c.label
                        )}
                        {this.resizable ? (
                          <span
                            class="sami-table__resizer"
                            role="separator"
                            aria-orientation="vertical"
                            aria-label={t('resizeColumn', { col: c.label })}
                            aria-valuenow={this.widths[c.key] || undefined}
                            aria-valuemin={64}
                            aria-valuemax={800}
                            tabindex={0}
                            onPointerDown={(ev: PointerEvent) => this.startResize(ev, c, cols)}
                            onKeyDown={(ev: KeyboardEvent) => this.resizeKey(ev, c, cols)}
                            onDblClick={() => this.resetWidth(c)}
                            onClick={(ev: MouseEvent) => ev.stopPropagation()}
                          ></span>
                        ) : null}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {this.loading
                  ? Array.from({ length: Math.min(this.pageSize || 6, 6) }).map(() => (
                      <tr class="sami-table__skeleton-row">
                        {this.selectable ? <td class="sami-table__select"></td> : null}
                        {cols.map((c, ci) => (
                          <td class={this.alignClass(c)}>
                            <sami-skeleton width={ci === 0 ? '70%' : '50%'} height="12px"></sami-skeleton>
                          </td>
                        ))}
                      </tr>
                    ))
                  : paged.map(row => (
                      <tr
                        key={row[this.rowKey]}
                        class={{ 'is-clickable': this.rowClickable, 'is-selected': selKeys.indexOf(row[this.rowKey]) >= 0 }}
                        aria-selected={this.selectable ? (selKeys.indexOf(row[this.rowKey]) >= 0 ? 'true' : 'false') : undefined}
                        tabIndex={this.rowClickable ? 0 : undefined}
                        onClick={this.rowClickable ? () => this.samiRowClick.emit(row) : undefined}
                        onKeyDown={
                          this.rowClickable
                            ? (ev: KeyboardEvent) => {
                                if (ev.key === 'Enter') this.samiRowClick.emit(row);
                              }
                            : undefined
                        }
                      >
                        {this.selectable ? (
                          <td class="sami-table__select" onClick={(ev: MouseEvent) => ev.stopPropagation()} onKeyDown={(ev: KeyboardEvent) => ev.stopPropagation()}>
                            <sami-checkbox
                              label={t('selectRow', { row: this.plain(row, cols[0] || { key: this.rowKey, label: '' }) })}
                              hideLabel
                              checked={selKeys.indexOf(row[this.rowKey]) >= 0}
                              onSamiChange={(ev: CustomEvent<boolean>) => {
                                ev.stopPropagation();
                                this.toggleRow(row, ev.detail);
                              }}
                            ></sami-checkbox>
                          </td>
                        ) : null}
                        {cols.map((c, ci) =>
                          ci === 0 ? (
                            <th scope="row" class={this.alignClass(c)}>
                              {this.cell(row, c)}
                            </th>
                          ) : (
                            <td class={this.alignClass(c)}>{this.cell(row, c)}</td>
                          ),
                        )}
                      </tr>
                    ))}
              </tbody>
            </table>
            {!this.loading && total === 0 ? (
              hasQuery ? (
                <sami-empty-state size="compact" icon="search" heading={t('noResultsFor', { q: this.query.trim() })} description={t('noResultsHint')}>
                  <sami-button size="sm" variant="secondary" onClick={() => (this.query = '')}>
                    {t('clearSearch')}
                  </sami-button>
                </sami-empty-state>
              ) : (
                <sami-empty-state size="compact" icon="table" heading={this.emptyHeading} description={this.emptyDescription}></sami-empty-state>
              )
            ) : null}
          </div>

          {this.pageSize > 0 && total > this.pageSize && !this.loading ? (
            <div class="sami-table__footer">
              <sami-pagination
                page={this.page}
                total={total}
                pageSize={this.pageSize}
                onSamiPageChange={(ev: CustomEvent<number>) => (this.page = ev.detail)}
              ></sami-pagination>
            </div>
          ) : null}
        </div>
      </Host>
    );
  }
}
