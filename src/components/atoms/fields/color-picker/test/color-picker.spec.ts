import { newSpecPage } from '@stencil/core/testing';
import { ColorPicker } from '../color-picker';

describe('sami-color-picker', () => {
  it('marca la muestra elegida y nombra cada una', async () => {
    const sw = JSON.stringify([{ value: '#2563eb', label: 'Azul' }, '#16a34a']);
    const page = await newSpecPage({ components: [ColorPicker], html: `<sami-color-picker label="Color" value="#16A34A" swatches='${sw}'></sami-color-picker>` });
    const radios = page.root.querySelectorAll('.sami-color__radio');
    expect(radios.length).toBe(2);
    expect(radios[0].getAttribute('aria-label')).toBe('Azul (#2563eb)');
    expect((radios[1] as HTMLInputElement).checked).toBe(true);
  });

  it('acepta un código escrito y avisa si no es válido', async () => {
    const page = await newSpecPage({ components: [ColorPicker], html: `<sami-color-picker label="Color"></sami-color-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const hex = page.root.querySelector('.sami-color__hex') as HTMLInputElement;
    hex.value = '#F0A';
    hex.dispatchEvent(new Event('input'));
    hex.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('#ff00aa');
    hex.value = 'azul';
    hex.dispatchEvent(new Event('input'));
    hex.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(hex.getAttribute('aria-invalid')).toBe('true');
    expect(page.root.querySelector('.sami-field__error')).not.toBeNull();
  });
});
