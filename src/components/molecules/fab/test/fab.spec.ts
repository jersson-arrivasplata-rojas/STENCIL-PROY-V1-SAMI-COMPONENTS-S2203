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

  it('con heading el menú es una tarjeta con cabecera', async () => {
    const actions = JSON.stringify([{ label: 'WhatsApp', icon: 'message-square', href: 'https://example.com' }, { label: 'Llamar', icon: 'phone', href: 'tel:+51900000000' }]);
    const page = await newSpecPage({ components: [Fab], html: `<sami-fab kind="menu" heading="Norte Labs" description="Responde en minutos" actions='${actions}'></sami-fab>` });
    const panel = page.root.querySelector('.sami-fab__panel');
    expect(panel).not.toBeNull();
    expect(panel.hasAttribute('hidden')).toBe(true);
    const main = page.root.querySelector('.sami-fab__main') as HTMLButtonElement;
    expect(main.getAttribute('aria-controls')).toBe(panel.id);
    main.click();
    await page.waitForChanges();
    expect(panel.hasAttribute('hidden')).toBe(false);
    const title = page.root.querySelector('.sami-fab__phead strong');
    expect(panel.getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.textContent).toBe('Norte Labs');
    expect(page.root.querySelector('.sami-fab__phead span').textContent).toBe('Responde en minutos');
    expect(page.root.querySelectorAll('.sami-fab__menu--panel a').length).toBe(2);
  });
});
