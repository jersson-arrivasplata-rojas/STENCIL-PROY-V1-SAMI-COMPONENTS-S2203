import { Component, Element, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { formatValue, parseJson } from '../../../utils/format';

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

  /** Se eligió un nodo. */
  @Event() samiSelect: EventEmitter<TreeItem>;

  /** Se abrió o cerró un nodo. */
  @Event() samiToggle: EventEmitter<{ id: string; expanded: boolean }>;

  /** Nodo con el foco (roving tabindex). */
  @State() focused: string = '';

  private typeahead = '';
  private typeTimer?: any;
  private pendingFocus = false;

  private tree(): TreeItem[] {
    return parseJson<TreeItem[]>(this.items, []);
  }

  private open(): string[] {
    const v = parseJson<string[] | string>(this.expanded, []);
    return Array.isArray(v) ? v : [v];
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
    const cur = this.open();
    const has = cur.indexOf(id) >= 0;
    if (has === on) return;
    this.expanded = on ? cur.concat(id) : cur.filter(x => x !== id);
    this.samiToggle.emit({ id, expanded: on });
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
    const hasKids = !!(row.item.children && row.item.children.length);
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
      case 'Enter':
      case ' ':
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

  private renderLevel(list: TreeItem[], level: number, tabId: string, open: string[]) {
    return list.map((item, i) => {
      const kids = item.children && item.children.length ? item.children : null;
      const isOpen = !!kids && open.indexOf(item.id) >= 0;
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
          aria-expanded={kids ? (isOpen ? 'true' : 'false') : undefined}
          aria-selected={isSel ? 'true' : 'false'}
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
            {kids ? (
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
            {icon ? <sami-icon class="sami-tree__icon" name={icon} size={16}></sami-icon> : null}
            <span class="sami-tree__label">{item.label}</span>
            {item.meta ? <span class="sami-tree__meta">{item.meta}</span> : null}
            {item.badge !== undefined ? <span class="sami-tree__badge">{formatValue(item.badge, 'compact')}</span> : null}
          </div>
          {isOpen ? (
            <ul class={{ 'sami-tree__group': true, 'has-guides': this.guides }} role="group" style={{ '--sami-tree-level': String(level) }}>
              {this.renderLevel(kids, level + 1, tabId, open)}
            </ul>
          ) : null}
        </li>
      );
    });
  }

  render() {
    const rows = this.visible();
    const tabId = this.currentFocus(rows);
    return (
      <Host>
        <ul class="sami-tree" role="tree" aria-label={this.label} onKeyDown={this.onKey}>
          {this.renderLevel(this.tree(), 1, tabId, this.open())}
        </ul>
      </Host>
    );
  }
}

function cssEscape(v: string): string {
  return (window as any).CSS && (window as any).CSS.escape ? (window as any).CSS.escape(v) : v.replace(/["\\]/g, '\\$&');
}
