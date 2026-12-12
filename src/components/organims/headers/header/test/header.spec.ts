import { newSpecPage } from '@stencil/core/testing';
import { Header } from '../header';

describe('sami-header', () => {
  it('pone las clases en el propio host', async () => {
    const page = await newSpecPage({ components: [Header], html: `<sami-header desktop position="sticky">Marca</sami-header>` });
    expect(page.root.classList.contains('sami-header')).toBe(true);
    expect(page.root.classList.contains('sami-header___desktop')).toBe(true);
    expect(page.root.classList.contains('sami-position-sticky')).toBe(true);
    expect(page.root.textContent).toContain('Marca');
  });
});
