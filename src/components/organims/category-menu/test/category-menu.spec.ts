import { newSpecPage } from '@stencil/core/testing';
import { CategoryMenu } from '../category-menu';
import { Navbar } from '../../navbar/navbar';

const ITEMS = JSON.stringify([
  {
    id: 'monitores',
    label: 'Monitores',
    icon: 'monitor',
    href: '/monitores',
    groups: [
      { heading: 'Por marca', links: [{ label: 'Ver todo', href: '/monitores' }, { label: 'Norte Vision', href: '/m/nv' }] },
      { heading: 'Por resolución', links: [{ label: 'Full HD', href: '/m/fhd' }] },
      { heading: 'Por tasa de refresco', column: 3, links: [{ label: '144 Hz', href: '/m/144' }] },
      { heading: 'Por uso', column: 3, links: [{ label: 'Juegos' }] },
    ],
  },
  { id: 'redes', label: 'Redes', icon: 'wifi', groups: [{ heading: 'Routers', links: [{ label: 'Wi-Fi 6', href: '/r/w6', badge: 'Nuevo' }] }] },
  { label: 'Ofertas', href: '/ofertas' },
]);

const html = (extra = '') => `<sami-category-menu items='${ITEMS}' ${extra}></sami-category-menu>`;

describe('sami-category-menu', () => {
  it('botón cerrado y lista de categorías con flecha si tienen grupos', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html() });
    const btn = page.root.querySelector('.sami-catmenu__trigger');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.textContent).toBe('Categorías');
    expect(page.root.querySelector('.sami-catmenu__panel').hasAttribute('hidden')).toBe(true);
    const cats = page.root.querySelectorAll('.sami-catmenu__cat');
    expect(cats.length).toBe(3);
    expect(cats[0].tagName).toBe('BUTTON');
    expect(cats[0].querySelector('.sami-catmenu__chev')).not.toBeNull();
    // Sin grupos y con href: enlace directo
    expect(cats[2].tagName).toBe('A');
    expect(cats[2].getAttribute('href')).toBe('/ofertas');
  });

  it('abre al pulsar el botón y emite samiToggle', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html() });
    const spy = jest.fn();
    page.root.addEventListener('samiToggle', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-catmenu__trigger') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(true);
    expect(page.root.querySelector('.sami-catmenu__panel').hasAttribute('hidden')).toBe(false);
    expect(page.root.querySelector('.sami-catmenu__backdrop')).not.toBeNull();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('la primera categoría está activa y sus grupos se apilan por columna', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html() });
    expect(page.root.querySelector('.sami-catmenu__cat.is-active').textContent).toBe('Monitores');
    expect(page.root.querySelector('.sami-catmenu__title').textContent).toBe('Monitores');
    expect(page.root.querySelector('.sami-catmenu__all').getAttribute('href')).toBe('/monitores');
    const cols = page.root.querySelectorAll('.sami-catmenu__col');
    expect(cols.length).toBe(3);
    const third = Array.from(cols[2].querySelectorAll('.sami-catmenu__ghead')).map(h => h.textContent);
    expect(third).toEqual(['Por tasa de refresco', 'Por uso']);
    // Un enlace sin href se pinta como botón
    expect(cols[2].querySelector('button.sami-catmenu__link').textContent).toBe('Juegos');
  });

  it('value elige la categoría activa', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html('value="redes"') });
    expect(page.root.querySelector('.sami-catmenu__title').textContent).toBe('Redes');
    expect(page.root.querySelector('.sami-catmenu__badge').textContent).toBe('Nuevo');
  });

  it('al pasar sobre una categoría cambia el panel', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html() });
    const cats = page.root.querySelectorAll('.sami-catmenu__cat');
    cats[1].dispatchEvent(new Event('mouseenter'));
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('redes');
    expect(page.root.querySelector('.sami-catmenu__title').textContent).toBe('Redes');
  });

  it('elegir un enlace emite samiSelect y cierra', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html('open') });
    const spy = jest.fn();
    page.root.addEventListener('samiSelect', (e: CustomEvent) => spy(e.detail));
    const link = page.root.querySelector('.sami-catmenu__link[href="/m/nv"]') as HTMLAnchorElement;
    link.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith({ category: 'monitores', label: 'Norte Vision', href: '/m/nv' });
    expect(page.root.hasAttribute('open')).toBe(false);
  });

  it('los grupos sin column no se apilan en las columnas reservadas', async () => {
    const items = JSON.stringify([
      {
        label: 'Monitores',
        groups: [
          { heading: 'A', links: [] },
          { heading: 'B', column: 2, links: [] },
          { heading: 'C', column: 2, links: [] },
          { heading: 'D', links: [] },
        ],
      },
    ]);
    const page = await newSpecPage({ components: [CategoryMenu], html: `<sami-category-menu items='${items}'></sami-category-menu>` });
    const cols = Array.from(page.root.querySelectorAll('.sami-catmenu__col')).map(c => Array.from(c.querySelectorAll('.sami-catmenu__ghead')).map(h => h.textContent));
    expect(cols).toEqual([['A'], ['B', 'C'], ['D']]);
  });

  it('Escape en la página cierra el panel abierto con el ratón', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html() });
    (page.root.querySelector('.sami-catmenu__trigger') as HTMLButtonElement).click();
    await page.waitForChanges();
    page.doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
  });

  it('Escape cierra el panel', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html('open') });
    page.root.querySelector('.sami-catmenu__panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
  });

  it('etiqueta y variante del botón', async () => {
    const page = await newSpecPage({ components: [CategoryMenu], html: html('label="Departamentos" variant="secondary"') });
    const btn = page.root.querySelector('.sami-catmenu__trigger');
    expect(btn.textContent).toBe('Departamentos');
    expect(btn.classList.contains('sami-catmenu__trigger--secondary')).toBe(true);
  });
});

describe('sami-navbar con categorías', () => {
  const NAV = JSON.stringify([
    { label: 'Marcas', href: '/marcas' },
    { label: 'Ofertas', href: '/ofertas' },
  ]);

  it('categories añade el menú antes de la marca', async () => {
    const page = await newSpecPage({ components: [Navbar, CategoryMenu], html: `<sami-navbar brand="Norte Tech" categories='${ITEMS}' items='${NAV}'></sami-navbar>` });
    const inner = page.root.querySelector('.sami-navbar__inner');
    expect(inner.firstElementChild.tagName).toBe('SAMI-CATEGORY-MENU');
    expect(page.root.querySelectorAll('.sami-catmenu__cat').length).toBe(3);
  });

  it('layout="stacked" lleva los enlaces a una segunda barra y el slot search queda junto a la marca', async () => {
    const page = await newSpecPage({
      components: [Navbar],
      html: `<sami-navbar brand="Norte Tech" layout="stacked" items='${NAV}'><input slot="search" type="search"></sami-navbar>`,
    });
    const header = page.root.querySelector('.sami-navbar');
    expect(header.classList.contains('sami-navbar--stacked')).toBe(true);
    expect(header.classList.contains('sami-navbar--search')).toBe(true);
    expect(page.root.querySelector('.sami-navbar__search input')).not.toBeNull();
    const row2 = page.root.querySelector('.sami-navbar__row2');
    expect(row2.querySelectorAll('.sami-navbar__link').length).toBe(2);
    expect(page.root.querySelector('.sami-navbar__inner:not(.sami-navbar__inner--row2) .sami-navbar__nav')).toBeNull();
  });

  it('sin layout los enlaces siguen en la misma fila', async () => {
    const page = await newSpecPage({ components: [Navbar], html: `<sami-navbar brand="Norte" items='${NAV}'></sami-navbar>` });
    expect(page.root.querySelector('.sami-navbar__row2')).toBeNull();
    expect(page.root.querySelector('.sami-navbar__search')).toBeNull();
    expect(page.root.querySelectorAll('.sami-navbar__inner .sami-navbar__link').length).toBe(2);
  });
});
