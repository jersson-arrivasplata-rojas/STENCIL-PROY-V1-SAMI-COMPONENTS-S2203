import { newSpecPage } from '@stencil/core/testing';
import { ItemSliding } from '../item-sliding';

const END = JSON.stringify([
  { label: 'Archivar', value: 'archive', tone: 'accent' },
  { label: 'Eliminar', value: 'delete', tone: 'danger', expandable: true },
]);
const START = JSON.stringify([{ label: 'Leído', value: 'read', tone: 'success' }]);

describe('sami-item-sliding', () => {
  it('pinta las acciones de cada lado, cerradas', async () => {
    const page = await newSpecPage({ components: [ItemSliding], html: `<sami-item-sliding start-actions='${START}' end-actions='${END}'><p>Norte Café</p></sami-item-sliding>` });
    expect(page.root.querySelectorAll('.sami-sliding__actions.is-end .sami-sliding__action').length).toBe(2);
    expect(page.root.querySelector('.sami-sliding__actions.is-start').textContent).toBe('Leído');
    expect(page.root.querySelector('.is-danger').textContent).toBe('Eliminar');
    expect(page.root.querySelector('.sami-sliding__item p').textContent).toBe('Norte Café');
    expect(page.root.classList.contains('is-open')).toBe(false);
  });

  it('open() y close() mueven el elemento y emiten samiOpenChange', async () => {
    const page = await newSpecPage({ components: [ItemSliding], html: `<sami-item-sliding start-actions='${START}' end-actions='${END}'><p>Norte Café</p></sami-item-sliding>` });
    const spy = jest.fn();
    page.root.addEventListener('samiOpenChange', spy);
    await page.root.open('end');
    await page.waitForChanges();
    expect(page.root.classList.contains('is-open')).toBe(true);
    expect((page.root.querySelector('.sami-sliding__item') as HTMLElement).style.transform).toBe('translateX(-152px)');
    expect(spy.mock.calls[0][0].detail).toEqual({ side: 'end' });
    await page.root.open('start');
    await page.waitForChanges();
    expect((page.root.querySelector('.sami-sliding__item') as HTMLElement).style.transform).toBe('translateX(76px)');
    await page.root.close();
    await page.waitForChanges();
    expect(page.root.classList.contains('is-open')).toBe(false);
    expect(spy.mock.calls.map(c => c[0].detail.side)).toEqual(['end', 'start', null]);
  });

  it('una acción emite samiAction con valor y lado, y cierra', async () => {
    const page = await newSpecPage({ components: [ItemSliding], html: `<sami-item-sliding end-actions='${END}'><p>Norte Café</p></sami-item-sliding>` });
    const spy = jest.fn();
    page.root.addEventListener('samiAction', spy);
    await page.root.open();
    await page.waitForChanges();
    (page.root.querySelector('.is-danger') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy.mock.calls[0][0].detail).toEqual({ value: 'delete', side: 'end' });
    expect(page.root.classList.contains('is-open')).toBe(false);
  });

  it('abrir un elemento cierra el que estaba abierto', async () => {
    const page = await newSpecPage({ components: [ItemSliding], html: `<sami-item-sliding id="a" end-actions='${END}'><p>A</p></sami-item-sliding><sami-item-sliding id="b" end-actions='${END}'><p>B</p></sami-item-sliding>` });
    const a = page.body.querySelector('#a') as HTMLSamiItemSlidingElement;
    const b = page.body.querySelector('#b') as HTMLSamiItemSlidingElement;
    await a.open();
    await page.waitForChanges();
    await b.open();
    await page.waitForChanges();
    expect(a.classList.contains('is-open')).toBe(false);
    expect(b.classList.contains('is-open')).toBe(true);
  });
});
