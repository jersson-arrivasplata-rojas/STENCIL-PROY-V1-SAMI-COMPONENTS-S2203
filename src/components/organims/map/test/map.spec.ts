import { newSpecPage } from '@stencil/core/testing';
import { SamiMap } from '../map';
import { distance, parseLatLng, project, unproject, wrapLng } from '../../../../utils/geo';

describe('sami-map', () => {
  it('es una región con controles de zoom y atribución', async () => {
    const page = await newSpecPage({ components: [SamiMap], html: `<sami-map label="Sedes" zoom="18"></sami-map>` });
    const view = page.root.querySelector('.sami-map__view');
    expect(view.getAttribute('role')).toBe('region');
    expect(view.getAttribute('aria-describedby')).toBeTruthy();
    const btns = page.root.querySelectorAll('.sami-map__zoom button');
    expect(btns.length).toBe(2);
    expect(btns[0].hasAttribute('disabled')).toBe(true);
    expect(btns[1].hasAttribute('disabled')).toBe(false);
    expect(page.root.querySelector('.sami-map__attr a').getAttribute('href')).toContain('openstreetmap.org');
  });
});

describe('sami-map: rutas, zonas, pines y modo fijo', () => {
  it('describe cada ruta, zona y radio con su medida para lectores de pantalla', async () => {
    const page = await newSpecPage({ components: [SamiMap], html: `<sami-map></sami-map>` });
    page.root.shapes = [
      { id: 'r', type: 'line', label: 'Ruta', points: [[-12.0566, -77.0337], [-12.1132, -77.0268]] },
      { id: 'c', type: 'circle', label: 'Tienda', center: [-12.12, -77.03], radius: 2500 },
      { id: 'z', type: 'polygon', label: 'Zona', points: [[0, 0], [0, 0.1], [0.1, 0.1], [0.1, 0]] },
      { id: 'mal', type: 'line', points: [[0, 0]] },
    ];
    await page.waitForChanges();
    const items = Array.from(page.root.querySelectorAll('ul.sami-visually-hidden li')).map(li => li.textContent);
    expect(items.length).toBe(3);
    expect(items[0]).toMatch(/^Ruta\. Distancia: 6,3 km$/);
    expect(items[1]).toBe('Tienda. Radio: 2,5 km');
    expect(items[2]).toMatch(/^Zona\. Superficie: 12\d km²$/);
  });

  it('interactive=false: imagen con nombre, sin controles ni foco', async () => {
    const page = await newSpecPage({ components: [SamiMap], html: `<sami-map label="Oficina" interactive="false"></sami-map>` });
    page.root.markers = [{ id: 'a', lat: -12.1, lng: -77, label: 'Barranco' }];
    await page.waitForChanges();
    const view = page.root.querySelector('.sami-map__view');
    expect(view.getAttribute('role')).toBe('img');
    expect(view.getAttribute('aria-label')).toBe('Oficina, Barranco');
    expect(view.hasAttribute('tabindex')).toBe(false);
    expect(page.root.querySelector('.sami-map__controls')).toBeNull();
  });

  it('map-style y pin-mode se reflejan como clases', async () => {
    const page = await newSpecPage({ components: [SamiMap], html: `<sami-map map-style="gray" pin-mode></sami-map>` });
    const box = page.root.querySelector('.sami-map');
    expect(box.classList.contains('sami-map--gray')).toBe(true);
    expect(box.classList.contains('sami-map--picking')).toBe(true);
  });
});

describe('utils/geo', () => {
  it('project y unproject son inversas', () => {
    const p = project(-12.0464, -77.0428, 12);
    const back = unproject(p.x, p.y, 12);
    expect(back.lat).toBeCloseTo(-12.0464, 5);
    expect(back.lng).toBeCloseTo(-77.0428, 5);
  });

  it('parsea coordenadas y normaliza longitudes', () => {
    expect(parseLatLng('-12.05, -77.04')).toEqual({ lat: -12.05, lng: -77.04 });
    expect(parseLatLng([1, 2])).toEqual({ lat: 1, lng: 2 });
    expect(parseLatLng('x')).toBeNull();
    expect(wrapLng(190)).toBeCloseTo(-170);
  });

  it('distancia aproximada Lima–Callao (~8 km)', () => {
    const d = distance({ lat: -12.0464, lng: -77.0428 }, { lat: -12.0566, lng: -77.1181 });
    expect(d).toBeGreaterThan(7000);
    expect(d).toBeLessThan(10000);
  });
});
