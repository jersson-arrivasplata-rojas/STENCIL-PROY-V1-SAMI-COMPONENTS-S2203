import { newSpecPage } from '@stencil/core/testing';
import { Stopwatch } from '../stopwatch';

describe('sami-stopwatch', () => {
  let now = 1_000_000;
  beforeEach(() => {
    now = 1_000_000;
    jest.spyOn(Date, 'now').mockImplementation(() => now);
  });
  afterEach(() => jest.restoreAllMocks());

  it('cronómetro: empieza, marca vueltas, pausa y reinicia', async () => {
    const page = await newSpecPage({ components: [Stopwatch], html: `<sami-stopwatch></sami-stopwatch>` });
    const root = page.root!;
    const time = () => root.querySelector('.sami-stopwatch__time')!.textContent;
    expect(time()).toBe('00:00.0');
    const lapSpy = jest.fn();
    root.addEventListener('samiLap', (e: any) => lapSpy(e.detail));
    await root.start();
    now += 61_500;
    await root.lap();
    now += 2_000;
    await root.lap();
    await page.waitForChanges();
    expect(lapSpy.mock.calls.map(c => c[0])).toEqual([
      { n: 1, lap: 61_500, total: 61_500 },
      { n: 2, lap: 2_000, total: 63_500 },
    ]);
    expect(root.querySelectorAll('.sami-stopwatch__laps li').length).toBe(2);
    await root.pause();
    now += 10_000;
    await page.waitForChanges();
    expect(time()).toBe('01:03.5');
    expect(root.querySelector('[role="timer"]')!.getAttribute('aria-label')).toContain('Cronómetro');
    await root.reset();
    await page.waitForChanges();
    expect(time()).toBe('00:00.0');
    expect(root.querySelector('.sami-stopwatch__laps')).toBeNull();
  });

  it('temporizador: duraciones rápidas, cuenta atrás y aviso al terminar', async () => {
    const page = await newSpecPage({ components: [Stopwatch], html: `<sami-stopwatch mode="timer" duration="300" presets="60,300"></sami-stopwatch>` });
    const root = page.root!;
    const presets = Array.from(root.querySelectorAll<HTMLButtonElement>('.sami-stopwatch__preset'));
    expect(presets.map(b => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    presets[0].click();
    await page.waitForChanges();
    expect(root.duration).toBe(60);
    expect(root.querySelector('.sami-stopwatch__time')!.textContent).toBe('01:00.0');
    const end = jest.fn();
    root.addEventListener('samiEnd', end);
    await root.start();
    now += 30_000;
    (page.rootInstance as any).onTick();
    await page.waitForChanges();
    expect(root.querySelector('.sami-stopwatch__time')!.textContent).toBe('00:30.0');
    now += 31_000;
    (page.rootInstance as any).onTick();
    await page.waitForChanges();
    expect(end).toHaveBeenCalledTimes(1);
    expect(root.querySelector('.sami-stopwatch__done')!.textContent).toBe('¡Se acabó el tiempo!');
    expect(root.querySelector('.sami-stopwatch__time')!.textContent).toBe('00:00.0');
  });
});
