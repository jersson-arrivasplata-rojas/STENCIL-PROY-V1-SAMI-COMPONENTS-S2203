import { newSpecPage } from '@stencil/core/testing';
import { Pricing } from '../pricing';

const plans = [
  { id: 'basic', name: 'Básico', price: 0, features: ['1 curso'] },
  { id: 'pro', name: 'Pro', price: { monthly: 20, annual: 144 }, highlighted: true, badge: 'Más elegido', features: ['Todo', { text: 'Certificados', included: true }, { text: 'Mentorías', included: false }] },
];

describe('sami-pricing', () => {
  it('pinta planes y destaca uno', async () => {
    const page = await newSpecPage({ components: [Pricing], html: `<sami-pricing currency="USD"></sami-pricing>` });
    page.root.plans = plans;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-pricing__plan').length).toBe(2);
    expect(page.root.querySelector('.sami-pricing__badge').textContent).toContain('Más elegido');
  });

  it('el plan anual muestra el precio por mes', async () => {
    const page = await newSpecPage({ components: [Pricing], html: `<sami-pricing currency="USD" billing="annual"></sami-pricing>` });
    page.root.plans = plans;
    await page.waitForChanges();
    const price = page.root.querySelectorAll('.sami-pricing__price')[1].textContent;
    expect(price).toMatch(/12/);
  });

  it('plan actual desactivado y precio en texto', async () => {
    const page = await newSpecPage({ components: [Pricing], html: `<sami-pricing currency="USD"></sami-pricing>` });
    page.root.plans = [
      { id: 'g', name: 'Growth', price: 29, current: true },
      { id: 'e', name: 'Enterprise', price: 0, priceLabel: 'A medida', cta: 'Hablar con ventas' },
    ];
    await page.waitForChanges();
    const plans = page.root.querySelectorAll('.sami-pricing__plan');
    expect(plans[0].classList.contains('is-current')).toBe(true);
    expect(plans[0].querySelector('.sami-pricing__badge').textContent).toBe('Tu plan');
    expect(plans[0].querySelector('sami-button').hasAttribute('disabled')).toBe(true);
    expect(plans[1].querySelector('.sami-pricing__price').textContent).toBe('A medida');
  });
});
