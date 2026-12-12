import { newSpecPage } from '@stencil/core/testing';
import { Carousel } from '../carousel';

describe('sami-carousel', () => {
  it('etiqueta las diapositivas y crea un punto por posición', async () => {
    const page = await newSpecPage({
      components: [Carousel],
      html: `<sami-carousel label="Novedades"><div>A</div><div>B</div><div>C</div></sami-carousel>`,
    });
    const region = page.root.querySelector('section');
    expect(region.getAttribute('aria-roledescription')).toBe('Carrusel');
    expect(region.getAttribute('aria-label')).toBe('Novedades');
    const slides = page.root.querySelectorAll('.sami-carousel__track > div');
    expect(slides[1].getAttribute('aria-roledescription')).toBe('diapositiva');
    expect(slides[1].getAttribute('aria-label')).toBe('2 de 3');
    expect(page.root.querySelectorAll('.sami-carousel__dot').length).toBe(3);
    expect(page.root.querySelector('.sami-carousel__dot[aria-current="true"]')).not.toBeNull();
    // Al inicio no hay «anterior»
    expect(page.root.querySelector('.sami-carousel__arrow--prev').hasAttribute('disabled')).toBe(true);
  });

  it('con autoplay ofrece el botón de pausa', async () => {
    const page = await newSpecPage({ components: [Carousel], html: `<sami-carousel label="N" autoplay="5000"><div>A</div><div>B</div></sami-carousel>` });
    expect(page.root.querySelector('.sami-carousel__play')).not.toBeNull();
  });
});
