import { newSpecPage } from '@stencil/core/testing';
import { Facts } from '../facts';

describe('sami-facts', () => {
  it('pinta un dl con dt antes de dd', async () => {
    const page = await newSpecPage({ components: [Facts], html: `<sami-facts items='[{"value":"120 m²","label":"Área"},{"value":"3","label":"Dormitorios","icon":"bed"}]'></sami-facts>` });
    const dl = page.root.querySelector('dl');
    expect(dl).not.toBeNull();
    const items = page.root.querySelectorAll('.sami-facts__item');
    expect(items.length).toBe(2);
    const first = items[0];
    const kids = Array.from(first.children).filter((n: any) => n.nodeType === 1).map((n: any) => n.tagName.toLowerCase());
    expect(kids.indexOf('dt')).toBeLessThan(kids.indexOf('dd'));
    expect(page.root.textContent).toContain('120 m²');
  });
});
