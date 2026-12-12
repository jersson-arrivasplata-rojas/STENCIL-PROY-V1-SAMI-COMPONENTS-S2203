import { newSpecPage } from '@stencil/core/testing';
import { Banner } from '../banner';

describe('sami-banner', () => {
  beforeEach(() => localStorage.clear());

  it('los tonos urgentes usan role=alert y el resto role=status', async () => {
    const a = await newSpecPage({ components: [Banner], html: `<sami-banner tone="danger" message="Error"></sami-banner>` });
    expect(a.root.querySelector('.sami-banner').getAttribute('role')).toBe('alert');
    const b = await newSpecPage({ components: [Banner], html: `<sami-banner tone="info" message="Info"></sami-banner>` });
    expect(b.root.querySelector('.sami-banner').getAttribute('role')).toBe('status');
  });

  it('descartado con storage-key no vuelve a mostrarse', async () => {
    const html = `<sami-banner dismissible storage-key="promo" message="Hola"></sami-banner>`;
    const page = await newSpecPage({ components: [Banner], html });
    await page.root.dismiss();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-banner')).toBeNull();
    const saved = page.win.localStorage.getItem('sami-banner:promo');
    expect(saved).not.toBeNull();
    // Otra visita (cada página de prueba tiene su propio almacenamiento: se copia el valor)
    const again = await newSpecPage({ components: [Banner], html: '' });
    again.win.localStorage.setItem('sami-banner:promo', saved);
    await again.setContent(html);
    expect(again.body.querySelector('sami-banner .sami-banner')).toBeNull();
  });
});
