import { Component, Event, EventEmitter, h, Method, Host, Prop, State, Watch } from '@stencil/core';
import { formatDelta, formatValue, parseJson, relativeTime } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { isStatus, statusLabel, ToneOrStatus } from '../../../utils/status';

export type ColumnType = 'text' | 'number' | 'currency' | 'percent' | 'delta' | 'date' | 'badge' | 'user';

export interface DataTableColumn {
  key: string;
  label: string;
  type?: ColumnType;
  sortable?: boolean;
  /** Alineación; por defecto los números van a la derecha. */
  align?: 'start' | 'end' | 'center';
  /**
   * badge: valor → tono o estado (`{ "Pagada": "completed", "Vencida": "failed" }`).
   * Sin mapa, si el valor ya es un estado (`pending`, `online`…) se usa tal cual
   * y se muestra su nombre traducido.
   */
  tones?: Record<string, ToneOrStatus>;
  /** delta: true si bajar es bueno. */
  invert?: boolean;
  /** Ancho CSS opcional. */
  width?: string;
  /** Oculta la columna bajo este ancho de viewport (px). */
  hideBelow?: number;
  /**
   * Edición en la celda: `text`, `number` o `select` (con `options`).
   * Enter, F2 o clic abren el editor; Enter o salir guardan; Esc cancela.
   */
  editable?: 'text' | 'number' | 'select' | boolean;
  /** Opciones del editor `select`. */
  options?: string[];
}

export interface DataTableCellEdit {
  row: DataTableRow;
  key: string;
  value: any;
  previous: any;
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

  /** Titular del estado vacío sin búsqueda (por defecto, «Aún no hay datos» en el idioma de la página). */
  @Prop() emptyHeading?: string;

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

  /**
   * Permite cambiar el ancho de las columnas arrastrando el borde de la cabecera
   * (o con ← → desde su asa). Doble clic o Enter ajustan al contenido; Inicio o Esc restablecen.
   */
  @Prop() resizable: boolean = false;

  /** Muestra el botón «Columnas» para ocultar o mostrar columnas. */
  @Prop() columnToggle: boolean = false;

  /** Guarda anchos y columnas ocultas en localStorage con esta clave (se recuperan al volver). */
  @Prop() persistKey?: string;

  /**
   * Carga continua en lugar de páginas: muestra `page-size` filas y añade
   * más al llegar al final (o con «Cargar más»).
   */
  @Prop() infinite: boolean = false;

  /** Con `infinite`: hay más filas en el servidor. Al agotarse las cargadas se emite `samiLoadMore`. */
  @Prop() hasMore: boolean = false;

  /** Claves de columnas ocultas por la persona usuaria. */
  @State() hiddenCols: string[] = [];

  /** Anchos en px por clave de columna (se actualiza al redimensionar). */
  @State() widths: Record<string, number> = {};

  @State() query = '';
  @State() sortKey?: string;
  @State() sortDir: 'asc' | 'desc' = 'desc';
  @State() page = 1;
  @State() vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  /** Filas visibles en modo `infinite`. */
  @State() shown = 0;
  /** Esperando filas del servidor (tras `samiLoadMore`). */
  @State() waiting = false;
  /** Celda en edición: clave de fila + columna. */
  @State() editing: { row: any; key: string } | null = null;
  /** Valores editados que aún no han llegado en `rows`. */
  @State() edits: Record<string, Record<string, any>> = {};
  @State() announce = '';

  /** Clic o Enter sobre una fila. */
  @Event() samiRowClick: EventEmitter<DataTableRow>;

  /** Cambio de orden. */
  @Event() samiSort: EventEmitter<{ key: string; direction: 'asc' | 'desc' }>;

  /** Cambio de selección (con `selectable`); detalle: claves seleccionadas. */
  @Event() samiSelectionChange: EventEmitter<Array<string | number>>;

  /** Se cambió el ancho de una columna. */
  @Event() samiColumnResize: EventEmitter<{ key: string; width: number }>;

  /** Cambió el conjunto de columnas ocultas (con `column-toggle`); detalle: claves ocultas. */
  @Event() samiColumnsChange: EventEmitter<string[]>;

  /** Se guardó una celda editable; detalle: fila, columna, valor nuevo y anterior. */
  @Event() samiCellEdit: EventEmitter<DataTableCellEdit>;

  /** Con `infinite` y `has-more`: se mostraron todas las filas cargadas; añade más a `rows`. */
  @Event() samiLoadMore: EventEmitter<{ loaded: number }>;

  private sentinel?: HTMLElement;
  private io?: IntersectionObserver;

  /** Congela el ancho actual de todas las columnas (table-layout: fixed) antes de cambiar una. */
  private freezeWidths(table: HTMLTableElement, cols: DataTableColumn[]) {
    if (Object.keys(this.widths).length) return;
    const ths = Array.from(table.querySelectorAll('thead th[data-key]')) as HTMLElement[];
    const next: Record<string, number> = {};
    ths.forEach(th => (next[th.getAttribute('data-key') as string] = Math.round(th.getBoundingClientRect().width)));
    cols.forEach(c => next[c.key] === undefined && (next[c.key] = 120));
    this.widths = next;
  }

  private storageKey(): string | null {
    return this.persistKey ? `sami-table:${this.persistKey}` : null;
  }

  componentWillLoad() {
    const k = this.storageKey();
    if (!k) return;
    try {
      const saved = JSON.parse(localStorage.getItem(k) || 'null');
      if (saved && typeof saved === 'object') {
        if (saved.w && typeof saved.w === 'object') {
          const w: Record<string, number> = {};
          Object.keys(saved.w).forEach(key => {
            const n = Number(saved.w[key]);
            if (isFinite(n) && n >= 64 && n <= 800) w[key] = Math.round(n);
          });
          if (Object.keys(w).length) this.widths = w;
        }
        if (Array.isArray(saved.h)) this.hiddenCols = saved.h.filter((x: any) => typeof x === 'string');
      }
    } catch (err) {
      /* almacenamiento no disponible o dañado: se ignora */
    }
  }

  @Watch('widths')
  @Watch('hiddenCols')
  persist() {
    const k = this.storageKey();
    if (!k) return;
    try {
      if (!Object.keys(this.widths).length && !this.hiddenCols.length) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify({ w: this.widths, h: this.hiddenCols }));
    } catch (err) {
      /* cuota llena o modo privado */
    }
  }

  /** Ajusta la columna al contenido más ancho de la página visible (como en una hoja de cálculo). */
  private autoFit(c: DataTableColumn, cols: DataTableColumn[], from: HTMLElement) {
    const table = from.closest('table') as HTMLTableElement;
    if (!table) return;
    this.freezeWidths(table, cols);
    const idx = Array.from((table.querySelector('thead tr') as HTMLElement).children).findIndex(th => th.getAttribute('data-key') === c.key);
    if (idx < 0) return;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;width:max-content;white-space:nowrap;';
    table.parentElement.appendChild(probe);
    let max = 0;
    const cells = Array.from(table.querySelectorAll<HTMLElement>('tr')).map(tr => tr.children[idx] as HTMLElement).filter(Boolean);
    cells.forEach(cell => {
      const cs = getComputedStyle(cell);
      probe.style.font = cs.font;
      probe.innerHTML = '';
      Array.from(cell.childNodes).forEach(n => {
        if ((n as HTMLElement).classList && (n as HTMLElement).classList.contains('sami-table__resizer')) return;
        probe.appendChild(n.cloneNode(true));
      });
      const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      max = Math.max(max, probe.getBoundingClientRect().width + pad);
    });
    probe.remove();
    if (max > 0) this.setWidth(c.key, Math.ceil(max) + 6);
  }

  private toggleColumn(key: string, show: boolean, all: DataTableColumn[]) {
    const next = this.hiddenCols.filter(k => k !== key);
    if (!show) {
      // Siempre queda al menos una columna visible
      if (all.filter(c => next.indexOf(c.key) < 0).length <= 1) return;
      next.push(key);
    }
    this.hiddenCols = next;
    this.samiColumnsChange.emit(next.slice());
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
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      this.autoFit(c, cols, ev.currentTarget as HTMLElement);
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
  onRows(_n?: any, old?: any) {
    // En modo continuo, filas nuevas al final no reinician la lista
    if (this.infinite && this.waiting) {
      this.waiting = false;
      this.shown += Math.max(1, this.pageSize || 20);
    } else this.page = 1;
    this.edits = {};
    void old;
  }

  componentDidRender() {
    if (!this.infinite || typeof IntersectionObserver === 'undefined') return;
    if (this.io || !this.sentinel) return;
    this.io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) this.more();
    }, { rootMargin: '200px 0px' });
    this.io.observe(this.sentinel);
  }

  private visibleCount(): number {
    return this.shown || Math.max(1, this.pageSize || 20);
  }

  /** Muestra el siguiente bloque o pide más filas. */
  private more() {
    if (this.loading || this.waiting) return;
    const total = this.filtered().length;
    const n = this.visibleCount();
    if (n < total) {
      this.shown = Math.min(total, n + Math.max(1, this.pageSize || 20));
      this.announce = t('shownOf', { n: this.shown, total });
    } else if (this.hasMore) {
      this.shown = n;
      this.waiting = true;
      this.announce = t('loadingMore');
      this.samiLoadMore.emit({ loaded: total });
    }
  }

  private rowId(row: DataTableRow): string {
    return String(row[this.rowKey]);
  }

  private cellValue(row: DataTableRow, key: string): any {
    const e = this.edits[this.rowId(row)];
    return e && Object.prototype.hasOwnProperty.call(e, key) ? e[key] : row[key];
  }

  private commitEdit(row: DataTableRow, c: DataTableColumn, raw: string) {
    const previous = this.cellValue(row, c.key);
    const kind = c.editable === true ? (this.isNumeric(c) ? 'number' : 'text') : c.editable;
    let value: any = raw;
    if (kind === 'number' || (kind !== 'select' && this.isNumeric(c))) {
      const n = parseFloat(String(raw).replace(/\s/g, '').replace(',', '.'));
      value = Number.isFinite(n) ? n : previous;
    }
    this.editing = null;
    if (value === previous) return;
    const id = this.rowId(row);
    this.edits = { ...this.edits, [id]: { ...(this.edits[id] || {}), [c.key]: value } };
    this.announce = t('cellSaved', { col: c.label, value: this.plainValue(value, c) });
    this.samiCellEdit.emit({ row: { ...row, [c.key]: value }, key: c.key, value, previous });
  }

  private plainValue(v: any, c: DataTableColumn): string {
    if (v === null || v === undefined) return '';
    if (c.type === 'currency') return formatValue(Number(v), 'currency', { currency: this.currency });
    if (c.type === 'number' || c.type === 'percent') return formatValue(Number(v), c.type === 'percent' ? 'percent' : 'number');
    return typeof v === 'object' ? String(v.name || '') : String(v);
  }

  private renderEditor(row: DataTableRow, c: DataTableColumn) {
    const v = this.cellValue(row, c.key);
    const kind = c.editable === true ? (this.isNumeric(c) ? 'number' : 'text') : c.editable;
    const stop = (ev: Event) => ev.stopPropagation();
    const keys = (ev: KeyboardEvent) => {
      ev.stopPropagation();
      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.editing = null;
        this.refocus(row, c);
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        this.commitEdit(row, c, (ev.target as HTMLInputElement).value);
        this.refocus(row, c);
      }
    };
    const focus = (el: HTMLElement) => el && requestAnimationFrame(() => {
      el.focus();
      if ((el as HTMLInputElement).select) (el as HTMLInputElement).select();
    });
    if (kind === 'select') {
      return (
        <select
          class="sami-table__editor"
          aria-label={c.label}
          ref={focus}
          onClick={stop}
          onKeyDown={keys}
          onChange={(ev: Event) => {
            this.commitEdit(row, c, (ev.target as HTMLSelectElement).value);
            this.refocus(row, c);
          }}
          onBlur={() => (this.editing = null)}
        >
          {(c.options || []).map(o => (
            <option value={o} selected={String(v) === o}>
              {o}
            </option>
          ))}
        </select>
      );
    }
    return (
      <input
        class="sami-table__editor"
        type="text"
        inputMode={kind === 'number' ? 'decimal' : undefined}
        aria-label={c.label}
        value={v === null || v === undefined ? '' : String(v)}
        ref={focus}
        onClick={stop}
        onKeyDown={keys}
        onBlur={(ev: FocusEvent) => this.editing && this.commitEdit(row, c, (ev.target as HTMLInputElement).value)}
      />
    );
  }

  /** Devuelve el foco al botón de la celda tras guardar o cancelar. */
  private refocus(row: DataTableRow, c: DataTableColumn) {
    const id = `${this.rowId(row)}::${c.key}`;
    requestAnimationFrame(() => {
      const btn = this.host?.querySelector(`[data-cell="${typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(id) : id.replace(/"/g, '\\"')}"]`) as HTMLElement;
      btn && btn.focus();
    });
  }

  private host?: HTMLElement;

  private onResize = () => {
    this.vw = window.innerWidth;
  };

  connectedCallback() {
    if (typeof window !== 'undefined') window.addEventListener('resize', this.onResize, { passive: true });
  }

  disconnectedCallback() {
    if (typeof window !== 'undefined') window.removeEventListener('resize', this.onResize);
    if (this.io) this.io.disconnect();
    this.io = undefined;
  }

  private cols(): DataTableColumn[] {
    return parseJson<DataTableColumn[]>(this.columns, []).filter(c => (!c.hideBelow || this.vw >= c.hideBelow) && this.hiddenCols.indexOf(c.key) < 0);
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

  /**
   * Columnas visibles y filas tal como se ven (con la búsqueda y el orden aplicados),
   * para exportarlas o imprimirlas. Lo usa `sami-export-button`.
   */
  @Method()
  async getExportData(): Promise<{ columns: DataTableColumn[]; rows: DataTableRow[] }> {
    const cols = parseJson<DataTableColumn[]>(this.columns, []).filter(c => this.hiddenCols.indexOf(c.key) < 0);
    // Incluye lo editado en las celdas (se guarda aparte de `rows`)
    const rows = this.filtered().map(r => {
      const e = this.edits[this.rowId(r)];
      return e ? { ...r, ...e } : r;
    });
    return { columns: cols, rows };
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
    this.shown = 0;
    this.samiSort.emit({ key: c.key, direction: this.sortDir });
  }

  private cell(row: DataTableRow, c: DataTableColumn) {
    if (c.editable) {
      const id = this.rowId(row);
      if (this.editing && String(this.editing.row) === id && this.editing.key === c.key) return this.renderEditor(row, c);
      const v = this.cellValue(row, c.key);
      return (
        <button
          type="button"
          class="sami-table__edit"
          data-cell={`${id}::${c.key}`}
          aria-label={t('editCell', { col: c.label, value: this.plainValue(v, c) || '—' })}
          onClick={(ev: MouseEvent) => {
            ev.stopPropagation();
            this.editing = { row: id, key: c.key };
          }}
          onKeyDown={(ev: KeyboardEvent) => {
            if (ev.key === 'F2' || ev.key === 'Enter') {
              ev.preventDefault();
              ev.stopPropagation();
              this.editing = { row: id, key: c.key };
            }
          }}
        >
          <span class="sami-table__edit-value">{this.display({ ...row, [c.key]: v }, c)}</span>
          <sami-icon class="sami-table__edit-icon" name="pencil" size={13}></sami-icon>
        </button>
      );
    }
    return this.display(row, c);
  }

  private display(row: DataTableRow, c: DataTableColumn) {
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
          <sami-badge tone={(c.tones && c.tones[v]) || (isStatus(v) ? v : 'neutral')} dot>
            {!(c.tones && c.tones[v]) && isStatus(v) ? statusLabel(v) : String(v)}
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

  private renderColumnMenu() {
    const all = parseJson<DataTableColumn[]>(this.columns, []);
    const visible = all.filter(c => this.hiddenCols.indexOf(c.key) < 0).length;
    return (
      <sami-popover kind="dialog" placement="bottom-end" width="240px" label={t('columns')} closeOnSelect={false}>
        <sami-button slot="trigger" variant="secondary" size="sm" icon="columns">
          {t('columns')}
          {this.hiddenCols.length ? <span class="sami-table__colcount"> · {t('nHidden', { n: this.hiddenCols.length })}</span> : null}
        </sami-button>
        <div class="sami-table__colmenu" role="group" aria-label={t('visibleColumns')}>
          {all.map(c => {
            const on = this.hiddenCols.indexOf(c.key) < 0;
            return (
              <sami-checkbox
                key={`col-${c.key}`}
                label={c.label}
                checked={on}
                disabled={on && visible <= 1}
                onSamiChange={(ev: CustomEvent<boolean>) => {
                  ev.stopPropagation();
                  this.toggleColumn(c.key, ev.detail, all);
                }}
              ></sami-checkbox>
            );
          })}
          {this.hiddenCols.length || Object.keys(this.widths).length ? (
            <button
              type="button"
              class="sami-table__colreset"
              onClick={() => {
                this.hiddenCols = [];
                this.widths = {};
                this.samiColumnsChange.emit([]);
              }}
            >
              {t('resetColumns')}
            </button>
          ) : null}
        </div>
      </sami-popover>
    );
  }

  render() {
    const cols = this.cols();
    const rows = this.filtered();
    const total = rows.length;
    const paged = this.infinite ? rows.slice(0, this.visibleCount()) : this.pageSize > 0 ? rows.slice((this.page - 1) * this.pageSize, this.page * this.pageSize) : rows;
    const canMore = this.infinite && !this.loading && (paged.length < total || this.hasMore);
    const hasQuery = this.query.trim().length > 0;
    const selKeys = this.selectable ? this.selectedKeys() : [];
    const pageSel = this.selectable ? paged.filter(r => selKeys.indexOf(r[this.rowKey]) >= 0).length : 0;

    return (
      <Host ref={(el: HTMLElement) => (this.host = el)}>
        <div class={{ 'sami-table': true, [`sami-table--${this.density}`]: true, 'sami-table--striped': this.striped, 'sami-table--bordered': this.bordered, 'sami-table--selectable': this.selectable }}>
          {this.searchable || this.columnToggle ? (
            <div class="sami-table__toolbar">
              {this.searchable ? (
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
                  this.shown = 0;
                }}
              ></sami-text-field>
              ) : null}
              <div class="sami-table__tools">
                {this.selectable && selKeys.length ? (
                  <span class="sami-table__selcount" role="status">
                    {t(selKeys.length === 1 ? 'nSelectedOne' : 'nSelected', { n: selKeys.length })}
                  </span>
                ) : null}
                <slot name="toolbar"></slot>
                {this.columnToggle ? this.renderColumnMenu() : null}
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
                            onDblClick={(ev: MouseEvent) => this.autoFit(c, cols, ev.currentTarget as HTMLElement)}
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
                <sami-empty-state size="compact" icon="table" heading={this.emptyHeading || t('tableEmpty')} description={this.emptyDescription}></sami-empty-state>
              )
            ) : null}
          </div>

          {this.infinite ? (
            <div class="sami-table__more" ref={el => (this.sentinel = el)}>
              <span class="sami-table__more-count">{t('shownOf', { n: paged.length, total: this.hasMore ? `${total}+` : total })}</span>
              {this.waiting ? (
                <sami-spinner size="sm" label={t('loadingMore')} showLabel></sami-spinner>
              ) : canMore ? (
                <sami-button size="sm" variant="secondary" onClick={() => this.more()}>
                  {t('loadMore')}
                </sami-button>
              ) : null}
            </div>
          ) : null}
          <div class="sami-visually-hidden" role="status" aria-live="polite">
            {this.announce}
          </div>

          {!this.infinite && this.pageSize > 0 && total > this.pageSize && !this.loading ? (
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
