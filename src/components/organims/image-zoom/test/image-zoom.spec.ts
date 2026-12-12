import { newSpecPage } from '@stencil/core/testing';
import { ImageZoom } from '../image-zoom';

const images = [
  { src: 'a.jpg', alt: 'Vista frontal' },
  { src: 'b.jpg', alt: 'Vista lateral' },
  { src: 'c.jpg', alt: 'Detalle' },
];

describe('sami-image-zoom', () => {
  it('una imagen sin miniaturas', async () => {
    const page = await newSpecPage({ components: [ImageZoom], html: `<sami-image-zoom src="a.jpg" alt="Mochila"></sami-image-zoom>` });
    expect(page.root.querySelector('.sami-zoom__main img').getAttribute('alt')).toBe('Mochila');
    expect(page.root.querySelector('.sami-zoom__thumbs')).toBeNull();
  });

  it('galería con miniaturas en tabindex itinerante y cambio de imagen', async () => {
    const page = await newSpecPage({ components: [ImageZoom], html: `<sami-image-zoom></sami-image-zoom>` });
    page.root.images = images;
    await page.waitForChanges();
    const thumbs = page.root.querySelectorAll('.sami-zoom__thumb');
    expect(thumbs.length).toBe(3);
    expect(thumbs[0].getAttribute('tabindex')).toBe('0');
    expect(thumbs[1].getAttribute('tabindex')).toBe('-1');
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (ev: CustomEvent) => spy(ev.detail));
    (thumbs[2] as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(page.root.index).toBe(2);
    expect(spy).toHaveBeenCalled();
    expect(page.root.querySelector('.sami-zoom__main img').getAttribute('src')).toBe('c.jpg');
    expect(thumbs[2].getAttribute('aria-pressed')).toBe('true');
  });

  it('acepta la lista como JSON y oculta miniaturas con thumbs="none"', async () => {
    const page = await newSpecPage({ components: [ImageZoom], html: `<sami-image-zoom thumbs="none" images='${JSON.stringify(images)}'></sami-image-zoom>` });
    expect(page.root.querySelector('.sami-zoom__thumbs')).toBeNull();
    expect(page.root.querySelector('.sami-zoom__main img').getAttribute('src')).toBe('a.jpg');
  });
});
