import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { formatValue } from '../../../utils/format';
import { t } from '../../../utils/i18n';

/**
 * Paginación con rango legible ("Mostrando 1–8 de 42"), anterior/siguiente
 * y páginas con elipsis. aria-current marca la página actual.
 */
@Component({
  tag: 'sami-pagination',
  styleUrl: 'pagination.scss',
})
export class Pagination {
  /** Página actual (1-based). */
  @Prop({ mutable: true }) page: number = 1;

  /** Total de elementos. */
  @Prop() total: number = 0;

  /** Elementos por página. */
  @Prop() pageSize: number = 10;

  /** Muestra el texto del rango. */
  @Prop() showRange: boolean = true;

  /** Se emite con la nueva página. */
  @Event() samiPageChange: EventEmitter<number>;

  private pages(): number {
    return Math.max(1, Math.ceil(this.total / Math.max(1, this.pageSize)));
  }

  private go(p: number) {
    const next = Math.min(this.pages(), Math.max(1, p));
    if (next === this.page) return;
    this.page = next;
    this.samiPageChange.emit(next);
  }

  /** 1 … 4 5 6 … 12 */
  private windowed(): Array<number | '…'> {
    const n = this.pages();
    const c = this.page;
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const out: Array<number | '…'> = [1];
    const start = Math.max(2, c - 1);
    const end = Math.min(n - 1, c + 1);
    if (start > 2) out.push('…');
    for (let i = start; i <= end; i++) out.push(i);
    if (end < n - 1) out.push('…');
    out.push(n);
    return out;
  }

  render() {
    const n = this.pages();
    const from = this.total === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
    const to = Math.min(this.total, this.page * this.pageSize);
    return (
      <Host>
        <nav class="sami-pagination" aria-label={t('pagination')}>
          {this.showRange ? (
            <p class="sami-pagination__range" aria-live="polite">
              {t('pageRange', { from: formatValue(from), to: formatValue(to), total: formatValue(this.total) })}
            </p>
          ) : null}
          {n > 1 ? (
            <ul class="sami-pagination__list">
              <li>
                <button class="sami-pagination__btn" type="button" aria-label={t('previous')} disabled={this.page <= 1} onClick={() => this.go(this.page - 1)}>
                  <sami-icon name="chevron-left" size={16}></sami-icon>
                </button>
              </li>
              {this.windowed().map(p =>
                p === '…' ? (
                  <li class="sami-pagination__gap" aria-hidden="true">
                    …
                  </li>
                ) : (
                  <li>
                    <button
                      class={{ 'sami-pagination__btn': true, 'sami-pagination__btn--current': p === this.page }}
                      type="button"
                      aria-label={t('page', { n: p })}
                      aria-current={p === this.page ? 'page' : undefined}
                      onClick={() => this.go(p as number)}
                    >
                      {p}
                    </button>
                  </li>
                ),
              )}
              <li>
                <button class="sami-pagination__btn" type="button" aria-label={t('next')} disabled={this.page >= n} onClick={() => this.go(this.page + 1)}>
                  <sami-icon name="chevron-right" size={16}></sami-icon>
                </button>
              </li>
            </ul>
          ) : null}
        </nav>
      </Host>
    );
  }
}
