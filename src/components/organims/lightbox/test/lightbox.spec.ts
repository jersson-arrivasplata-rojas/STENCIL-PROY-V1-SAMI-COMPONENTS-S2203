import { newSpecPage } from '@stencil/core/testing';
import { Lightbox } from '../lightbox';

const IMGS = JSON.stringify([
  { src: 'a.jpg', alt: 'Oficina', caption: 'Sede central' },
  { src: 'b.jpg', alt: 'Equipo' },
  { src: 'c.jpg', alt: 'Evento' },
]);

describe('sami-lightbox', () => {
  it('las miniaturas son botones con nombre y la imagen decorativa', async () => {
    const page = await newSpecPage({ components: [Lightbox], html: `<sami-lightbox label="Galería" images='${IMGS}'></sami-lightbox>` });
    const thumbs = page.root.querySelectorAll('.sami-lightbox__thumb');
    expect(thumbs.length).toBe(3);
    expect(thumbs[1].getAttribute('aria-label')).toContain('Equipo');
    expect(thumbs[1].querySelector('img').getAttribute('alt')).toBe('');
  });

  it('abre en la imagen pulsada y pasa con las flechas', async () => {
    const page = await newSpecPage({ components: [Lightbox], html: `<sami-lightbox label="Galería" images='${IMGS}'></sami-lightbox>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelectorAll('.sami-lightbox__thumb')[0] as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-lightbox__img').getAttribute('alt')).toBe('Oficina');
    expect(page.root.querySelector('figcaption').textContent).toBe('Sede central');
    expect(page.root.querySelector('.sami-lightbox__count').textContent).toBe('Imagen 1 de 3');
    page.root.querySelector('dialog').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-lightbox__img').getAttribute('alt')).toBe('Evento');
    expect(spy).toHaveBeenLastCalledWith(2);
  });

  it('mosaic y celda de llamada a la acción', async () => {
    const page = await newSpecPage({
      components: [Lightbox],
      html: `<sami-lightbox layout="mosaic" label="Taller" images='${IMGS}'><a slot="cta" href="#cotizar">Cotizar</a></sami-lightbox>`,
    });
    expect(page.root.querySelector('.sami-lightbox__grid--mosaic')).not.toBeNull();
    const cta = page.root.querySelector('.sami-lightbox__cta a');
    expect(cta.getAttribute('href')).toBe('#cotizar');
    // La celda de acción va al final de la lista
    const items = page.root.querySelectorAll('.sami-lightbox__grid > li');
    expect(items[items.length - 1].classList.contains('sami-lightbox__cta')).toBe(true);
  });
});
