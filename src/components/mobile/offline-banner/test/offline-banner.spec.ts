import { newSpecPage } from '@stencil/core/testing';
import { OfflineBanner } from '../offline-banner';

describe('sami-offline-banner', () => {
  it('con conexión no muestra nada pero deja la región de estado', async () => {
    const page = await newSpecPage({ components: [OfflineBanner], html: `<sami-offline-banner></sami-offline-banner>` });
    const region = page.root.querySelector('.sami-offline');
    expect(region.getAttribute('role')).toBe('status');
    expect(region.textContent).toBe('');
    expect(page.root.classList.contains('is-shown')).toBe(false);
    expect(await page.root.isOnline()).toBe(true);
  });

  it('avisa sin conexión y al volver, y emite samiNetworkChange', async () => {
    const page = await newSpecPage({ components: [OfflineBanner], html: `<sami-offline-banner online-duration="40"></sami-offline-banner>` });
    const spy = jest.fn();
    page.root.addEventListener('samiNetworkChange', spy);
    page.win.dispatchEvent(new Event('offline'));
    await page.waitForChanges();
    expect(page.root.classList.contains('is-shown')).toBe(true);
    expect(page.root.querySelector('.sami-offline').textContent).toBe('Sin conexión. Los cambios se guardarán al volver.');
    page.win.dispatchEvent(new Event('online'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-offline').textContent).toBe('Conexión recuperada');
    expect(page.root.querySelector('.sami-offline').classList.contains('is-online')).toBe(true);
    await new Promise(r => setTimeout(r, 80));
    await page.waitForChanges();
    expect(page.root.classList.contains('is-shown')).toBe(false);
    expect(spy.mock.calls.map(c => c[0].detail.online)).toEqual([false, true]);
  });

  it('textos propios', async () => {
    const page = await newSpecPage({ components: [OfflineBanner], html: `<sami-offline-banner position="inline" offline-text="Trabajando sin red"></sami-offline-banner>` });
    page.win.dispatchEvent(new Event('offline'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-offline').textContent).toBe('Trabajando sin red');
    expect(page.root.getAttribute('position')).toBe('inline');
  });
});
