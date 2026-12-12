import { newSpecPage } from '@stencil/core/testing';
import { Main } from '../main';

describe('sami-main', () => {
  it('aplica el ancho y expone el slot "main"', async () => {
    const page = await newSpecPage({ components: [Main], html: `<sami-main width="80%"><div slot="main">Contenido</div></sami-main>` });
    const main = page.root.querySelector('.sami-main') as HTMLElement;
    expect(main.style.width).toBe('80%');
    expect(page.root.querySelector('[slot="main"]').textContent).toBe('Contenido');
  });
});
