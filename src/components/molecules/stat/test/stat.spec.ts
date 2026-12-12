import { newSpecPage } from '@stencil/core/testing';
import { Stat } from '../stat';

describe('sami-stat', () => {
  it('pinta valor, delta positivo como mejora y sparkline', async () => {
    const page = await newSpecPage({ components: [Stat], html: `<sami-stat label="MRR" value="268,4 mil US$" delta="12.4" trend="[1,2,3]"></sami-stat>` });
    expect(page.root.querySelector('.sami-stat__value').textContent).toBe('268,4 mil US$');
    expect(page.root.querySelector('.sami-stat__chip--good')).not.toBeNull();
    expect(page.root.querySelector('.sami-stat__trend')).not.toBeNull();
  });

  it('invert: subir es peor (p. ej. churn)', async () => {
    const page = await newSpecPage({ components: [Stat], html: `<sami-stat label="Churn" value="2,5 %" delta="0.4" invert></sami-stat>` });
    expect(page.root.querySelector('.sami-stat__chip--bad')).not.toBeNull();
  });

  it('loading muestra esqueleto y aria-busy', async () => {
    const page = await newSpecPage({ components: [Stat], html: `<sami-stat label="MRR" loading></sami-stat>` });
    expect(page.root.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(page.root.querySelector('.sami-stat__value')).toBeNull();
  });
});
