import { safeUrl } from './sanitize';
import { safeColor, sanitizeElements, WB_MAX_ELEMENTS } from './whiteboard';

const img = (s: string) => safeUrl(s, { images: true });

describe('sanitizeElements', () => {
  it('descarta tipos desconocidos y valores que no son objetos', () => {
    const out = sanitizeElements([null, 3, 'x', { type: 'script', x: 1 }, { type: 'rect', x: 10, y: 20, w: 30, h: 40 }], img);
    expect(out.length).toBe(1);
    expect(out[0]).toMatchObject({ type: 'rect', x: 10, y: 20, w: 30, h: 40 });
  });

  it('fuerza números finitos y acota rangos', () => {
    const [e] = sanitizeElements([{ type: 'rect', x: 'NaN', y: Infinity, w: '12', h: 1e12, width: 999, opacity: 7 }], img);
    expect(e.x).toBe(0);
    expect(e.y).toBe(0);
    expect(e.w).toBe(12);
    expect(e.h).toBe(1e6);
    expect(e.width).toBe(64);
    expect(e.opacity).toBe(1);
  });

  it('rechaza imágenes con javascript: y acepta data:image', () => {
    const out = sanitizeElements(
      [
        { type: 'image', src: 'javascript:alert(1)' },
        { type: 'image', src: 'data:text/html,<script>alert(1)</script>' },
        { type: 'image', src: 'data:image/png;base64,iVBORw0KGgo=' },
      ],
      img,
    );
    expect(out.length).toBe(1);
    expect(out[0].src.indexOf('data:image/png')).toBe(0);
  });

  it('limpia colores con url() o expresiones', () => {
    expect(safeColor('url(https://x.test/a.svg#p)', 'ink')).toBe('ink');
    expect(safeColor('accent', 'ink')).toBe('accent');
    expect(safeColor('#ff0044', 'ink')).toBe('#ff0044');
    expect(safeColor('rgb(1, 2, 3)', 'ink')).toBe('rgb(1, 2, 3)');
    expect(safeColor('red;background:url(x)', 'ink')).toBe('ink');
  });

  it('descarta propiedades desconocidas, acota textos y repara ids repetidos', () => {
    const out = sanitizeElements(
      [
        { id: 'a', type: 'text', text: 'x'.repeat(9000), onclick: 'alert(1)', font: 'comic', align: 'center' },
        { id: 'a', type: 'note' },
      ],
      img,
    );
    expect((out[0] as any).onclick).toBeUndefined();
    expect(out[0].text.length).toBe(5000);
    expect(out[0].font).toBeUndefined();
    expect(out[0].align).toBe('center');
    expect(out[1].id).not.toBe('a');
  });

  it('limita la cantidad de elementos', () => {
    const many = Array.from({ length: WB_MAX_ELEMENTS + 50 }, () => ({ type: 'rect' }));
    expect(sanitizeElements(many, img).length).toBe(WB_MAX_ELEMENTS);
    expect(sanitizeElements({ elements: [] }, img)).toEqual([]);
  });

  it('acepta puntos fijos, curvatura e iconos válidos y descarta los demás', () => {
    const out = sanitizeElements(
      [
        { id: 'a', type: 'arrow', x: 0, y: 0, w: 10, h: 0, start: 's', startAt: [1.5, 0.5], end: 't', endAt: ['x', 1], bend: 30 },
        { id: 'b', type: 'arrow', x: 0, y: 0, w: 10, h: 0, startAt: [0, 0] },
        { id: 'i', type: 'icon', x: 0, y: 0, w: 64, h: 64, icon: 'qr-code' },
        { id: 'j', type: 'icon', x: 0, y: 0, w: 64, h: 64, icon: '<script>' },
      ],
      s => s,
    );
    expect(out.map(e => e.id)).toEqual(['a', 'b', 'i']);
    expect(out[0].startAt).toEqual([1, 0.5]);
    expect(out[0].endAt).toBeUndefined();
    expect(out[0].bend).toBe(30);
    expect(out[1].startAt).toBeUndefined(); // sin figura no hay punto fijo
    expect(out[2].icon).toBe('qr-code');
  });
});
