import { newSpecPage } from '@stencil/core/testing';
import { CardImage } from '../card-image';

describe('sami-card-image', () => {
  it('enlaza a url y reparte los hijos en sus slots', async () => {
    const page = await newSpecPage({
      components: [CardImage],
      html: `<sami-card-image url="/informe"><sami-span>1</sami-span><sami-img></sami-img><sami-paragraph>Sub</sami-paragraph><sami-paragraph>Título</sami-paragraph></sami-card-image>`,
    });
    expect(page.root.querySelector('a.sami-card-image').getAttribute('href')).toBe('/informe');
    expect(page.root.querySelector('sami-span').getAttribute('slot')).toBe('tag');
    const img = page.root.querySelector('sami-img');
    expect(img.getAttribute('slot')).toBe('background');
    expect(img.classList.contains('sami-card-image___background')).toBe(true);
    const ps = page.root.querySelectorAll('sami-paragraph');
    expect(ps[0].getAttribute('slot')).toBe('subtitle');
    expect(ps[1].getAttribute('slot')).toBe('title');
  });

  it('sin url apunta a #', async () => {
    const page = await newSpecPage({ components: [CardImage], html: `<sami-card-image></sami-card-image>` });
    expect(page.root.querySelector('a').getAttribute('href')).toBe('#');
  });
});
