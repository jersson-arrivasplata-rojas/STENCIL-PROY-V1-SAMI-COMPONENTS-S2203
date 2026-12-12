import { newSpecPage } from '@stencil/core/testing';
import { Combobox } from '../combobox';

const OPTIONS = JSON.stringify([
  { value: 'pe', label: 'Perú', group: 'América' },
  { value: 'mx', label: 'México', group: 'América' },
  { value: 'es', label: 'España', group: 'Europa' },
  { value: 'fr', label: 'Francia', group: 'Europa', disabled: true },
]);

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k }));

describe('sami-combobox', () => {
  it('expone el patrón combobox enlazado a su listbox', async () => {
    const page = await newSpecPage({ components: [Combobox], html: `<sami-combobox label="País" options='${OPTIONS}'></sami-combobox>` });
    const input = page.root.querySelector('input[role="combobox"]');
    const list = page.root.querySelector('[role="listbox"]');
    expect(input.getAttribute('aria-controls')).toBe(list.id);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(page.root.querySelectorAll('[role="option"]').length).toBe(4);
    // Encabezados de grupo presentes pero fuera del árbol de accesibilidad
    expect(page.root.querySelectorAll('.sami-combobox__group').length).toBe(2);
  });

  it('filtra sin distinguir tildes y elige con Enter', async () => {
    const page = await newSpecPage({ components: [Combobox], html: `<sami-combobox label="País" options='${OPTIONS}'></sami-combobox>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.value = 'peru';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    const opts = page.root.querySelectorAll('[role="option"]');
    expect(opts.length).toBe(1);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(opts[0].id);
    key(input, 'Enter');
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('pe');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('salta opciones deshabilitadas con las flechas', async () => {
    const page = await newSpecPage({ components: [Combobox], html: `<sami-combobox label="País" value="es" options='${OPTIONS}'></sami-combobox>` });
    const input = page.root.querySelector('input');
    key(input, 'ArrowDown'); // abre en la opción elegida (es)
    await page.waitForChanges();
    key(input, 'ArrowDown'); // fr está deshabilitada: vuelve a pe
    await page.waitForChanges();
    expect(input.getAttribute('aria-activedescendant')).toContain('opt-0');
  });

  it('con multiple muestra chips y Retroceso quita el último', async () => {
    const page = await newSpecPage({ components: [Combobox], html: `<sami-combobox multiple label="Países" name="p" options='${OPTIONS}'></sami-combobox>` });
    page.root.value = ['pe', 'mx'];
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-combobox__chip').length).toBe(2);
    expect(page.root.querySelectorAll('input[type="hidden"][name="p"]').length).toBe(2);
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    key(page.root.querySelector('input[role="combobox"]'), 'Backspace');
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(['pe']);
    expect(page.root.querySelectorAll('.sami-combobox__chip').length).toBe(1);
  });
});
