import { Component, Event, EventEmitter, h, Host, Prop } from '@stencil/core';
import { parseJson } from '../../../utils/format';
import { t } from '../../../utils/i18n';
import { safeUrl } from '../../../utils/sanitize';

export interface PagerLink {
  /** Título de la página de destino. */
  title: string;
  href: string;
}

export interface PagerPage {
  label: string;
  href: string;
  /** La página en la que estás (se muestra sin enlace, con aria-current="page"). */
  current?: boolean;
}

/**
 * «Anterior» y «Siguiente» al final de una página de una guía, una documentación o un curso,
 * con el título de cada destino. Con `pages`, añade un desplegable con todas las páginas.
 * Son enlaces normales (`rel="prev"` y `rel="next"`); con un router de SPA, cancela `samiNavigate`.
 */
@Component({
  tag: 'sami-pager',
  styleUrl: 'pager.scss',
})
export class Pager {
  /** Página anterior: `{ "title": "…", "href": "…" }`. */
  @Prop() prev?: string | PagerLink;

  /** Página siguiente: `{ "title": "…", "href": "…" }`. */
  @Prop() next?: string | PagerLink;

  /** Todas las páginas, para el desplegable (opcional). */
  @Prop() pages: string | PagerPage[] = [];

  /** Texto del desplegable. Por defecto «Todas las páginas». */
  @Prop() pagesLabel?: string;

  /** Nombre accesible de la navegación. Por defecto «Páginas». */
  @Prop() label?: string;

  /** Texto sobre el enlace anterior. Por defecto «Anterior». */
  @Prop() prevLabel?: string;

  /** Texto sobre el enlace siguiente. Por defecto «Siguiente». */
  @Prop() nextLabel?: string;

  /** Al elegir un enlace. Cancelable: `preventDefault()` para navegar con tu router. */
  @Event({ cancelable: true }) samiNavigate: EventEmitter<{ href: string; kind: 'prev' | 'next' | 'page'; originalEvent: MouseEvent }>;

  private go(ev: MouseEvent, href: string, kind: 'prev' | 'next' | 'page') {
    const e = this.samiNavigate.emit({ href, kind, originalEvent: ev });
    if (e.defaultPrevented) ev.preventDefault();
  }

  private link(raw: string | PagerLink | undefined, kind: 'prev' | 'next') {
    const p = parseJson<PagerLink | null>(raw as any, null);
    const href = p && safeUrl(p.href);
    if (!p || !href) return <span class="sami-pager__spacer"></span>;
    return (
      <a class={`sami-pager__link is-${kind}`} href={href} rel={kind} onClick={ev => this.go(ev, href, kind)}>
        <span class="sami-pager__kind">
          {kind === 'prev' ? <sami-icon name="arrow-left" size={14} aria-hidden="true"></sami-icon> : null}
          {kind === 'prev' ? this.prevLabel || t('previous') : this.nextLabel || t('next')}
          {kind === 'next' ? <sami-icon name="arrow-right" size={14} aria-hidden="true"></sami-icon> : null}
        </span>
        <span class="sami-pager__title">{p.title}</span>
      </a>
    );
  }

  render() {
    const pages = parseJson<PagerPage[]>(this.pages as any, []).filter(p => p && p.label);
    return (
      <Host>
        <nav class="sami-pager" aria-label={this.label || t('pageNav')}>
          {this.link(this.prev, 'prev')}
          {this.link(this.next, 'next')}
          {pages.length ? (
            <details class="sami-pager__all">
              <summary>
                <sami-icon name="list" size={16}></sami-icon>
                <span class="sami-pager__all-label">{this.pagesLabel || t('allPages')}</span>
                <span class="sami-pager__count" aria-hidden="true">{pages.length}</span>
                <sami-icon class="sami-pager__chevron" name="chevron-down" size={16}></sami-icon>
              </summary>
              <ol>
                {pages.map(p =>
                  p.current || !safeUrl(p.href) ? (
                    <li>
                      <strong aria-current={p.current ? 'page' : undefined}>{p.label}</strong>
                    </li>
                  ) : (
                    <li>
                      <a href={safeUrl(p.href)} onClick={ev => this.go(ev, safeUrl(p.href), 'page')}>
                        {p.label}
                      </a>
                    </li>
                  ),
                )}
              </ol>
            </details>
          ) : null}
        </nav>
      </Host>
    );
  }
}
