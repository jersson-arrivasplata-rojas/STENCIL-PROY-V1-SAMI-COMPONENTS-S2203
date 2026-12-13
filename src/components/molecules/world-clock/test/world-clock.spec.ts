import { newSpecPage } from '@stencil/core/testing';
import { WorldClock } from '../world-clock';

describe('sami-world-clock', () => {
  it('una fila por zona válida, con su nombre, hora, día y diferencia', async () => {
    const page = await newSpecPage({
      components: [WorldClock],
      html: `<sami-world-clock at="2026-12-12T22:30:00Z" show-local="false" hour12="false" zones="Asia/Tokyo|Oficina de Tokio, Europe/Madrid, Marte/Base, Europe/Madrid"></sami-world-clock>`,
    });
    const rows = Array.from(page.root!.querySelectorAll('.sami-world-clock__row'));
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('.sami-world-clock__city')!.textContent).toBe('Oficina de Tokio');
    expect(rows[0].querySelector('.sami-world-clock__time')!.textContent).toBe('07:30');
    expect(rows[0].classList.contains('is-night')).toBe(false);
    expect(rows[1].querySelector('.sami-world-clock__city')!.textContent).toBe('Madrid');
    expect(rows[1].querySelector('.sami-world-clock__time')!.textContent).toBe('23:30');
    expect(rows[1].classList.contains('is-night')).toBe(true);
    expect(page.root!.querySelector('.sami-world-clock__head')!.textContent).toContain('Relojes del mundo');
  });

  it('acepta JSON y empieza por la zona local («Aquí»)', async () => {
    const page = await newSpecPage({ components: [WorldClock], html: `<sami-world-clock at="2026-12-12T12:00:00Z"></sami-world-clock>` });
    page.root!.zones = [{ zone: 'Asia/Tokyo', label: 'Tokio' }];
    await page.waitForChanges();
    const rows = page.root!.querySelectorAll('.sami-world-clock__row');
    expect(rows.length).toBe(2);
    expect(rows[0].classList.contains('is-here')).toBe(true);
    expect(rows[0].querySelector('.sami-world-clock__city')!.textContent).toBe('Aquí');
    expect(rows[1].querySelector('.sami-world-clock__meta')!.textContent).toMatch(/^(Hoy|Mañana|Ayer) · [+−]\d+ h/);
  });
});
