import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { safeUrl } from '../../../utils/sanitize';

export interface ListGroupItem {
  id: string;
  label: string;
  /** Segunda línea. */
  description?: string;
  /** Dato a la derecha (fecha, importe, contador). */
  meta?: string;
  icon?: string;
  /** Nombre para un avatar con iniciales (o `avatarSrc`). */
  avatar?: string;
  avatarSrc?: string;
  /** Texto de una insignia a la derecha. */
  badge?: string;
  badgeTone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  /** Enlace (modo `action`). */
  href?: string;
  disabled?: boolean;
}

/**
 * Lista de elementos con el mismo formato: ajustes, bandejas, selección de
 * opciones con descripción. Cuatro modos:
 *
 * - `static`: solo lectura.
 * - `action`: cada fila es un botón o enlace; `value` marca la actual.
 * - `single` / `multiple`: radios o casillas nativos dentro de un `fieldset`.
 */
@Component({
  tag: 'sami-list-group',
  styleUrl: 'list-group.scss',
})
export class ListGroup {
  /** Elementos: array o JSON. */
  @Prop() items: string | ListGroupItem[] = [];

  /** Comportamiento de las filas. */
  @Prop() mode: 'static' | 'action' | 'single' | 'multiple' = 'static';

  /** Elegido: id (`action`, `single`) o lista de ids (`multiple`, array o JSON). */
  @Prop({ mutable: true }) value?: string | string[];

  /** Nombre accesible (leyenda en los modos de elección). */
  @Prop() label?: string;

  /** Muestra la leyenda en pantalla (modos de elección). */
  @Prop() showLabel: boolean = false;

  /** Sin borde exterior ni esquinas: para meter dentro de una tarjeta o panel. */
  @Prop() flush: boolean = false;

  /** Numera las filas (lista ordenada). */
  @Prop() numbered: boolean = false;

  /** Filas más bajas. */
  @Prop() dense: boolean = false;

  /** Nombre del grupo de radios/casillas en formularios. */
  @Prop() name?: string;

  /** Fila pulsada en modo `action`; detalle: el elemento. */
  @Event() samiSelect: EventEmitter<ListGroupItem>;

  /** Cambio de selección en `single`/`multiple`; detalle: id o lista de ids. */
  @Event() samiChange: EventEmitter<string | string[]>;

  private gid = uniqueId('sami-lg');

  private selected(): string[] {
    if (this.value === undefined || this.value === null || this.value === '') return [];
    if (Array.isArray(this.value)) return this.value;
    const v = String(this.value);
    return v.trim().charAt(0) === '[' ? parseJson<string[]>(v, []) : [v];
  }

  private body(it: ListGroupItem) {
    return [
      it.avatar || it.avatarSrc ? <sami-avatar class="sami-lg__lead" name={it.avatar || it.label} src={it.avatarSrc} size={this.dense ? 28 : 36} decorative></sami-avatar> : it.icon ? <span class="sami-lg__icon" aria-hidden="true"><sami-icon name={it.icon} size={16}></sami-icon></span> : null,
      <span class="sami-lg__text">
        <span class="sami-lg__label">{it.label}</span>
        {it.description ? <span class="sami-lg__desc">{it.description}</span> : null}
      </span>,
      it.meta ? <span class="sami-lg__meta">{it.meta}</span> : null,
      it.badge ? (
        <sami-badge class="sami-lg__badge" tone={it.badgeTone || 'neutral'} size="sm">
          {it.badge}
        </sami-badge>
      ) : null,
    ];
  }

  private toggle(id: string, checked: boolean) {
    if (this.mode === 'single') {
      this.value = id;
      this.samiChange.emit(id);
      return;
    }
    const cur = this.selected().filter(x => x !== id);
    const next = checked ? cur.concat(id) : cur;
    this.value = next;
    this.samiChange.emit(next);
  }

  render() {
    const items = parseJson<ListGroupItem[]>(this.items, []);
    const sel = this.selected();
    const choice = this.mode === 'single' || this.mode === 'multiple';
    const cls = { 'sami-lg': true, 'sami-lg--flush': this.flush, 'sami-lg--dense': this.dense, 'sami-lg--numbered': this.numbered, [`sami-lg--${this.mode}`]: true };
    const ListTag = this.numbered ? 'ol' : 'ul';

    if (choice) {
      const type = this.mode === 'single' ? 'radio' : 'checkbox';
      return (
        <Host>
          <fieldset class="sami-lg__fieldset">
            {this.label ? <legend class={this.showLabel ? 'sami-lg__legend' : 'sami-visually-hidden'}>{this.label}</legend> : null}
            <ListTag class={cls}>
              {items.map(it => {
                const id = `${this.gid}-${it.id}`;
                const on = sel.indexOf(it.id) >= 0;
                return (
                  <li class={{ 'sami-lg__item': true, 'is-selected': on, 'is-disabled': !!it.disabled }}>
                    <label class="sami-lg__row" htmlFor={id}>
                      <input
                        class="sami-lg__input"
                        id={id}
                        type={type}
                        name={this.name || this.gid}
                        value={it.id}
                        checked={on}
                        disabled={it.disabled}
                        onChange={(ev: Event) => this.toggle(it.id, (ev.target as HTMLInputElement).checked)}
                      />
                      {this.body(it)}
                    </label>
                  </li>
                );
              })}
            </ListTag>
          </fieldset>
        </Host>
      );
    }

    return (
      <Host>
        <ListTag class={cls} aria-label={this.label}>
          {items.map(it => {
            const current = this.mode === 'action' && sel.indexOf(it.id) >= 0;
            const liCls = { 'sami-lg__item': true, 'is-selected': current, 'is-disabled': !!it.disabled };
            if (this.mode !== 'action') {
              return (
                <li class={liCls}>
                  <div class="sami-lg__row">{this.body(it)}</div>
                </li>
              );
            }
            const onClick = (ev: MouseEvent) => {
              if (it.disabled) {
                ev.preventDefault();
                return;
              }
              this.value = it.id;
              this.samiSelect.emit(it);
            };
            return (
              <li class={liCls}>
                {it.href && !it.disabled ? (
                  <a class="sami-lg__row" href={safeUrl(it.href)} aria-current={current ? 'page' : undefined} onClick={onClick}>
                    {this.body(it)}
                  </a>
                ) : (
                  <button type="button" class="sami-lg__row" aria-current={current ? 'true' : undefined} disabled={it.disabled} onClick={onClick}>
                    {this.body(it)}
                    <sami-icon class="sami-lg__chev" name="chevron-right" size={16}></sami-icon>
                  </button>
                )}
              </li>
            );
          })}
        </ListTag>
      </Host>
    );
  }
}
