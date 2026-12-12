import { newSpecPage } from '@stencil/core/testing';
import { Arrange } from '../arrange';

const html = `<sami-arrange label="Panel"><section data-arrange-id="a">A</section><section data-arrange-id="b">B</section><section data-arrange-id="c" data-arrange-lock>C</section><p>D</p></sami-arrange>`;

describe('sami-arrange', () => {
  beforeEach(() => localStorage.clear());

  it('da id a los hijos sin id y devuelve el orden', async () => {
    const page = await newSpecPage({ components: [Arrange], html });
    const order = await page.root.getOrder();
    expect(order.slice(0, 3)).toEqual(['a', 'b', 'c']);
    expect(order[3]).toMatch(/^item-/);
  });

  it('setOrder y move reordenan los hijos del DOM y emiten samiChange', async () => {
    const page = await newSpecPage({ components: [Arrange], html });
    await page.root.setOrder(['c', 'a', 'b']);
    expect((await page.root.getOrder()).slice(0, 3)).toEqual(['c', 'a', 'b']);
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    await page.root.move('b', 0);
    expect((await page.root.getOrder())[0]).toBe('b');
    expect(spy.mock.calls[0][0]).toMatchObject({ id: 'b', to: 0 });
  });

  it('en edición los elementos son enfocables, salvo los fijados', async () => {
    const page = await newSpecPage({ components: [Arrange], html });
    page.root.editing = true;
    await page.waitForChanges();
    expect(page.root.querySelector('[data-arrange-id="a"]').getAttribute('tabindex')).toBe('0');
    expect(page.root.querySelector('[data-arrange-id="c"]').getAttribute('tabindex')).toBeNull();
  });

  it('guarda el orden con storage-key y reset lo restablece', async () => {
    const page = await newSpecPage({ components: [Arrange], html: html.replace('label="Panel"', 'label="Panel" storage-key="t1"') });
    await page.root.move('a', 2);
    expect(JSON.parse(localStorage.getItem('sami-arrange:t1')).slice(0, 3)).toEqual(['b', 'c', 'a']);
    await page.root.reset();
    expect((await page.root.getOrder()).slice(0, 3)).toEqual(['a', 'b', 'c']);
    expect(localStorage.getItem('sami-arrange:t1')).toBeNull();
  });
});
