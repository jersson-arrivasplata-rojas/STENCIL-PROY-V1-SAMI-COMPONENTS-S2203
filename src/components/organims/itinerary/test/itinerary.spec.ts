import { newSpecPage } from '@stencil/core/testing';
import { Itinerary } from '../itinerary';

const days = [
  { title: 'Llegada', date: '2027-01-14', items: [{ id: 'h', title: 'Hostal', kind: 'booking', status: 'confirmed' }] },
  { title: 'Tour', items: [{ id: 't', title: 'Valle', kind: 'service', status: 'pending' }, { id: 'p', title: 'Mirador', kind: 'place' }] },
  { items: [] },
];

describe('sami-itinerary', () => {
  it('pinta días, estados, día libre y totales por tipo', async () => {
    const page = await newSpecPage({ components: [Itinerary], html: `<sami-itinerary heading="Mi itinerario"></sami-itinerary>` });
    page.root.days = days;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-itin__day').length).toBe(3);
    expect(page.root.querySelector('.sami-itin__day-date').getAttribute('datetime')).toBe('2027-01-14');
    expect(page.root.textContent).toContain('Confirmada');
    expect(page.root.textContent).toContain('Pendiente');
    expect(page.root.querySelector('.sami-itin__free')).not.toBeNull();
    expect(page.root.querySelector('.sami-itin__stats').textContent.replace(/\s+/g, ' ')).toMatch(/1\s?Lugar.*1\s?Servicio.*1\s?Reserva/);
  });

  it('«Agregar actividad» emite samiAdd', async () => {
    const page = await newSpecPage({ components: [Itinerary], html: `<sami-itinerary></sami-itinerary>` });
    page.root.days = days;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiAdd', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-itin__add') as HTMLElement).click();
    expect(spy).toHaveBeenCalled();
  });
});
