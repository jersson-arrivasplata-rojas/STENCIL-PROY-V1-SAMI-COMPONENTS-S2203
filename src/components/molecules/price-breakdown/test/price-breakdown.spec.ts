import { newSpecPage } from '@stencil/core/testing';
import { PriceBreakdown } from '../price-breakdown';

describe('sami-price-breakdown', () => {
  it('pinta líneas, descuentos con signo y el total con el símbolo local', async () => {
    const page = await newSpecPage({ components: [PriceBreakdown], html: `<sami-price-breakdown currency="PEN"></sami-price-breakdown>` });
    page.root.lines = [
      { label: 'S/ 180 × 3 noches', amount: 540 },
      { label: 'Descuento', amount: -43, tone: 'discount' },
    ];
    page.root.total = 497;
    await page.waitForChanges();
    const txt = page.root.textContent.replace(/[\s\u00a0\u202f]+/g, ' ');
    expect(txt).toContain('S/ 540');
    expect(txt).toMatch(/[−-]S\/ 43/);
    expect(page.root.querySelector('.sami-pbd__total').textContent.replace(/[\u00a0\u202f]/g, ' ')).toContain('S/ 497');
  });
});
