import { newSpecPage } from '@stencil/core/testing';
import { Hero } from '../hero';

describe('sami-hero', () => {
  it('split con imagen y cifras en una lista de definiciones', async () => {
    const page = await newSpecPage({
      components: [Hero],
      html: `<sami-hero heading="Ingeniería que se entrega a tiempo" eyebrow="Norte Labs" image="/img/planta.jpg" image-alt="Planta" stats='[{"value":"+120","label":"Proyectos"}]'></sami-hero>`,
    });
    expect(page.root.querySelector('h1.sami-hero__title').textContent).toBe('Ingeniería que se entrega a tiempo');
    expect(page.root.querySelector('.sami-hero--media')).not.toBeNull();
    expect(page.root.querySelector('.sami-hero__media img').getAttribute('alt')).toBe('Planta');
    expect(page.root.querySelector('.sami-hero__stat dt').textContent).toBe('Proyectos');
    expect(page.root.querySelector('.sami-hero__stat dd').textContent).toBe('+120');
  });

  it('cover pone la imagen de fondo decorativa y bloquea URLs peligrosas', async () => {
    const page = await newSpecPage({ components: [Hero], html: `<sami-hero layout="cover" level="2" heading="A" image="/bg.jpg"></sami-hero>` });
    expect(page.root.querySelector('h2')).not.toBeNull();
    expect(page.root.querySelector('.sami-hero__bg img').getAttribute('alt')).toBe('');
    const bad = await newSpecPage({ components: [Hero], html: `<sami-hero heading="A" image="javascript:alert(1)"></sami-hero>` });
    expect(bad.root.querySelector('img')).toBeNull();
  });
});
