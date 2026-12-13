import { newSpecPage } from '@stencil/core/testing';
import { Blueprint } from '../blueprint';

const ITEMS = JSON.stringify([
  { label: 'Mesa CNC', width: 3500, height: 1800 },
  { label: 'Torno', width: 1000, height: 1000, shape: 'round', widthLabel: 'Ø 1000' },
]);

describe('sami-blueprint', () => {
  it('dibuja cada pieza a la misma escala con su texto alternativo', async () => {
    const page = await newSpecPage({ components: [Blueprint], html: `<sami-blueprint label="Capacidades" items='${ITEMS}' size="350"></sami-blueprint>` });
    expect(page.root.querySelector('.sami-blueprint').getAttribute('aria-label')).toBe('Capacidades');
    const svgs = page.root.querySelectorAll('svg');
    expect(svgs.length).toBe(2);
    expect(svgs[0].getAttribute('aria-label')).toBe('Mesa CNC: 3500 × 1800 mm');
    expect(svgs[1].getAttribute('aria-label')).toBe('Torno: Ø 1000 × 1000 mm');
    // 350 px para 3500 mm: 0,1 px por mm
    expect(page.root.querySelector('rect').getAttribute('width')).toBe('350');
    expect(page.root.querySelector('ellipse').getAttribute('rx')).toBe('50');
  });

  it('barra de escala o nota de unidad', async () => {
    let page = await newSpecPage({ components: [Blueprint], html: `<sami-blueprint items='${ITEMS}' scale-bar="1000" size="350"></sami-blueprint>` });
    expect(page.root.querySelector('.sami-blueprint__bar').getAttribute('style')).toContain('width: 100px');
    expect(page.root.querySelector('.sami-blueprint__scale').textContent).toContain('escala común');
    page = await newSpecPage({ components: [Blueprint], html: `<sami-blueprint items='${ITEMS}' unit="cm"></sami-blueprint>` });
    expect(page.root.querySelector('.sami-blueprint__scale').textContent).toBe('Medidas en cm · escala común');
  });
});
