import { newSpecPage } from '@stencil/core/testing';
import { SeatMap } from '../seat-map';

const zones = [{ id: 'pl', label: 'Platea', price: 80 }];
const rows = [
  { label: 'A', zone: 'pl', seats: 'oo_oo' },
  { label: 'B', zone: 'pl', seats: 4 },
];

describe('sami-seat-map', () => {
  it('pinta filas, pasillos y ocupados', async () => {
    const page = await newSpecPage({ components: [SeatMap], html: `<sami-seat-map></sami-seat-map>` });
    page.root.zones = zones;
    page.root.rows = rows;
    page.root.taken = ['A1'];
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-seats__seat').length).toBe(8);
    expect(page.root.querySelectorAll('.sami-seats__gap').length).toBe(1);
    expect(page.root.querySelectorAll('.sami-seats__seat.is-taken').length).toBe(1);
  });

  it('elegir un asiento emite el total', async () => {
    const page = await newSpecPage({ components: [SeatMap], html: `<sami-seat-map></sami-seat-map>` });
    page.root.zones = zones;
    page.root.rows = rows;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelectorAll('.sami-seats__seat')[0] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.calls[0][0].total).toBe(80);
    expect((await page.root.getSelection()).value).toEqual(['A1']);
  });
});
