import { newSpecPage } from '@stencil/core/testing';
import { Share } from '../share';

describe('sami-share', () => {
  it('variante botones: un enlace por red', async () => {
    const page = await newSpecPage({ components: [Share], html: `<sami-share variant="buttons" url="https://norte.example/p/1" text="Mira esto"></sami-share>` });
    const items = page.root.querySelectorAll('.sami-share__item');
    expect(items.length).toBeGreaterThan(3);
    const wa = page.root.querySelector('a[href^="https://wa.me/"]');
    expect(wa).not.toBeNull();
    expect(wa.getAttribute('href')).toContain(encodeURIComponent('https://norte.example/p/1'));
  });
});
