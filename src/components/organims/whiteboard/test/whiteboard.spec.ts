import { newSpecPage } from '@stencil/core/testing';
import { Whiteboard } from '../whiteboard';

const box = (id: string, x: number, y: number, extra: any = {}) => ({ id, type: 'rect', x, y, w: 100, h: 60, stroke: 'ink', fill: 'none', width: 2, ...extra });

describe('sami-whiteboard', () => {
  it('pinta la barra de herramientas, el selector de figuras y el lienzo', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    expect(page.root.querySelectorAll('.sami-wb__tools button').length).toBeGreaterThanOrEqual(14);
    expect(page.root.querySelectorAll('.sami-wb__shape').length).toBe(10);
    expect(page.root.querySelector('svg.sami-wb__svg')).not.toBeNull();
    expect(page.root.querySelector('.sami-wb__empty')).not.toBeNull();
    // Plantillas en el estado vacío
    expect(page.root.querySelectorAll('.sami-wb__empty-tpls sami-button').length).toBe(5);
  });

  it('en solo lectura deja solo la mano y el puntero láser', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard readonly></sami-whiteboard>` });
    expect(page.root.querySelectorAll('.sami-wb__tools button').length).toBe(2);
    expect(page.root.querySelector('.sami-wb__empty')).toBeNull();
  });

  it('setElements() pinta los elementos y getElements() los devuelve', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([
      box('r', 10, 10),
      { id: 'n', type: 'note', x: 150, y: 10, w: 160, h: 120, stroke: 'ink', fill: 'warning-soft', width: 1, text: 'Idea' },
      { id: 'h', type: 'hexagon', x: 0, y: 200, w: 100, h: 80, stroke: 'teal', fill: 'teal-soft', width: 2, text: 'Hex' },
    ]);
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-wb__el').length).toBe(3);
    expect((await page.root.getElements()).length).toBe(3);
    expect(page.root.querySelector('.sami-wb__empty')).toBeNull();
    expect(page.root.querySelector('.sami-wb__el.is-hexagon path')).not.toBeNull();
  });

  it('los conectores enganchados se recalculan al cargar', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([box('a', 0, 0), box('b', 300, 0), { id: 'c', type: 'arrow', x: 0, y: 0, w: 0, h: 0, stroke: 'ink', fill: 'none', width: 2, start: 'a', end: 'b' }]);
    await page.waitForChanges();
    const c = (await page.root.getElements()).find(e => e.id === 'c')!;
    // Sale del borde derecho de «a» y llega al borde izquierdo de «b»
    expect(c.x).toBeGreaterThanOrEqual(100);
    expect(c.x + c.w).toBeLessThanOrEqual(300);
    expect(Math.round(c.y)).toBe(30);
  });

  it('insertTemplate() añade la plantilla con sus conectores', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.insertTemplate('flow');
    await page.waitForChanges();
    const els = await page.root.getElements();
    expect(els.filter(e => e.type === 'arrow').length).toBe(5);
    expect(els.filter(e => e.type === 'arrow').every(e => e.start && e.end)).toBe(true);
    expect(els.some(e => e.type === 'diamond')).toBe(true);
  });

  it('exportSvg() devuelve un SVG sin la interfaz de selección', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([{ id: 'e', type: 'ellipse', x: 0, y: 0, w: 50, h: 50, stroke: 'accent', fill: 'none', width: 2 }]);
    await page.waitForChanges();
    const svg = await page.root.exportSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('<ellipse');
    expect(svg).not.toContain('sami-wb__handle');
  });

  it('el menú Más incluye copiar como imagen, minimapa y atajos', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    const text = Array.from(page.root.querySelectorAll('sami-menu-item')).map(m => m.textContent);
    expect(text).toContain('Copiar como imagen');
    expect(text).toContain('Minimapa');
    expect(text).toContain('Atajos de teclado');
    expect(page.root.querySelector('sami-modal.sami-wb__keys')).not.toBeNull();
  });
});
