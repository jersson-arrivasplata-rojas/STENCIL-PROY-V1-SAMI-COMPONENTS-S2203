import { newSpecPage } from '@stencil/core/testing';
import { Stepper } from '../stepper';

const STEPS = JSON.stringify([{ label: 'Cuenta' }, { label: 'Plan' }, { label: 'Pago' }]);

describe('sami-stepper', () => {
  it('marca estados y el paso actual', async () => {
    const page = await newSpecPage({ components: [Stepper], html: `<html lang="es"><body><sami-stepper current="1" steps='${STEPS}'></sami-stepper></body></html>` });
    const steps = page.root.querySelectorAll('li');
    expect(steps[0].classList.contains('is-done')).toBe(true);
    expect(steps[1].getAttribute('aria-current')).toBe('step');
    expect(steps[2].classList.contains('is-upcoming')).toBe(true);
    expect(page.root.querySelector('.sami-stepper__summary').textContent).toContain('Paso 2 de 3');
  });

  it('con clickable permite volver a pasos completados', async () => {
    const page = await newSpecPage({ components: [Stepper], html: `<sami-stepper clickable current="2" steps='${STEPS}'></sami-stepper>` });
    const spy = jest.fn();
    page.root.addEventListener('samiStepClick', (e: CustomEvent) => spy(e.detail));
    const buttons = page.root.querySelectorAll('button');
    expect(buttons.length).toBe(2);
    (buttons[0] as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(0);
    expect(page.root.getAttribute('current')).toBe('0');
  });

  it('acota current fuera de rango', async () => {
    const page = await newSpecPage({ components: [Stepper], html: `<sami-stepper current="9" steps='${STEPS}'></sami-stepper>` });
    expect(page.root.querySelectorAll('li')[2].getAttribute('aria-current')).toBe('step');
  });

  it('label da nombre a la lista de pasos', async () => {
    const page = await newSpecPage({ components: [Stepper], html: `<sami-stepper label="Pasos del pedido" steps='${STEPS}'></sami-stepper>` });
    expect(page.root.querySelector('ol').getAttribute('aria-label')).toBe('Pasos del pedido');
  });
});
