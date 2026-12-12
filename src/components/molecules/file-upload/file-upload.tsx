import { Component, Event, EventEmitter, h, Host, Method, Prop, State } from '@stencil/core';
import { uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Subida de archivos con zona para arrastrar y soltar y un botón para elegir
 * desde el equipo (la vía principal en táctil y con teclado).
 * Valida tipo, tamaño y número de archivos con mensajes que dicen qué falló.
 *
 * Los archivos se leen con getFiles() o con el evento samiChange; el componente
 * no los envía a ningún servidor.
 */
@Component({
  tag: 'sami-file-upload',
  styleUrl: 'file-upload.scss',
})
export class FileUpload {
  /** Etiqueta visible. */
  @Prop() label?: string;

  /** Texto de ayuda (p. ej. "PDF o CSV, hasta 10 MB"). */
  @Prop() hint?: string;

  /** Tipos aceptados, como el atributo accept: ".pdf,.csv,image/*". */
  @Prop() accept?: string;

  /** Permite varios archivos. */
  @Prop() multiple: boolean = false;

  /** Tamaño máximo por archivo, en MB. */
  @Prop() maxSizeMb?: number;

  /** Número máximo de archivos (con `multiple`). */
  @Prop() maxFiles?: number;

  /** name del input (formularios). */
  @Prop() name?: string;

  /** Error externo (p. ej. del servidor). */
  @Prop() error?: string;

  /** Deshabilitado. */
  @Prop() disabled: boolean = false;

  /** Se emite al cambiar la lista; el detalle son los archivos aceptados. */
  @Event() samiChange: EventEmitter<File[]>;

  @State() files: File[] = [];
  @State() errors: string[] = [];
  @State() dragging = false;

  private id = uniqueId('sami-fu');
  private inputEl?: HTMLInputElement;

  /** Archivos aceptados actualmente. */
  @Method()
  async getFiles(): Promise<File[]> {
    return this.files.slice();
  }

  /** Vacía la lista. */
  @Method()
  async clear() {
    this.files = [];
    this.errors = [];
    if (this.inputEl) this.inputEl.value = '';
    this.samiChange.emit([]);
  }

  private formatSize(bytes: number): string {
    const nf = (v: number, d = 1) => {
      try {
        return new Intl.NumberFormat(undefined, { maximumFractionDigits: d }).format(v);
      } catch (e) {
        return v.toFixed(d);
      }
    };
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${nf(bytes / 1024, 0)} KB`;
    return `${nf(bytes / (1024 * 1024))} MB`;
  }

  private accepted(file: File): boolean {
    if (!this.accept) return true;
    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();
    return this.accept.split(',').some(raw => {
      const rule = raw.trim().toLowerCase();
      if (!rule) return false;
      if (rule.charAt(0) === '.') return name.slice(-rule.length) === rule;
      if (rule.slice(-2) === '/*') return type.indexOf(rule.slice(0, -1)) === 0;
      return type === rule;
    });
  }

  private add(list: FileList | File[] | null) {
    if (!list || this.disabled) return;
    const incoming = Array.prototype.slice.call(list) as File[];
    const errors: string[] = [];
    let next = this.multiple ? this.files.slice() : [];
    const limit = this.multiple ? this.maxFiles || Infinity : 1;
    incoming.forEach(file => {
      if (!this.accepted(file)) {
        errors.push(t('fileTypeNotAllowed', { name: file.name, accept: this.accept }));
        return;
      }
      if (this.maxSizeMb && file.size > this.maxSizeMb * 1024 * 1024) {
        errors.push(t('fileTooLarge', { name: file.name, size: this.formatSize(file.size), max: `${this.maxSizeMb} MB` }));
        return;
      }
      if (next.length >= limit) {
        if (errors.indexOf(t('tooManyFiles', { max: limit })) < 0) errors.push(t('tooManyFiles', { max: limit }));
        return;
      }
      // Evita duplicados exactos al soltar dos veces el mismo archivo
      if (!next.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) next.push(file);
    });
    this.files = next;
    this.errors = errors;
    this.samiChange.emit(next.slice());
  }

  private remove(i: number) {
    const next = this.files.slice();
    next.splice(i, 1);
    this.files = next;
    this.errors = [];
    if (this.inputEl) this.inputEl.value = '';
    this.samiChange.emit(next.slice());
  }

  private onDrop = (ev: DragEvent) => {
    ev.preventDefault();
    this.dragging = false;
    if (ev.dataTransfer) this.add(ev.dataTransfer.files);
  };

  private onDragOver = (ev: DragEvent) => {
    ev.preventDefault();
    if (!this.disabled) this.dragging = true;
  };

  /** Toda la zona abre el selector (el botón es la entrada para teclado y su clic llega aquí). */
  private onZoneClick = (ev: MouseEvent) => {
    if (this.disabled || !this.inputEl) return;
    // El clic sintético del propio input también sube hasta aquí: se ignora para no abrirlo dos veces
    if (ev.target === this.inputEl) return;
    this.inputEl.click();
  };

  render() {
    const hintId = `${this.id}-hint`;
    const errId = `${this.id}-err`;
    const allErrors = (this.error ? [this.error] : []).concat(this.errors);
    const describedBy = [allErrors.length ? errId : null, this.hint ? hintId : null].filter(Boolean).join(' ') || undefined;
    return (
      <Host>
        <div class={{ 'sami-field': true, 'sami-upload': true, 'sami-field--invalid': allErrors.length > 0, 'sami-field--disabled': this.disabled }}>
          {this.label ? (
            <label class="sami-field__label" htmlFor={this.id}>
              {this.label}
            </label>
          ) : null}
          <div
            class={{ 'sami-upload__zone': true, 'is-dragging': this.dragging }}
            onClick={this.onZoneClick}
            onDragOver={this.onDragOver}
            onDragEnter={this.onDragOver}
            onDragLeave={() => (this.dragging = false)}
            onDrop={this.onDrop}
          >
            <sami-icon class="sami-upload__icon" name="upload" size={22}></sami-icon>
            <p class="sami-upload__text">
              {t('dropFiles')}{' '}
              <button type="button" class="sami-upload__browse" disabled={this.disabled}>
                {t('browseFiles')}
              </button>
            </p>
            {this.hint ? (
              <p class="sami-field__hint" id={hintId}>
                {this.hint}
              </p>
            ) : null}
            <input
              ref={el => (this.inputEl = el)}
              id={this.id}
              class="sami-visually-hidden"
              type="file"
              tabindex={-1}
              name={this.name}
              accept={this.accept}
              multiple={this.multiple}
              disabled={this.disabled}
              aria-describedby={describedBy}
              onChange={(ev: Event) => this.add((ev.target as HTMLInputElement).files)}
            />
          </div>
          {allErrors.length ? (
            <div class="sami-field__error" id={errId} role="alert">
              <sami-icon name="alert-triangle" size={14}></sami-icon>
              <span>
                {allErrors.map(e => (
                  <span class="sami-upload__error">{e}</span>
                ))}
              </span>
            </div>
          ) : null}
          {this.files.length ? (
            <ul class="sami-upload__list" aria-label={t('filesSelected')}>
              {this.files.map((file, i) => (
                <li class="sami-upload__file">
                  <sami-icon class="sami-upload__file-icon" name="file" size={16}></sami-icon>
                  <span class="sami-upload__name" title={file.name}>
                    {file.name}
                  </span>
                  <span class="sami-upload__size">{this.formatSize(file.size)}</span>
                  <sami-button variant="ghost" size="sm" iconOnly icon="x" label={t('remove', { item: file.name })} onClick={() => this.remove(i)}></sami-button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Host>
    );
  }
}
