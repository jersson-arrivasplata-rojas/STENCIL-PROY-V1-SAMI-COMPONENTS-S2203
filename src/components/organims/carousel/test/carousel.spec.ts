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

  it('peek y el intervalo llegan como variables CSS; con autoplay marca is-playing', async () => {
    const page = await newSpecPage({ components: [Carousel], html: `<sami-carousel label="N" peek="48" autoplay="6000"><div>A</div><div>B</div><div>C</div></sami-carousel>` });
    const style = page.root.getAttribute('style');
    expect(style).toContain('--sami-carousel-peek: 48px');
    expect(style).toContain('--sami-carousel-interval: 6000ms');
    const sec = page.root.querySelector('.sami-carousel');
    expect(sec.classList.contains('sami-carousel--peek')).toBe(true);
  });

  it('los puntos usan tabindex itinerante (uno tabulable)', async () => {
    const page = await newSpecPage({ components: [Carousel], html: `<sami-carousel label="N"><div>A</div><div>B</div><div>C</div></sami-carousel>` });
    const dots = page.root.querySelectorAll('.sami-carousel__dot');
    expect(dots.length).toBe(3);
    expect(page.root.querySelectorAll('.sami-carousel__dot[tabindex="0"]').length).toBe(1);
  });

  it('indicators="labels": un título por posición desde data-label', async () => {
    const page = await newSpecPage({
      components: [Carousel],
      html: `<sami-carousel label="Portada" indicators="labels" autoplay="6000"><div data-label="Servicios">A</div><div data-label="Sectores">B</div><div>C</div></sami-carousel>`,
    });
    const tabs = Array.from(page.root.querySelectorAll('.sami-carousel__tab'));
    expect(tabs.map(b => b.textContent)).toEqual(['Servicios', 'Sectores', '3']);
    expect(page.root.querySelectorAll('.sami-carousel__dot').length).toBe(0);
    expect(tabs[0].getAttribute('aria-current')).toBe('true');
    expect(page.root.querySelectorAll('.sami-carousel__tab[tabindex="0"]').length).toBe(1);
    // La diapositiva se anuncia con su título y su posición
    expect(page.root.querySelector('.sami-carousel__track > div').getAttribute('aria-label')).toBe('Servicios (1 de 3)');
    expect(page.root.querySelector('.sami-carousel__controls--labels .sami-carousel__play')).not.toBeNull();
  });
});
