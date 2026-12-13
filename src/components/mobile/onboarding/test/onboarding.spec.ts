import { newSpecPage } from '@stencil/core/testing';
import { Onboarding } from '../onboarding';

const SLIDES = JSON.stringify([
  { title: 'Pedidos al instante', text: 'Crea un pedido en segundos.', icon: 'zap' },
  { title: 'Sin conexión', text: 'Sigue trabajando sin internet.', icon: 'wifi-off' },
  { title: 'Listo', text: 'Norte Labs S.A.C. te da la bienvenida.' },
]);

describe('sami-onboarding', () => {
  beforeEach(() => {
    (window as any).requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0);
  });

  it('pinta una sección por paso con puntos y Saltar', async () => {
    const page = await newSpecPage({ components: [Onboarding], html: `<sami-onboarding slides='${SLIDES}'></sami-onboarding>` });
    const slides = page.root.querySelectorAll('.sami-onb__slide');
    expect(slides.length).toBe(3);
    expect(slides[0].getAttribute('aria-label')).toBe('Paso 1 de 3');
    expect(slides[1].getAttribute('aria-hidden')).toBe('true');
    expect(page.root.querySelectorAll('.sami-onb__slide h2')[0].textContent).toBe('Pedidos al instante');
    const dots = page.root.querySelectorAll('.sami-onb__dot');
    expect(dots[0].getAttribute('aria-current')).toBe('step');
    expect(dots[1].getAttribute('aria-label')).toBe('Ir al paso 2');
    expect(page.root.querySelector('.sami-onb__skip').textContent).toBe('Saltar');
  });

  it('Siguiente avanza; en el último paso Empezar termina y lo recuerda', async () => {
    const page = await newSpecPage({ components: [Onboarding], html: `<sami-onboarding storage-key="norte-onb" slides='${SLIDES}'></sami-onboarding>` });
    expect(page.root.hasAttribute('open')).toBe(true);
    const done = jest.fn();
    const slide = jest.fn();
    page.root.addEventListener('samiDone', done);
    page.root.addEventListener('samiSlide', slide);
    const next = () => (page.root.querySelector('.sami-onb__foot sami-button') as HTMLElement).click();
    next();
    await page.waitForChanges();
    next();
    await page.waitForChanges();
    expect(slide.mock.calls.map(c => c[0].detail.index)).toEqual([1, 2]);
    expect(page.root.querySelector('.sami-onb__skip')).toBeNull();
    expect(page.root.querySelector('.sami-onb__foot sami-button').getAttribute('label')).toBe('Empezar');
    next();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
    expect(done.mock.calls[0][0].detail).toEqual({ skipped: false });
    expect(page.win.localStorage.getItem('norte-onb')).toBe('1');
  });

  it('con storage-key ya visto no se abre; reset lo olvida', async () => {
    const page = await newSpecPage({ components: [Onboarding], html: `<main></main>` });
    page.win.localStorage.setItem('norte-onb', '1');
    await page.setContent(`<sami-onboarding storage-key="norte-onb" slides='${SLIDES}'></sami-onboarding>`);
    const el = page.body.querySelector('sami-onboarding') as HTMLSamiOnboardingElement;
    expect(el.hasAttribute('open')).toBe(false);
    await el.reset();
    expect(page.win.localStorage.getItem('norte-onb')).toBeNull();
  });

  it('Saltar termina con skipped', async () => {
    const page = await newSpecPage({ components: [Onboarding], html: `<sami-onboarding open slides='${SLIDES}'></sami-onboarding>` });
    const done = jest.fn();
    page.root.addEventListener('samiDone', done);
    (page.root.querySelector('.sami-onb__skip') as HTMLElement).click();
    await page.waitForChanges();
    expect(done.mock.calls[0][0].detail).toEqual({ skipped: true });
  });
});
