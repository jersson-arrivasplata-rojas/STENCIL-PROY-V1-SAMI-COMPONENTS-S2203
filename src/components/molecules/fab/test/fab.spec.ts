import { newSpecPage } from '@stencil/core/testing';
import { Fab } from '../fab';

describe('sami-fab', () => {
  it('modo menú abre las acciones', async () => {
    const page = await newSpecPage({
      components: [Fab],
      html: `<sami-fab kind="menu" label="Contacto" actions='[{"label":"WhatsApp","href":"https://wa.me/51900000000","icon":"message-square"},{"label":"Llamar","href":"tel:+51900000000","icon":"phone"}]'></sami-fab>`,
    });
    const main = page.root.querySelector('.sami-fab__main') as HTMLElement;
    expect(main.getAttribute('aria-expanded')).toBe('false');
    main.click();
    await page.waitForChanges();
    expect(main.getAttribute('aria-expanded')).toBe('true');
    expect(page.root.querySelectorAll('.sami-fab__menu a').length).toBe(2);
  });
});
