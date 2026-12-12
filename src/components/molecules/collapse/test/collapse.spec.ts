import { newSpecPage } from '@stencil/core/testing';
import { Collapse } from '../collapse';

describe('sami-collapse', () => {
  it('el botón controla la región y emite samiToggle', async () => {
    const page = await newSpecPage({ components: [Collapse], html: `<sami-collapse label="Más filtros"><p>Contenido</p></sami-collapse>` });
    const spy = jest.fn();
    page.root.addEventListener('samiToggle', (e: CustomEvent) => spy(e.detail));
    const btn = page.root.querySelector('.sami-collapse__toggle');
    const region = page.root.querySelector('.sami-collapse');
    expect(btn.getAttribute('aria-controls')).toBe(region.id);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    (btn as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(region.classList.contains('is-open')).toBe(true);
    expect(spy).toHaveBeenCalledWith(true);
  });
});
