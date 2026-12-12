import { newSpecPage } from '@stencil/core/testing';
import { Subscriber } from '../subscriber';

describe('sami-subscriber', () => {
  const html = `<sami-subscriber><button part="close">Cerrar</button><div part="body">Suscríbete</div></sami-subscriber>`;

  it('empieza cerrado y show() lo abre', async () => {
    const page = await newSpecPage({ components: [Subscriber], html });
    const box = () => page.root.querySelector('.sami-subscriber');
    expect(box().classList.contains('sami-subscriber___active')).toBe(false);
    await page.root.show();
    await page.waitForChanges();
    expect(box().classList.contains('sami-subscriber___active')).toBe(true);
  });

  it('el botón part="close" alterna el panel', async () => {
    const page = await newSpecPage({ components: [Subscriber], html });
    const close = page.root.querySelector('[part="close"]') as HTMLElement;
    expect(close.getAttribute('slot')).toBe('close');
    expect(close.classList.contains('sami-subscriber___close')).toBe(true);
    close.click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-subscriber').classList.contains('sami-subscriber___active')).toBe(true);
  });
});
