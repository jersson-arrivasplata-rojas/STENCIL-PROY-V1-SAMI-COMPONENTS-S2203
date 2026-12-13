import { newSpecPage } from '@stencil/core/testing';
import { QuantityStepper } from '../quantity-stepper';

describe('sami-quantity-stepper', () => {
  it('en 0 muestra «Agregar» y al pulsarlo pasa a 1', async () => {
    const page = await newSpecPage({ components: [QuantityStepper], html: `<sami-quantity-stepper></sami-quantity-stepper>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const add = page.root.querySelector('.sami-qty__add') as HTMLElement;
    expect(add).not.toBeNull();
    add.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(1);
    expect(page.root.querySelector('.sami-qty__n').textContent).toContain('1');
  });

  it('respeta el máximo', async () => {
    const page = await newSpecPage({ components: [QuantityStepper], html: `<sami-quantity-stepper value="3" max="3"></sami-quantity-stepper>` });
    const plus = page.root.querySelector('.sami-qty__btn--plus') as HTMLButtonElement;
    expect(plus.hasAttribute('disabled')).toBe(true);
    (page.root.querySelector('.sami-qty__btn--minus') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.value).toBe(2);
  });

  it('label da nombre al grupo de botones', async () => {
    const page = await newSpecPage({ components: [QuantityStepper], html: `<sami-quantity-stepper value="2" label="Cantidad de cuadernos"></sami-quantity-stepper>` });
    expect(page.root.querySelector('[role="group"]').getAttribute('aria-label')).toBe('Cantidad de cuadernos');
  });
});
