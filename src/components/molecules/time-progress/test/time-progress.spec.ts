import { newSpecPage } from '@stencil/core/testing';
import { TimeProgress } from '../time-progress';
import { Progress } from '../../../atoms/progress/progress';

describe('sami-time-progress', () => {
  it('una barra por periodo con el porcentaje y lo que queda', async () => {
    const at = new Date(2026, 11, 12, 18, 0, 0).getTime();
    const page = await newSpecPage({ components: [TimeProgress, Progress], html: `<sami-time-progress at="${at}" periods="day,year,nada"></sami-time-progress>` });
    const items = Array.from(page.root!.querySelectorAll('.sami-time-progress__item'));
    expect(items.length).toBe(2);
    const day = items[0].querySelector('sami-progress')!;
    expect(day.querySelector('.sami-progress__label')!.textContent).toBe('Hoy');
    expect(day.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('75');
    expect(day.querySelector('.sami-progress__value')!.textContent).toMatch(/^75\s%$/);
    expect(day.querySelector('[role="progressbar"]')!.getAttribute('aria-label')).toBe('Hoy');
    expect(items[0].querySelector('.sami-time-progress__detail')!.textContent).toBe('Quedan 6 h 0 min');
    expect(items[1].querySelector('.sami-time-progress__detail')!.textContent).toBe('Día 346 de 365 · semana 50');
  });
});
