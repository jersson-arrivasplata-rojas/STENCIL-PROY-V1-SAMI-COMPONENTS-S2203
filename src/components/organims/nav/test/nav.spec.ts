import { newSpecPage } from '@stencil/core/testing';
import { Nav } from '../nav';

const groups = [
  {
    heading: 'Sobre mí',
    collapsible: true,
    items: [
      { label: 'Perfil', href: '#perfil' },
      { label: 'Experiencia', href: '#experiencia' },
    ],
  },
  { heading: 'Publicaciones', collapsible: true, collapsed: true, items: [{ label: 'Blog', href: '/blog' }] },
  { heading: 'Recursos', collapsible: true, collapsed: true, items: [{ label: 'Guías', href: '/guias', active: true }] },
];

async function render(attrs = '') {
  const page = await newSpecPage({ components: [Nav], html: `<sami-nav ${attrs}></sami-nav>` });
  (page.root as any).data = groups;
  await page.waitForChanges();
  return page;
}

describe('sami-nav', () => {
  it('indicator="bar" marca el activo con barra', async () => {
    const page = await render('indicator="bar"');
    expect(page.root.querySelector('.sami-nav').classList.contains('sami-nav--bar')).toBe(true);
    expect(page.root.querySelector('.sami-nav__link.is-active').getAttribute('aria-current')).toBe('page');
  });

  it('grupos plegables: botón con aria-expanded, cerrado solo si no tiene el activo', async () => {
    const page = await render();
    const toggles = page.root.querySelectorAll('.sami-nav__group-toggle');
    expect(toggles.length).toBe(3);
    expect(toggles[0].getAttribute('aria-expanded')).toBe('true');
    expect(toggles[1].getAttribute('aria-expanded')).toBe('false');
    // «Recursos» empieza cerrado pero contiene el ítem activo: se abre
    expect(toggles[2].getAttribute('aria-expanded')).toBe('true');
    const controls = toggles[1].getAttribute('aria-controls');
    expect(page.root.querySelector(`#${controls}`)).not.toBeNull();
    (toggles[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-nav__group-toggle')[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('ids únicos por instancia', async () => {
    const page = await newSpecPage({ components: [Nav], html: `<sami-nav></sami-nav><sami-nav></sami-nav>` });
    const navs = page.body.querySelectorAll('sami-nav') as any;
    navs[0].data = groups;
    navs[1].data = groups;
    await page.waitForChanges();
    const ids = Array.from(page.body.querySelectorAll('[id]')).map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('scrollspy: marca la sección que ya pasó la línea y emite el cambio', async () => {
    const page = await newSpecPage({
      components: [Nav],
      html: `<section id="perfil"></section><section id="experiencia"></section><sami-nav scrollspy spy-offset="100"></sami-nav>`,
    });
    const nav = page.body.querySelector('sami-nav') as any;
    nav.data = groups;
    await page.waitForChanges();
    const tops: Record<string, number> = { perfil: -300, experiencia: 60 };
    ['perfil', 'experiencia'].forEach(id => {
      (page.doc.getElementById(id) as any).getBoundingClientRect = () => ({ top: tops[id], bottom: tops[id] + 400 });
    });
    const spy = jest.fn();
    nav.addEventListener('samiSpyChange', spy);
    (page.rootInstance as any).updateSpy();
    await page.waitForChanges();
    let current = nav.querySelector('[aria-current]');
    expect(current.getAttribute('href')).toBe('#experiencia');
    expect(current.getAttribute('aria-current')).toBe('location');
    expect(spy.mock.calls[0][0].detail.href).toBe('#experiencia');
    // El activo fijo en los datos cede su marca a la sección visible
    expect(nav.querySelector('a[href="/guias"]').classList.contains('is-active')).toBe(false);
    tops.experiencia = 400;
    (page.rootInstance as any).updateSpy();
    await page.waitForChanges();
    current = nav.querySelector('[aria-current]');
    expect(current.getAttribute('href')).toBe('#perfil');
    // Arriba del todo (ninguna pasó la línea): la primera visible
    tops.perfil = 200;
    tops.experiencia = 700;
    (page.rootInstance as any).updateSpy();
    await page.waitForChanges();
    expect(nav.querySelector('[aria-current]').getAttribute('href')).toBe('#perfil');
  });

  it('«Ir a una página» filtra los enlaces al escribir y muestra un aviso si no hay resultados', async () => {
    const page = await render('filterable');
    const input = page.root.querySelector('.sami-nav__filter-input') as HTMLInputElement;
    input.value = 'blo';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    const links = Array.from(page.root.querySelectorAll('a')).map(a => a.textContent.trim());
    expect(links).toEqual(['Blog']);
    // Intro abre el primer resultado
    const first = page.root.querySelector('.sami-nav__list a') as HTMLAnchorElement;
    const click = jest.fn(ev => ev.preventDefault());
    first.addEventListener('click', click);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(click).toHaveBeenCalled();
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-nav__empty')).not.toBeNull();
  });
});
