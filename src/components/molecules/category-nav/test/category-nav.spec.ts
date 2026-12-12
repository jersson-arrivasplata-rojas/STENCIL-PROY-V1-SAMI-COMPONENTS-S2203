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
