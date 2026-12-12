import { newSpecPage } from '@stencil/core/testing';
import { ProductCard } from '../product-card';

describe('sami-product-card', () => {
  it('calcula el descuento', async () => {
    const page = await newSpecPage({ components: [ProductCard], html: `<sami-product-card heading="Combo familiar" price="60" old-price="80" currency="PEN"></sami-product-card>` });
    expect(page.root.querySelector('.sami-pcard__title').textContent).toContain('Combo familiar');
    expect(page.root.textContent).toContain('25');
    expect(page.root.querySelector('.sami-pcard__old')).not.toBeNull();
  });

  it('agotado lo indica', async () => {
    const page = await newSpecPage({ components: [ProductCard], html: `<sami-product-card heading="Postre" price="9" sold-out></sami-product-card>` });
    expect(page.root.querySelector('.sami-pcard__soldout')).not.toBeNull();
  });
});
