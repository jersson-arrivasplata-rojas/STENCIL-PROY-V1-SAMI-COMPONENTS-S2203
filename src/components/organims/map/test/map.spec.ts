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
