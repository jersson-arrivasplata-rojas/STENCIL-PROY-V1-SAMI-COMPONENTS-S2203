import { newSpecPage } from '@stencil/core/testing';
import { RadioGroup } from '../radio-group';

const OPTIONS = JSON.stringify([
  { value: 'm', label: 'Mensual' },
  { value: 'a', label: 'Anual', hint: '2 meses gratis' },
  { value: 'x', label: 'Empresa', disabled: true },
]);

describe('sami-radio-group', () => {
  it('agrupa con fieldset y legend y marca el valor', async () => {
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Plan" value="a" options='${OPTIONS}'></sami-radio-group>` });
    expect(page.root.querySelector('fieldset legend').textContent).toContain('Plan');
    const radios = page.root.querySelectorAll('input[type="radio"]');
    expect(radios.length).toBe(3);
    expect(radios[1].hasAttribute('checked')).toBe(true);
    expect(radios[2].hasAttribute('disabled')).toBe(true);
    // Todas comparten name para que el navegador las agrupe
    expect(radios[0].getAttribute('name')).toBe(radios[1].getAttribute('name'));
  });

  it('emite samiChange al elegir', async () => {
    const page = await newSpecPage({ components: [RadioGroup], html: `<sami-radio-group label="Plan" options='${OPTIONS}'></sami-radio-group>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    page.root.querySelectorAll('input')[0].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('m');
    expect(page.root.getAttribute('value')).toBe('m');
  });
});
