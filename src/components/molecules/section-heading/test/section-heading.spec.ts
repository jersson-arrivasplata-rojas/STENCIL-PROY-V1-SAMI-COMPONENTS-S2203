import { newSpecPage } from '@stencil/core/testing';
import { SectionHeading } from '../section-heading';

describe('sami-section-heading', () => {
  it('pinta antetítulo, título h2 y descripción', async () => {
    const page = await newSpecPage({ components: [SectionHeading], html: `<sami-section-heading eyebrow="Servicios" heading="Qué hacemos" description="Tres líneas de trabajo."></sami-section-heading>` });
    expect(page.root.querySelector('.sami-sh__eyebrow').textContent).toBe('Servicios');
    expect(page.root.querySelector('h2.sami-sh__title').textContent).toBe('Qué hacemos');
    expect(page.root.querySelector('.sami-sh__actions')).toBeNull();
  });

  it('respeta el nivel y muestra las acciones', async () => {
    const page = await newSpecPage({ components: [SectionHeading], html: `<sami-section-heading heading="Blog" level="3" align="center"><a slot="actions" href="/blog">Ver todos</a></sami-section-heading>` });
    expect(page.root.querySelector('h3.sami-sh__title')).not.toBeNull();
    expect(page.root.querySelector('.sami-sh--center')).not.toBeNull();
    expect(page.root.querySelector('.sami-sh__actions a').getAttribute('href')).toBe('/blog');
  });

  it('pone el id en el título para aria-labelledby', async () => {
    const page = await newSpecPage({ components: [SectionHeading], html: `<sami-section-heading heading="Instalación" heading-id="instalacion-h"></sami-section-heading>` });
    expect(page.root.querySelector('h2').id).toBe('instalacion-h');
    const sin = await newSpecPage({ components: [SectionHeading], html: `<sami-section-heading heading="Otra"></sami-section-heading>` });
    expect(sin.root.querySelector('h2').hasAttribute('id')).toBe(false);
  });
});
