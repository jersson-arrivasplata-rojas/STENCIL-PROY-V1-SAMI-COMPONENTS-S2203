import { newSpecPage } from '@stencil/core/testing';
import { CategoryNav } from '../category-nav';

const items = [{ value: 'a', label: 'Alojamiento', icon: 'bed' }, { value: 't', label: 'Tours', icon: 'compass' }];

describe('sami-category-nav', () => {
  it('elegir una categoría la marca y emite samiChange', async () => {
    const page = await newSpecPage({ components: [CategoryNav], html: `<sami-category-nav></sami-category-nav>` });
    page.root.items = items;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelectorAll('.sami-catnav__item')[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('t');
    expect(page.root.querySelectorAll('.sami-catnav__item')[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('con deselectable, volver a pulsar la quita', async () => {
    const page = await newSpecPage({ components: [CategoryNav], html: `<sami-category-nav deselectable value="t"></sami-category-nav>` });
    page.root.items = items;
    await page.waitForChanges();
    (page.root.querySelectorAll('.sami-catnav__item')[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.value || '').toBe('');
  });

  it('con href son enlaces con aria-current en la activa', async () => {
    const page = await newSpecPage({ components: [CategoryNav], html: `<sami-category-nav value="a"></sami-category-nav>` });
    page.root.items = items.map(i => ({ ...i, href: `#/${i.value}` }));
    await page.waitForChanges();
    const links = page.root.querySelectorAll('a.sami-catnav__item');
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('aria-current')).toBe('page');
  });
});

describe('sami-category-nav: tonos', () => {
  it('cada mosaico lleva la clase de su tono', async () => {
    const items = JSON.stringify([
      { value: 'naturaleza', label: 'Naturaleza', icon: 'leaf', tone: 'success' },
      { value: 'cultura', label: 'Cultura y patrimonio', icon: 'landmark', tone: 'accent' },
      { value: 'otros', label: 'Otros' },
    ]);
    const page = await newSpecPage({ components: [CategoryNav], html: `<sami-category-nav items='${items}'></sami-category-nav>` });
    const btn = page.root.querySelectorAll('.sami-catnav__item');
    expect(btn[0].classList.contains('sami-catnav__item--success')).toBe(true);
    expect(btn[1].classList.contains('sami-catnav__item--accent')).toBe(true);
    expect(btn[2].className).not.toMatch(/sami-catnav__item--/);
  });
});
