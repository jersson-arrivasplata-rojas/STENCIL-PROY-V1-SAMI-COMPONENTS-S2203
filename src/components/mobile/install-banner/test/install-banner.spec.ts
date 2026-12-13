import { newSpecPage } from '@stencil/core/testing';
import { InstallBanner } from '../install-banner';

const promptEvent = (outcome: string) => {
  const ev: any = new Event('beforeinstallprompt', { cancelable: true });
  ev.prompt = jest.fn();
  ev.userChoice = Promise.resolve({ outcome });
  return ev;
};

describe('sami-install-banner', () => {
  it('oculto hasta que el navegador ofrece instalar', async () => {
    const page = await newSpecPage({ components: [InstallBanner], html: `<sami-install-banner heading="Norte Pedidos"></sami-install-banner>` });
    expect(page.root.hasAttribute('hidden')).toBe(true);
    const ev = promptEvent('accepted');
    page.win.dispatchEvent(ev);
    await page.waitForChanges();
    expect(ev.defaultPrevented).toBe(true);
    expect(page.root.hasAttribute('hidden')).toBe(false);
    expect(page.root.querySelector('.sami-install').getAttribute('aria-label')).toBe('Instalar la app');
    expect(page.root.querySelector('strong').textContent).toBe('Norte Pedidos');
  });

  it('Instalar abre el aviso del navegador y emite el resultado', async () => {
    const page = await newSpecPage({ components: [InstallBanner], html: `<sami-install-banner heading="Norte Pedidos"></sami-install-banner>` });
    const spy = jest.fn();
    page.root.addEventListener('samiInstall', spy);
    const ev = promptEvent('accepted');
    page.win.dispatchEvent(ev);
    await page.waitForChanges();
    await page.root.install();
    await page.waitForChanges();
    expect(ev.prompt).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ outcome: 'accepted' });
    expect(page.root.hasAttribute('hidden')).toBe(true);
  });

  it('cerrar lo pospone y emite samiDismiss', async () => {
    const page = await newSpecPage({ components: [InstallBanner], html: `<sami-install-banner storage-key="norte-install" preview></sami-install-banner>` });
    const spy = jest.fn();
    page.root.addEventListener('samiDismiss', spy);
    const close = page.root.querySelector('.sami-install__close') as HTMLElement;
    expect(close.getAttribute('aria-label')).toBe('Cerrar');
    close.click();
    await page.waitForChanges();
    expect(page.root.hasAttribute('hidden')).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(+page.win.localStorage.getItem('norte-install')).toBeGreaterThan(0);
    // Pospuesto: un nuevo aviso del navegador no lo vuelve a mostrar
    await page.setContent(`<sami-install-banner storage-key="norte-install"></sami-install-banner>`);
    page.win.dispatchEvent(promptEvent('dismissed'));
    await page.waitForChanges();
    expect(page.body.querySelector('sami-install-banner').hasAttribute('hidden')).toBe(true);
  });

  it('el icono pasa por safeUrl', async () => {
    const page = await newSpecPage({ components: [InstallBanner], html: `<sami-install-banner preview icon="javascript:alert(1)"></sami-install-banner>` });
    expect(page.root.querySelector('img')).toBeNull();
    expect(page.root.querySelector('.sami-install__icon.is-glyph')).not.toBeNull();
  });
});
