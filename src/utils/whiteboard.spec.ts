import { WbElement } from '../components/organims/whiteboard/whiteboard';
import {
  alignElements,
  anchor,
  anchorAt,
  bendThrough,
  bounds,
  connectorGeometry,
  distribute,
  exportSet,
  elbowBendThrough,
  elbowRoute,
  elbowSides,
  frameChildren,
  headPath,
  relink,
  relAnchor,
  reorder,
  roundedPath,
  sideOf,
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

  it('connectorGeometry() en ángulo: tramos rectos con los codos redondeados', () => {
    const g = connectorGeometry(el('c', 0, 0, { type: 'arrow', w: 200, h: 100, route: 'elbow' }));
    expect(g.d).not.toContain('C');
    expect(g.d.startsWith('M0 0')).toBe(true);
    expect(g.d.endsWith('L200 100')).toBe(true);
    // todos los tramos son horizontales o verticales
    const pts = g.points!;
    for (let i = 1; i < pts.length; i++) expect(pts[i].x === pts[i - 1].x || pts[i].y === pts[i - 1].y).toBe(true);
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

  it('relAnchor(): en el centro flota; en el borde queda fijo en ese punto', () => {
    const r = el('r', 0, 0, { w: 100, h: 50 });
    expect(relAnchor(r, { x: 50, y: 25 })).toBeUndefined();
    expect(relAnchor(r, { x: 20, y: 0 })).toEqual([0.2, 0]);
    expect(relAnchor(r, { x: 140, y: 25 })).toEqual([1, 0.5]);
    expect(anchorAt(r, [0.2, 0], 0)).toEqual({ x: 20, y: 0 });
  });

  it('relink() respeta los puntos fijos aunque la figura se mueva', () => {
    const a = el('a', 0, 0);
    const b = el('b', 300, 0);
    const c: WbElement = { id: 'c', type: 'arrow', x: 0, y: 0, w: 10, h: 0, stroke: 'ink', fill: 'none', width: 2, start: 'a', end: 'b', startAt: [0.5, 1], endAt: [0, 0.5] };
    let out = relink([a, b, c]).find(e => e.id === 'c')!;
    expect(out.x).toBe(50);
    expect(out.y).toBe(54); // borde inferior + separación
    expect(out.x + out.w).toBe(296);
    out = relink([a, { ...b, y: 100 }, c]).find(e => e.id === 'c')!;
    expect(out.y + out.h).toBe(125); // sigue en el medio del lado izquierdo
    // Sin figura, el punto fijo se descarta
    const loose = relink([a, { ...c, end: undefined, start: undefined }]).find(e => e.id === 'c')!;
    expect(loose.startAt).toBeUndefined();
    expect(loose.endAt).toBeUndefined();
  });

  it('bend curva el conector y pasa por el punto arrastrado', () => {
    const c: WbElement = { id: 'c', type: 'arrow', x: 0, y: 0, w: 200, h: 0, stroke: 'ink', fill: 'none', width: 2 };
    const bend = bendThrough(c, { x: 100, y: 40 });
    expect(bend).toBe(40);
    const g = connectorGeometry({ ...c, bend });
    expect(g.d).toBe('M0 0Q100 80 200 0');
    expect(g.mid).toEqual({ x: 100, y: 40 });
    // En ángulo no se curva: el arrastre mueve el tramo central
    const elbow = connectorGeometry({ ...c, h: 50, bend: 30, route: 'elbow' });
    expect(elbow.d).not.toContain('C');
    expect(elbow.elbowAxis).toBe('x');
    expect(elbow.points!.some(p => p.x === 130)).toBe(true);
  });

  it('exportSet() incluye lo de dentro del marco y los conectores entre lo exportado', () => {
    const f: WbElement = { id: 'f', type: 'frame', x: 0, y: 0, w: 400, h: 200, stroke: 'muted', fill: 'none', width: 1 };
    const a = el('a', 10, 10);
    const b = el('b', 200, 10);
    const out = el('out', 600, 10);
    const ab: WbElement = { id: 'ab', type: 'arrow', x: 0, y: 0, w: 0, h: 0, stroke: 'ink', fill: 'none', width: 2, start: 'a', end: 'b' };
    const aOut: WbElement = { ...ab, id: 'ao', end: 'out' };
    const els = relink([f, a, b, out, ab, aOut]);
    expect(exportSet(els, ['f']).map(e => e.id)).toEqual(['f', 'a', 'b', 'ab']);
    expect(exportSet(els, ['a', 'out']).map(e => e.id)).toEqual(['a', 'out', 'ao']);
  });

  it('elbowRoute(): de frente con un tramo central; en diagonal, un solo codo', () => {
    // de frente: sale por la derecha y entra por la izquierda
    const face = elbowRoute({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 200, y: 100 }, { x: -1, y: 0 });
    expect(face.points).toEqual([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 200, y: 100 }]);
    expect(face.axis).toBe('x');
    expect(elbowRoute({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 200, y: 100 }, { x: -1, y: 0 }, 40).points[1].x).toBe(140);
    // sale por arriba y entra por la derecha (el caso del rojo al azul): un codo
    const l = elbowRoute({ x: 500, y: 256 }, { x: 0, y: -1 }, { x: 244, y: 100 }, { x: 1, y: 0 });
    expect(l.points).toEqual([{ x: 500, y: 256 }, { x: 500, y: 100 }, { x: 244, y: 100 }]);
    // por el mismo lado: rodea por fuera
    const same = elbowRoute({ x: 0, y: 50 }, { x: 0, y: 1 }, { x: 300, y: 80 }, { x: 0, y: 1 });
    expect(Math.max(...same.points.map(p => p.y))).toBeGreaterThanOrEqual(98);
  });

  it('roundedPath() redondea los codos sin pasarse del tramo', () => {
    expect(roundedPath([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }], 10)).toBe('M0 0L90 0Q100 0 100 10L100 100');
    expect(roundedPath([{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 100 }], 10)).toBe('M0 0L2 0Q4 0 4 2L4 100');
  });

  it('sideOf() y relink(): lados de cada punta; en diagonal, la flecha en ángulo hace una «L»', () => {
    const r = el('r', 0, 0);
    expect(sideOf(r, { x: 50, y: -4 })).toBe('n');
    expect(sideOf(r, { x: 104, y: 25 })).toBe('e');
    expect(sideOf(r, { x: 50, y: 54 })).toBe('s');
    expect(sideOf(r, { x: -4, y: 25 })).toBe('w');
    const blue = el('blue', 80, 60, { w: 160, h: 80 });
    const red = el('red', 420, 260, { w: 160, h: 80 });
    expect(elbowSides(red, blue)!.start).toBe('n');
    expect(elbowSides(red, blue)!.end).toBe('e');
    const [, , a] = relink([blue, red, el('a', 0, 0, { type: 'arrow', start: 'red', end: 'blue', route: 'elbow' })]);
    expect([a.startSide, a.endSide]).toEqual(['n', 'e']);
    expect([a.x, a.y, a.x + a.w, a.y + a.h]).toEqual([500, 256, 244, 100]);
    expect(connectorGeometry(a).points!.length).toBe(3);
    // alineadas en vertical: no hay «L», sale por arriba y entra por abajo
    const below = el('red', 100, 240, { w: 160, h: 80 });
    expect(elbowSides(below, blue)).toBeNull();
    const [, , b] = relink([blue, below, el('a', 0, 0, { type: 'arrow', start: 'red', end: 'blue', route: 'elbow' })]);
    expect([b.startSide, b.endSide]).toEqual(['n', 's']);
    // sin figura: sin lados
    const [c] = relink([{ ...a, start: undefined, end: undefined }]);
    expect(c.startSide).toBeUndefined();
  });

  it('elbowBendThrough(): arrastrar el tramo central lo lleva al puntero', () => {
    const c = el('c', 0, 0, { type: 'arrow', w: 200, h: 100, route: 'elbow', startSide: 'e', endSide: 'w', start: 'a', end: 'b' });
    const bend = elbowBendThrough(c, { x: 150, y: 50 });
    expect(bend).toBe(50);
    expect(connectorGeometry({ ...c, bend }).points![1].x).toBe(150);
  });
});
