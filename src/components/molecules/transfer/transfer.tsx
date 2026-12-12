import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface TransferOption {
  value: string;
  label: string;
  /** Segunda línea (correo, código, descripción corta). */
  description?: string;
  disabled?: boolean;
}

type Side = 'source' | 'target';

const fold = (s: string) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/**
 * Lista de transferencia: dos listas y flechas para pasar elementos de una a otra
 * (permisos de un rol, miembros de un equipo, columnas visibles de un informe).
 *
 * Se marcan casillas y se pulsa la flecha; doble clic pasa un elemento suelto.
 * Cada lista tiene «seleccionar todo», contador y filtro sin acentos. El valor
 * es la lista de la derecha, en el orden en que se añadió.
 */
@Component({
  tag: 'sami-transfer',
  styleUrl: 'transfer.scss',
})
export class Transfer {
  /** Nombre del campo (título visible encima de las dos listas). */
  @Prop() label?: string;

  /** Opciones: array o JSON `[{ "value": "a", "label": "A", "description": "…" }]`, o textos sueltos. */
  @Prop() options: string | Array<TransferOption | string> = [];

  /** Valores de la lista de la derecha: array o JSON. */
  @Prop({ mutable: true }) value: string | string[] = [];

  /** Título de la lista de la izquierda. Por defecto «Disponibles». */
  @Prop() sourceLabel?: string;

  /** Título de la lista de la derecha. Por defecto «Elegidos». */
  @Prop() targetLabel?: string;

  /** Muestra un filtro encima de cada lista. */
  @Prop() filterable: boolean = true;

  /** Altura de cada lista (CSS). */
  @Prop() height: string = '280px';

  /** Texto de ayuda bajo las listas. */
  @Prop() hint?: string;

  /** Mensaje de error (también marca el campo como inválido). */
  @Prop() error?: string;

  /** Desactiva todo el campo. */
  @Prop() disabled: boolean = false;

  /** Nombre para formularios nativos: añade un campo oculto por valor elegido. */
  @Prop() name?: string;

  /** Se emite al pasar elementos: la lista de la derecha completa. */
  @Event() samiChange: EventEmitter<string[]>;

  @State() checked: { source: string[]; target: string[] } = { source: [], target: [] };
  @State() query: { source: string; target: string } = { source: '', target: '' };
  @State() announce = '';

  private id = uniqueId('sami-transfer');

  private opts(): TransferOption[] {
    return parseJson<Array<TransferOption | string>>(this.options, []).map(o => (typeof o === 'string' ? { value: o, label: o } : { ...o, value: String(o.value) }));
  }

  private chosen(): string[] {
    const v = parseJson<string[] | string>(this.value, []);
    return Array.isArray(v) ? v.map(String) : v ? [String(v)] : [];
  }

  private lists() {
    const all = this.opts();
    const byValue = new Map(all.map(o => [o.value, o]));
    const chosen = this.chosen().filter(v => byValue.has(v));
    const set = new Set(chosen);
    return {
      source: all.filter(o => !set.has(o.value)),
      target: chosen.map(v => byValue.get(v) as TransferOption),
    };
  }

  private title(side: Side) {
    return side === 'source' ? this.sourceLabel || t('trSource') : this.targetLabel || t('trTarget');
  }

  private visible(items: TransferOption[], side: Side) {
    const q = fold(this.query[side]).trim();
    return q ? items.filter(o => fold(`${o.label} ${o.description || ''}`).indexOf(q) >= 0) : items;
  }

  private setChecked(side: Side, values: string[]) {
    this.checked = { ...this.checked, [side]: values };
  }

  private toggle(side: Side, value: string, on: boolean) {
    const cur = this.checked[side].filter(v => v !== value);
    this.setChecked(side, on ? cur.concat(value) : cur);
  }

  private move(from: Side, values: string[]) {
    if (!values.length || this.disabled) return;
    const chosen = this.chosen();
    const next = from === 'source' ? chosen.concat(values.filter(v => chosen.indexOf(v) < 0)) : chosen.filter(v => values.indexOf(v) < 0);
    this.value = next;
    this.checked = { ...this.checked, [from]: this.checked[from].filter(v => values.indexOf(v) < 0) };
    const to = from === 'source' ? 'target' : 'source';
    this.announce = t('trMoved', { n: values.length, list: this.title(to) });
    this.samiChange.emit(next.slice());
  }

  private pane(side: Side, items: TransferOption[]) {
    const vis = this.visible(items, side);
    const enabled = vis.filter(o => !o.disabled);
    const checked = this.checked[side].filter(v => items.some(o => o.value === v));
    const allOn = enabled.length > 0 && enabled.every(o => checked.indexOf(o.value) >= 0);
    const someOn = !allOn && enabled.some(o => checked.indexOf(o.value) >= 0);
    const title = this.title(side);
    const titleId = `${this.id}-${side}`;
    return (
      <section class={`sami-transfer__pane sami-transfer__pane--${side}`} aria-labelledby={titleId}>
        <header class="sami-transfer__head">
          <input
            type="checkbox"
            class="sami-transfer__check"
            aria-label={t('trSelectAll', { list: title })}
            checked={allOn}
            indeterminate={someOn}
            disabled={this.disabled || !enabled.length}
            onChange={(ev: Event) => {
              const on = (ev.target as HTMLInputElement).checked;
              const vals = enabled.map(o => o.value);
              this.setChecked(side, on ? Array.from(new Set(checked.concat(vals))) : checked.filter(v => vals.indexOf(v) < 0));
            }}
          />
          <span class="sami-transfer__title" id={titleId}>
            {title}
          </span>
          <span class="sami-transfer__count" aria-label={t('trCount', { n: checked.length, total: items.length })}>
            {checked.length ? `${checked.length}/${items.length}` : items.length}
          </span>
        </header>
        {this.filterable ? (
          <div class="sami-transfer__filter">
            <sami-icon name="search" size={14}></sami-icon>
            <input
              type="search"
              class="sami-transfer__search"
              placeholder={t('trFilter')}
              aria-label={t('trFilterList', { list: title })}
              value={this.query[side]}
              disabled={this.disabled}
              onInput={(ev: Event) => (this.query = { ...this.query, [side]: (ev.target as HTMLInputElement).value })}
            />
          </div>
        ) : null}
        <ul class="sami-transfer__list" style={{ height: this.height }} aria-labelledby={titleId}>
          {vis.length ? (
            vis.map(o => {
              const on = checked.indexOf(o.value) >= 0;
              return (
                <li key={o.value}>
                  <label
                    class={{ 'sami-transfer__item': true, 'is-checked': on, 'is-disabled': !!o.disabled || this.disabled }}
                    onDblClick={() => !o.disabled && this.move(side, [o.value])}
                  >
                    <input type="checkbox" class="sami-transfer__check" checked={on} disabled={!!o.disabled || this.disabled} onChange={(ev: Event) => this.toggle(side, o.value, (ev.target as HTMLInputElement).checked)} />
                    <span class="sami-transfer__text">
                      <span class="sami-transfer__label">{o.label}</span>
                      {o.description ? <span class="sami-transfer__desc">{o.description}</span> : null}
                    </span>
                  </label>
                </li>
              );
            })
          ) : (
            <li class="sami-transfer__empty">{this.query[side].trim() ? t('noResults') : side === 'target' ? t('trEmptyTarget') : t('trEmptySource')}</li>
          )}
        </ul>
      </section>
    );
  }

  render() {
    const { source, target } = this.lists();
    const toRight = this.checked.source.filter(v => source.some(o => o.value === v));
    const toLeft = this.checked.target.filter(v => target.some(o => o.value === v));
    const labelId = `${this.id}-label`;
    const hintId = `${this.id}-hint`;
    const msg = this.error || this.hint;
    return (
      <Host>
        <div
          class={{ 'sami-transfer': true, 'is-invalid': !!this.error, 'is-disabled': this.disabled }}
          role="group"
          aria-labelledby={this.label ? labelId : undefined}
          aria-describedby={msg ? hintId : undefined}
        >
          {this.label ? (
            <span class="sami-field__label sami-transfer__label-main" id={labelId}>
              {this.label}
            </span>
          ) : null}
          <div class="sami-transfer__grid">
            {this.pane('source', source)}
            <div class="sami-transfer__actions">
              <sami-button
                size="sm"
                variant={toRight.length ? 'primary' : 'secondary'}
                icon="chevron-right"
                icon-only
                label={t('trMoveTo', { n: toRight.length, list: this.title('target') })}
                disabled={this.disabled || !toRight.length}
                onClick={() => this.move('source', toRight)}
              ></sami-button>
              <sami-button
                size="sm"
                variant={toLeft.length ? 'primary' : 'secondary'}
                icon="chevron-left"
                icon-only
                label={t('trMoveTo', { n: toLeft.length, list: this.title('source') })}
                disabled={this.disabled || !toLeft.length}
                onClick={() => this.move('target', toLeft)}
              ></sami-button>
            </div>
            {this.pane('target', target)}
          </div>
          {msg ? (
            <p class={this.error ? 'sami-field__error' : 'sami-field__hint'} id={hintId}>
              {msg}
            </p>
          ) : null}
          <div class="sami-visually-hidden" aria-live="polite">
            {this.announce}
          </div>
          {this.name ? target.map(o => <input type="hidden" name={this.name} value={o.value} />) : null}
        </div>
      </Host>
    );
  }
}
