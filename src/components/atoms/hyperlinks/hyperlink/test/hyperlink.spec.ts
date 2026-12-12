import { newSpecPage } from '@stencil/core/testing';
import { Hyperlink } from '../hyperlink';

describe('sami-hyperlink', () => {
  it('copia href, target e id al <a>', async () => {
    const page = await newSpecPage({ components: [Hyperlink], html: `<sami-hyperlink href="/docs" target="_blank" id="docs">Docs</sami-hyperlink>` });
    const a = page.root.querySelector('a');
    expect(a.getAttribute('href')).toBe('/docs');
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('id')).toBe('docs');
    expect(a.textContent).toContain('Docs');
  });

  it('aplica la variante y la posición', async () => {
    const page = await newSpecPage({ components: [Hyperlink], html: `<sami-hyperlink hyperlink-type="back" position="absolute">Volver</sami-hyperlink>` });
    const a = page.root.querySelector('a');
    expect(a.classList.contains('sami-hyperlink-back')).toBe(true);
    expect(a.classList.contains('sami-position-absolute')).toBe(true);
  });
});
