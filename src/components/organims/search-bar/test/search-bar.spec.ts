import { newSpecPage } from '@stencil/core/testing';
import { SearchBar } from '../search-bar';
import { SearchField } from '../search-field';

describe('sami-search-bar', () => {
  it('getValues devuelve el valor y el texto de cada segmento por name', async () => {
    const page = await newSpecPage({
      components: [SearchBar, SearchField],
      html: `<sami-search-bar><sami-search-field name="destino" label="Destino" type="text" value="Cusco"></sami-search-field><sami-search-field name="viajeros" label="Viajeros" value="2 adultos"></sami-search-field></sami-search-bar>`,
    });
    const v = await page.root.getValues();
    expect(v.destino).toBe('Cusco');
    expect(v.viajerosText).toBe('2 adultos');
    expect(page.root.querySelector('form[role="search"]')).not.toBeNull();
  });

  it('el campo de texto es un combobox que filtra las sugerencias', async () => {
    const page = await newSpecPage({ components: [SearchField], html: `<sami-search-field label="Destino" type="text"></sami-search-field>` });
    page.root.suggestions = [{ value: 'Cusco', label: 'Cusco' }, { value: 'Puno', label: 'Puno' }];
    await page.waitForChanges();
    const input = page.root.querySelector('input[role="combobox"]') as HTMLInputElement;
    input.value = 'pun';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    const opts = Array.from(page.root.querySelectorAll('[role="option"]')).map(o => o.textContent);
    expect(opts.length).toBe(1);
    expect(opts[0]).toContain('Puno');
  });
});
