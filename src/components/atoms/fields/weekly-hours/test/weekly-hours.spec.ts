import { newSpecPage } from '@stencil/core/testing';
import { WeeklyHours } from '../weekly-hours';

const html = `<sami-weekly-hours label="Horario" value='{"mon":[["09:00","13:00"],["14:00","18:00"]],"sat":[["10:00","14:00"]]}'></sami-weekly-hours>`;

describe('sami-weekly-hours', () => {
  it('siete días: abiertos con sus tramos y cerrados con su texto', async () => {
    const page = await newSpecPage({ components: [WeeklyHours], html });
    const days = page.root.querySelectorAll('.sami-hours__day');
    expect(days.length).toBe(7);
    expect(days[0].getAttribute('aria-label')).toBe('Lunes');
    expect(days[0].querySelectorAll('.sami-hours__range').length).toBe(2);
    expect(days[1].classList.contains('is-closed')).toBe(true);
    expect(days[1].querySelector('.sami-hours__closed').textContent).toBe('Cerrado');
    expect(days[5].querySelectorAll('sami-time-picker').length).toBe(2);
  });

  it('abrir un día pone el tramo por defecto y emite el horario completo', async () => {
    const page = await newSpecPage({ components: [WeeklyHours], html });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const sw = page.root.querySelectorAll('sami-switch')[1];
    sw.dispatchEvent(new CustomEvent('samiChange', { detail: true, bubbles: true }));
    await page.waitForChanges();
    // el evento del interruptor no sale: solo el del componente
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].tue).toEqual([['09:00', '18:00']]);
  });

  it('copiar a todos los días solo toca los abiertos', async () => {
    const page = await newSpecPage({ components: [WeeklyHours], html });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const copy = Array.from(page.root.querySelectorAll('.sami-hours__day')[0].querySelectorAll('.sami-hours__link')).find(b => b.textContent.indexOf('Copiar') >= 0) as HTMLButtonElement;
    copy.click();
    await page.waitForChanges();
    const v = spy.mock.calls[0][0];
    expect(v.sat).toEqual([['09:00', '13:00'], ['14:00', '18:00']]);
    expect(v.tue).toEqual([]);
  });

  it('avisa de tramos al revés o solapados', async () => {
    const page = await newSpecPage({
      components: [WeeklyHours],
      html: `<sami-weekly-hours label="Horario" value='{"mon":[["12:00","10:00"]],"tue":[["09:00","13:00"],["12:00","15:00"]]}'></sami-weekly-hours>`,
    });
    const days = page.root.querySelectorAll('.sami-hours__day');
    expect(days[0].querySelector('.sami-field__error').textContent).toContain('posterior');
    expect(days[1].querySelector('.sami-field__error').textContent).toContain('solapan');
    expect(days[1].getAttribute('aria-describedby')).toBeTruthy();
  });
});
