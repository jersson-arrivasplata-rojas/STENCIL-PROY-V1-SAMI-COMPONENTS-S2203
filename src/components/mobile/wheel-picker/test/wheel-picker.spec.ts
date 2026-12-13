import { newSpecPage } from '@stencil/core/testing';
import { WheelPicker } from '../wheel-picker';

const COLS = JSON.stringify([
  { name: 'size', label: 'Talla', options: ['S', 'M', { value: 'L', label: 'L', disabled: true }, 'XL'], value: 'M' },
  { name: 'qty', label: 'Cantidad', options: [{ value: '1', label: 'Uno' }, { value: '2', label: 'Dos' }] },
]);

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

describe('sami-wheel-picker', () => {
  it('pinta una lista por columna con la opción elegida', async () => {
    const page = await newSpecPage({ components: [WheelPicker], html: `<sami-wheel-picker label="Pedido" columns='${COLS}'></sami-wheel-picker>` });
    expect(page.root.querySelector('.sami-wheel').getAttribute('aria-label')).toBe('Pedido');
    const cols = page.root.querySelectorAll('[role="listbox"]');
    expect(cols.length).toBe(2);
    expect(cols[0].getAttribute('aria-label')).toBe('Talla');
    expect(cols[0].querySelectorAll('[role="option"]').length).toBe(4);
    const sel = cols[0].querySelector('[aria-selected="true"]');
    expect(sel.textContent).toBe('M');
    expect(cols[0].getAttribute('aria-activedescendant')).toBe(sel.id);
    expect(cols[0].querySelectorAll('[role="option"]')[2].getAttribute('aria-disabled')).toBe('true');
    expect(cols[1].querySelector('[aria-selected="true"]').textContent).toBe('Uno');
    expect(await page.root.getValues()).toEqual({ size: 'M', qty: '1' });
  });

  it('con flechas salta las opciones desactivadas y emite samiChange', async () => {
    const page = await newSpecPage({ components: [WheelPicker], html: `<sami-wheel-picker columns='${COLS}'></sami-wheel-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', spy);
    const col = page.root.querySelector('[role="listbox"]');
    key(col, 'ArrowDown');
    await page.waitForChanges();
    expect(col.querySelector('[aria-selected="true"]').textContent).toBe('XL');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ name: 'size', value: 'XL', values: { size: 'XL', qty: '1' } });
    key(col, 'Home');
    await page.waitForChanges();
    expect(col.querySelector('[aria-selected="true"]').textContent).toBe('S');
  });

  it('se elige con clic y con setValue', async () => {
    const page = await newSpecPage({ components: [WheelPicker], html: `<sami-wheel-picker columns='${COLS}'></sami-wheel-picker>` });
    (page.root.querySelectorAll('[role="listbox"]')[1].querySelectorAll('[role="option"]')[1] as HTMLElement).click();
    await page.waitForChanges();
    expect((await page.root.getValues()).qty).toBe('2');
    await page.root.setValue('size', 'S');
    await page.waitForChanges();
    expect((await page.root.getValues()).size).toBe('S');
  });
});
