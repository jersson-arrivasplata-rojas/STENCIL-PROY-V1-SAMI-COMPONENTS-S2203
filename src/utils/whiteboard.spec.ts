import { WbElement } from '../components/organims/whiteboard/whiteboard';
import {
  alignElements,
  anchor,
  bounds,
  connectorGeometry,
  distribute,
  frameChildren,
  headPath,
  relink,
  reorder,
  resizeBox,
  scaleInto,
  shapeAt,
  snapToGuides,
  templateElements,
  wrapText,
} from './whiteboard';

const el = (id: string, x: number, y: number, extra: Partial<WbElement> = {}): WbElement => ({ id, type: 'rect', x, y, w: 100, h: 50, stroke: 'ink', fill: 'none', width: 2, ...extra });

describe('utils/whiteboard', () => {
  it('bounds() normaliza líneas con tamaño negativo y trazos', () => {
    expect(bounds(el('l', 100, 100, { type: 'line', w: -50, h: -20 }))).toEqual({ x: 50, y: 80, w: 50, h: 20 });
    expect(bounds(el('p', 0, 0, { type: 'path', points: [10, 20, 30, 5] }))).toEqual({ x: 10, y: 5, w: 20, h: 15 });
  });

  it('anchor() cae en el borde de la figura', () => {
    const r = el('r', 0, 0);
    const p = anchor(r, { x: 500, y: 25 }, 'straight', 0);
    expect(Math.round(p.x)).toBe(100);
    expect(Math.round(p.y)).toBe(25);
    const e = anchor(el('e', 0, 0, { type: 'ellipse', w: 100, h: 100 }), { x: 50, y: -400 }, 'straight', 0);
    expect(Math.round(e.y)).toBe(0);
  });

  it('relink() sigue a las figuras y suelta las que ya no existen', () => {
    const els = relink([el('a', 0, 0), el('b', 300, 200), el('c', 0, 0, { type: 'arrow', start: 'a', end: 'zz' })]);
    const c = els.find(x => x.id === 'c')!;
    expect(c.start).toBe('a');
    expect(c.end).toBeUndefined();
  });

  it('connectorGeometry() en ángulo usa solo tramos rectos', () => {
    const g = connectorGeometry(el('c', 0, 0, { type: 'arrow', w: 200, h: 100, route: 'elbow' }));
    expect(g.d).not.toMatch(/[CQ]/);
    expect(g.d.startsWith('M')).toBe(true);
  });

  it('headPath() devuelve null sin punta y relleno para el triángulo', () => {
    expect(headPath('none', 0, 0, 0, 2)).toBeNull();
    expect(headPath('triangle', 0, 0, 0, 2)!.filled).toBe(true);
    expect(headPath('arrow', 0, 0, 0, 2)!.filled).toBe(false);
  });

  it('shapeAt() encuentra la figura de arriba y respeta la exclusión', () => {
    const els = [el('a', 0, 0), el('b', 50, 0)];
    expect(shapeAt(els, { x: 60, y: 10 })!.id).toBe('b');
    expect(shapeAt(els, { x: 60, y: 10 }, 'b')!.id).toBe('a');
    expect(shapeAt(els, { x: 500, y: 500 })).toBeUndefined();
  });

  it('frameChildren() lista lo que está dentro del marco', () => {
    const f = el('f', 0, 0, { type: 'frame', w: 400, h: 300 });
    expect(frameChildren([f, el('in', 10, 10), el('out', 500, 10)], f)).toEqual(['in']);
  });

  it('reorder() mueve al frente y al fondo', () => {
    const els = [el('a', 0, 0), el('b', 0, 0), el('c', 0, 0)];
    expect(reorder(els, ['a'], 'front').map(e => e.id)).toEqual(['b', 'c', 'a']);
    expect(reorder(els, ['c'], 'back').map(e => e.id)).toEqual(['c', 'a', 'b']);
    expect(reorder(els, ['a'], 'forward').map(e => e.id)).toEqual(['b', 'a', 'c']);
  });

  it('alignElements() y distribute() ordenan la selección', () => {
    const els = [el('a', 0, 0), el('b', 40, 100), el('c', 500, 200)];
    const left = alignElements(els, ['a', 'b', 'c'], 'left');
    expect(left.every(e => e.x === 0)).toBe(true);
    const spread = distribute([el('a', 0, 0), el('b', 50, 0), el('c', 400, 0)], ['a', 'b', 'c'], 'h');
    const b = spread.find(e => e.id === 'b')!;
    expect(Math.round(b.x)).toBe(200);
  });

  it('resizeBox() y scaleInto() escalan en proporción', () => {
    const nb = resizeBox({ x: 0, y: 0, w: 100, h: 50 }, 'se', { x: 200, y: 300 }, true);
    expect(nb.w / nb.h).toBeCloseTo(2);
    const [s] = scaleInto([el('a', 0, 0)], { x: 0, y: 0, w: 100, h: 50 }, { x: 0, y: 0, w: 200, h: 100 });
    expect(s.w).toBe(200);
    expect(s.h).toBe(100);
  });

  it('snapToGuides() se alinea al borde cercano', () => {
    const s = snapToGuides({ x: 103, y: 500, w: 50, h: 50 }, [{ x: 100, y: 0, w: 50, h: 50 }], 6);
    expect(s.dx).toBe(-3);
    expect(s.gx).toBe(100);
  });

  it('wrapText() corta en líneas que caben', () => {
    const lines = wrapText('uno dos tres cuatro cinco seis', 60, 16);
    expect(lines.length).toBeGreaterThan(1);
    expect(wrapText('a\nb', 500, 16)).toEqual(['a', 'b']);
  });

  it('templateElements() genera ids únicos y conectores enganchados', () => {
    let n = 0;
    for (const kind of ['flow', 'retro', 'kanban', 'swot', 'mindmap'] as const) {
      const els = templateElements(kind, 0, 0, () => `id${n++}`, k => k);
      const ids = els.map(e => e.id);
      expect(new Set(ids).size).toBe(ids.length);
      els.filter(e => e.type === 'arrow').forEach(a => {
        expect(ids).toContain(a.start);
        expect(ids).toContain(a.end);
      });
    }
  });
});
