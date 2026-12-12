import { Component, Element, Event, EventEmitter, h, Host, Prop, State, Watch } from '@stencil/core';
import { formatValue, parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';

export interface TreeItem {
  id: string;
  label: string;
  icon?: string;
  /** Texto secundario a la derecha (tamaño, fecha…). */
  meta?: string;
  /** Contador. */
  badge?: number;
  disabled?: boolean;
  children?: TreeItem[];
  /** Tiene hijos que se cargan al abrirlo (`samiLoad`): asigna después `children`. */
  lazy?: boolean;
}

interface Row {
  item: TreeItem;
  level: number;
  parent: string | null;
  setsize: number;
  posinset: number;
}

/**
 * Árbol navegable (carpetas, categorías, organigrama). Patrón treeview de ARIA:
 * ↑↓ recorren, → abre o entra, ← cierra o sube al padre, Inicio/Fin,
 * Intro/Espacio eligen, * abre los hermanos, y teclear salta por la inicial.
 *
 * - `checkable`: casillas con estado mixto en los padres (Espacio marca).
 *   `checked` lista las hojas marcadas.
 * - `filterable`: buscador que deja los nodos que coinciden y sus padres.
 * - Nodos `lazy`: al abrirlos se emite `samiLoad`; la app asigna sus hijos.
 */
@Component({
  tag: 'sami-tree',
  styleUrl: 'tree.scss',
})
export class Tree {
  @Element() host: HTMLElement;

  /** Nodos: array o JSON `[{ "id": "a", "label": "A", "children": [...] }]`. */
  @Prop() items: string | TreeItem[] = [];

  /** Ids de los nodos abiertos. */
  @Prop({ mutable: true }) expanded: string | string[] = [];

  /** Id del nodo elegido. */
  @Prop({ mutable: true, reflect: true }) selected: string = '';

  /** Nombre accesible del árbol. */
  @Prop() label?: string;

  /** `files`: iconos de carpeta y archivo cuando el nodo no trae icono. */
  @Prop() variant: 'default' | 'files' = 'default';

  /** Líneas guía de cada nivel. */
  @Prop() guides: boolean = true;

  /** Casillas de verificación (selección múltiple con estado mixto). */
  @Prop() checkable: boolean = false;

  /** Ids de las hojas marcadas (`checkable`): array o JSON. */
  @Prop({ mutable: true }) checked: string | string[] = [];

  /** Buscador sobre el árbol. */
  @Prop() filterable: boolean = false;

  /** Texto del buscador. */
  @Prop() filterPlaceholder?: string;

  /** Se eligió un nodo. */
  @Event() samiSelect: EventEmitter<TreeItem>;

  /** Se abrió o cerró un nodo. */
  @Event() samiToggle: EventEmitter<{ id: string; expanded: boolean }>;

  /** Cambió la selección por casillas; detalle: ids de las hojas marcadas. */
  @Event() samiCheck: EventEmitter<string[]>;

  /** Se abrió un nodo `lazy` sin hijos: cárgalos y asígnalos en `items`. */
  @Event() samiLoad: EventEmitter<TreeItem>;

  @State() query = '';
  @State() loading: string[] = [];

  /** Nodo con el foco (roving tabindex). */
  @State() focused: string = '';

  private uid = uniqueId('sami-tree');
  private typeahead = '';
  private typeTimer?: any;
  private pendingFocus = false;

  @Watch('items')
  onItems() {
    // Los nodos que ya recibieron hijos dejan de estar «cargando»
    const all = this.flat(parseJson<TreeItem[]>(this.items, []));
    this.loading = this.loading.filter(id => {
      const n = all.find(x => x.id === id);
      return n && !(n.children && n.children.length) && n.lazy;
    });
  }

  private flat(list: TreeItem[], out: TreeItem[] = []): TreeItem[] {
    list.forEach(i => {
      out.push(i);
      if (i.children) this.flat(i.children, out);
    });
    return out;
  }

  private fold(s: string): string {
    return (s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  /** Árbol visible: completo o podado por el buscador (coincidencias + sus padres). */
  private tree(): TreeItem[] {
    const all = parseJson<TreeItem[]>(this.items, []);
    const q = this.fold(this.query.trim());
    if (!q) return all;
    const prune = (list: TreeItem[]): TreeItem[] =>
      list
        .map(it => {
          const kids = it.children ? prune(it.children) : [];
          if (this.fold(it.label).indexOf(q) >= 0) return it;
          return kids.length ? { ...it, children: kids } : null;
        })
        .filter(Boolean) as TreeItem[];
    return prune(all);
  }

  private open(): string[] {
    const v = parseJson<string[] | string>(this.expanded, []);
    const base = Array.isArray(v) ? v : [v];
    // Con búsqueda se abren los padres de las coincidencias
    if (!this.query.trim()) return base;
    return base.concat(this.flat(this.tree()).filter(i => i.children && i.children.length).map(i => i.id));
  }

  private hasKids(item: TreeItem): boolean {
    return !!(item.children && item.children.length) || (!!item.lazy && !(item.children && item.children.length));
  }

  /* ---------- casillas ---------- */

  private checkedList(): string[] {
    const v = parseJson<string[] | string>(this.checked, []);
    return Array.isArray(v) ? v : [v];
  }

  private leaves(item: TreeItem): string[] {
    if (!item.children || !item.children.length) return item.disabled ? [] : [item.id];
    return item.children.reduce((acc, c) => acc.concat(this.leaves(c)), [] as string[]);
  }

  private checkState(item: TreeItem, checked: string[]): 'true' | 'false' | 'mixed' {
    const l = this.leaves(item);
    if (!l.length) return checked.indexOf(item.id) >= 0 ? 'true' : 'false';
    const n = l.filter(id => checked.indexOf(id) >= 0).length;
    return n === 0 ? 'false' : n === l.length ? 'true' : 'mixed';
  }

  private toggleCheck(item: TreeItem) {
    if (item.disabled || !this.checkable) return;
    // Se trabaja sobre el árbol completo, no sobre el filtrado
    const full = this.flat(parseJson<TreeItem[]>(this.items, [])).find(i => i.id === item.id) || item;
    const cur = this.checkedList();
    const st = this.checkState(full, cur);
    const ids = this.leaves(full);
    const next = st === 'true' ? cur.filter(id => ids.indexOf(id) < 0) : cur.concat(ids.filter(id => cur.indexOf(id) < 0));
    this.checked = next;
    this.samiCheck.emit(next);
  }

  /** Nodos visibles en orden (los hijos solo si su padre está abierto). */
  private visible(): Row[] {
    const open = this.open();
    const out: Row[] = [];
    const walk = (list: TreeItem[], level: number, parent: string | null) => {
      list.forEach((item, i) => {
        out.push({ item, level, parent, setsize: list.length, posinset: i + 1 });
        if (item.children && item.children.length && open.indexOf(item.id) >= 0) walk(item.children, level + 1, item.id);
      });
    };
    walk(this.tree(), 1, null);
    return out;
  }

  private setExpanded(id: string, on: boolean) {
    const v = parseJson<string[] | string>(this.expanded, []);
    const cur = Array.isArray(v) ? v : [v];
    const has = this.open().indexOf(id) >= 0;
    if (has === on) return;
    this.expanded = on ? cur.concat(id) : cur.filter(x => x !== id);
    this.samiToggle.emit({ id, expanded: on });
    if (on) {
      const node = this.flat(parseJson<TreeItem[]>(this.items, [])).find(i => i.id === id);
      if (node && node.lazy && !(node.children && node.children.length) && this.loading.indexOf(id) < 0) {
        this.loading = this.loading.concat(id);
        this.samiLoad.emit(node);
      }
    }
  }

  private select(item: TreeItem) {
    if (item.disabled) return;
    this.selected = item.id;
    this.samiSelect.emit(item);
  }

  private focusNode(id: string) {
    this.focused = id;
    this.pendingFocus = true;
  }

  componentDidRender() {
    if (!this.pendingFocus) return;
    this.pendingFocus = false;
    const el = this.host.querySelector(`[data-id="${cssEscape(this.focused)}"]`) as HTMLElement | null;
    el && el.focus();
  }

  private onKey = (ev: KeyboardEvent) => {
    const rows = this.visible();
    const idx = rows.findIndex(r => r.item.id === this.currentFocus(rows));
    if (idx < 0) return;
    const row = rows[idx];
    const hasKids = this.hasKids(row.item);
    const isOpen = this.open().indexOf(row.item.id) >= 0;
    const go = (i: number) => {
      ev.preventDefault();
      const r = rows[Math.max(0, Math.min(rows.length - 1, i))];
      if (r) this.focusNode(r.item.id);
    };
    switch (ev.key) {
      case 'ArrowDown':
        go(idx + 1);
        break;
      case 'ArrowUp':
        go(idx - 1);
        break;
      case 'Home':
        go(0);
        break;
      case 'End':
        go(rows.length - 1);
        break;
      case 'ArrowRight':
        ev.preventDefault();
        if (hasKids && !isOpen) this.setExpanded(row.item.id, true);
        else if (hasKids && isOpen) go(idx + 1);
        break;
      case 'ArrowLeft':
        ev.preventDefault();
        if (hasKids && isOpen) this.setExpanded(row.item.id, false);
        else if (row.parent) this.focusNode(row.parent);
        break;
      case ' ':
        ev.preventDefault();
        if (this.checkable) this.toggleCheck(row.item);
        else this.select(row.item);
        break;
      case 'Enter':
        ev.preventDefault();
        this.select(row.item);
        break;
      case '*': {
        ev.preventDefault();
        const siblings = rows.filter(r => r.parent === row.parent && r.item.children && r.item.children.length).map(r => r.item.id);
        const cur = this.open();
        const add = siblings.filter(id => cur.indexOf(id) < 0);
        if (add.length) {
          this.expanded = cur.concat(add);
          add.forEach(id => this.samiToggle.emit({ id, expanded: true }));
        }
        break;
      }
      default:
        if (ev.key.length === 1 && /\S/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          clearTimeout(this.typeTimer);
          this.typeahead += ev.key.toLowerCase();
          this.typeTimer = setTimeout(() => (this.typeahead = ''), 600);
          const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
          const q = fold(this.typeahead);
          // Busca después del actual y luego desde el principio
          const order = rows.slice(idx + (this.typeahead.length === 1 ? 1 : 0)).concat(rows.slice(0, idx));
          const hit = order.find(r => fold(r.item.label).indexOf(q) === 0);
          if (hit) {
            ev.preventDefault();
            this.focusNode(hit.item.id);
          }
        }
    }
  };

  /** Nodo que lleva el tabindex: el enfocado, el elegido o el primero. */
  private currentFocus(rows: Row[]): string {
    const ids = rows.map(r => r.item.id);
    if (this.focused && ids.indexOf(this.focused) >= 0) return this.focused;
    if (this.selected && ids.indexOf(this.selected) >= 0) return this.selected;
    return ids[0] || '';
  }

  private icon(item: TreeItem, isOpen: boolean): string | null {
    if (item.icon) return item.icon;
    if (this.variant !== 'files') return null;
    return item.children ? (isOpen ? 'folder-open' : 'folder') : 'file';
  }

  /** Resalta la coincidencia del buscador. */
  private labelText(label: string) {
    const q = this.fold(this.query.trim());
    if (!q) return label;
    const i = this.fold(label).indexOf(q);
    if (i < 0) return label;
    return [label.slice(0, i), <mark class="sami-tree__hit">{label.slice(i, i + q.length)}</mark>, label.slice(i + q.length)];
  }

  private renderLevel(list: TreeItem[], level: number, tabId: string, open: string[], checked: string[]) {
    return list.map((item, i) => {
      const kids = item.children && item.children.length ? item.children : null;
      const expandable = this.hasKids(item);
      const isOpen = expandable && open.indexOf(item.id) >= 0;
      const isLoading = this.loading.indexOf(item.id) >= 0;
      const cs = this.checkable ? this.checkState(item, checked) : undefined;
      const isSel = item.id === this.selected;
      const icon = this.icon(item, isOpen);
      return (
        <li
          class={{ 'sami-tree__item': true, 'is-selected': isSel, 'is-disabled': !!item.disabled }}
          role="treeitem"
          data-id={item.id}
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={i + 1}
          aria-expanded={expandable ? (isOpen ? 'true' : 'false') : undefined}
          aria-selected={this.checkable ? undefined : isSel ? 'true' : 'false'}
          aria-checked={cs}
          aria-busy={isLoading ? 'true' : undefined}
          aria-disabled={item.disabled ? 'true' : undefined}
          tabindex={item.id === tabId ? 0 : -1}
          onFocus={(ev: FocusEvent) => {
            if (ev.target === ev.currentTarget) this.focused = item.id;
          }}
        >
          <div
            class="sami-tree__row"
            style={{ '--sami-tree-level': String(level - 1) }}
            onClick={() => {
              this.focusNode(item.id);
              this.select(item);
            }}
          >
            {expandable ? (
              <span
                class="sami-tree__toggle"
                aria-hidden="true"
                onClick={(ev: MouseEvent) => {
                  ev.stopPropagation();
                  this.focusNode(item.id);
                  this.setExpanded(item.id, !isOpen);
                }}
              >
                <sami-icon name="chevron-right" size={14}></sami-icon>
              </span>
            ) : (
              <span class="sami-tree__toggle sami-tree__toggle--leaf" aria-hidden="true"></span>
            )}
            {this.checkable ? (
              <span
                class={{ 'sami-tree__check': true, [`is-${cs}`]: true }}
                aria-hidden="true"
                onClick={(ev: MouseEvent) => {
                  ev.stopPropagation();
                  this.focusNode(item.id);
                  this.toggleCheck(item);
                }}
              >
                {cs === 'true' ? <sami-icon name="check" size={12} strokeWidth={3}></sami-icon> : cs === 'mixed' ? <sami-icon name="minus" size={12} strokeWidth={3}></sami-icon> : null}
              </span>
            ) : null}
            {icon ? <sami-icon class="sami-tree__icon" name={icon} size={16}></sami-icon> : null}
            <span class="sami-tree__label">{this.labelText(item.label)}</span>
            {item.meta ? <span class="sami-tree__meta">{item.meta}</span> : null}
            {item.badge !== undefined ? <span class="sami-tree__badge">{formatValue(item.badge, 'compact')}</span> : null}
          </div>
          {isOpen && kids ? (
            <ul class={{ 'sami-tree__group': true, 'has-guides': this.guides }} role="group" style={{ '--sami-tree-level': String(level) }}>
              {this.renderLevel(kids, level + 1, tabId, open, checked)}
            </ul>
          ) : null}
          {isOpen && !kids && isLoading ? (
            <ul class={{ 'sami-tree__group': true, 'has-guides': this.guides }} role="group" style={{ '--sami-tree-level': String(level) }}>
              <li class="sami-tree__loading" role="none" style={{ '--sami-tree-level': String(level) }}>
                <sami-spinner size="sm" tone="muted" label={t('treeLoading')} showLabel></sami-spinner>
              </li>
            </ul>
          ) : null}
        </li>
      );
    });
  }

  render() {
    const rows = this.visible();
    const tabId = this.currentFocus(rows);
    const list = this.tree();
    const searching = !!this.query.trim();
    return (
      <Host>
        {this.filterable ? (
          <div class="sami-tree__search">
            <div class="sami-field__control sami-field__control--sm">
              <sami-icon class="sami-field__icon" name="search" size={14}></sami-icon>
              <input
                class="sami-field__input sami-field__input--icon"
                type="search"
                value={this.query}
                placeholder={this.filterPlaceholder || t('searchPlaceholder')}
                aria-label={`${t('search')}${this.label ? `: ${this.label}` : ''}`}
                aria-controls={`${this.uid}-tree`}
                onInput={(ev: Event) => (this.query = (ev.target as HTMLInputElement).value)}
                onKeyDown={(ev: KeyboardEvent) => {
                  if (ev.key === 'ArrowDown' && rows.length) {
                    ev.preventDefault();
                    this.focusNode(rows[0].item.id);
                  } else if (ev.key === 'Escape' && this.query) {
                    ev.preventDefault();
                    this.query = '';
                  }
                }}
              />
            </div>
            <p class="sami-visually-hidden" role="status">
              {searching ? (list.length ? t('nResults', { n: this.flat(list).length }) : t('noResults')) : ''}
            </p>
          </div>
        ) : null}
        {searching && !list.length ? <p class="sami-tree__empty">{t('noResultsFor', { q: this.query.trim() })}</p> : null}
        <ul class="sami-tree" id={`${this.uid}-tree`} role="tree" aria-label={this.label} aria-multiselectable={this.checkable ? 'true' : undefined} onKeyDown={this.onKey}>
          {this.renderLevel(list, 1, tabId, this.open(), this.checkedList())}
        </ul>
      </Host>
    );
  }
}

function cssEscape(v: string): string {
  return (window as any).CSS && (window as any).CSS.escape ? (window as any).CSS.escape(v) : v.replace(/["\\]/g, '\\$&');
}
