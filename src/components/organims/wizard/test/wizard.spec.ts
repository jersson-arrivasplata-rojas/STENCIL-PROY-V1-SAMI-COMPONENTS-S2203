import { newSpecPage } from '@stencil/core/testing';
import { Wizard } from '../wizard';

const HTML = `<sami-wizard>
  <div data-step="Servicio"><input name="servicio" required value="" /></div>
  <div data-step="Datos"><input name="nombre" value="Ana" /><input type="checkbox" name="extra" value="a" checked /><input type="checkbox" name="extra" value="b" checked /></div>
  <div data-step="Confirmar"><sami-counter name="cantidad"></sami-counter><input type="radio" name="moneda" value="PEN" checked /><input type="radio" name="moneda" value="USD" /></div>
</sami-wizard>`;

describe('sami-wizard', () => {
  it('muestra solo el paso actual', async () => {
    const page = await newSpecPage({ components: [Wizard], html: HTML });
    const steps = page.root.querySelectorAll('[data-step]');
    expect(steps[0].hasAttribute('hidden')).toBe(false);
    expect(steps[1].hasAttribute('hidden')).toBe(true);
    expect(page.root.querySelector('.sami-wizard__count').textContent).toBe('1 / 3');
  });

  it('no avanza si el paso no es válido; avanza al completarlo', async () => {
    const page = await newSpecPage({ components: [Wizard], html: HTML });
    const input = page.root.querySelector('input[name="servicio"]') as HTMLInputElement;
    (input as any).checkValidity = () => !!input.value;
    expect(await page.root.next()).toBe(false);
    expect(page.root.current).toBe(0);
    const spy = jest.fn();
    page.root.addEventListener('samiStepChange', (e: any) => spy(e.detail));
    input.value = 'estructuras';
    expect(await page.root.next()).toBe(true);
    await page.waitForChanges();
    expect(page.root.current).toBe(1);
    expect(spy).toHaveBeenCalledWith({ from: 0, to: 1 });
  });

  it('getData junta los valores y submit emite samiSubmit', async () => {
    const page = await newSpecPage({ components: [Wizard], html: HTML });
    (page.root.querySelector('input[name="servicio"]') as HTMLInputElement).value = 'estructuras';
    (page.root.querySelector('sami-counter') as any).value = 3;
    const data = await page.root.getData();
    expect(data).toEqual({ servicio: 'estructuras', nombre: 'Ana', extra: ['a', 'b'], moneda: 'PEN', cantidad: '3' });
    const spy = jest.fn();
    page.root.addEventListener('samiSubmit', (e: any) => spy(e.detail));
    page.root.linear = false;
    await page.root.goTo(2);
    await page.waitForChanges();
    expect(await page.root.submit()).toBe(true);
    expect(spy.mock.calls[0][0].data.moneda).toBe('PEN');
  });
});
