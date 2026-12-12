import { newSpecPage } from '@stencil/core/testing';
import { TicketSelector } from '../ticket-selector';

const tickets = [
  { id: 'gen', name: 'General', price: 80, fee: 8 },
  { id: 'vip', name: 'VIP', price: 200, fee: 20, available: 5 },
  { id: 'old', name: 'Preventa', price: 60, status: 'ended' },
];

describe('sami-ticket-selector', () => {
  it('pinta tipos y estados', async () => {
    const page = await newSpecPage({ components: [TicketSelector], html: `<sami-ticket-selector currency="PEN"></sami-ticket-selector>` });
    page.root.tickets = tickets;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-tsel__item').length).toBe(3);
    expect(page.root.textContent).toContain('Venta cerrada');
    expect(page.root.querySelector('.sami-tsel__few')).not.toBeNull();
  });

  it('suma precio y cargos según la cantidad', async () => {
    const page = await newSpecPage({ components: [TicketSelector], html: `<sami-ticket-selector currency="PEN"></sami-ticket-selector>` });
    page.root.tickets = tickets;
    page.root.value = { gen: 2 };
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const stepper = page.root.querySelector('sami-quantity-stepper');
    stepper.dispatchEvent(new CustomEvent('samiChange', { detail: 3, bubbles: true }));
    await page.waitForChanges();
    const d = spy.mock.calls[spy.mock.calls.length - 1][0];
    expect(d.count).toBe(3);
    expect(d.total).toBe(264);
  });
});
