import { newSpecPage } from '@stencil/core/testing';
import { Range } from '../range';

describe('sami-range', () => {
  it('usa un input range nativo con texto de valor formateado', async () => {
    const page = await newSpecPage({ components: [Range], html: `<sami-range label="Presupuesto" min="0" max="1000" value="250" value-format="currency"></sami-range>` });
    const inputs = page.root.querySelectorAll('input[type="range"]');
    expect(inputs.length).toBe(1);
    expect(inputs[0].getAttribute('aria-valuetext')).toContain('250');
    expect(page.root.querySelector('.sami-range__fill').getAttribute('style')).toContain('width: 25%');
  });

  it('con dual dibuja dos tiradores que no se cruzan', async () => {
    const page = await newSpecPage({ components: [Range], html: `<sami-range dual label="Precio" min="0" max="100" value="[20, 60]"></sami-range>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const [from] = Array.from(page.root.querySelectorAll('input')) as HTMLInputElement[];
    expect(from.getAttribute('aria-label')).toContain('Precio');
    from.value = '80';
    from.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    // El «desde» se detiene en el «hasta»
    expect(spy).toHaveBeenCalledWith([60, 60]);
  });
});
