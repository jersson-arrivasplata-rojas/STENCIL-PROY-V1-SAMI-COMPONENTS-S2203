import { newSpecPage } from '@stencil/core/testing';
import { StoreCard } from '../store-card';

describe('sami-store-card', () => {
  it('pinta nombre, envío gratis y tiempo', async () => {
    const page = await newSpecPage({ components: [StoreCard], html: `<sami-store-card heading="Sabores del Norte" cuisine="Peruana" delivery-time="25-35 min" delivery-fee="0" rating="4.7"></sami-store-card>` });
    expect(page.root.querySelector('.sami-scard__title').textContent).toContain('Sabores del Norte');
    expect(page.root.textContent).toContain('Envío gratis');
    expect(page.root.textContent).toContain('25-35 min');
  });

  it('cerrado indica cuándo abre', async () => {
    const page = await newSpecPage({ components: [StoreCard], html: `<sami-store-card heading="X" status="closed" opens-at="18:00"></sami-store-card>` });
    expect(page.root.textContent).toContain('18:00');
  });
});
