import { newSpecPage } from '@stencil/core/testing';
import { Navbar } from '../navbar';

const ITEMS = JSON.stringify([
  { label: 'Inicio', href: '/', current: true },
  { label: 'Cuenta', children: [{ label: 'Perfil', href: '/perfil' }] },
  {
    label: 'Servicios',
    children: [
      { label: 'Estructuras', href: '/estructuras', group: 'Ingeniería', description: 'Diseño y montaje', image: '/img/a.jpg' },
      { label: 'Planos', href: '/planos', group: 'Ingeniería' },
      { label: 'Mantenimiento', href: '/mant', group: 'Soporte', icon: 'wrench' },
    ],
  },
]);

describe('sami-navbar', () => {
  it('submenú simple con popover de menú y megamenú agrupado', async () => {
    const page = await newSpecPage({ components: [Navbar], html: `<sami-navbar brand="Norte" items='${ITEMS}'></sami-navbar>` });
    const pops = page.root.querySelectorAll('.sami-navbar__links sami-popover');
    expect(pops.length).toBe(2);
    expect(pops[0].getAttribute('kind')).toBeNull();
    expect(pops[0].querySelectorAll('sami-menu-item').length).toBe(1);
    const mega = pops[1];
    expect(mega.getAttribute('kind')).toBe('dialog');
    const heads = Array.from(mega.querySelectorAll('.sami-navbar__mhead')).map(h => h.textContent);
    expect(heads).toEqual(['Ingeniería', 'Soporte']);
    expect(mega.querySelector('.sami-navbar__mimg').getAttribute('src')).toBe('/img/a.jpg');
    expect(mega.querySelector('.sami-navbar__mdesc').textContent).toBe('Diseño y montaje');
  });

  it('el panel móvil muestra los grupos', async () => {
    const page = await newSpecPage({ components: [Navbar], html: `<sami-navbar brand="Norte" items='${ITEMS}'></sami-navbar>` });
    const heads = Array.from(page.root.querySelectorAll('.sami-navbar__pghead')).map(h => h.textContent);
    expect(heads).toEqual(['Ingeniería', 'Soporte']);
    expect(page.root.querySelectorAll('.sami-navbar__panel .sami-navbar__psub a').length).toBe(4);
  });
});
