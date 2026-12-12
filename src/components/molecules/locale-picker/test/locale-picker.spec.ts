import { newSpecPage } from '@stencil/core/testing';
import { LocalePicker } from '../locale-picker';

describe('sami-locale-picker', () => {
  it('resume idioma y moneda en el botón compacto y cambia al elegir', async () => {
    const page = await newSpecPage({
      components: [LocalePicker],
      html: `<sami-locale-picker compact value='{"language":"es","currency":"PEN"}' languages='[{"value":"es","label":"Español"},{"value":"en","label":"English"}]' currencies='[{"value":"PEN","label":"Sol","hint":"S/"},{"value":"USD","label":"Dólar"}]'></sami-locale-picker>`,
    });
    expect(page.root.querySelector('.sami-locale__btn-text').textContent).toBe('ES · PEN');
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const usd = page.root.querySelector('input[value="USD"]') as HTMLInputElement;
    usd.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith({ language: 'es', currency: 'USD' });
    expect(page.root.querySelector('.sami-locale__btn-text').textContent).toBe('ES · USD');
  });

  it('las secciones sin opciones no se pintan', async () => {
    const page = await newSpecPage({ components: [LocalePicker], html: `<sami-locale-picker currencies='[{"value":"PEN","label":"Sol"}]'></sami-locale-picker>` });
    expect(page.root.querySelectorAll('fieldset').length).toBe(1);
  });
});
