import { newSpecPage } from '@stencil/core/testing';
import { Whiteboard } from '../whiteboard';

const box = (id: string, x: number, y: number, extra: any = {}) => ({ id, type: 'rect', x, y, w: 100, h: 60, stroke: 'ink', fill: 'none', width: 2, ...extra });

describe('sami-whiteboard', () => {
  it('pinta la barra vertical (como Miro), los selectores y el lienzo', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    // Seleccionar, plantillas, texto, nota, figuras, flecha, dibujar, marco, iconos e imagen
    expect(page.root.querySelectorAll('.sami-wb__dock .sami-wb__btn').length).toBe(10);
    expect(page.root.querySelector('.sami-wb__dock').getAttribute('aria-orientation')).toBe('vertical');
    // 10 figuras + flecha y línea; lápiz, resaltador, láser y borrador
    expect(page.root.querySelectorAll('.sami-wb__shapes-pop .sami-wb__shape').length).toBe(12);
    expect(page.root.querySelectorAll('.sami-wb__shapes.is-list .sami-wb__shape').length).toBe(4);
    expect(page.root.querySelectorAll('.sami-wb__icon-btn').length).toBeGreaterThan(200);
    expect(page.root.querySelectorAll('.sami-wb__history button').length + page.root.querySelectorAll('.sami-wb__top [aria-keyshortcuts="Control+Z"]').length).toBeGreaterThanOrEqual(1);
    expect(page.root.querySelector('svg.sami-wb__svg')).not.toBeNull();
    expect(page.root.querySelector('.sami-wb__empty')).not.toBeNull();
    // Plantillas en el estado vacío
    expect(page.root.querySelectorAll('.sami-wb__empty-tpls sami-button').length).toBe(5);
  });

  it('tamaño de texto libre: campo en px, − y +, con límites y cada texto desde el suyo', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    const wb: any = page.rootInstance;
    await page.root.setElements([
      { id: 't1', type: 'text', x: 0, y: 0, w: 40, h: 20, text: 'Hola', fontSize: 18, fill: 'none', stroke: 'ink', width: 2 },
      { id: 't2', type: 'text', x: 0, y: 40, w: 40, h: 20, text: 'Chau', fontSize: 24, fill: 'none', stroke: 'ink', width: 2 },
    ] as any);
    wb.selected = ['t1'];
    wb.panelOpen = true;
    await page.waitForChanges();
    const input = page.root.querySelector('.sami-wb__num input') as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.getAttribute('min')).toBe('6');
    expect(input.getAttribute('max')).toBe('200');

    wb.setFontSize(11);
    await page.waitForChanges();
    let els: any[] = await page.root.getElements();
    expect(els.find(e => e.id === 't1').fontSize).toBe(11);
    expect(els.find(e => e.id === 't2').fontSize).toBe(24);
    wb.setFontSize(12.4);
    wb.setFontSize(500);
    els = await page.root.getElements();
    expect(els.find(e => e.id === 't1').fontSize).toBe(200);
    wb.setFontSize(1);
    els = await page.root.getElements();
    expect(els.find(e => e.id === 't1').fontSize).toBe(6);

    // − y + cambian cada texto desde su propio tamaño
    wb.selected = ['t1', 't2'];
    wb.stepFont(1);
    els = await page.root.getElements();
    expect(els.find(e => e.id === 't1').fontSize).toBe(7);
    expect(els.find(e => e.id === 't2').fontSize).toBe(25);
    wb.stepFont(-1);
    wb.stepFont(-1);
    els = await page.root.getElements();
    expect(els.find(e => e.id === 't1').fontSize).toBe(6);
    expect(els.find(e => e.id === 't2').fontSize).toBe(23);
  });

  it('en solo lectura deja solo la mano y el puntero láser', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard readonly></sami-whiteboard>` });
    expect(page.root.querySelectorAll('.sami-wb__dock button').length).toBe(2);
    expect(page.root.querySelector('.sami-wb__history')).toBeNull();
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

  it('el menú Más incluye minimapa y atajos; Exportar, formatos y copiar como imagen', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    const text = Array.from(page.root.querySelectorAll('sami-menu-item')).map(m => m.textContent);
    expect(Array.from(page.root.querySelectorAll('.sami-wb__fmt')).map(b => b.textContent)).toEqual(['PNG', 'JPG', 'SVG', 'PDF', 'HTML', 'JSON', 'draw.io', 'Mermaid']);
    expect(Array.from(page.root.querySelectorAll('.sami-wb__exp-actions sami-button')).map(b => b.getAttribute('label'))).toContain('Copiar como imagen');
    expect(text).toContain('Minimapa');
    expect(text.some(x => /Pegar código de diagrama/.test(x))).toBe(true);
    expect(page.root.querySelector('sami-modal.sami-wb__code')).not.toBeNull();
    expect(text).toContain('Atajos de teclado');
    expect(page.root.querySelector('sami-modal.sami-wb__keys')).not.toBeNull();
  });

  it('exportSvg(ids) saca solo el marco elegido y lo que tiene dentro', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([
      { id: 'f', type: 'frame', x: 0, y: 0, w: 300, h: 200, stroke: 'muted', fill: 'none', width: 1, text: 'Marco' },
      box('dentro', 20, 40, { text: 'Dentro' }),
      box('fuera', 500, 40, { text: 'Fuera' }),
    ]);
    await page.waitForChanges();
    const svg = await page.root.exportSvg(['f']);
    expect(svg).toContain('Dentro');
    expect(svg).not.toContain('Fuera');
    expect(svg).toContain('viewBox="-24 -24 348 248"');
  });

  it('dibuja los iconos con los trazos del registro y los exporta en HTML', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([{ id: 'i', type: 'icon', icon: 'map', x: 0, y: 0, w: 64, h: 64, stroke: 'accent', fill: 'accent-soft', width: 2 }]);
    await page.waitForChanges();
    const g = page.root.querySelector('[data-id="i"] g[data-icon]');
    expect(g.getAttribute('data-icon')).toBe('map');
    expect(g.innerHTML).toContain('<path');
    const html = await page.root.exportHtml();
    expect(html.indexOf('<!DOCTYPE html>')).toBe(0);
    expect(html).toContain('<svg');
  });

  it('importText(): Mermaid, draw.io y pizarras de SAMI; avisa si no lo entiende', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    const n = await page.root.importText('```mermaid\ngraph TD\n  A[Inicio] --> B{¿Listo?}\n  B -->|Sí| C[Fin]\n```');
    expect(n).toBe(5);
    let els = await page.root.getElements();
    expect(els.filter(e => e.type === 'arrow').every(e => e.start && e.end)).toBe(true);
    // draw.io de vuelta: misma cantidad
    const xml = await page.root.exportDrawio();
    expect(xml).toContain('<mxfile');
    await page.root.clear();
    expect(await page.root.importText(xml)).toBe(5);
    // Mermaid de salida
    expect(await page.root.exportMermaid()).toMatch(/^flowchart (TD|LR)/);
    // Una pizarra de SAMI la sustituye
    expect(await page.root.importText(JSON.stringify({ type: 'sami-whiteboard', elements: [box('solo', 0, 0)] }))).toBe(1);
    els = await page.root.getElements();
    expect(els.map(e => e.id)).toEqual(['solo']);
    // Lo que no entiende: no cambia nada
    expect(await page.root.importText('sequenceDiagram\n A->>B: hola')).toBe(0);
    expect(await page.root.importText('hola')).toBe(0);
    expect((await page.root.getElements()).length).toBe(1);
  });

  it('el SVG exportado lleva la pizarra dentro (y se puede quitar)', async () => {
    const page = await newSpecPage({ components: [Whiteboard], html: `<sami-whiteboard></sami-whiteboard>` });
    await page.root.setElements([box('a', 0, 0, { text: 'Hola' })]);
    await page.waitForChanges();
    expect(await page.root.exportSvg()).toContain('data-sami-whiteboard');
    expect(await page.root.exportSvg(undefined, false)).not.toContain('data-sami-whiteboard');
  });
});
