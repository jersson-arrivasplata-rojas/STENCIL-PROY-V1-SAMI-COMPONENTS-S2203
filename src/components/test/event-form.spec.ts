import { newSpecPage } from '@stencil/core/testing';
import { EventForm } from '../organims/event-form/event-form';
import { ChipsInput } from '../molecules/chips-input/chips-input';
import { Calendar } from '../organims/calendar/calendar';
import { expandRecurring, recurrenceLabel, Repeatable } from '../../utils/recurrence';
import { parseISODate } from '../../utils/date';

const people = [
  { value: 'ana@sami.example', label: 'Ana Torres', sub: 'Ventas' },
  { value: 'lucia@norte.example', label: 'Lucía Ramos', sub: 'Norte Labs' },
];

describe('repeticiones', () => {
  it('describe cada regla a partir de la fecha de inicio', () => {
    const sat = parseISODate('2026-12-12');
    expect(recurrenceLabel('', sat)).toBe('No se repite');
    expect(recurrenceLabel('monthly', sat)).toBe('Cada mes el día 12');
    expect(recurrenceLabel('monthly-relative', sat)).toBe('Cada mes el segundo sábado');
    expect(recurrenceLabel('yearly-relative', sat)).toBe('Cada año el segundo sábado de diciembre');
    // Día 29–31: quinta semana → «último»
    expect(recurrenceLabel('monthly-relative', parseISODate('2026-12-29'))).toBe('Cada mes el último martes');
  });

  it('despliega solo las fechas visibles y respeta el fin de la serie', () => {
    const events: Array<Repeatable & { title: string }> = [
      { id: 'd', title: 'Daily', start: '2026-12-01T09:00', end: '2026-12-01T09:15', recurrence: 'weekdays', recurrenceEnd: '2026-12-09' },
      { id: 'x', title: 'Suelto', start: '2026-12-08' },
    ];
    const out = expandRecurring(events, '2026-12-07', '2026-12-13');
    const daily = out.filter(e => e.seriesId === 'd');
    expect(daily.map(e => e.start)).toEqual(['2026-12-07T09:00', '2026-12-08T09:00', '2026-12-09T09:00']);
    expect(daily[0].id).toBe('d::2026-12-07');
    expect(daily[0].end).toBe('2026-12-07T09:15');
    expect(out.some(e => e.id === 'x')).toBe(true);
  });

  it('el calendario dibuja la serie y no deja arrastrarla', async () => {
    const page = await newSpecPage({ components: [Calendar], html: `<sami-calendar view="workweek" month="2026-12-08" editable></sami-calendar>` });
    page.root.events = [{ id: 'w', title: '1:1', start: '2026-12-01T11:30', end: '2026-12-01T12:00', recurrence: 'weekly' }];
    await page.waitForChanges();
    const shown = page.root.querySelectorAll('[data-event-id^="w"]');
    expect(shown.length).toBe(1);
    expect(shown[0].getAttribute('data-event-id')).toBe('w::2026-12-08');
    expect(shown[0].querySelector('.sami-cal__wk-resize')).toBeNull();
  });
});

describe('sami-event-form', () => {
  it('sin título no envía y muestra el error', async () => {
    const page = await newSpecPage({ components: [EventForm], html: `<sami-event-form></sami-event-form>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSubmit', spy);
    const res = await (page.root as any).submit();
    await page.waitForChanges();
    expect(res).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    const field = page.root.querySelector('[data-ef="title"] sami-text-field') as any;
    // sami-text-field no está registrado en esta prueba: el error llega como atributo
    expect(field.error || field.getAttribute('error')).toBe('Añade un título a la reunión.');
  });

  it('carga un evento y devuelve el mismo con los cambios', async () => {
    const page = await newSpecPage({ components: [EventForm], html: `<sami-event-form></sami-event-form>` });
    page.root.people = people;
    page.root.value = {
      id: 'e1',
      title: 'Demo',
      start: '2026-12-14T10:00',
      end: '2026-12-14T11:00',
      attendees: ['Lucía Ramos', 'otro@cliente.example'],
      recurrence: 'weekly',
      joinUrl: 'https://example.com/r/1',
      tone: 'success',
    };
    await page.waitForChanges();
    const ev = await (page.root as any).submit();
    expect(ev.id).toBe('e1');
    expect(ev.start).toBe('2026-12-14T10:00');
    expect(ev.end).toBe('2026-12-14T11:00');
    expect(ev.attendees).toEqual(['Lucía Ramos', 'otro@cliente.example']);
    expect(ev.recurrence).toBe('weekly');
    expect(ev.recurring).toBe(true);
    expect(ev.online).toBe(true);
    expect(ev.joinUrl).toBe('https://example.com/r/1');
    expect(ev.tone).toBe('success');
  });

  it('la hora de fin anterior al inicio es un error', async () => {
    const page = await newSpecPage({ components: [EventForm], html: `<sami-event-form></sami-event-form>` });
    page.root.value = { title: 'X', start: '2026-12-14T10:00', end: '2026-12-14T09:00' };
    await page.waitForChanges();
    expect(await (page.root as any).validate()).toBe(false);
    await page.waitForChanges();
    expect(page.root.querySelector('[data-ef="time"] .sami-field__error').textContent).toContain('posterior');
  });

  it('todo el día guarda solo fechas', async () => {
    const page = await newSpecPage({ components: [EventForm], html: `<sami-event-form></sami-event-form>` });
    page.root.value = { title: 'Feria', start: '2026-12-14', end: '2026-12-16' };
    await page.waitForChanges();
    const ev = await (page.root as any).getValue();
    expect(ev.start).toBe('2026-12-14');
    expect(ev.end).toBe('2026-12-16');
  });
});

describe('sami-chips-input con personas', () => {
  it('acepta un nombre de la lista o un correo, y rechaza lo demás', async () => {
    const page = await newSpecPage({ components: [ChipsInput], html: `<sami-chips-input type="person"></sami-chips-input>` });
    page.root.options = people;
    await page.waitForChanges();
    const input = page.root.querySelector('input');
    const type = async (v: string) => {
      input.value = v;
      input.dispatchEvent(new Event('input'));
      await page.waitForChanges();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      await page.waitForChanges();
    };
    await type('lucia ramos');
    await type('nuevo@cliente.example');
    await type('nadie');
    expect((page.root as any).value).toEqual(['lucia@norte.example', 'nuevo@cliente.example']);
    expect(page.root.querySelector('.sami-field__error').textContent).toContain('no está en la lista');
    expect(page.root.querySelector('.sami-chips__text').textContent).toBe('Lucía Ramos');
  });

  it('sugiere al escribir y elige con flechas y Enter', async () => {
    const page = await newSpecPage({ components: [ChipsInput], html: `<sami-chips-input type="person"></sami-chips-input>` });
    page.root.options = people;
    await page.waitForChanges();
    const input = page.root.querySelector('input');
    input.value = 'a';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(page.root.querySelectorAll('[role="option"]').length).toBe(2);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await page.waitForChanges();
    expect(input.getAttribute('aria-activedescendant')).toMatch(/-1$/);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect((page.root as any).value).toEqual(['lucia@norte.example']);
  });
});
