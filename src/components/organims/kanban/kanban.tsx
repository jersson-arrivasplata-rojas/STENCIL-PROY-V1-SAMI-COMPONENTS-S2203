import { Component, Element, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { resolveTone } from '../../../utils/status';
import { formatValue, parseJson, uniqueId, ValueFormat } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { beginPointerDrag } from '../../../utils/drag';
import { formatDate, parseISODate, today } from '../../../utils/date';

export interface KanbanColumn {
  id: string;
  title: string;
  /** Color del indicador de la columna. */
  /** Tono o estado de la columna (`pending`, `processing`, `completed`…). */
  tone?: string;
  /** Límite de trabajo en curso: el recuento se marca al superarlo. */
  limit?: number;
}

export interface KanbanCard {
  id: string;
  /** id de la columna. */
  column: string;
  title: string;
  description?: string;
  /** Etiquetas: strings o `{ label, tone }`. */
  tags?: Array<string | { label: string; tone?: string }>;
  /** Nombres de las personas asignadas. */
  assignees?: string[];
  /** Fecha límite ISO. */
  due?: string;
  /** Importe (se suma en la cabecera de la columna). */
  value?: number;
  priority?: 'low' | 'medium' | 'high';
  comments?: number;
}

export interface KanbanMove {
  card: KanbanCard;
  from: string;
  to: string;
  /** Posición dentro de la columna de destino. */
  index: number;
  cards: KanbanCard[];
}

const PRIORITY_TONE = { low: 'neutral', medium: 'warning', high: 'danger' };

/**
 * Tablero kanban: columnas con recuento y total, tarjetas que se arrastran
 * entre columnas (ratón o táctil) y movimiento con teclado desde el asa de
 * cada tarjeta: Espacio levanta, ↑/↓ cambian el orden, ←/→ cambian de
 * columna, Espacio suelta y Esc cancela.
 */
@Component({
  tag: 'sami-kanban',
  styleUrl: 'kanban.scss',
})
export class Kanban {
  @Element() host: HTMLElement;

  /** Columnas: array o JSON `[{ "id": "nuevo", "title": "Nuevo" }]`. */
  @Prop() columns: string | KanbanColumn[] = [];

  /** Tarjetas: array o JSON `[{ "id": "1", "column": "nuevo", "title": "…" }]`. */
  @Prop({ mutable: true }) cards: string | KanbanCard[] = [];

  /** Nombre accesible del tablero. */
  @Prop() label?: string;

  /** Formato de `value` en tarjetas y totales. */
  @Prop() valueFormat: ValueFormat = 'currency';

  /** Moneda para valueFormat="currency". */
  @Prop() currency: string = 'USD';

  /** Muestra en cada columna el botón «Añadir tarjeta» (emite samiAddCard). */
  @Prop() addable: boolean = false;

  /** En pantallas táctiles, milisegundos de pulsación antes de levantar el elemento (120–1500). */
  @Prop() pressDelay: number = 300;

  /** Se emite al mover una tarjeta. */
  @Event() samiCardMove: EventEmitter<KanbanMove>;

  /** Clic o Enter en una tarjeta; detalle: la tarjeta. */
  @Event() samiCardClick: EventEmitter<KanbanCard>;

  /** Clic en «Añadir tarjeta»; detalle: id de la columna. */
  @Event() samiAddCard: EventEmitter<string>;

  @State() grabbed: string | null = null;
  @State() announce = '';

  private id = uniqueId('sami-kanban');
  private snapshot?: KanbanCard[];

  private cols(): KanbanColumn[] {
    return parseJson<KanbanColumn[]>(this.columns, []);
  }

  private all(): KanbanCard[] {
    return parseJson<KanbanCard[]>(this.cards, []);
  }

  private inColumn(col: string, list = this.all()): KanbanCard[] {
    return list.filter(c => c.column === col);
  }

  /** Mueve la tarjeta a `to` en la posición `index` de esa columna. */
  private move(cardId: string, to: string, index: number, emit = true): KanbanCard[] {
    const list = this.all();
    const card = list.find(c => c.id === cardId);
    if (!card) return list;
    const from = card.column;
    const rest = list.filter(c => c.id !== cardId);
    const moved = { ...card, column: to };
    const target = rest.filter(c => c.column === to);
    let at: number;
    if (index >= target.length) {
      // Tras la última de la columna (o al final si está vacía)
      const last = target[target.length - 1];
      at = last ? rest.indexOf(last) + 1 : rest.length;
    } else {
      at = rest.indexOf(target[Math.max(0, index)]);
    }
    rest.splice(at, 0, moved);
    this.cards = rest;
    if (emit) this.samiCardMove.emit({ card: moved, from, to, index: Math.min(index, target.length), cards: rest });
    return rest;
  }

  /** Tarjeta cuyo asa recupera el foco tras el próximo render (al cambiar de columna el nodo se recrea). */
  private pendingFocus: string | null = null;

  private focusHandle(cardId: string) {
    this.pendingFocus = cardId;
    // Si no hay re-render (p. ej. Esc sin cambios), enfoca igualmente
    requestAnimationFrame(() => this.flushFocus());
  }

  private flushFocus() {
    if (!this.pendingFocus) return;
    const el = this.host.querySelector(`[data-card="${this.pendingFocus}"] .sami-kanban__handle`) as HTMLElement | null;
    if (el) {
      this.pendingFocus = null;
      if (document.activeElement !== el) el.focus();
    }
  }

  componentDidRender() {
    this.flushFocus();
  }

  private onPointerDown(ev: PointerEvent, card: KanbanCard) {
    if (this.grabbed) return;
    const itemEl = (ev.currentTarget as HTMLElement).closest('.sami-kanban__card') as HTMLElement;
    beginPointerDrag(ev, {
      item: itemEl,
      itemSelector: '.sami-kanban__card',
      longPress: this.pressDelay,
      containers: () => Array.from(this.host.querySelectorAll<HTMLElement>('.sami-kanban__list')),
      onDrop: ({ container, index }) => {
        const to = container.getAttribute('data-column');
        if (!to) return;
        const pos = this.inColumn(card.column).findIndex(c => c.id === card.id);
        if (to === card.column && index === pos) return;
        this.move(card.id, to, index);
        const col = this.cols().find(c => c.id === to);
        this.announce = t('itemMovedTo', { item: card.title, list: col ? col.title : to });
      },
    });
  }

  private onHandleKey(ev: KeyboardEvent, card: KanbanCard) {
    const cols = this.cols();
    if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      const colCards = this.inColumn(card.column);
      const pos = colCards.findIndex(c => c.id === card.id);
      if (this.grabbed === card.id) {
        this.grabbed = null;
        this.snapshot = undefined;
        this.announce = t('itemDropped', { item: card.title, n: pos + 1, total: colCards.length });
      } else {
        this.grabbed = card.id;
        this.snapshot = this.all();
        this.announce = t('itemGrabbed', { item: card.title, n: pos + 1, total: colCards.length });
      }
      return;
    }
    if (this.grabbed !== card.id) return;
    const colCards = this.inColumn(card.column);
    const pos = colCards.findIndex(c => c.id === card.id);
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      const to = pos + (ev.key === 'ArrowUp' ? -1 : 1);
      if (to < 0 || to >= colCards.length) return;
      this.move(card.id, card.column, to);
      this.announce = t('itemMoved', { item: card.title, n: to + 1, total: colCards.length });
      this.focusHandle(card.id);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      const ci = cols.findIndex(c => c.id === card.column);
      const target = cols[ci + (ev.key === 'ArrowLeft' ? -1 : 1)];
      if (!target) return;
      const n = Math.min(pos, this.inColumn(target.id).length);
      this.move(card.id, target.id, n);
      this.announce = `${t('itemMovedTo', { item: card.title, list: target.title })} ${t('itemMoved', { item: card.title, n: n + 1, total: this.inColumn(target.id).length })}`;
      this.focusHandle(card.id);
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      if (this.snapshot) {
        const original = this.snapshot.find(c => c.id === card.id);
        this.cards = this.snapshot;
        if (original && original.column !== card.column) {
          const idx = this.inColumn(original.column, this.snapshot).findIndex(c => c.id === card.id);
          this.samiCardMove.emit({ card: original, from: card.column, to: original.column, index: idx, cards: this.snapshot });
        }
      }
      this.grabbed = null;
      this.snapshot = undefined;
      this.focusHandle(card.id);
    }
  }

  private renderCard(card: KanbanCard) {
    const due = parseISODate(card.due);
    const overdue = !!due && due.getTime() < today().getTime();
    const tags = (card.tags || []).map(tg => (typeof tg === 'string' ? { label: tg, tone: 'neutral' } : tg));
    const descId = `${this.id}-${card.id}-meta`;
    return (
      <li key={card.id} class={{ 'sami-kanban__card': true, 'is-grabbed': this.grabbed === card.id }} data-card={card.id} onPointerDown={(ev: PointerEvent) => this.onPointerDown(ev, card)}>
        {tags.length || card.priority ? (
          <div class="sami-kanban__tags">
            {card.priority ? (
              <sami-badge tone={PRIORITY_TONE[card.priority] as any} dot size="sm">
                {t(card.priority === 'high' ? 'priorityHigh' : card.priority === 'medium' ? 'priorityMedium' : 'priorityLow')}
              </sami-badge>
            ) : null}
            {tags.map(tg => (
              <sami-badge tone={(tg.tone || 'neutral') as any} size="sm">
                {tg.label}
              </sami-badge>
            ))}
          </div>
        ) : null}
        <button type="button" class="sami-kanban__title" aria-describedby={descId} onClick={() => this.samiCardClick.emit(card)}>
          {card.title}
        </button>
        {card.description ? <p class="sami-kanban__desc">{card.description}</p> : null}
        <div class="sami-kanban__foot" id={descId}>
          {card.value !== undefined ? <span class="sami-kanban__value">{formatValue(card.value, this.valueFormat, { currency: this.currency })}</span> : null}
          {due ? (
            <span class={{ 'sami-kanban__due': true, 'is-overdue': overdue }}>
              <sami-icon name="clock" size={12}></sami-icon>
              {formatDate(due)}
            </span>
          ) : null}
          {card.comments ? (
            <span class="sami-kanban__comments">
              <sami-icon name="mail" size={12}></sami-icon>
              {card.comments}
            </span>
          ) : null}
          {card.assignees && card.assignees.length ? (
            <sami-avatar-group class="sami-kanban__people" size={24} max={3} items={card.assignees.map(name => ({ name }))}></sami-avatar-group>
          ) : null}
        </div>
        <button
          type="button"
          class="sami-kanban__handle"
                data-drag-handle
          aria-label={t('dragHandle', { item: card.title })}
          aria-pressed={this.grabbed === card.id ? 'true' : 'false'}
          onKeyDown={(ev: KeyboardEvent) => this.onHandleKey(ev, card)}
        >
          <sami-icon name="grip-vertical" size={14}></sami-icon>
        </button>
      </li>
    );
  }

  render() {
    const cols = this.cols();
    const list = this.all();
    return (
      <Host
        onFocusout={() => {
          setTimeout(() => {
            if (this.grabbed && !this.host.contains(document.activeElement)) {
              this.grabbed = null;
              this.snapshot = undefined;
            }
          }, 60);
        }}
      >
        <div class="sami-kanban" role="region" aria-label={this.label} data-drag-scroll tabindex="-1">
          {cols.map(col => {
            const cards = this.inColumn(col.id, list);
            const total = cards.reduce((s, c) => s + (c.value || 0), 0);
            const hasValues = cards.some(c => c.value !== undefined);
            const over = !!col.limit && cards.length > col.limit;
            const headId = `${this.id}-${col.id}`;
            return (
              <section class="sami-kanban__column" aria-labelledby={headId}>
                <header class={{ 'sami-kanban__head': true, [`sami-kanban__head--${resolveTone(col.tone)}`]: true }}>
                  <h3 class="sami-kanban__col-title" id={headId}>
                    {col.title}
                  </h3>
                  <span class={{ 'sami-kanban__count': true, 'is-over': over }} title={col.limit ? `${cards.length}/${col.limit}` : undefined}>
                    {col.limit ? `${cards.length}/${col.limit}` : cards.length}
                  </span>
                  {hasValues ? <span class="sami-kanban__total">{formatValue(total, this.valueFormat === 'currency' ? 'currency' : this.valueFormat, { currency: this.currency })}</span> : null}
                </header>
                <ul class={{ 'sami-kanban__list': true, 'is-empty': !cards.length }} data-column={col.id} data-empty={t('emptyColumn')} aria-labelledby={headId}>
                  {cards.map(c => this.renderCard(c))}
                </ul>
                {this.addable ? (
                  <button type="button" class="sami-kanban__add" onClick={() => this.samiAddCard.emit(col.id)}>
                    <sami-icon name="plus" size={14}></sami-icon>
                    {t('addCard')}
                    <span class="sami-visually-hidden"> · {col.title}</span>
                  </button>
                ) : null}
              </section>
            );
          })}
        </div>
        <span class="sami-visually-hidden" role="status" aria-live="assertive">
          {this.announce}
        </span>
      </Host>
    );
  }
}
