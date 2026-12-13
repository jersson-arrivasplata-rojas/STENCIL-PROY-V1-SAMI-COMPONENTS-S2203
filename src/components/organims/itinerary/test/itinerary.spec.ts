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

describe('sami-itinerary: vista por días, estados y recién agregado', () => {
  const DAYS = JSON.stringify([
    { date: 'Sáb. 12 dic', items: [{ id: 'a', title: 'Qorikancha', meta: 'Visita cultural', status: 'idea' }] },
    { date: 'Dom. 13 dic', items: [{ id: 'b', title: 'Laguna andina', status: 'verify', highlight: true }, { id: 'c', title: 'Almuerzo regional', status: 'balance' }] },
  ]);

  it('layout="board" pone los días como tarjetas con icono', async () => {
    const page = await newSpecPage({ components: [Itinerary], html: `<sami-itinerary layout="board" days='${DAYS}'></sami-itinerary>` });
    expect(page.root.querySelector('.sami-itin').classList.contains('sami-itin--board')).toBe(true);
    expect(page.root.querySelectorAll('.sami-itin__day-title sami-icon').length).toBe(2);
  });

  it('estados de idea y de pago con su texto; highlight marca la actividad', async () => {
    const page = await newSpecPage({ components: [Itinerary], html: `<sami-itinerary days='${DAYS}'></sami-itinerary>` });
    const badges = Array.from(page.root.querySelectorAll('.sami-itin__status')).map(b => b.textContent);
    expect(badges).toEqual(['Idea guardada', 'Por verificar', 'Saldo pendiente']);
    const items = page.root.querySelectorAll('.sami-itin__item');
    expect(items[1].classList.contains('is-new')).toBe(true);
    expect(items[1].querySelector('.sami-itin__new .sami-visually-hidden').textContent).toBe('Recién agregado');
    expect(items[0].classList.contains('is-new')).toBe(false);
  });
});
