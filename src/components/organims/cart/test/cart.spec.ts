import { newSpecPage } from '@stencil/core/testing';
import { Cart } from '../cart';

const items = [
  { id: 'a', name: 'Lomo saltado', price: 32, quantity: 2 },
  { id: 'b', name: 'Chicha morada 1 L', price: 12, quantity: 1 },
];

describe('sami-cart', () => {
  it('calcula subtotal y total con envío', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart currency="PEN" delivery-fee="5"></sami-cart>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-cart__item').length).toBe(2);
    const total = page.root.querySelector('.sami-cart__total').textContent.replace(/\s/g, ' ');
    expect(total).toMatch(/81[.,]00/);
  });

  it('bloquea el pago por debajo del pedido mínimo', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart currency="PEN" min-order="100"></sami-cart>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-cart__min')).not.toBeNull();
  });

  it('vacío muestra el estado vacío', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart></sami-cart>` });
    expect(page.root.querySelector('sami-empty-state')).not.toBeNull();
  });

  it('hide-checkout oculta el botón de pago y el aviso de mínimo', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart currency="PEN" min-order="100" hide-checkout></sami-cart>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-cart__min')).toBeNull();
    expect(page.root.querySelector('.sami-cart__cta')).toBeNull();
  });

  it('no muestra la meta de envío gratis si el envío ya es gratis', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart currency="PEN" delivery-fee="0" free-delivery-from="120"></sami-cart>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-cart__goal')).toBeNull();
  });

  it('hide-summary oculta el resumen de importes', async () => {
    const page = await newSpecPage({ components: [Cart], html: `<sami-cart currency="PEN" hide-summary hide-checkout></sami-cart>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-cart__sum')).toBeNull();
    expect(page.root.querySelectorAll('.sami-cart__item').length).toBe(2);
  });
});
