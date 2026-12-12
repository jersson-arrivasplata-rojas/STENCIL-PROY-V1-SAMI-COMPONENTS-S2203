import { Component, Element, Event, EventEmitter, h, Host, Method, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { getLocale, t } from '../../../utils/i18n';
import { downloadBlob, exportTable, ExportColumn, ExportColumnType, ExportFormat, fileName } from '../../../utils/export';

const FORMATS: ExportFormat[] = ['xlsx', 'csv', 'pdf', 'docx', 'json', 'html', 'md'];
const ICONS: Record<ExportFormat, string> = { xlsx: 'file-spreadsheet', csv: 'file-text', pdf: 'file-down', docx: 'file-text', json: 'file-json', html: 'code', md: 'file' };

export interface ExportRequest {
  format: ExportFormat;
}

/**
 * Botón «Exportar» con menú de formatos: Excel (.xlsx), CSV, PDF, Word (.docx),
 * JSON, HTML y Markdown. Exporta una `sami-data-table` (`target`, con la búsqueda,
 * el orden y las columnas visibles) o los datos de `columns` y `rows`.
 *
 * Para generar el archivo por tu cuenta, cancela `samiExport` (`preventDefault()`)
 * y usa `window.sami.exportDocument` o `window.sami.toXlsx`.
 */
@Component({
  tag: 'sami-export-button',
  styleUrl: 'export-button.scss',
})
export class ExportButton {
  @Element() el!: HTMLElement;

  /** Formatos del menú, en orden: `xlsx,csv,pdf,docx,json,html,md`. */
  @Prop() formats: string | ExportFormat[] = 'xlsx,csv,pdf,docx';

  /** Selector CSS de la tabla que se exporta (`sami-data-table` o `<table>`). */
  @Prop() target?: string;

  /** Columnas, si no hay `target`: `[{ key, label, type }]` (`type`: text, number, integer, currency, percent, date). */
  @Prop() columns: string | ExportColumn[] = [];

  /** Filas, si no hay `target`. */
  @Prop() rows: string | Array<Record<string, unknown>> = [];

  /** Título del documento (PDF, Word, HTML y la primera fila de Excel). */
  @Prop() heading?: string;

  /** Subtítulo del documento. */
  @Prop() description?: string;

  /** Nombre del archivo, sin extensión. Por defecto, el título. */
  @Prop() filename?: string;

  /** Moneda de las columnas `currency`. */
  @Prop() currency: string = 'USD';

  /** Fila de totales en las columnas numéricas. */
  @Prop() totals: boolean = false;

  /** Separador del CSV («;» abre bien en Excel en español). */
  @Prop() separator: string = ',';

  /** Texto del botón. Por defecto «Exportar». */
  @Prop() label?: string;

  @Prop() variant: 'primary' | 'secondary' | 'ghost' = 'secondary';

  @Prop() size: 'sm' | 'md' = 'md';

  /** Solo el icono (el texto queda como nombre accesible). */
  @Prop() iconOnly: boolean = false;

  @Prop() disabled: boolean = false;

  /** Antes de generar el archivo. Cancelable: con `preventDefault()` no se descarga nada. */
  @Event({ cancelable: true }) samiExport: EventEmitter<ExportRequest>;

  /** Archivo generado y descargado. */
  @Event() samiExported: EventEmitter<{ format: ExportFormat; filename: string; size: number; rows: number }>;

  private list(): ExportFormat[] {
    const raw = Array.isArray(this.formats) ? this.formats : String(this.formats || '').split(',');
    const out = raw.map(f => String(f).trim().toLowerCase() as ExportFormat).filter(f => FORMATS.indexOf(f) >= 0);
    return out.length ? out : ['xlsx', 'csv', 'pdf'];
  }

  private async data(): Promise<{ columns: ExportColumn[]; rows: Array<Record<string, unknown>> }> {
    const node = this.target ? (document.querySelector(this.target) as any) : null;
    if (node && typeof node.getExportData === 'function') {
      const d = await node.getExportData();
      const map: Record<string, ExportColumnType> = { number: 'number', currency: 'currency', percent: 'percent', delta: 'number', date: 'date' };
      const columns: ExportColumn[] = d.columns.map((c: any) => ({ key: c.key, label: c.label, type: map[c.type] || 'text' }));
      const rows = d.rows.map((r: any) => {
        const o: Record<string, unknown> = {};
        d.columns.forEach((c: any) => {
          const v = r[c.key];
          o[c.key] = v && typeof v === 'object' ? v.name || v.label || '' : v;
        });
        return o;
      });
      return { columns, rows };
    }
    if (node && node.tagName === 'TABLE') {
      const head = Array.from(node.querySelectorAll('thead th, tr:first-child th')) as HTMLElement[];
      const columns = head.map((th, i) => ({ key: `c${i}`, label: (th.textContent || '').trim() }));
      const rows = (Array.from(node.querySelectorAll('tbody tr')) as HTMLElement[]).map(tr => {
        const o: Record<string, unknown> = {};
        Array.from(tr.children).forEach((td, i) => (o[`c${i}`] = (td.textContent || '').trim()));
        return o;
      });
      return { columns, rows };
    }
    return { columns: parseJson<ExportColumn[]>(this.columns, []), rows: parseJson<Array<Record<string, unknown>>>(this.rows, []) };
  }

  /** Genera y descarga el archivo en `format`. Devuelve el Blob (o null si se canceló). */
  @Method()
  async exportAs(format: ExportFormat): Promise<Blob | null> {
    const ev = this.samiExport.emit({ format });
    if (ev.defaultPrevented) return null;
    const { columns, rows } = await this.data();
    const blob = exportTable(format, {
      title: this.heading,
      subtitle: this.description,
      columns,
      rows,
      currency: this.currency,
      locale: getLocale(),
      totals: this.totals,
      separator: this.separator,
    });
    const name = fileName(this.filename || this.heading || 'exportacion', format);
    downloadBlob(blob, name);
    this.samiExported.emit({ format, filename: name, size: blob.size, rows: rows.length });
    return blob;
  }

  render() {
    const label = this.label || t('export');
    return (
      <Host>
        <sami-popover placement="bottom-end" width="236px" label={t('exportAs')}>
          <sami-button slot="trigger" variant={this.variant} size={this.size} icon="download" iconOnly={this.iconOnly} label={label} disabled={this.disabled}></sami-button>
          <div class="sami-menu-label">{t('exportAs')}</div>
          {this.list().map(f => (
            <sami-menu-item key={f} icon={ICONS[f]} value={f} description={t(`exportHint_${f}`)} onSamiSelect={() => this.exportAs(f)}>
              {t(`exportFormat_${f}`)}
            </sami-menu-item>
          ))}
        </sami-popover>
      </Host>
    );
  }
}
