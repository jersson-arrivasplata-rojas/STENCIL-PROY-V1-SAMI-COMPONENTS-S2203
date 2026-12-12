import { newSpecPage } from '@stencil/core/testing';
import { OrderTracker } from '../order-tracker';

describe('sami-order-tracker', () => {
  it('marca los pasos hechos y el actual', async () => {
    const page = await newSpecPage({ components: [OrderTracker], html: `<sami-order-tracker current="preparing" order-id="N-1042"></sami-order-tracker>` });
    const steps = page.root.querySelectorAll('.sami-track__steps li');
    expect(steps.length).toBe(5);
    expect(steps[2].getAttribute('aria-current')).toBe('step');
    expect(page.root.textContent).toContain('N-1042');
  });

  it('cancelado lo indica', async () => {
    const page = await newSpecPage({ components: [OrderTracker], html: `<sami-order-tracker current="confirmed" status="cancelled"></sami-order-tracker>` });
    expect(page.root.textContent).toContain('Pedido cancelado');
  });
});
