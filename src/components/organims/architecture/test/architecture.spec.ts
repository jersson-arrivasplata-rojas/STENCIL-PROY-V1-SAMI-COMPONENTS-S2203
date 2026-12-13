import { newSpecPage } from '@stencil/core/testing';
import { Architecture } from '../architecture';

const LANES = JSON.stringify([
  { label: 'cliente', nodes: [{ title: 'Web', meta: 'Angular' }] },
  { label: 'entrada', nodes: [{ title: 'Gateway', meta: 'Spring Cloud Gateway', emphasis: true }] },
  { label: 'servicios', columns: 2, nodes: [{ title: 'Auth', meta: 'API-AUTH', href: 'https://example.com' }, { title: 'Order' }, { separator: true }, { title: 'Config Server' }] },
]);

describe('sami-architecture', () => {
  it('un carril con nombre por columna y una lista de piezas', async () => {
    const page = await newSpecPage({ components: [Architecture], html: `<sami-architecture label="SWTVAP" lanes='${LANES}'></sami-architecture>` });
    const root = page.root.querySelector('.sami-arch');
    expect(root.getAttribute('aria-label')).toBe('SWTVAP');
    expect(root.getAttribute('style')).toContain('--sami-arch-cols: 1fr 1fr 2fr');
    const lanes = page.root.querySelectorAll('section.sami-arch__lane');
    expect(Array.from(lanes).map(l => l.getAttribute('aria-label'))).toEqual(['cliente', 'entrada', 'servicios']);
    expect(page.root.querySelector('.is-emphasis .sami-arch__title').textContent).toBe('Gateway');
    expect(page.root.querySelector('a.sami-arch__box').getAttribute('href')).toBe('https://example.com');
  });

  it('separator parte el carril en dos listas', async () => {
    const page = await newSpecPage({ components: [Architecture], html: `<sami-architecture lanes='${LANES}'></sami-architecture>` });
    const last = page.root.querySelectorAll('section.sami-arch__lane')[2];
    expect(last.querySelectorAll('ul').length).toBe(2);
    expect(last.querySelectorAll('hr').length).toBe(1);
    expect(last.querySelectorAll('li').length).toBe(3);
  });
});
