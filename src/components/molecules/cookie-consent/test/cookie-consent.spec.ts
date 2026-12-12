import { newSpecPage } from '@stencil/core/testing';
import { CookieConsent } from '../cookie-consent';

describe('sami-cookie-consent', () => {
  beforeEach(() => window.localStorage.clear());

  it('se abre sin consentimiento guardado y «Aceptar todas» lo guarda', async () => {
    const page = await newSpecPage({ components: [CookieConsent], html: `<sami-cookie-consent storage-key="t-cookies"></sami-cookie-consent>` });
    expect(page.root.querySelector('.sami-cookie__title')).not.toBeNull();
    const spy = jest.fn();
    page.root.addEventListener('samiConsent', (e: CustomEvent) => spy(e.detail));
    const btns = Array.from(page.root.querySelectorAll('sami-button')) as HTMLElement[];
    const accept = btns.find(b => (b.getAttribute('label') || b.textContent || '').indexOf('Aceptar todas') >= 0);
    expect(accept).toBeTruthy();
    accept.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    const consent = await page.root.getConsent();
    expect(consent.categories.analytics).toBe(true);
    expect(window.localStorage.getItem('t-cookies')).toBeTruthy();
  });
});
