import { newSpecPage } from '@stencil/core/testing';
import { RangeCalendar } from '../range-calendar';

describe('sami-range-calendar', () => {
  it('calcula las noches del rango', async () => {
    const page = await newSpecPage({ components: [RangeCalendar], html: `<sami-range-calendar min="none" month="2027-01" value="2027-01-14/2027-01-17"></sami-range-calendar>` });
    const v = await page.root.getValue();
    expect(v.start).toBe('2027-01-14');
    expect(v.end).toBe('2027-01-17');
    expect(v.nights).toBe(3);
  });

  it('dos clics eligen inicio y fin y emiten samiComplete', async () => {
    const page = await newSpecPage({ components: [RangeCalendar], html: `<sami-range-calendar min="none" month="2027-01" months="1"></sami-range-calendar>` });
    const done = jest.fn();
    page.root.addEventListener('samiComplete', (e: CustomEvent) => done(e.detail));
    (page.root.querySelector('[data-date="2027-01-10"]') as HTMLElement).click();
    await page.waitForChanges();
    (page.root.querySelector('[data-date="2027-01-12"]') as HTMLElement).click();
    await page.waitForChanges();
    expect(done).toHaveBeenCalledTimes(1);
    expect(done.mock.calls[0][0].nights).toBe(2);
  });

  it('marca la tarifa más baja del mes', async () => {
    const page = await newSpecPage({ components: [RangeCalendar], html: `<sami-range-calendar min="none" month="2027-01" months="1" currency="PEN" prices='{"2027-01-05":200,"2027-01-06":150,"2027-01-07":180}'></sami-range-calendar>` });
    expect(page.root.querySelector('[data-date="2027-01-06"]').getAttribute('aria-label')).toContain('precio más bajo');
    expect(page.root.querySelector('[data-date="2027-01-05"]').getAttribute('aria-label')).not.toContain('precio más bajo');
  });
});
