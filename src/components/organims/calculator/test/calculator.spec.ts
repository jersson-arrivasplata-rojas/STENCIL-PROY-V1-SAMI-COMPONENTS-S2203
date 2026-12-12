import { newSpecPage } from '@stencil/core/testing';
import { Calculator } from '../calculator';

const click = async (page: any, key: string) => {
  (page.root.querySelector(`[data-key="${key}"]`) as HTMLButtonElement).click();
  await page.waitForChanges();
};

describe('sami-calculator', () => {
  it('pinta 20 teclas en orden de calculadora', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator></sami-calculator>` });
    const keys = Array.from(page.root.querySelectorAll('.sami-calc__key')).map(b => b.getAttribute('data-key'));
    expect(keys.length).toBe(20);
    expect(keys.slice(4, 7)).toEqual(['7', '8', '9']);
    expect(page.root.querySelector('.sami-calc__main').textContent).toBe('0');
    expect(page.root.querySelector('.sami-calc__reshuffle')).toBeNull();
  });

  it('calcula con clics y emite samiCalculate', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator></sami-calculator>` });
    const spy = jest.fn();
    page.root.addEventListener('samiCalculate', (e: any) => spy(e.detail));
    for (const k of ['1', '2', '*', '3', '+', '4', '=']) await click(page, k);
    expect(spy).toHaveBeenCalledWith({ expression: '12 × 3 + 4', value: 40 });
    expect(await page.root.getValue()).toBe(40);
    expect(page.root.querySelector('.sami-calc__prev').textContent).toBe('12 × 3 + 4 =');
  });

  it('acepta el teclado físico', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator></sami-calculator>` });
    const group = page.root.querySelector('.sami-calc');
    for (const key of ['9', '/', '3', 'Enter']) group.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await page.waitForChanges();
    expect(await page.root.getValue()).toBe(3);
  });

  it('muestra el error al dividir entre cero', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator></sami-calculator>` });
    for (const k of ['5', '/', '0', '=']) await click(page, k);
    expect(page.root.querySelector('.sami-calc__display').classList.contains('is-error')).toBe(true);
  });

  it('con shuffle="press" reordena los dígitos tras cada pulsación', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator shuffle="press"></sami-calculator>` });
    expect(page.root.querySelector('.sami-calc__reshuffle')).not.toBeNull();
    expect(page.root.querySelector('.sami-calc__hint')).not.toBeNull();
    const order = () => Array.from(page.root.querySelectorAll('.sami-calc__key--digit')).map(b => b.getAttribute('data-key')).join('');
    const seen = new Set<string>([order()]);
    for (let i = 0; i < 4; i++) {
      await click(page, '1');
      seen.add(order());
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(order().split('').sort().join('')).toBe('0123456789');
  });

  it('value fija el número inicial y clear() lo borra', async () => {
    const page = await newSpecPage({ components: [Calculator], html: `<sami-calculator value="25"></sami-calculator>` });
    expect(await page.root.getValue()).toBe(25);
    await page.root.clear();
    await page.waitForChanges();
    expect(await page.root.getValue()).toBeNull();
  });
});
