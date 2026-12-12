import { newSpecPage } from '@stencil/core/testing';
import { TimePicker } from '../time-picker';

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k }));

describe('sami-time-picker', () => {
  it('lista las horas según step, min y max, enlazadas al combobox', async () => {
    const page = await newSpecPage({ components: [TimePicker], html: `<sami-time-picker label="Hora" step="30" min="08:00" max="10:00"></sami-time-picker>` });
    const input = page.root.querySelector('input[role="combobox"]');
    const list = page.root.querySelector('[role="listbox"]');
    expect(input.getAttribute('aria-controls')).toBe(list.id);
    expect(page.root.querySelectorAll('[role="option"]').length).toBe(5);
  });

  it('acepta la hora escrita y la normaliza a HH:MM', async () => {
    const page = await newSpecPage({ components: [TimePicker], html: `<sami-time-picker label="Hora"></sami-time-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.value = '9 pm';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    key(input, 'Enter');
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('21:00');
    expect(page.root.getAttribute('value')).toBe('21:00');
  });

  it('avisa si lo escrito no es una hora', async () => {
    const page = await newSpecPage({ components: [TimePicker], html: `<sami-time-picker label="Hora"></sami-time-picker>` });
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.value = '25:99';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    key(input, 'Enter');
    await page.waitForChanges();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(page.root.querySelector('.sami-field__error')).not.toBeNull();
  });

  it('con flechas elige de la lista', async () => {
    const page = await newSpecPage({ components: [TimePicker], html: `<sami-time-picker label="Hora" value="09:00" step="15"></sami-time-picker>` });
    const input = page.root.querySelector('input') as HTMLInputElement;
    key(input, 'ArrowDown'); // abre
    await page.waitForChanges();
    key(input, 'ArrowDown');
    await page.waitForChanges();
    key(input, 'Enter');
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('09:15');
  });
});
