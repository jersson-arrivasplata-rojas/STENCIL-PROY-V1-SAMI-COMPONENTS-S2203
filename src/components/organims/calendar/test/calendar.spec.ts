import { newSpecPage } from '@stencil/core/testing';
import { Calendar } from '../calendar';

const EVENTS = JSON.stringify([
  { id: 'a', title: 'Demo Norte Labs', start: '2025-03-14T10:00', tone: 'accent' },
  { id: 'b', title: 'Viaje', start: '2025-03-17', end: '2025-03-19', tone: 'info' },
  { id: 'c', title: 'Uno', start: '2025-03-20' },
  { id: 'd', title: 'Dos', start: '2025-03-20' },
  { id: 'e', title: 'Tres', start: '2025-03-20' },
  { id: 'f', title: 'Cuatro', start: '2025-03-20' },
]);

describe('sami-calendar', () => {
  it('muestra el mes con sus eventos (también los de varios días)', async () => {
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03" events='${EVENTS}' show-view-toggle="false"></sami-calendar>` });
    expect(page.root.querySelector('.sami-cal__title').textContent.toLowerCase()).toContain('marzo');
    const titles = Array.from(page.root.querySelectorAll('.sami-cal__event-title')).map(e => e.textContent);
    expect(titles.filter(tt => tt === 'Viaje').length).toBe(3);
    expect(titles).toContain('Demo Norte Labs');
  });

  it('agrupa el exceso en «+N más» y lo despliega', async () => {
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03" max-per-day="3" events='${EVENTS}' show-view-toggle="false"></sami-calendar>` });
    const more = page.root.querySelector('.sami-cal__more') as HTMLElement;
    expect(more.textContent).toBe('+1 más');
    more.click();
    await page.waitForChanges();
    expect(Array.from(page.root.querySelectorAll('.sami-cal__event-title')).map(e => e.textContent)).toContain('Cuatro');
  });

  it('emite samiEventClick, samiDateClick y samiMonthChange', async () => {
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03" events='${EVENTS}' show-view-toggle="false"></sami-calendar>` });
    const ev = jest.fn();
    const date = jest.fn();
    const month = jest.fn();
    page.root.addEventListener('samiEventClick', (e: CustomEvent) => ev(e.detail.id));
    page.root.addEventListener('samiDateClick', (e: CustomEvent) => date(e.detail));
    page.root.addEventListener('samiMonthChange', (e: CustomEvent) => month(e.detail));
    (page.root.querySelector('.sami-cal__event') as HTMLElement).click();
    const day = Array.from(page.root.querySelectorAll('.sami-cal__day')).find(d => d.textContent === '14') as HTMLElement;
    day.click();
    const next = page.root.querySelectorAll('.sami-cal__nav sami-button')[2];
    next.dispatchEvent(new Event('click'));
    await page.waitForChanges();
    expect(ev).toHaveBeenCalled();
    expect(date).toHaveBeenCalledWith('2025-03-14');
    expect(month).toHaveBeenCalledWith('2025-04');
  });

  it('la vista agenda lista solo los días con eventos', async () => {
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03" view="agenda" events='${EVENTS}' show-view-toggle="false"></sami-calendar>` });
    expect(page.root.querySelector('.sami-cal__grid')).toBeNull();
    // 14, 17, 18, 19 y 20
    expect(page.root.querySelectorAll('.sami-cal__agenda-day').length).toBe(5);
  });

  it('vista semanal: rejilla por horas, carriles para solapes y fila de todo el día', async () => {
    const ev = JSON.stringify([
      { id: 'w1', title: 'Daily', start: '2025-03-12T09:00', end: '2025-03-12T09:30' },
      { id: 'w2', title: 'Pipeline', start: '2025-03-12T10:00', end: '2025-03-12T11:30' },
      { id: 'w3', title: 'Llamada', start: '2025-03-12T10:30', end: '2025-03-12T11:00' },
      { id: 'w4', title: 'Viaje', start: '2025-03-14', end: '2025-03-16' },
    ]);
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03-12" view="week" start-hour="8" end-hour="18" events='${ev}'></sami-calendar>` });
    // Semana del 10 al 16 de marzo (empieza en lunes)
    expect(page.root.querySelector('.sami-cal__title').textContent).toContain('10');
    expect(page.root.querySelectorAll('.sami-cal__wk-day').length).toBe(7);
    expect(page.root.querySelectorAll('.sami-cal__wk-hour').length).toBe(10);
    const slots = Array.from(page.root.querySelectorAll('.sami-cal__wk-slot')) as HTMLElement[];
    expect(slots.length).toBe(3);
    // Los dos que se solapan comparten el ancho
    expect(slots.filter(s => s.style.width.indexOf('50%') >= 0).length).toBe(2);
    const allDay = page.root.querySelectorAll('.sami-cal__wk-allday-list li');
    expect(allDay.length).toBe(1);
    expect((allDay[0] as HTMLElement).style.gridColumn).toContain('span 3');
  });

  it('semana laboral: 5 días y estados «mostrar como»', async () => {
    const ev = JSON.stringify([
      { id: 't1', title: 'Revisión', start: '2025-03-12T09:00', end: '2025-03-12T10:00', showAs: 'tentative', recurring: true },
      { id: 't2', title: 'Cancelada', start: '2025-03-13T11:00', end: '2025-03-13T12:00', cancelled: true },
    ]);
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03-12" view="workweek" start-hour="8" end-hour="18" events='${ev}'></sami-calendar>` });
    expect(page.root.querySelectorAll('.sami-cal__wk-day').length).toBe(5);
    const html = page.root.innerHTML;
    expect(html).toContain('is-tentative');
    expect(html).toContain('is-cancelled');
  });

  it('peek: clic en un evento abre la tarjeta con ubicación y unirse', async () => {
    const ev = JSON.stringify([
      { id: 'p1', title: 'Demo SAMI Analytics', start: '2025-03-12T10:00', end: '2025-03-12T11:00', location: 'Sala 3', joinUrl: 'https://example.com/j/1', organizer: 'Ana Torres' },
    ]);
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03-12" view="week" peek start-hour="8" end-hour="18" events='${ev}'></sami-calendar>` });
    const spy = jest.fn();
    page.root.addEventListener('samiEventClick', (e: CustomEvent) => spy(e.detail.id));
    (page.root.querySelector('.sami-cal__wk-slot button, .sami-cal__wk-slot [role="button"], .sami-cal__wk-slot a') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('p1');
    const peek = page.root.querySelector('.sami-cal__peek');
    expect(peek).not.toBeNull();
    expect(peek.textContent).toContain('Sala 3');
    expect(peek.textContent).toContain('Ana Torres');
    // Evento ya terminado: sin «Unirse», pero con «Abrir»
    expect(peek.querySelector('sami-button[href="https://example.com/j/1"]')).toBeNull();
    expect(peek.querySelectorAll('.sami-cal__peek-actions sami-button').length).toBe(1);
  });

  it('peek: un evento futuro en línea ofrece «Unirse»', async () => {
    const ev = JSON.stringify([{ id: 'f1', title: 'Kickoff', start: '2099-03-12T10:00', end: '2099-03-12T11:00', joinUrl: 'https://example.com/j/2' }]);
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2099-03-12" view="day" peek start-hour="8" end-hour="18" events='${ev}'></sami-calendar>` });
    (page.root.querySelector('.sami-cal__wk-slot button, .sami-cal__wk-slot [role="button"], .sami-cal__wk-slot a') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-cal__peek sami-button[href="https://example.com/j/2"]')).not.toBeNull();
  });

  it('editable: Alt + ↓ mueve el evento una franja y se puede vetar', async () => {
    const ev = JSON.stringify([{ id: 'm1', title: 'Daily', start: '2025-03-12T09:00', end: '2025-03-12T09:30' }]);
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar month="2025-03-12" view="week" editable start-hour="8" end-hour="18" events='${ev}'></sami-calendar>` });
    const changes: any[] = [];
    page.root.addEventListener('samiEventChange', (e: CustomEvent) => changes.push(e.detail));
    const target = () => page.root.querySelector('.sami-cal__wk-slot button, .sami-cal__wk-slot [role="button"], .sami-cal__wk-slot a') as HTMLElement;
    target().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    await page.waitForChanges();
    expect(changes[0].start).toBe('2025-03-12T09:30');
    expect(changes[0].end).toBe('2025-03-12T10:00');
    expect((page.root as any).events[0].start).toBe('2025-03-12T09:30');
    // Vetado: el evento no cambia
    page.root.addEventListener('samiEventChange', (e: CustomEvent) => e.preventDefault());
    target().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    await page.waitForChanges();
    expect((page.root as any).events[0].start).toBe('2025-03-12T09:30');
  });
});
