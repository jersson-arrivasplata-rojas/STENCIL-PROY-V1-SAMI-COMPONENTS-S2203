import { newSpecPage } from '@stencil/core/testing';
import { Amenities } from '../amenities';

const items = [
  { label: 'Wifi', icon: 'wifi' },
  { label: 'Mascotas', icon: 'paw-print', available: false },
  { label: 'Cocina', icon: 'utensils' },
  { label: 'Desayuno', icon: 'coffee' },
];

describe('sami-amenities', () => {
  it('muestra los no disponibles al final, tachados y anunciados', async () => {
    const page = await newSpecPage({ components: [Amenities], html: `<sami-amenities limit="0"></sami-amenities>` });
    page.root.items = items;
    await page.waitForChanges();
    const rows = page.root.querySelectorAll('.sami-amen__item');
    expect(rows[rows.length - 1].classList.contains('is-off')).toBe(true);
    expect(rows[rows.length - 1].textContent).toContain('No disponible');
  });

  it('con límite muestra el botón «Mostrar los N servicios»', async () => {
    const page = await newSpecPage({ components: [Amenities], html: `<sami-amenities limit="2"></sami-amenities>` });
    page.root.items = items;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-amen__list > .sami-amen__item').length).toBeGreaterThanOrEqual(2);
    expect(page.root.querySelector('.sami-amen__all').getAttribute('label')).toBe('Mostrar los 4 servicios');
  });
});
