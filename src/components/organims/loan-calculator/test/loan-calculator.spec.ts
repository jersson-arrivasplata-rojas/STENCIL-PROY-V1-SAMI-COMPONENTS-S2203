import { newSpecPage } from '@stencil/core/testing';
import { LoanCalculator } from '../loan-calculator';

describe('sami-loan-calculator', () => {
  it('calcula la cuota con sistema francés', async () => {
    const page = await newSpecPage({ components: [LoanCalculator], html: `<sami-loan-calculator price="500000" down-payment="20" rate="9" years="20"></sami-loan-calculator>` });
    const r = await page.root.getResult();
    expect(r.financed).toBe(400000);
    expect(r.installment).toBeGreaterThan(3400);
    expect(r.installment).toBeLessThan(3600);
    expect(r.totalPaid).toBeGreaterThan(r.financed);
    expect(page.root.querySelector('.sami-loan__monthly')).not.toBeNull();
  });

  it('acepta las monedas como lista o como arreglo JSON', async () => {
    const json = await newSpecPage({ components: [LoanCalculator], html: `<sami-loan-calculator price="100000" currencies='["PEN","USD"]'></sami-loan-calculator>` });
    const segJson: any = json.root.querySelector('sami-segmented');
    expect(segJson).not.toBeNull();
    const opts = segJson.options || JSON.parse(segJson.getAttribute('options') || '[]');
    expect(opts.map((o: any) => o.value)).toEqual(['PEN', 'USD']);

    const one = await newSpecPage({ components: [LoanCalculator], html: `<sami-loan-calculator price="100000" currencies="PEN"></sami-loan-calculator>` });
    expect(one.root.querySelector('sami-segmented')).toBeNull();
  });
});
