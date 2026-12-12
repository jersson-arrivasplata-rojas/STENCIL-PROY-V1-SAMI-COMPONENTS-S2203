import { newSpecPage } from '@stencil/core/testing';
import { Countdown } from '../countdown';
import { splitTime } from '../split-time';

describe('sami-countdown', () => {
  it('reparte el tiempo en las unidades pedidas', () => {
    expect(splitTime(90061, ['days', 'hours', 'minutes', 'seconds'])).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 });
    // sin días: las horas acumulan
    expect(splitTime(90061, ['hours', 'minutes'])).toEqual({ days: 0, hours: 25, minutes: 1, seconds: 0 });
    expect(splitTime(-5, ['seconds']).seconds).toBe(0);
  });

  it('pinta cada unidad con dos cifras y un nombre accesible', async () => {
    const target = Date.now() + (2 * 86400 + 3 * 3600 + 4 * 60 + 30) * 1000;
    const page = await newSpecPage({ components: [Countdown], html: `<sami-countdown target="${target}" label="Faltan"></sami-countdown>` });
    const values = Array.from(page.root.querySelectorAll('.sami-countdown__value')).map(n => n.textContent);
    expect(values.slice(0, 3)).toEqual(['02', '03', '04']);
    const timer = page.root.querySelector('[role="timer"]');
    expect(timer.getAttribute('aria-label')).toMatch(/^Faltan: 2 días, 3 horas, 4 minutos, \d+ segundos$/);
  });

  it('acepta solo algunas unidades', async () => {
    const page = await newSpecPage({ components: [Countdown], html: `<sami-countdown target="${Date.now() + 3600e3}" units="hours,minutes"></sami-countdown>` });
    expect(page.root.querySelectorAll('.sami-countdown__unit').length).toBe(2);
  });
});
