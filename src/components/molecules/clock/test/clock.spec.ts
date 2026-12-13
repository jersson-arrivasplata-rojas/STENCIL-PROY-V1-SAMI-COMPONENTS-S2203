import { newSpecPage } from '@stencil/core/testing';
import { Clock } from '../clock';

const AT = '2026-12-12T15:04:05Z';

describe('sami-clock', () => {
  it('hora del sistema en otra zona, con nombre accesible y <time>', async () => {
    const page = await newSpecPage({ components: [Clock], html: `<sami-clock at="${AT}" timezone="Asia/Tokyo" hour12="false" label="Tokio"></sami-clock>` });
    const root = page.root!;
    expect(root.querySelector('.sami-clock__time')!.textContent).toBe('00:04:05');
    expect(root.querySelector('time')!.getAttribute('datetime')).toBe('2026-12-12T15:04:05.000Z');
    const group = root.querySelector('[role="group"]')!;
    expect(group.getAttribute('aria-label')).toContain('Tokio');
    expect(group.getAttribute('aria-label')).toContain('00:04:05');
  });

  it('sin segundos, formato de 12 horas y zona', async () => {
    const page = await newSpecPage({ components: [Clock], html: `<sami-clock at="${AT}" timezone="UTC" seconds="false" hour12 show-zone></sami-clock>` });
    expect(page.root!.querySelector('.sami-clock__time')!.textContent).toMatch(/^03:04\sp/i);
    expect(page.root!.querySelector('.sami-clock__zone')!.textContent).toMatch(/UTC|GMT/);
  });

  it('fecha, fecha y hora, y hoja de calendario', async () => {
    const page = await newSpecPage({ components: [Clock], html: `<sami-clock at="${AT}" timezone="UTC" show="date" date-style="long"></sami-clock>` });
    expect(page.root!.querySelector('.sami-clock__date')!.textContent).toBe('12 de diciembre de 2026');
    expect(page.root!.querySelector('.sami-clock__time')).toBeNull();
    const both = await newSpecPage({ components: [Clock], html: `<sami-clock at="${AT}" timezone="UTC" show="datetime"></sami-clock>` });
    expect(both.root!.querySelector('.sami-clock__time')).not.toBeNull();
    expect(both.root!.querySelector('.sami-clock__date')!.textContent).toContain('sábado');
    const tile = await newSpecPage({ components: [Clock], html: `<sami-clock at="${AT}" timezone="UTC" show="date" variant="tile"></sami-clock>` });
    expect(tile.root!.querySelector('.sami-clock__tile-day')!.textContent).toBe('12');
    expect(tile.root!.querySelector('.sami-clock__tile-meta')!.textContent).toBe('Semana 50 · día 346');
  });

  it('analógico: agujas giradas a la hora', async () => {
    const page = await newSpecPage({ components: [Clock], html: `<sami-clock variant="analog" at="${AT}" timezone="UTC"></sami-clock>` });
    const rot = (c: string) => page.root!.querySelector(`.sami-clock__hand.${c}`)!.getAttribute('transform');
    expect(page.root!.querySelectorAll('.sami-clock__tick').length).toBe(60);
    expect(rot('is-minute')).toBe('rotate(24.5 50 50)');
    expect(rot('is-second')).toBe('rotate(30 50 50)');
    expect(rot('is-hour')).toMatch(/^rotate\(92(\.\d+)? 50 50\)$/);
  });
});
