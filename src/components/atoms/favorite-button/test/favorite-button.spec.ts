import { newSpecPage } from '@stencil/core/testing';
import { FavoriteButton } from '../favorite-button';

describe('sami-favorite-button', () => {
  it('alterna aria-pressed y emite samiChange', async () => {
    const page = await newSpecPage({ components: [FavoriteButton], html: `<sami-favorite-button label="Guardar Casa"></sami-favorite-button>` });
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    btn.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(true);
    expect(page.root.querySelector('button').getAttribute('aria-pressed')).toBe('true');
  });
});
