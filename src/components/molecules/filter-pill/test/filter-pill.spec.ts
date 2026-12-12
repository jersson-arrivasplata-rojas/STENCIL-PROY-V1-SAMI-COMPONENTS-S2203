import { newSpecPage } from '@stencil/core/testing';
import { FilterPill } from '../filter-pill';

describe('sami-filter-pill', () => {
  it('en modo toggle alterna active y emite samiToggle', async () => {
    const page = await newSpecPage({ components: [FilterPill], html: `<sami-filter-pill label="Cancelación gratis" toggle></sami-filter-pill>` });
    const spy = jest.fn();
    page.root.addEventListener('samiToggle', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-fpill') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(true);
    expect(page.root.active).toBe(true);
    expect(page.root.querySelector('.sami-fpill').getAttribute('aria-pressed')).toBe('true');
  });

  it('con panel muestra el resumen o el contador y abre con aria-expanded', async () => {
    const page = await newSpecPage({ components: [FilterPill], html: `<sami-filter-pill label="Precio" summary="S/ 100 – S/ 250" actions><p>x</p></sami-filter-pill>` });
    expect(page.root.querySelector('.sami-fpill__text').textContent).toBe('S/ 100 – S/ 250');
    (page.root.querySelector('.sami-fpill') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-fpill').getAttribute('aria-expanded')).toBe('true');
  });
});
