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

describe('sami-map: tramos de viaje y coordenadas', () => {
  const sized = async (html: string) => {
    const page = await newSpecPage({ components: [SamiMap], html });
    await new Promise(r => setTimeout(r, 30)); // deja pasar la medición inicial (0 × 0 en pruebas)
    const inst = page.rootInstance as any;
    inst.w = 600;
    inst.h = 400;
    await page.waitForChanges();
    return page;
  };

  it('route: dibuja puntos numerados, «+» por tramo, distancias y el total', async () => {
    const page = await sized(`<sami-map route-mode route-speed="30" center="-12.1,-77.03" zoom="13"></sami-map>`);
    page.root.route = [[-12.0566, -77.0337], [-12.0858, -77.031], [-12.1132, -77.0268]];
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-map__vertex:not(.sami-map__vertex--mid)').length).toBe(3);
    expect(page.root.querySelectorAll('.sami-map__vertex--mid').length).toBe(2);
    expect(page.root.querySelector('.sami-map__route-total').textContent).toMatch(/6,3 km · 13 min · 2 tramos/);
    const legs = Array.from(page.root.querySelectorAll('ol.sami-visually-hidden li')).map(li => li.textContent);
    expect(legs).toEqual([expect.stringMatching(/^Tramo 1: 3,3 km · 7 min$/), expect.stringMatching(/^Tramo 2: 3,1 km · 6 min$/)]);
    expect(page.root.querySelector('.sami-map__route-hint')).toBeNull();
  });

  it('Intro añade un punto en el centro; Supr lo quita; undo y clear; emite samiRouteChange', async () => {
    const page = await sized(`<sami-map route-mode center="-12.1,-77.03" zoom="13"></sami-map>`);
    expect(page.root.querySelector('.sami-map__route-hint')).not.toBeNull();
    const spy = jest.fn();
    page.root.addEventListener('samiRouteChange', spy);
    const view = page.root.querySelector('.sami-map__view') as HTMLElement;
    view.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await page.waitForChanges();
    expect(page.root.route).toEqual([[-12.1, -77.03]]);
    expect(spy.mock.calls[0][0].detail.points.length).toBe(1);
    page.root.route = [[-12.1, -77.03], [-12.12, -77.03], [-12.14, -77.03]];
    await page.waitForChanges();
    const v = page.root.querySelector('[data-vertex="1"]') as HTMLElement;
    v.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    await page.waitForChanges();
    expect(page.root.route).toEqual([[-12.1, -77.03], [-12.14, -77.03]]);
    expect(page.root.querySelector('p[role="status"]').textContent).toBe('Punto 2 quitado');
    await page.root.undoRoute();
    expect(page.root.route).toEqual([[-12.1, -77.03]]);
    const r = await page.root.getRoute();
    expect(r.legs.length).toBe(0);
    await page.root.clearRoute();
    expect(page.root.route).toEqual([]);
  });

  it('el «+» de un tramo inserta un punto en el medio (teclado)', async () => {
    const page = await sized(`<sami-map route-mode center="-12.1,-77.03" zoom="12"></sami-map>`);
    page.root.route = [[-12.0, -77.0], [-12.2, -77.0]];
    await page.waitForChanges();
    const mid = page.root.querySelector('.sami-map__vertex--mid') as HTMLElement;
    mid.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await page.waitForChanges();
    expect(page.root.route).toEqual([[-12.0, -77.0], [-12.1, -77.0], [-12.2, -77.0]]);
  });

  it('marcador arrastrable: la ficha muestra coordenadas, DMS, copiar, OpenStreetMap y la dirección', async () => {
    const page = await sized(`<sami-map center="-12.0464,-77.0428" zoom="14"></sami-map>`);
    page.root.markers = [{ id: 'p', lat: -12.0464, lng: -77.0428, label: 'Entrega', draggable: true }];
    page.root.geocoder = async () => 'Jr. de la Unión 100, Lima';
    await page.waitForChanges();
    const inst = page.rootInstance as any;
    inst.commitMarker(page.root.markers[0], { lat: -12.05, lng: -77.04 });
    await page.waitForChanges();
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    const card = page.root.querySelector('.sami-map__popup');
    expect(card.querySelector('.sami-map__point-num').textContent).toBe('-12.050000, -77.040000');
    expect(card.querySelector('.sami-map__point-dms').textContent).toBe('12°03′00″ S, 77°02′24″ O');
    expect(card.querySelector('sami-copy-button').getAttribute('text') || (card.querySelector('sami-copy-button') as any).text).toBe('-12.050000, -77.040000');
    expect(card.querySelector('a[href*="openstreetmap.org/?mlat=-12.050000"]')).not.toBeNull();
    expect(card.querySelector('.sami-map__point-addr').textContent).toBe('Jr. de la Unión 100, Lima');
  });

  it('toDms y routeSummary', () => {
    const { toDms, routeSummary } = require('../../../../utils/geo');
    expect(toDms(-12.0464, -77.0428)).toBe('12°02′47″ S, 77°02′34″ O');
    expect(toDms(40.7128, -74.006, 'W')).toBe('40°42′46″ N, 74°00′22″ W');
    const r = routeSummary([[0, 0], [0, 1]], 60);
    expect(r.distance).toBe(111195);
    expect(r.duration).toBe(111);
  });
});

describe('sami-map: iconos, nombres, ficha fija y pantalla completa', () => {
  const MK = JSON.stringify([
    { id: 'mp', lat: -13.163, lng: -72.545, label: 'Machu Picchu', icon: 'mountain', image: 'mp.jpg', meta: 'Desde S/ 420', href: '/tour/mp', showLabel: true },
    { id: 'vs', lat: -13.33, lng: -72.08, label: 'Valle Sagrado' },
  ]);
  const sized = async (html: string) => {
    const page = await newSpecPage({ components: [SamiMap], html });
    await new Promise(r => setTimeout(r, 30));
    const inst = page.rootInstance as any;
    inst.w = 600;
    inst.h = 400;
    await page.waitForChanges();
    return page;
  };

  it('icono dentro del pin y nombre visible solo donde se pide', async () => {
    const page = await sized(`<sami-map center="-13.25,-72.3" zoom="9" markers='${MK}'></sami-map>`);
    const mk = page.root.querySelectorAll('.sami-map__marker');
    expect(mk[0].querySelector('.sami-map__pin--icon sami-icon').getAttribute('name')).toBe('mountain');
    expect(mk[0].querySelector('.sami-map__label').textContent).toBe('Machu Picchu');
    expect(mk[1].querySelector('.sami-map__label')).toBeNull();
  });

  it('labels muestra el nombre de todos', async () => {
    const page = await sized(`<sami-map labels center="-13.25,-72.3" zoom="9" markers='${MK}'></sami-map>`);
    expect(page.root.querySelectorAll('.sami-map__label').length).toBe(2);
  });

  it('popup="dock": ficha abajo con foto, dato y enlace', async () => {
    const page = await sized(`<sami-map popup="dock" center="-13.25,-72.3" zoom="9" markers='${MK}'></sami-map>`);
    page.root.selected = 'mp';
    await page.waitForChanges();
    const dock = page.root.querySelector('.sami-map__dock');
    expect(dock.getAttribute('role')).toBe('dialog');
    expect(dock.querySelector('.sami-map__popup-title').textContent).toBe('Machu Picchu');
    expect(dock.querySelector('.sami-map__popup-meta').textContent).toBe('Desde S/ 420');
    expect(dock.querySelector('img').getAttribute('src')).toBe('mp.jpg');
    expect(dock.querySelector('sami-button').getAttribute('href')).toBe('/tour/mp');
    expect(page.root.querySelector('.sami-map__popup')).toBeNull();
  });

  it('expandable: botón de pantalla completa que emite samiExpand', async () => {
    const page = await sized(`<sami-map expandable markers='${MK}'></sami-map>`);
    const spy = jest.fn();
    page.root.addEventListener('samiExpand', (e: CustomEvent) => spy(e.detail));
    const btn = page.root.querySelector('.sami-map__ctl--expand') as HTMLButtonElement;
    expect(btn.getAttribute('aria-label')).toBe('Pantalla completa');
    btn.click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-map').classList.contains('is-full')).toBe(true);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(spy).toHaveBeenCalledWith(true);
    await page.root.toggleExpand(false);
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-map').classList.contains('is-full')).toBe(false);
    expect(spy).toHaveBeenLastCalledWith(false);
  });
});
