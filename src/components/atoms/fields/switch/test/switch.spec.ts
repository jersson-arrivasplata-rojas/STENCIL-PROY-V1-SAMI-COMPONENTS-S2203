import { newSpecPage } from '@stencil/core/testing';
import { Switch } from '../switch';

/** El navegador refleja htmlFor en el atributo for; el DOM de pruebas lo guarda como atributo htmlfor. */
const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-switch', () => {
  it('usa role=switch con aria-checked', async () => {
    const page = await newSpecPage({ components: [Switch], html: `<sami-switch label="Modo oscuro" checked></sami-switch>` });
    const input = page.root.querySelector('input');
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.getAttribute('aria-checked')).toBe('true');
    expect(labelFor(page.root.querySelector('label'))).toBe(input.id);
  });

  it('emite samiChange al cambiar', async () => {
    const page = await newSpecPage({ components: [Switch], html: `<sami-switch label="Avisos"></sami-switch>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.checked = true;
    input.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(true);
    expect(page.root.querySelector('input').getAttribute('aria-checked')).toBe('true');
  });

  it('coloca la etiqueta delante con label-first', async () => {
    const page = await newSpecPage({ components: [Switch], html: `<sami-switch label="Wi-Fi" label-first></sami-switch>` });
    expect(page.root.querySelector('.sami-switch--end')).not.toBeNull();
  });
});
