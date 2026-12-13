import { rememberNav } from './nav-memory';

const tick = () => new Promise(r => setTimeout(r, 0));

describe('utils/nav-memory', () => {
  let root: HTMLElement;
  beforeEach(() => {
    sessionStorage.clear();
    document.body.innerHTML = `<div id="side" style="overflow-y:auto;height:100px"><nav id="menu">
      <a href="/demo/a.html">A</a><a href="/demo/b.html">B</a><a href="#sec">Sección</a><a href="/demo/c.html" target="_blank">C</a>
    </nav></div>`;
    root = document.getElementById('menu');
  });

  it('guarda el destino al pulsar un enlace que cambia de página', async () => {
    const m = rememberNav(root, { key: 'docs' });
    (root.querySelectorAll('a')[1] as HTMLElement).click();
    await tick();
    const saved = JSON.parse(sessionStorage.getItem('sami-nav-memory:docs'));
    expect(saved.h).toMatch(/\/demo\/b\.html$/);
    m.destroy();
  });

  it('no guarda nada con enlaces a una sección, en otra pestaña o si se canceló el clic', async () => {
    const m = rememberNav(root, { key: 'docs' });
    (root.querySelectorAll('a')[2] as HTMLElement).click();
    (root.querySelectorAll('a')[3] as HTMLElement).click();
    // La app cancela el clic después (SPA): document escucha después que el menú
    const spa = (e: Event) => e.preventDefault();
    document.addEventListener('click', spa);
    const a = root.querySelectorAll('a')[0];
    (a as HTMLElement).click();
    await tick();
    expect(sessionStorage.getItem('sami-nav-memory:docs')).toBeNull();
    document.removeEventListener('click', spa);
    m.destroy();
  });

  it('restore() solo actúa si se llegó desde el menú a esta página, y lo consume', () => {
    const here = location.href.split('#')[0];
    sessionStorage.setItem('sami-nav-memory:docs', JSON.stringify({ s: 0, h: here + '-otra', t: Date.now(), k: false }));
    expect(rememberNav(root, { key: 'docs' }).restore()).toBe(false);
    expect(sessionStorage.getItem('sami-nav-memory:docs')).toBeNull();
    sessionStorage.setItem('sami-nav-memory:docs', JSON.stringify({ s: 0, h: here, t: Date.now() - 60000, k: false }));
    expect(rememberNav(root, { key: 'docs' }).restore()).toBe(false);
  });

  it('si el enlace activo aparece después (menú pintado tarde), le pone el foco al aparecer', async () => {
    const here = location.href.split('#')[0];
    // Solo el enlace marcado como activo "se ve"
    const rects = (el: Element, seen: boolean) => ((el as any).getClientRects = () => (seen ? [{}] : []));
    root.querySelectorAll('a').forEach(a => rects(a, false));
    try {
      sessionStorage.setItem('sami-nav-memory:docs', JSON.stringify({ s: 0, h: here, t: Date.now(), k: true }));
      expect(rememberNav(root, { key: 'docs' }).restore()).toBe(true);
      const late = document.createElement('a');
      late.href = '/demo/b.html';
      late.textContent = 'B';
      late.setAttribute('aria-current', 'page');
      rects(late, true);
      // El DOM de pruebas no mueve activeElement: basta con ver que se llamó a focus()
      const focus = jest.fn();
      (late as any).focus = focus;
      root.appendChild(late);
      await new Promise(r => setTimeout(r, 250));
      expect(focus).toHaveBeenCalledWith({ preventScroll: true, focusVisible: true });
    } finally {
      sessionStorage.clear();
    }
  });
});
