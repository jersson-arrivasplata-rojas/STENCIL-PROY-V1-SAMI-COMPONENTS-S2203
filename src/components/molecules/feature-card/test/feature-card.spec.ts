import { newSpecPage } from '@stencil/core/testing';
import { FeatureCard } from '../feature-card';

describe('sami-feature-card', () => {
  it('pinta número, viñetas y un único enlace en el título', async () => {
    const page = await newSpecPage({
      components: [FeatureCard],
      html: `<sami-feature-card number="01" heading="Estructuras metálicas" description="Diseño y montaje." items='["Planos","Montaje"]' href="/servicios/estructuras"></sami-feature-card>`,
    });
    expect(page.root.querySelector('.sami-feature__num').textContent).toBe('01');
    expect(page.root.querySelectorAll('.sami-feature__list li').length).toBe(2);
    const links = page.root.querySelectorAll('a');
    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toBe('/servicios/estructuras');
    expect(page.root.querySelector('.sami-feature__more').textContent).toContain('Ver más');
  });

  it('sin href no hay enlace y el título va en h3', async () => {
    const page = await newSpecPage({ components: [FeatureCard], html: `<sami-feature-card heading="Asesoría" icon="scale" badge="Nuevo"></sami-feature-card>` });
    expect(page.root.querySelector('a')).toBeNull();
    expect(page.root.querySelector('h3').textContent).toContain('Asesoría');
    expect(page.root.querySelector('.sami-feature__badge').textContent).toBe('Nuevo');
  });
});
