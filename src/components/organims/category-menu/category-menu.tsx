import { Component, Element, Event, EventEmitter, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { parseJson, uniqueId } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';
import { onOutsidePointer } from '../../../utils/position';
import { lockScroll, unlockScroll } from '../../../utils/scroll-lock';

export interface CategoryMenuLink {
  label: string;
  href?: string;
  /** Texto corto a la derecha («Nuevo», «-20 %»). */
  badge?: string;
}

export interface CategoryMenuGroup {
  /** Encabezado de la columna («Por marca», «Por uso»). */
  heading?: string;
  /** Columna (desde 1) donde va el grupo: varios grupos con la misma columna se apilan. Sin ella, uno por columna. */
  column?: number;
  links: CategoryMenuLink[];
}

export interface CategoryMenuItem {
  /** Identificador (por defecto, la etiqueta). */
  id?: string;
  label: string;
  icon?: string;
  /** Página de la categoría: «Ver todo» en el panel, o el destino si no tiene grupos. */
  href?: string;
  /** Frase bajo el título del panel. */
  description?: string;
  groups?: CategoryMenuGroup[];
}

export interface CategoryMenuSelect {
  category: string;
  label: string;
  href?: string;
}

/**
 * Menú de categorías para tiendas y catálogos: un botón abre un panel con la lista de
 * categorías a la izquierda y, a la derecha, los grupos de enlaces de la categoría
 * activa en columnas («Por marca», «Por resolución»…). La categoría cambia al pasar el
 * ratón, con el foco o con las flechas. En pantallas estrechas ocupa la pantalla y se
 * navega por niveles (lista → categoría → volver).
 *
 * Dentro de `sami-navbar` se usa con la propiedad `categories`.
 */
@Component({
  tag: 'sami-category-menu',
  styleUrl: 'category-menu.scss',
})
export class CategoryMenu {
  @Element() host: HTMLElement;

  /** Categorías (array o JSON). */
  @Prop() items: string | CategoryMenuItem[] = [];

  /** Texto del botón (por defecto «Categorías»). */
  @Prop() label?: string;

  /** Categoría activa (su `id`). Por defecto, la primera. */
  @Prop({ mutable: true, reflect: true }) value?: string;

  /** Panel abierto. */
  @Prop({ mutable: true, reflect: true }) open: boolean = false;

  /** Elemento al que se alinea el panel (selector; primero se busca entre los ancestros). Por defecto, la cabecera que lo contiene. */
  @Prop() anchor?: string;

  /** Columnas de grupos en el panel. */
  @Prop() columns: number = 4;

  /** Ancho (px) por debajo del cual el panel ocupa la pantalla y se navega por niveles. */
  @Prop() breakpoint: number = 1024;

  /** Estilo del botón. */
  @Prop({ reflect: true }) variant: 'primary' | 'secondary' | 'ghost' = 'primary';

  /** Se emite al abrir o cerrar; el detalle es el nuevo estado. */
  @Event() samiToggle: EventEmitter<boolean>;

  /** Se emite al elegir un enlace o una categoría sin grupos. Con `preventDefault()` no se navega. */
  @Event({ cancelable: true }) samiSelect: EventEmitter<CategoryMenuSelect>;

  @State() mobile = false;
  /** En móvil: se ve la categoría (true) o la lista (false). */
  @State() drill = false;
  @State() pos: { [k: string]: string } = {};

  private id = uniqueId('sami-catmenu');
  private trigger?: HTMLButtonElement;
  /** Quita el oyente de clic fuera (utils/position). */
  private offOutside?: () => void;
  private panel?: HTMLElement;
  private mq?: MediaQueryList;

  @Watch('open')
  onOpen(v: boolean) {
    if (v) {
      this.drill = false;
      this.place();
      window.addEventListener('resize', this.place);
      window.addEventListener('scroll', this.place, true);
      this.offOutside = onOutsidePointer(this.host, () => this.close(false));
      document.addEventListener('keydown', this.onDocKey);
      if (this.mobile) {
        lockScroll(this);
        requestAnimationFrame(() => this.focusCat(this.activeIndex()));
      }
    } else {
      this.cleanup();
    }
    this.samiToggle.emit(v);
  }

  connectedCallback() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      this.mq = window.matchMedia(`(max-width: ${this.breakpoint - 0.02}px)`);
      this.mobile = this.mq.matches;
      if (this.mq.addEventListener) this.mq.addEventListener('change', this.onMq);
      else if (this.mq.addListener) this.mq.addListener(this.onMq);
    }
  }

  componentDidLoad() {
    // Abierto desde el HTML (open): coloca el panel y escucha clics fuera
    if (this.open) requestAnimationFrame(() => this.open && this.onOpen(true));
  }

  disconnectedCallback() {
    if (this.mq) {
      if (this.mq.removeEventListener) this.mq.removeEventListener('change', this.onMq);
      else if (this.mq.removeListener) this.mq.removeListener(this.onMq);
    }
    this.cleanup();
  }

  private onMq = () => {
    this.mobile = !!(this.mq && this.mq.matches);
    if (this.open) this.place();
  };

  private cleanup() {
    window.removeEventListener('resize', this.place);
    window.removeEventListener('scroll', this.place, true);
    if (this.offOutside) this.offOutside();
    this.offOutside = undefined;
    document.removeEventListener('keydown', this.onDocKey);
    unlockScroll(this);
  }

  /** Abre el panel. */
  @Method()
  async show() {
    this.open = true;
  }

  /** Cierra el panel (el foco vuelve al botón si estaba dentro). */
  @Method()
  async hide() {
    this.close(false);
  }

  /** Abre o cierra el panel. */
  @Method()
  async toggle() {
    this.open = !this.open;
  }

  private close(focus: boolean) {
    const inside = this.panel && document.activeElement && this.panel.contains(document.activeElement);
    this.open = false;
    if ((focus || inside) && this.trigger) this.trigger.focus();
  }

  private list(): Array<CategoryMenuItem & { id: string }> {
    return parseJson<CategoryMenuItem[]>(this.items, []).map(c => Object.assign({}, c, { id: c.id || c.label }));
  }

  private activeIndex(): number {
    const l = this.list();
    const i = l.findIndex(c => c.id === this.value);
    return i < 0 ? 0 : i;
  }

  /** Escape cierra aunque el foco no esté en el panel (se abrió con el ratón). */
  private onDocKey = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape' || ev.defaultPrevented) return;
    ev.preventDefault();
    this.close(true);
  };

  /** Coloca el panel bajo la cabecera, con su mismo ancho. */
  private place = () => {
    if (this.mobile) {
      this.pos = {};
      return;
    }
    const tr = this.trigger ? this.trigger.getBoundingClientRect() : ({ bottom: 0, left: 8 } as DOMRect);
    let anchor: Element | null = null;
    if (this.anchor) {
      try {
        anchor = this.host.closest(this.anchor) || document.querySelector(this.anchor);
      } catch (e) {
        anchor = null;
      }
    }
    if (!anchor) anchor = this.host.closest('sami-navbar, sami-topbar, header');
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    let left: number;
    let width: number;
    let top: number;
    if (anchor) {
      const r = anchor.getBoundingClientRect();
      left = Math.max(8, r.left);
      width = Math.min(r.width, vw - left - 8);
      top = Math.max(tr.bottom, r.bottom) + 8;
    } else {
      left = Math.max(8, tr.left);
      width = Math.min(260 + this.columns * 220, vw - left - 8);
      top = tr.bottom + 8;
    }
    this.pos = { top: `${Math.round(top)}px`, left: `${Math.round(left)}px`, width: `${Math.round(width)}px`, maxHeight: `${Math.max(240, Math.round(vh - top - 16))}px` };
  };

  private activate(id: string) {
    if (this.value !== id) this.value = id;
  }

  private cats(): HTMLElement[] {
    return this.panel ? (Array.from(this.panel.querySelectorAll('.sami-catmenu__cat')) as HTMLElement[]) : [];
  }

  private focusCat(i: number) {
    const all = this.cats();
    if (!all.length) return;
    const el = all[(i + all.length) % all.length];
    el.focus();
  }

  private onTriggerKey = (ev: KeyboardEvent) => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      if (!this.open) this.open = true;
      requestAnimationFrame(() => this.focusCat(this.activeIndex()));
    }
  };

  private onRailKey(ev: KeyboardEvent, i: number, cat: CategoryMenuItem & { id: string }) {
    const n = this.list().length;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.focusCat((i + (ev.key === 'ArrowDown' ? 1 : -1) + n) % n);
    } else if (ev.key === 'Home' || ev.key === 'End') {
      ev.preventDefault();
      this.focusCat(ev.key === 'Home' ? 0 : n - 1);
    } else if ((ev.key === 'ArrowRight' || (this.mobile && ev.key === 'Enter')) && cat.groups && cat.groups.length) {
      ev.preventDefault();
      this.openCat(cat);
    }
  }

  /** Entra en la categoría: en móvil muestra su panel; el foco va a su primer enlace. */
  private openCat(cat: CategoryMenuItem & { id: string }) {
    this.activate(cat.id);
    if (this.mobile) this.drill = true;
    requestAnimationFrame(() => {
      const first = this.panel && (this.panel.querySelector('.sami-catmenu__detail a, .sami-catmenu__detail button') as HTMLElement);
      if (first) first.focus();
    });
  }

  private onPanelKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      this.close(true);
      return;
    }
    const t0 = ev.target as HTMLElement;
    if (ev.key === 'ArrowLeft' && t0.closest('.sami-catmenu__detail')) {
      ev.preventDefault();
      if (this.mobile) this.drill = false;
      requestAnimationFrame(() => this.focusCat(this.activeIndex()));
    }
  };

  private onFocusOut = (ev: FocusEvent) => {
    const next = ev.relatedTarget as Node | null;
    if (!this.mobile && next && !this.host.contains(next)) this.open = false;
  };

  private pick(ev: MouseEvent, cat: CategoryMenuItem & { id: string }, label: string, href?: string) {
    const e = this.samiSelect.emit({ category: cat.id, label, href });
    if (e.defaultPrevented || !href) ev.preventDefault();
    this.close(false);
  }

  /** Grupos repartidos en columnas (los que comparten `column` se apilan). */
  private columnsOf(groups: CategoryMenuGroup[]): CategoryMenuGroup[][] {
    const max = Math.max(1, Math.min(6, this.columns));
    const cols: CategoryMenuGroup[][] = [];
    // Los grupos sin `column` ocupan las columnas que no reservan los demás
    const taken = new Set(groups.filter(g => g.column).map(g => g.column - 1));
    let auto = 0;
    groups.forEach(g => {
      let c: number;
      if (g.column) c = g.column - 1;
      else {
        while (taken.has(auto)) auto++;
        c = auto++;
      }
      c = Math.min(max - 1, Math.max(0, c));
      while (cols.length <= c) cols.push([]);
      cols[c].push(g);
    });
    return cols.filter(c => c.length);
  }

  private renderDetail(cat: CategoryMenuItem & { id: string }) {
    const groups = cat.groups || [];
    const headId = this.id + '-h';
    return (
      <section class="sami-catmenu__detail" aria-labelledby={headId}>
        <header class="sami-catmenu__head">
          {this.mobile ? (
            <button type="button" class="sami-catmenu__back" onClick={() => ((this.drill = false), requestAnimationFrame(() => this.focusCat(this.activeIndex())))}>
              <sami-icon name="chevron-left" size={18}></sami-icon>
              <span>{t('categoryBack')}</span>
            </button>
          ) : null}
          <h2 class="sami-catmenu__title" id={headId}>
            {cat.icon ? <sami-icon name={cat.icon} size={22}></sami-icon> : null}
            <span>{cat.label}</span>
          </h2>
          {cat.href ? (
            <a class="sami-catmenu__all" href={safeUrl(cat.href)} onClick={ev => this.pick(ev, cat, cat.label, cat.href)}>
              {t('categoryViewAll')}
              <sami-icon name="arrow-right" size={14}></sami-icon>
            </a>
          ) : null}
          {!this.mobile ? (
            <button type="button" class="sami-catmenu__close" aria-label={t('close')} onClick={() => this.close(true)}>
              <sami-icon name="x" size={18}></sami-icon>
            </button>
          ) : null}
        </header>
        {cat.description ? <p class="sami-catmenu__desc">{cat.description}</p> : null}
        <div class="sami-catmenu__cols" style={{ '--sami-catmenu-cols': String(Math.max(1, Math.min(6, this.columns))) }}>
          {this.columnsOf(groups).map(col => (
            <div class="sami-catmenu__col">
              {col.map(g => (
                <div class="sami-catmenu__group">
                  {g.heading ? <p class="sami-catmenu__ghead">{g.heading}</p> : null}
                  <ul class="sami-catmenu__links">
                    {(g.links || []).map(l => (
                      <li>
                        {l.href ? (
                          <a class="sami-catmenu__link" href={safeUrl(l.href)} onClick={ev => this.pick(ev, cat, l.label, l.href)}>
                            <span>{l.label}</span>
                            {l.badge ? <span class="sami-catmenu__badge">{l.badge}</span> : null}
                          </a>
                        ) : (
                          <button type="button" class="sami-catmenu__link" onClick={ev => this.pick(ev, cat, l.label)}>
                            <span>{l.label}</span>
                            {l.badge ? <span class="sami-catmenu__badge">{l.badge}</span> : null}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    );
  }

  render() {
    const list = this.list();
    const active = list[this.activeIndex()];
    const label = this.label || t('categories');
    const showRail = !this.mobile || !this.drill;
    const showDetail = active && (!this.mobile || this.drill);
    return (
      <Host>
        <button
          type="button"
          class={{ 'sami-catmenu__trigger': true, [`sami-catmenu__trigger--${this.variant}`]: true }}
          aria-expanded={this.open ? 'true' : 'false'}
          aria-controls={this.id}
          ref={el => (this.trigger = el)}
          onClick={() => (this.open = !this.open)}
          onKeyDown={this.onTriggerKey}
        >
          <sami-icon name={this.open ? 'x' : 'menu'} size={18}></sami-icon>
          <span class="sami-catmenu__label">{label}</span>
        </button>
        {this.open ? <div class="sami-catmenu__backdrop" aria-hidden="true" onClick={() => this.close(false)}></div> : null}
        <div
          id={this.id}
          class={{ 'sami-catmenu__panel': true, 'is-mobile': this.mobile }}
          role="dialog"
          aria-label={t('categoryMenu')}
          hidden={!this.open}
          style={this.pos}
          ref={el => (this.panel = el)}
          onKeyDown={this.onPanelKey}
          onFocusout={this.onFocusOut}
        >
          {this.mobile ? (
            <div class="sami-catmenu__mhead">
              <span>{label}</span>
              <button type="button" class="sami-catmenu__close" aria-label={t('close')} onClick={() => this.close(true)}>
                <sami-icon name="x" size={18}></sami-icon>
              </button>
            </div>
          ) : null}
          {showRail ? (
            <nav class="sami-catmenu__rail" aria-label={label}>
              <ul>
                {list.map((c, i) => {
                  const has = !!(c.groups && c.groups.length);
                  const current = active && c.id === active.id;
                  const inner = [
                    c.icon ? <sami-icon name={c.icon} size={18}></sami-icon> : <span class="sami-catmenu__dot" aria-hidden="true"></span>,
                    <span class="sami-catmenu__catlabel">{c.label}</span>,
                    has ? <sami-icon class="sami-catmenu__chev" name="chevron-right" size={16}></sami-icon> : null,
                  ];
                  const common = {
                    class: { 'sami-catmenu__cat': true, 'is-active': !!current },
                    onMouseEnter: () => !this.mobile && this.activate(c.id),
                    onFocus: () => !this.mobile && this.activate(c.id),
                    onKeyDown: (ev: KeyboardEvent) => this.onRailKey(ev, i, c),
                  };
                  return (
                    <li>
                      {!has && c.href ? (
                        <a {...common} href={safeUrl(c.href)} onClick={(ev: MouseEvent) => this.pick(ev, c, c.label, c.href)}>
                          {inner}
                        </a>
                      ) : (
                        <button {...common} type="button" aria-expanded={this.mobile ? undefined : current ? 'true' : 'false'} onClick={() => (this.mobile ? this.openCat(c) : this.activate(c.id))}>
                          {inner}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}
          {showDetail ? this.renderDetail(active) : null}
        </div>
      </Host>
    );
  }
}
