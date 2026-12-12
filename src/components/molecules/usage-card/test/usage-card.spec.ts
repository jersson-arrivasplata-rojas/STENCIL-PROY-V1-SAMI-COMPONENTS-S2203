import { newSpecPage } from '@stencil/core/testing';
import { UsageCard } from '../usage-card';
import { Progress } from '../../../atoms/progress/progress';

describe('sami-usage-card', () => {
  it('título, descripción, barra y enlace', async () => {
    const page = await newSpecPage({
      components: [UsageCard, Progress],
      html: `<sami-usage-card heading="Créditos" description="Se renuevan el 1 de enero" value="6800" max="10000" value-text="6.800 de 10.000" href="#/plan"></sami-usage-card>`,
    });
    const sec = page.root.querySelector('section.sami-usage');
    expect(page.root.querySelector(`#${sec.getAttribute('aria-labelledby')}`).textContent).toBe('Créditos');
    const bar = page.root.querySelector('sami-progress') as any;
    expect(bar.value).toBe(6800);
    expect(bar.max).toBe(10000);
    expect(bar.valueText).toBe('6.800 de 10.000');
    expect(page.root.querySelector('a.sami-usage__link').textContent).toBe('Ampliar el plan');
  });
});
