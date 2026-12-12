import { newSpecPage } from '@stencil/core/testing';
import { Img } from '../img';

describe('sami-img', () => {
  it('renderiza <img> con src, alt y tamaño', async () => {
    const page = await newSpecPage({ components: [Img], html: `<sami-img src="/logo.png" alt="Logo" width="120" height="40"></sami-img>` });
    const img = page.root.querySelector('img');
    expect(img.getAttribute('src')).toBe('/logo.png');
    expect(img.getAttribute('alt')).toBe('Logo');
    expect(img.getAttribute('width')).toBe('120');
    expect(img.getAttribute('height')).toBe('40');
  });

  it('aplica object-fit', async () => {
    const page = await newSpecPage({ components: [Img], html: `<sami-img src="/a.png" alt="" object-fit="contain"></sami-img>` });
    expect(page.root.querySelector('img').classList.contains('sami-object-fit-contain')).toBe(true);
  });
});
