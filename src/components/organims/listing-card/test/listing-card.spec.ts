import { newSpecPage } from '@stencil/core/testing';
import { ListingCard } from '../listing-card';

describe('sami-listing-card', () => {
  it('pinta título enlazado, ubicación, calificación y precio con símbolo local', async () => {
    const page = await newSpecPage({
      components: [ListingCard],
      html: `<sami-listing-card heading="Hostal Sol de Piedra" href="#/x" location="Cusco, Perú" rating="4.8" reviews="312" price="180" old-price="220" price-from price-unit="por noche" currency="PEN"></sami-listing-card>`,
    });
    const a = page.root.querySelector('a[href="#/x"]');
    expect(a.textContent).toContain('Hostal Sol de Piedra');
    const txt = page.root.textContent.replace(/\s+/g, ' ');
    expect(txt).toContain('Cusco, Perú');
    expect(txt).toContain('312 reseñas');
    expect(txt).toContain('Desde');
    expect(txt).toContain('S/ 180');
    expect(txt).toContain('S/ 220');
  });

  it('el corazón emite samiFavorite sin navegar', async () => {
    const page = await newSpecPage({ components: [ListingCard], html: `<sami-listing-card heading="Casa" href="#/x" images='["a.svg"]'></sami-listing-card>` });
    const spy = jest.fn();
    page.root.addEventListener('samiFavorite', (e: CustomEvent) => spy(e.detail));
    page.root.querySelector('sami-favorite-button').dispatchEvent(new CustomEvent('samiChange', { detail: true, bubbles: true }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(true);
    expect(page.root.favorite).toBe(true);
  });
});

describe('sami-listing-card: sin foto', () => {
  it('placeholder-icon muestra el icono de la categoría', async () => {
    const page = await newSpecPage({ components: [ListingCard], html: `<sami-listing-card heading="Qorikancha" placeholder-icon="landmark"></sami-listing-card>` });
    const ph = page.root.querySelector('.sami-lcard__placeholder');
    expect(ph.classList.contains('sami-lcard__placeholder--icon')).toBe(true);
    expect(ph.querySelector('sami-icon').getAttribute('name')).toBe('landmark');
  });
});
