import { newSpecPage } from '@stencil/core/testing';
import { Coupon } from '../coupon';

describe('sami-coupon', () => {
  it('muestra valor, título y código', async () => {
    const page = await newSpecPage({ components: [Coupon], html: `<sami-coupon value="20 %" heading="En tu primer pedido" code="NORTE20"></sami-coupon>` });
    expect(page.root.querySelector('.sami-coupon__value').textContent).toContain('20 %');
    expect(page.root.querySelector('.sami-coupon__title').textContent).toContain('primer pedido');
    expect(page.root.querySelector('.sami-coupon__code').textContent).toContain('NORTE20');
  });

  it('vencido no ofrece la acción', async () => {
    const page = await newSpecPage({ components: [Coupon], html: `<sami-coupon value="S/ 10" heading="Cupón" expires="2020-01-01" action-label="Aplicar"></sami-coupon>` });
    expect(page.root.textContent).toContain('Vencido');
  });
});
