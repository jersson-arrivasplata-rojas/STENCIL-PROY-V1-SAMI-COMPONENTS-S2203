import { newSpecPage } from '@stencil/core/testing';
import { Nav } from '../organims/nav/nav';
import { MenuItem } from '../molecules/menu-item/menu-item';
import { Popover } from '../molecules/popover/popover';
import { Tooltip } from '../molecules/tooltip/tooltip';

const data = [
  {
    items: [
      { label: 'Inicio', icon: 'home', href: '#inicio', active: true },
      { label: 'Bandeja', icon: 'inbox', href: '#bandeja', badge: 12 },
    ],
  },
  {
    heading: 'Trabajo',
    items: [
      {
        label: 'Informes',
        icon: 'bar-chart',
        children: [
          { label: 'Ventas', href: '#ventas', active: true },
          { label: 'Uso', href: '#uso' },
        ],
      },
    ],
  },
];

describe('barras laterales y menús', () => {
  it('nav: variante clara y contraída se reflejan como clases', async () => {
    const page = await newSpecPage({ components: [Nav, Tooltip, Popover, MenuItem], html: `<sami-nav variant="light" collapsed></sami-nav>` });
    page.root.data = data;
    await page.waitForChanges();
    const nav = page.root.querySelector('nav');
    expect(nav.classList.contains('sami-nav--light')).toBe(true);
    expect(nav.classList.contains('sami-nav--collapsed')).toBe(true);
  });

  it('nav contraída: cada enlace lleva un tooltip que no repite el nombre al lector', async () => {
    const page = await newSpecPage({ components: [Nav, Tooltip, Popover, MenuItem], html: `<sami-nav collapsed></sami-nav>` });
    page.root.data = data;
    await page.waitForChanges();
    const tips = page.root.querySelectorAll('sami-tooltip');
    expect(tips.length).toBe(3);
    expect((tips[1] as any).text).toBe('Bandeja · 12');
    const link = tips[0].querySelector('a');
    expect(link.getAttribute('aria-describedby')).toBeNull();
    // el nombre sigue dentro del enlace (oculto solo a la vista)
    expect(link.querySelector('.sami-nav__label').textContent).toBe('Inicio');
  });

  it('nav contraída: los subgrupos se abren en un menú lateral con la página actual marcada', async () => {
    const page = await newSpecPage({ components: [Nav, Tooltip, Popover, MenuItem], html: `<sami-nav collapsed filterable></sami-nav>` });
    page.root.data = data;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-nav__filter')).toBeNull();
    const pop = page.root.querySelector('sami-popover');
    expect((pop as any).placement).toBe('right-start');
    const items = pop.querySelectorAll('sami-menu-item');
    expect(items.length).toBe(2);
    expect(items[0].querySelector('a').getAttribute('aria-current')).toBe('page');
    expect(pop.querySelector('.sami-nav__toggle').classList.contains('has-active')).toBe(true);
  });

  it('nav contraída: elegir un hijo emite samiNavigate con ese ítem', async () => {
    const page = await newSpecPage({ components: [Nav, Tooltip, Popover, MenuItem], html: `<sami-nav collapsed></sami-nav>` });
    page.root.data = data;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiNavigate', (e: CustomEvent) => spy(e.detail.item.label));
    (page.root.querySelectorAll('sami-menu-item a')[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('Uso');
  });

  it('menu-item checkbox: alterna, anuncia su estado y no cierra el menú', async () => {
    const page = await newSpecPage({
      components: [Popover, MenuItem],
      html: `<sami-popover open><button slot="trigger">Vista</button><sami-menu-item type="checkbox" value="estado">Estado</sami-menu-item></sami-popover>`,
    });
    const pop = page.root as HTMLSamiPopoverElement;
    const btn = page.root.querySelector('sami-menu-item button') as HTMLElement;
    expect(btn.getAttribute('role')).toBe('menuitemcheckbox');
    expect(btn.getAttribute('aria-checked')).toBe('false');
    const spy = jest.fn();
    page.root.addEventListener('samiSelect', (e: CustomEvent) => spy(e.detail));
    btn.click();
    await page.waitForChanges();
    expect(btn.getAttribute('aria-checked')).toBe('true');
    expect(spy).toHaveBeenCalledWith({ value: 'estado', checked: true, type: 'checkbox' });
    expect(pop.open).toBe(true);
  });

  it('menu-item radio: solo una marcada por grupo; otro grupo no se toca', async () => {
    const page = await newSpecPage({
      components: [Popover, MenuItem],
      html: `<sami-popover><button slot="trigger">Vista</button>
        <sami-menu-item type="radio" group="orden" value="fecha" checked>Fecha</sami-menu-item>
        <sami-menu-item type="radio" group="orden" value="importe">Importe</sami-menu-item>
        <sami-menu-item type="radio" group="densidad" value="comoda" checked>Cómoda</sami-menu-item>
      </sami-popover>`,
    });
    const items = Array.from(page.root.querySelectorAll('sami-menu-item')) as any[];
    expect(items[0].querySelector('button').getAttribute('role')).toBe('menuitemradio');
    items[1].querySelector('button').click();
    await page.waitForChanges();
    expect(items.map(i => i.checked)).toEqual([false, true, true]);
    expect(items[0].querySelector('button').getAttribute('aria-checked')).toBe('false');
  });

  it('menu-item current: aria-current en enlaces', async () => {
    const page = await newSpecPage({ components: [MenuItem], html: `<sami-menu-item href="#ventas" current>Ventas</sami-menu-item>` });
    const a = page.root.querySelector('a');
    expect(a.getAttribute('aria-current')).toBe('page');
    expect(a.classList.contains('is-current')).toBe(true);
  });

  it('tooltip describe=false: sin aria-describedby ni role tooltip', async () => {
    const page = await newSpecPage({ components: [Tooltip], html: `<sami-tooltip text="Inicio" describe="false"><a href="#">Inicio</a></sami-tooltip>` });
    expect(page.root.querySelector('a').getAttribute('aria-describedby')).toBeNull();
    const tip = page.root.querySelector('.sami-tooltip');
    expect(tip.getAttribute('role')).toBeNull();
    expect(tip.getAttribute('aria-hidden')).toBe('true');
  });
});
