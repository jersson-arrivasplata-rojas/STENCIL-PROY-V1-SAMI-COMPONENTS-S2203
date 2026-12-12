import { newSpecPage } from '@stencil/core/testing';
import { LanguageSwitcher } from '../language-switcher';

describe('sami-language-switcher', () => {
  it('ofrece es, en y pt y marca el idioma de la página', async () => {
    const page = await newSpecPage({ components: [LanguageSwitcher], html: `<sami-language-switcher></sami-language-switcher>` });
    const items = page.root.querySelectorAll('sami-menu-item');
    expect(items.length).toBe(3);
    expect(Array.from(items).map(i => i.getAttribute('value'))).toEqual(['es', 'en', 'pt']);
    expect(page.root.value).toBe('es');
    expect(page.root.querySelector('.sami-language-switcher__code').textContent).toBe('ES');
  });

  it('al elegir cambia <html lang>, guarda y emite', async () => {
    const page = await newSpecPage({ components: [LanguageSwitcher], html: `<sami-language-switcher storage-key="t-lang"></sami-language-switcher>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', spy);
    page.root.querySelector('sami-popover').dispatchEvent(new CustomEvent('samiSelect', { detail: { value: 'pt', type: 'radio' }, bubbles: true }));
    await page.waitForChanges();
    expect(page.doc.documentElement.getAttribute('lang')).toBe('pt');
    expect(page.win.localStorage.getItem('t-lang')).toBe('pt');
    expect(spy.mock.calls[0][0].detail).toEqual({ value: 'pt' });
    expect(page.root.querySelector('button').getAttribute('aria-label')).toBe('Idioma: Português');
  });
});
