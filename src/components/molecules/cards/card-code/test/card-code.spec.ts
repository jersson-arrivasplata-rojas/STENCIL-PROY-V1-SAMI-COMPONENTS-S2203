import { newSpecPage } from '@stencil/core/testing';
import { CardCode } from '../card-code';

describe('sami-card-code', () => {
  it('muestra títulos, imagen, autor e id', async () => {
    const page = await newSpecPage({
      components: [CardCode],
      html: `<div><div><div><sami-card-code identify="demo" title-image="Botón" subtitle-image="Atom" content-title="Uso" content-subtitle="Ejemplo" author-email="dev@sami.io" background-image="/img.png" type="foto"></sami-card-code></div></div></div>`,
    });
    const root = page.body.querySelector('sami-card-code');
    const card = root.querySelector('.sami-card-code');
    expect(card.getAttribute('id')).toBe('sami-card-code___demo');
    expect(root.querySelector('.sami-card-code___section-one .sami-card-code___title').textContent).toBe('Botón');
    expect(root.querySelector('.sami-card-code___section-two .sami-card-code___title').textContent.trim()).toBe('Uso');
    expect(root.querySelector('.sami-card-code___author').textContent).toBe('dev@sami.io');
    const img = root.querySelector('img');
    expect(img.getAttribute('src')).toBe('/img.png');
    expect(img.className).toBe('foto');
  });

  it('box marca la tarjeta como activa', async () => {
    const page = await newSpecPage({ components: [CardCode], html: `<div><div><div><sami-card-code box></sami-card-code></div></div></div>` });
    expect(page.body.querySelector('.sami-card-code').classList.contains('active')).toBe(true);
  });
});
