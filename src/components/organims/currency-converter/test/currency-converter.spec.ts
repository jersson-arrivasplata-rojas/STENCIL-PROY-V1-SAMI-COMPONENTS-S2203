import { newSpecPage } from '@stencil/core/testing';
import { CurrencyConverter } from '../currency-converter';

describe('sami-currency-converter', () => {
  it('compra dólares a precio de venta', async () => {
    const page = await newSpecPage({ components: [CurrencyConverter], html: `<sami-currency-converter buy="3.7" sell="3.75" amount="1000" direction="buy-base"></sami-currency-converter>` });
    const d = await page.root.getDetail();
    expect(d.rate).toBe(3.75);
    expect(Math.round(d.receive * 100) / 100).toBeCloseTo(1000 / 3.75, 1);
  });

  it('vende dólares a precio de compra', async () => {
    const page = await newSpecPage({ components: [CurrencyConverter], html: `<sami-currency-converter buy="3.7" sell="3.75" amount="100" direction="sell-base"></sami-currency-converter>` });
    const d = await page.root.getDetail();
    expect(d.rate).toBe(3.7);
    expect(d.receive).toBeCloseTo(370, 2);
  });
});
