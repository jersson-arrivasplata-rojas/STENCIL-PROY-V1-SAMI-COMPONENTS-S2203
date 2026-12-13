import { newSpecPage } from '@stencil/core/testing';
import { Breadcrumbs } from '../breadcrumbs';

const items = (n: number) => JSON.stringify(Array.from({ length: n }, (_, i) => ({ label: `Nivel ${i + 1}`, href: `/n${i + 1}` })));

describe('sami-breadcrumbs', () => {
  it('es un nav con nombre y marca la página actual', async () => {
    const page = await newSpecPage({ components: [Breadcrumbs], html: `<html lang="es"><body><sami-breadcrumbs items='${items(3)}'></sami-breadcrumbs></body></html>` });
    expect(page.root.querySelector('nav').getAttribute('aria-label')).toBeTruthy();
    const current = page.root.querySelector('[aria-current="page"]');
    expect(current.textContent).toBe('Nivel 3');
    expect(current.tagName).not.toBe('A');
    expect(page.root.querySelectorAll('a').length).toBe(2);
  });

  it('colapsa rutas largas y las expande al pulsar el hueco', async () => {
    const page = await newSpecPage({ components: [Breadcrumbs], html: `<sami-breadcrumbs max-items="4" items='${items(7)}'></sami-breadcrumbs>` });
    expect(page.root.querySelectorAll('li').length).toBe(4);
    (page.root.querySelector('.sami-crumbs__gap') as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('li').length).toBe(7);
  });

  it('samiNavigate puede cancelar la navegación', async () => {
    const page = await newSpecPage({ components: [Breadcrumbs], html: `<sami-breadcrumbs items='${items(2)}'></sami-breadcrumbs>` });
    page.root.addEventListener('samiNavigate', (e: CustomEvent) => e.preventDefault());
    const click = new MouseEvent('click', { cancelable: true, bubbles: true });
    page.root.querySelector('a').dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
  });

  it('label cambia el nombre del nav', async () => {
    const page = await newSpecPage({ components: [Breadcrumbs], html: `<sami-breadcrumbs label="Ruta de la tienda" items='${items(2)}'></sami-breadcrumbs>` });
    expect(page.root.querySelector('nav').getAttribute('aria-label')).toBe('Ruta de la tienda');
  });
});
