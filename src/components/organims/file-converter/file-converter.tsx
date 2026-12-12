import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { ConvertError, ConvertResult, convertFile, detectKind, FileKind, hasPdfEngine, mergeImagesToPdf, TargetFormat, targetsFor } from '../../../utils/convert';
import { downloadBlob, zipStore } from '../../../utils/export';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface ConverterItem {
  id: string;
  file: File;
  kind: FileKind;
  to: TargetFormat | '';
  status: 'ready' | 'converting' | 'done' | 'error';
  results: ConvertResult[];
  error?: string;
  note?: string;
}

const KIND_ICON: Record<FileKind, string> = {
  image: 'image',
  svg: 'image',
  pdf: 'file-text',
  docx: 'file-text',
  xlsx: 'file-spreadsheet',
  csv: 'file-spreadsheet',
  tsv: 'file-spreadsheet',
  json: 'file-json',
  html: 'code',
  md: 'file-text',
  txt: 'file-text',
  unknown: 'file',
};

const KIND_LABEL: Record<FileKind, string> = {
  image: 'IMG',
  svg: 'SVG',
  pdf: 'PDF',
  docx: 'DOCX',
  xlsx: 'XLSX',
  csv: 'CSV',
  tsv: 'TSV',
  json: 'JSON',
  html: 'HTML',
  md: 'MD',
  txt: 'TXT',
  unknown: '?',
};

const DEFAULT_ACCEPT = '.pdf,.docx,.xlsx,.csv,.tsv,.json,.txt,.md,.html,.htm,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.avif';

/**
 * Conversor de archivos en el navegador: PDF a imagen, imágenes a PDF (una o
 * todas en un solo PDF), Word a PDF/HTML/Markdown/TXT, Excel a CSV/JSON/PDF/Word,
 * CSV y JSON a Excel/PDF/Word, Markdown/HTML/TXT a PDF y Word.
 *
 * Los archivos no salen del equipo. Pasar páginas de PDF a imagen necesita
 * pdf.js en la página (`window.pdfjsLib` o `registerPdfEngine`); sin él se
 * extraen las fotos incrustadas. Más conversiones con `registerConverter`.
 */
@Component({
  tag: 'sami-file-converter',
  styleUrl: 'file-converter.scss',
})
export class FileConverter {
  @Element() el: HTMLElement;

  /** Título. */
  @Prop() heading?: string;

  /** Descripción bajo el título. */
  @Prop() description?: string;

  /** Tipos aceptados (atributo accept). Por defecto, todos los que sabe convertir. */
  @Prop() accept: string = DEFAULT_ACCEPT;

  /** Formato de destino preferido; se aplica a cada archivo que lo admita. */
  @Prop() target?: TargetFormat;

  /** Tamaño máximo por archivo, en MB. */
  @Prop() maxSizeMb: number = 50;

  /** Número máximo de archivos. */
  @Prop() maxFiles: number = 20;

  /** Une las imágenes que van a PDF en un solo documento. */
  @Prop({ mutable: true }) merge: boolean = false;

  /** Calidad de JPG y WebP, de 0.1 a 1. */
  @Prop({ mutable: true }) quality: number = 0.9;

  /** Tamaño de página al pasar imágenes a PDF. */
  @Prop({ mutable: true }) pageSize: 'a4' | 'letter' | 'fit' = 'a4';

  /** Convierte en cuanto se añaden los archivos. */
  @Prop() autoConvert: boolean = false;

  /** Al terminar una tanda; el detalle tiene cada archivo y sus resultados. */
  @Event() samiConvert: EventEmitter<{ items: Array<{ name: string; to: string; results: ConvertResult[] }> }>;

  /** Cuando un archivo no se puede convertir. */
  @Event() samiError: EventEmitter<{ name: string; code: string; message: string }>;

  @State() items: ConverterItem[] = [];
  @State() dragging = false;
  @State() busy = false;
  @State() rejected: string[] = [];
  @State() live = '';
  @State() mergedResult?: ConvertResult;

  private id = uniqueId('sami-fc');
  private inputEl?: HTMLInputElement;

  /** Añade archivos como si se hubieran soltado en la zona. */
  @Method()
  async addFiles(files: File[] | FileList) {
    this.add(files);
  }

  /** Convierte los archivos pendientes. */
  @Method()
  async convertAll() {
    await this.run();
  }

  /** Resultados de la última conversión. */
  @Method()
  async getResults(): Promise<ConvertResult[]> {
    return this.allResults();
  }

  /** Vacía la lista. */
  @Method()
  async clear() {
    this.items = [];
    this.rejected = [];
    this.mergedResult = undefined;
    if (this.inputEl) this.inputEl.value = '';
  }

  private allResults(): ConvertResult[] {
    const merged = this.mergedResult ? [this.mergedResult] : [];
    return merged.concat(...this.items.filter(i => i.status === 'done').map(i => i.results));
  }

  private formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private defaultTarget(kind: FileKind): TargetFormat | '' {
    const list = targetsFor(kind);
    if (this.target && list.indexOf(this.target) >= 0) return this.target;
    return list[0] || '';
  }

  private add(list: FileList | File[] | null) {
    if (!list) return;
    const incoming = Array.prototype.slice.call(list) as File[];
    const rejected: string[] = [];
    const next = this.items.slice();
    incoming.forEach(file => {
      const kind = detectKind(file);
      if (kind === 'unknown' || !targetsFor(kind).length) {
        rejected.push(t('fcUnsupported', { name: file.name }));
        return;
      }
      if (file.size > this.maxSizeMb * 1024 * 1024) {
        rejected.push(t('fileTooLarge', { name: file.name, size: this.formatSize(file.size), max: `${this.maxSizeMb} MB` }));
        return;
      }
      if (next.length >= this.maxFiles) {
        const msg = t('tooManyFiles', { max: this.maxFiles });
        if (rejected.indexOf(msg) < 0) rejected.push(msg);
        return;
      }
      if (next.some(i => i.file.name === file.name && i.file.size === file.size && i.file.lastModified === file.lastModified)) return;
      next.push({ id: uniqueId('fci'), file, kind, to: this.defaultTarget(kind), status: 'ready', results: [] });
    });
    const added = next.length - this.items.length;
    this.items = next;
    this.rejected = rejected;
    this.mergedResult = undefined;
    if (added) this.live = t('fcAdded', { n: added });
    if (this.autoConvert && next.some(i => i.status === 'ready')) this.run();
  }

  private update(id: string, patch: Partial<ConverterItem>) {
    this.items = this.items.map(i => (i.id === id ? { ...i, ...patch } : i));
  }

  private remove(id: string) {
    this.items = this.items.filter(i => i.id !== id);
    this.mergedResult = undefined;
    if (this.inputEl) this.inputEl.value = '';
  }

  private errorText(e: any): { code: string; message: string } {
    const code = e instanceof ConvertError || (e && e.code) ? String(e.code) : 'failed';
    const known = ['unsupported', 'needsEngine', 'noDecompression', 'invalid', 'empty'];
    return { code, message: t(known.indexOf(code) >= 0 ? `fcErr_${code}` : 'fcErr_failed') };
  }

  /** ¿Se van a unir imágenes en un solo PDF? */
  private mergeGroup(): ConverterItem[] {
    if (!this.merge) return [];
    const group = this.items.filter(i => (i.kind === 'image' || i.kind === 'svg') && i.to === 'pdf');
    return group.length > 1 ? group : [];
  }

  private async run() {
    if (this.busy) return;
    const pending = this.items.filter(i => i.to && (i.status === 'ready' || i.status === 'error'));
    if (!pending.length) return;
    this.busy = true;
    this.live = t('fcConverting');
    const opts = { quality: this.quality, pageSize: this.pageSize, margin: this.pageSize === 'fit' ? 0 : 10 };
    const group = this.mergeGroup();
    const groupIds = group.map(g => g.id);
    if (group.length) {
      group.forEach(g => this.update(g.id, { status: 'converting', error: undefined }));
      try {
        this.mergedResult = await mergeImagesToPdf(
          group.map(g => g.file),
          opts,
          `${t('fcMergedName')}.pdf`,
        );
        group.forEach(g => this.update(g.id, { status: 'done', results: [], note: t('fcInMerged') }));
      } catch (e) {
        const err = this.errorText(e);
        group.forEach(g => this.update(g.id, { status: 'error', error: err.message }));
        this.samiError.emit({ name: t('fcMergedName'), ...err });
      }
    }
    for (const item of pending) {
      if (groupIds.indexOf(item.id) >= 0) continue;
      this.update(item.id, { status: 'converting', error: undefined, note: undefined });
      try {
        const results = await convertFile(item.file, item.to as TargetFormat, opts);
        const extracted = results.some(r => r.note === 'extracted');
        this.update(item.id, { status: 'done', results, note: extracted ? t('fcExtracted', { n: results.length }) : undefined });
      } catch (e) {
        const err = this.errorText(e);
        this.update(item.id, { status: 'error', error: err.message });
        this.samiError.emit({ name: item.file.name, ...err });
      }
    }
    this.busy = false;
    const done = this.items.filter(i => i.status === 'done');
    const failed = this.items.filter(i => i.status === 'error').length;
    this.live = failed ? t('fcDoneWithErrors', { n: done.length, failed }) : t('fcDone', { n: done.length });
    this.samiConvert.emit({
      items: done.map(i => ({ name: i.file.name, to: i.to, results: i.results })).concat(this.mergedResult ? [{ name: this.mergedResult.name, to: 'pdf', results: [this.mergedResult] }] : []),
    });
  }

  private downloadItem(item: ConverterItem) {
    if (item.results.length === 1) downloadBlob(item.results[0].blob, item.results[0].name);
    else this.downloadZip(item.results, `${item.file.name.replace(/\.[^.]+$/, '')}-${item.to}.zip`);
  }

  private async downloadZip(results: ConvertResult[], name: string) {
    const used: Record<string, number> = {};
    const files = [];
    for (const r of results) {
      let n = r.name;
      if (used[n]) n = n.replace(/(\.[^.]+)?$/, `-${++used[n]}$1`);
      else used[n] = 1;
      files.push({ name: n, data: new Uint8Array(await r.blob.arrayBuffer()) });
    }
    downloadBlob(new Blob([zipStore(files)], { type: 'application/zip' }), name);
  }

  private setAllTargets(to: string) {
    this.items = this.items.map(i => (targetsFor(i.kind).indexOf(to as TargetFormat) >= 0 && i.status !== 'converting' ? { ...i, to: to as TargetFormat, status: 'ready', results: [], error: undefined, note: undefined } : i));
    this.mergedResult = undefined;
  }

  private onDrop = (ev: DragEvent) => {
    ev.preventDefault();
    this.dragging = false;
    if (ev.dataTransfer) this.add(ev.dataTransfer.files);
  };

  private onDragOver = (ev: DragEvent) => {
    ev.preventDefault();
    this.dragging = true;
  };

  private onZoneClick = (ev: MouseEvent) => {
    if (!this.inputEl || ev.target === this.inputEl) return;
    this.inputEl.click();
  };

  private onPaste = (ev: ClipboardEvent) => {
    const files = ev.clipboardData ? ev.clipboardData.files : null;
    if (files && files.length) {
      ev.preventDefault();
      this.add(files);
    }
  };

  private statusView(item: ConverterItem) {
    if (item.status === 'converting')
      return (
        <span class="sami-fc__state">
          <sami-spinner size="sm" label={t('fcConverting')}></sami-spinner>
          <span>{t('fcConverting')}</span>
        </span>
      );
    if (item.status === 'error')
      return (
        <span class="sami-fc__state is-error">
          <sami-icon name="alert-triangle" size={14}></sami-icon>
          <span>{item.error}</span>
        </span>
      );
    if (item.status === 'done')
      return (
        <span class="sami-fc__state is-done">
          <sami-icon name="check-circle" size={14}></sami-icon>
          <span>{item.note || (item.results.length > 1 ? t('fcFilesReady', { n: item.results.length }) : t('fcReady'))}</span>
        </span>
      );
    return null;
  }

  render() {
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const kinds = this.items.map(i => i.kind);
    const union: TargetFormat[] = [];
    kinds.forEach(k => targetsFor(k).forEach(f => union.indexOf(f) < 0 && union.push(f)));
    const hasImageTarget = this.items.some(i => i.to === 'jpg' || i.to === 'webp');
    const imagesToPdf = this.items.filter(i => (i.kind === 'image' || i.kind === 'svg') && i.to === 'pdf');
    const hasPdfToImage = this.items.some(i => i.kind === 'pdf' && (i.to === 'png' || i.to === 'jpg'));
    const pending = this.items.filter(i => i.to && (i.status === 'ready' || i.status === 'error')).length;
    const results = this.allResults();
    const titleId = `${this.id}-title`;

    return (
      <Host>
        <section class="sami-fc" aria-labelledby={this.heading ? titleId : undefined} aria-label={this.heading ? undefined : t('fcTitle')} onPaste={this.onPaste}>
          {this.heading || this.description ? (
            <header class="sami-fc__head">
              {this.heading ? (
                <h2 class="sami-fc__title" id={titleId}>
                  {this.heading}
                </h2>
              ) : null}
              {this.description ? <p class="sami-fc__desc">{this.description}</p> : null}
            </header>
          ) : null}

          <div
            class={{ 'sami-fc__zone': true, 'is-dragging': this.dragging, 'is-compact': this.items.length > 0 }}
            onClick={this.onZoneClick}
            onDragOver={this.onDragOver}
            onDragEnter={this.onDragOver}
            onDragLeave={() => (this.dragging = false)}
            onDrop={this.onDrop}
          >
            <sami-icon class="sami-fc__zone-icon" name="upload" size={this.items.length ? 18 : 26}></sami-icon>
            <p class="sami-fc__zone-text">
              {t('dropFiles')}{' '}
              <button type="button" class="sami-fc__browse" aria-describedby={hintId}>
                {t('browseFiles')}
              </button>
            </p>
            <p class="sami-fc__zone-hint" id={hintId}>
              {t('fcHint', { max: this.maxSizeMb })}
            </p>
            {!this.items.length ? (
              <ul class="sami-fc__formats" aria-label={t('fcFormats')}>
                {['PDF', 'Word', 'Excel', 'CSV', 'JSON', 'PNG', 'JPG', 'WebP', 'SVG', 'Markdown', 'HTML', 'TXT'].map(f => (
                  <li>{f}</li>
                ))}
              </ul>
            ) : null}
            <input
              ref={el => (this.inputEl = el)}
              class="sami-visually-hidden"
              type="file"
              tabindex={-1}
              multiple
              accept={this.accept}
              onChange={(ev: Event) => this.add((ev.target as HTMLInputElement).files)}
            />
          </div>

          {this.rejected.length ? (
            <div class="sami-field__error sami-fc__rejected" id={errId} role="alert">
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>
                {this.rejected.map(e => (
                  <span class="sami-fc__rejected-line">{e}</span>
                ))}
              </span>
            </div>
          ) : null}

          {this.items.length ? (
            <div class="sami-fc__toolbar">
              {this.items.length > 1 ? (
                <sami-select
                  class="sami-fc__all"
                  size="sm"
                  label={t('fcConvertAllTo')}
                  labelPosition="inline"
                  placeholder={t('fcChoose')}
                  value=""
                  options={union.map(f => ({ value: f, label: f.toUpperCase() }))}
                  onSamiChange={(ev: CustomEvent<string>) => {
                    ev.stopPropagation();
                    if (ev.detail) this.setAllTargets(ev.detail);
                  }}
                ></sami-select>
              ) : null}
              {hasImageTarget ? (
                <sami-select
                  size="sm"
                  label={t('fcQuality')}
                  labelPosition="inline"
                  value={String(this.quality)}
                  options={[
                    { value: '0.6', label: t('fcQualityLow') },
                    { value: '0.8', label: t('fcQualityMedium') },
                    { value: '0.9', label: t('fcQualityHigh') },
                    { value: '1', label: t('fcQualityMax') },
                  ]}
                  onSamiChange={(ev: CustomEvent<string>) => {
                    ev.stopPropagation();
                    this.quality = Number(ev.detail) || 0.9;
                  }}
                ></sami-select>
              ) : null}
              {imagesToPdf.length ? (
                <sami-select
                  size="sm"
                  label={t('fcPageSize')}
                  labelPosition="inline"
                  value={this.pageSize}
                  options={[
                    { value: 'a4', label: 'A4' },
                    { value: 'letter', label: t('fcLetter') },
                    { value: 'fit', label: t('fcFitImage') },
                  ]}
                  onSamiChange={(ev: CustomEvent<string>) => {
                    ev.stopPropagation();
                    this.pageSize = ev.detail as any;
                  }}
                ></sami-select>
              ) : null}
              {imagesToPdf.length > 1 ? (
                <sami-switch
                  label={t('fcMerge', { n: imagesToPdf.length })}
                  checked={this.merge}
                  onSamiChange={(ev: CustomEvent<boolean>) => {
                    ev.stopPropagation();
                    this.merge = ev.detail;
                    this.mergedResult = undefined;
                    this.items = this.items.map(i => (imagesToPdf.indexOf(i) >= 0 ? { ...i, status: 'ready', results: [], note: undefined } : i));
                  }}
                ></sami-switch>
              ) : null}
            </div>
          ) : null}

          {hasPdfToImage && !hasPdfEngine() ? (
            <p class="sami-fc__notice">
              <sami-icon name="info" size={14}></sami-icon>
              <span>{t('fcPdfEngineNote')}</span>
            </p>
          ) : null}

          {this.items.length ? (
            <ul class="sami-fc__list" aria-label={t('filesSelected')}>
              {this.items.map(item => {
                const targets = targetsFor(item.kind);
                return (
                  <li class={{ 'sami-fc__item': true, [`is-${item.status}`]: true }} key={item.id}>
                    <span class={`sami-fc__badge sami-fc__badge--${item.kind}`} aria-hidden="true">
                      <sami-icon name={KIND_ICON[item.kind]} size={16}></sami-icon>
                      <span>{KIND_LABEL[item.kind]}</span>
                    </span>
                    <span class="sami-fc__file">
                      <span class="sami-fc__name" title={item.file.name}>
                        {item.file.name}
                      </span>
                      <span class="sami-fc__meta">
                        <span>{this.formatSize(item.file.size)}</span>
                        {this.statusView(item)}
                      </span>
                    </span>
                    <span class="sami-fc__to">
                      <sami-icon class="sami-fc__arrow" name="arrow-right" size={14}></sami-icon>
                      <sami-select
                        size="sm"
                        label={t('fcTargetFor', { name: item.file.name })}
                        hideLabel
                        value={item.to}
                        disabled={item.status === 'converting'}
                        options={targets.map(f => ({ value: f, label: f.toUpperCase() }))}
                        onSamiChange={(ev: CustomEvent<string>) => {
                          ev.stopPropagation();
                          this.update(item.id, { to: ev.detail as TargetFormat, status: 'ready', results: [], error: undefined, note: undefined });
                          this.mergedResult = undefined;
                        }}
                      ></sami-select>
                    </span>
                    <span class="sami-fc__actions">
                      {item.status === 'done' && item.results.length ? (
                        <sami-button
                          size="sm"
                          variant="secondary"
                          icon="download"
                          label={item.results.length > 1 ? t('fcDownloadZip') : t('fcDownload')}
                          onClick={() => this.downloadItem(item)}
                        ></sami-button>
                      ) : null}
                      <sami-button
                        size="sm"
                        variant="ghost"
                        iconOnly
                        icon="x"
                        label={t('remove', { item: item.file.name })}
                        disabled={item.status === 'converting'}
                        onClick={() => this.remove(item.id)}
                      ></sami-button>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {this.mergedResult ? (
            <div class="sami-fc__merged">
              <sami-icon name="file-text" size={18}></sami-icon>
              <span class="sami-fc__name">{this.mergedResult.name}</span>
              <sami-button size="sm" variant="secondary" icon="download" label={t('fcDownload')} onClick={() => downloadBlob(this.mergedResult!.blob, this.mergedResult!.name)}></sami-button>
            </div>
          ) : null}

          {this.items.length ? (
            <footer class="sami-fc__foot">
              <sami-button variant="ghost" icon="trash" label={t('fcClear')} disabled={this.busy} onClick={() => this.clear()}></sami-button>
              <span class="sami-fc__spacer"></span>
              {results.length > 1 ? (
                <sami-button variant="secondary" icon="download" label={t('fcDownloadAll', { n: results.length })} onClick={() => this.downloadZip(results, `${t('fcZipName')}.zip`)}></sami-button>
              ) : null}
              <sami-button variant="primary" icon="refresh" label={t('fcConvert', { n: pending })} loading={this.busy} disabled={!pending || this.busy} onClick={() => this.run()}></sami-button>
            </footer>
          ) : null}

          <p class="sami-visually-hidden" role="status" aria-live="polite">
            {this.live}
          </p>
        </section>
      </Host>
    );
  }
}
