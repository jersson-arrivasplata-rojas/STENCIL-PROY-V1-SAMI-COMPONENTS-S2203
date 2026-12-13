import { newSpecPage } from '@stencil/core/testing';
import { Pager } from '../pager';

const prev = JSON.stringify({ title: 'Instalación', href: 'instalacion.html' });
const next = JSON.stringify({ title: 'Temas', href: 'temas.html' });

describe('sami-pager', () => {
  it('enlaza la anterior y la siguiente con rel y su título', async () => {
    const page = await newSpecPage({ components: [Pager], html: `<sami-pager prev='${prev}' next='${next}'></sami-pager>` });
    const nav = page.root.querySelector('nav');
    expect(nav.getAttribute('aria-label')).toBeTruthy();
    const p = page.root.querySelector('a[rel="prev"]');
    const n = page.root.querySelector('a[rel="next"]');
    expect(p.getAttribute('href')).toBe('instalacion.html');
    expect(p.querySelector('.sami-pager__title').textContent).toBe('Instalación');
    expect(n.getAttribute('href')).toBe('temas.html');
    expect(page.root.querySelector('details')).toBeNull();
  });

  it('en la primera página deja el hueco de «Anterior» y la siguiente sigue a la derecha', async () => {
    const page = await newSpecPage({ components: [Pager], html: `<sami-pager next='${next}'></sami-pager>` });
    expect(page.root.querySelector('a[rel="prev"]')).toBeNull();
    expect(page.root.querySelector('.sami-pager__spacer')).not.toBeNull();
    expect(page.root.querySelector('a.is-next')).not.toBeNull();
  });

  it('lista todas las páginas y marca la actual sin enlace', async () => {
    const pages = JSON.stringify([
      { label: 'Guía', href: 'guia.html' },
      { label: 'Diseño', href: 'diseno.html', current: true },
    ]);
    const page = await newSpecPage({ components: [Pager], html: `<sami-pager pages-label="Todas las páginas de la guía" pages='${pages}'></sami-pager>` });
    expect(page.root.querySelector('.sami-pager__all-label').textContent).toBe('Todas las páginas de la guía');
    expect(page.root.querySelector('.sami-pager__count').getAttribute('aria-hidden')).toBe('true');
    const cur = page.root.querySelector('[aria-current="page"]');
    expect(cur.tagName).toBe('STRONG');
    expect(cur.textContent).toBe('Diseño');
    expect(page.root.querySelectorAll('details a').length).toBe(1);
  });

  it('samiNavigate se puede cancelar para usar un router', async () => {
    const page = await newSpecPage({ components: [Pager], html: `<sami-pager next='${next}'></sami-pager>` });
    const seen = [];
    page.root.addEventListener('samiNavigate', (e: CustomEvent) => {
      seen.push(e.detail.kind);
      e.preventDefault();
    });
    const click = new MouseEvent('click', { cancelable: true, bubbles: true });
    page.root.querySelector('a').dispatchEvent(click);
    expect(seen).toEqual(['next']);
    expect(click.defaultPrevented).toBe(true);
  });

  it('no enlaza URLs peligrosas', async () => {
    const bad = JSON.stringify({ title: 'X', href: 'javascript:alert(1)' });
    const page = await newSpecPage({ components: [Pager], html: `<sami-pager prev='${bad}'></sami-pager>` });
    expect(page.root.querySelector('a')).toBeNull();
  });
});
