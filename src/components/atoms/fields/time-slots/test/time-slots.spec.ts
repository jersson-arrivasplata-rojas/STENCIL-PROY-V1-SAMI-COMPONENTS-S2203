import { newSpecPage } from '@stencil/core/testing';
import { TimeSlots } from '../time-slots';

// 2026-12-14 es lunes
const base = `start="2026-12-14" days="7" from="09:00" to="11:00" interval="30" min="none"`;

describe('sami-time-slots', () => {
  it('dos grupos de radios: días y horas, con el domingo cerrado', async () => {
    const page = await newSpecPage({ components: [TimeSlots], html: `<sami-time-slots label="Cita" ${base}></sami-time-slots>` });
    expect(page.root.querySelector('legend').textContent).toBe('Cita');
    const days = page.root.querySelectorAll('.sami-slots__strip input');
    expect(days.length).toBe(7);
    expect(days[6].hasAttribute('disabled')).toBe(true); // domingo 20
    expect((days[0] as HTMLInputElement).checked).toBe(true);
    const times = page.root.querySelectorAll('.sami-slots__grid input');
    expect(times.length).toBe(4); // 9:00, 9:30, 10:00, 10:30
  });

  it('las horas ocupadas salen deshabilitadas y se anuncian', async () => {
    const page = await newSpecPage({ components: [TimeSlots], html: `<sami-time-slots label="Cita" ${base} taken='["2026-12-14T09:30","10:00"]'></sami-time-slots>` });
    const times = Array.from(page.root.querySelectorAll('.sami-slots__grid input'));
    expect(times[1].hasAttribute('disabled')).toBe(true);
    expect(times[1].getAttribute('aria-label')).toBe('09:30, ocupada');
    expect(times[2].hasAttribute('disabled')).toBe(true); // 10:00 todos los días
    expect(times[0].hasAttribute('disabled')).toBe(false);
  });

  it('elegir día y hora emite el valor', async () => {
    const page = await newSpecPage({ components: [TimeSlots], html: `<sami-time-slots label="Cita" name="cita" ${base}></sami-time-slots>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const days = page.root.querySelectorAll('.sami-slots__strip input');
    days[2].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    const times = page.root.querySelectorAll('.sami-slots__grid input');
    times[3].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('2026-12-16T10:30');
    expect((page.root.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe('2026-12-16T10:30');
  });

  it('formato de 12 h', async () => {
    const page = await newSpecPage({ components: [TimeSlots], html: `<sami-time-slots label="Cita" ${base} hour-cycle="12"></sami-time-slots>` });
    const first = page.root.querySelector('.sami-slots__slot span').textContent;
    expect(first).toMatch(/^9:00/);
  });
});
