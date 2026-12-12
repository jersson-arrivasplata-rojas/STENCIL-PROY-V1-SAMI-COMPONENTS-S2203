import { newSpecPage } from '@stencil/core/testing';
import { ProductOptions } from '../product-options';

const groups = [
  { id: 'size', label: 'Tamaño', type: 'single', min: 1, max: 1, options: [{ id: 'm', label: 'Mediano' }, { id: 'l', label: 'Grande', price: 6 }] },
  { id: 'extra', label: 'Extras', type: 'multi', min: 0, max: 2, options: [{ id: 'q', label: 'Queso', price: 3 }, { id: 'p', label: 'Palta', price: 4 }] },
];

describe('sami-product-options', () => {
  it('un grupo obligatorio sin elegir no valida', async () => {
    const page = await newSpecPage({ components: [ProductOptions], html: `<sami-product-options base-price="20"></sami-product-options>` });
    page.root.groups = groups;
    await page.waitForChanges();
    expect(await page.root.validate()).toBe(false);
  });

  it('suma los precios de las opciones', async () => {
    const page = await newSpecPage({ components: [ProductOptions], html: `<sami-product-options base-price="20"></sami-product-options>` });
    page.root.groups = groups;
    page.root.value = { size: { l: 1 }, extra: { q: 1 } };
    await page.waitForChanges();
    const d = await page.root.getDetail();
    expect(d.unitPrice).toBe(29);
    expect(d.valid).toBe(true);
  });
});
