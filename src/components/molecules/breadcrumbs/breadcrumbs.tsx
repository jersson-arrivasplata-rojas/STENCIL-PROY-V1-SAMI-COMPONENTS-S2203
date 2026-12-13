import { Component, Event, EventEmitter, h, Host, Prop, State } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: string;
}

/**
 * Ruta de navegación. El último elemento es la página actual (aria-current="page").
 * Con más de `maxItems` elementos, los intermedios se pliegan en "…" (se despliegan al pulsar).
 */
@Component({
  tag: 'sami-breadcrumbs',
  styleUrl: 'breadcrumbs.scss',
})
export class Breadcrumbs {
  /** Elementos: array o JSON `[{ "label": "Inicio", "href": "/" }, { "label": "Informes" }]`. */
  @Prop() items: string | BreadcrumbItem[] = [];

  /** A partir de cuántos elementos se pliegan los intermedios. */
  @Prop() maxItems: number = 4;

  /** Nombre accesible de la navegación (por defecto «Ruta de navegación»). */
  @Prop() label?: string;

  /** Separador entre elementos. */
  @Prop() separator: 'chevron' | 'slash' | 'arrow' | 'pipe' | 'dot' = 'chevron';

  /** Se emite al pulsar un enlace (cancelable para usar un router propio). */
  @Event({ cancelable: true }) samiNavigate: EventEmitter<{ item: BreadcrumbItem; originalEvent: MouseEvent }>;

  @State() expanded = false;

  private sep() {
    if (this.separator === 'chevron') return <sami-icon class="sami-crumbs__sep" name="chevron-right" size={14}></sami-icon>;
    if (this.separator === 'arrow') return <sami-icon class="sami-crumbs__sep" name="arrow-right" size={14}></sami-icon>;
    const ch = this.separator === 'slash' ? '/' : this.separator === 'pipe' ? '|' : '·';
    return (
      <span class="sami-crumbs__sep sami-crumbs__sep--text" aria-hidden="true">
        {ch}
      </span>
    );
  }

  private onClick(item: BreadcrumbItem, ev: MouseEvent) {
    const out = this.samiNavigate.emit({ item, originalEvent: ev });
    if (out.defaultPrevented) ev.preventDefault();
  }

  render() {
    const items = parseJson<BreadcrumbItem[]>(this.items, []);
    const collapse = !this.expanded && items.length > Math.max(2, this.maxItems);
    const shown: Array<BreadcrumbItem | 'gap'> = collapse ? [items[0], 'gap', ...items.slice(-(Math.max(2, this.maxItems) - 2))] : items;
    return (
      <Host>
        <nav class="sami-crumbs" aria-label={this.label || t('breadcrumb')}>
          <ol class="sami-crumbs__list">
            {shown.map((item, i) => {
              const last = i === shown.length - 1;
              if (item === 'gap') {
                return (
                  <li class="sami-crumbs__item">
                    <button type="button" class="sami-crumbs__gap" aria-label={t('showPath')} onClick={() => (this.expanded = true)}>
                      …
                    </button>
                    {this.sep()}
                  </li>
                );
              }
              return (
                <li class="sami-crumbs__item">
                  {last || !item.href ? (
                    <span class={{ 'sami-crumbs__current': last, 'sami-crumbs__text': !last }} aria-current={last ? 'page' : undefined}>
                      {item.icon ? <sami-icon name={item.icon} size={14}></sami-icon> : null}
                      {item.label}
                    </span>
                  ) : (
                    <a class="sami-crumbs__link" href={safeUrl(item.href)} onClick={(ev: MouseEvent) => this.onClick(item, ev)}>
                      {item.icon ? <sami-icon name={item.icon} size={14}></sami-icon> : null}
                      {item.label}
                    </a>
                  )}
                  {!last ? this.sep() : null}
                </li>
              );
            })}
          </ol>
        </nav>
      </Host>
    );
  }
}
