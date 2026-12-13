import { newSpecPage } from '@stencil/core/testing';
import { Refresher } from '../refresher';

describe('sami-refresher', () => {
  it('envuelve el contenido y empieza en reposo', async () => {
    const page = await newSpecPage({ components: [Refresher], html: `<sami-refresher><p>Mensajes</p></sami-refresher>` });
    expect(page.root.querySelector('.sami-refresher__content p').textContent).toBe('Mensajes');
    expect(page.root.querySelector('.sami-refresher__indicator').classList.contains('is-idle')).toBe(true);
    expect(page.root.classList.contains('is-active')).toBe(false);
  });

  it('refresh() emite samiRefresh y detail.complete() lo termina', async () => {
    const page = await newSpecPage({ components: [Refresher], html: `<sami-refresher><p>Mensajes</p></sami-refresher>` });
    const spy = jest.fn();
    page.root.addEventListener('samiRefresh', spy);
    await page.root.refresh();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(page.root.querySelector('.sami-refresher__indicator').classList.contains('is-refreshing')).toBe(true);
    expect(page.root.querySelector('[role="status"]').textContent).toContain('Actualizando');
    // Una segunda llamada mientras actualiza no repite el evento
    await page.root.refresh();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mock.calls[0][0].detail.complete();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-refresher__indicator').classList.contains('is-done')).toBe(true);
  });

  it('complete() sin actualización en curso no hace nada', async () => {
    const page = await newSpecPage({ components: [Refresher], html: `<sami-refresher></sami-refresher>` });
    await page.root.complete();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-refresher__indicator').classList.contains('is-idle')).toBe(true);
  });
});
