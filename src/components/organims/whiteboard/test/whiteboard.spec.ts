import { newSpecPage } from '@stencil/core/testing';
import { Whiteboard } from '../whiteboard';

describe('sami-whiteboard', () => {
  it('pinta la barra de herramientas y el lienzo', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    expect(page.root.querySelectorAll('.sami-wb__tools button').length).toBeGreaterThanOrEqual(11);
    expect(page.root.querySelector('svg.sami-wb__svg')).not.toBeNull();
    expect(page.root.querySelector('.sami-wb__empty')).not.toBeNull();
  });

  it('setElements() pinta los elementos y getElements() los devuelve', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([
      { id: 'r', type: 'rect', x: 10, y: 10, w: 100, h: 60, stroke: 'ink', fill: 'none', width: 2 },
      { id: 'n', type: 'note', x: 150, y: 10, w: 160, h: 120, stroke: 'ink', fill: 'warning-soft', width: 1, text: 'Idea' },
    ]);
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-wb__el').length).toBe(2);
    expect((await page.root.getElements()).length).toBe(2);
    expect(page.root.querySelector('.sami-wb__empty')).toBeNull();
  });

  it('exportSvg() devuelve un SVG con los elementos', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([{ id: 'e', type: 'ellipse', x: 0, y: 0, w: 50, h: 50, stroke: 'accent', fill: 'none', width: 2 }]);
    await page.waitForChanges();
    const svg = await page.root.exportSvg();
    expect(svg).toContain('<svg');
    expect(svg).toContain('<ellipse');
  });
});
