import { WbElement } from '../components/organims/whiteboard/whiteboard';
import {
  base64ToUtf8,
  embedInPng,
  embedInSvg,
  fromDrawio,
  fromExcalidraw,
  looksLikeDrawio,
  looksLikeExcalidraw,
  parseDrawioStyle,
  parseXml,
  readPngState,
  readSvgState,
  toDrawio,
  toMermaid,
  utf8ToBase64,
} from './diagram-io';

const ids = () => {
  let n = 0;
  return () => `d${++n}`;
};

const BOARD: WbElement[] = [
  { id: 'a', type: 'rect', x: 0, y: 0, w: 120, h: 60, stroke: '#0652dd', fill: '#e6eefc', width: 2, text: 'Pedido' },
  { id: 'b', type: 'diamond', x: 220, y: -10, w: 120, h: 80, stroke: '#0652dd', fill: 'none', width: 2, text: '¿Pagado?' },
  { id: 'c', type: 'ellipse', x: 440, y: 0, w: 120, h: 60, stroke: '#047857', fill: '#ecfdf5', width: 2, text: 'Enviar & cobrar' },
  { id: 'x', type: 'arrow', x: 124, y: 30, w: 92, h: 0, stroke: '#0f1728', fill: 'none', width: 2, start: 'a', end: 'b', route: 'elbow', headEnd: 'arrow' },
  { id: 'y', type: 'arrow', x: 344, y: 30, w: 92, h: 0, stroke: '#0f1728', fill: 'none', width: 2, start: 'b', end: 'c', route: 'curve', dash: 'dashed', text: 'Sí', endAt: [0, 0.5] },
];

/** PNG mínimo válido (1×1, transparente). */
const PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='),
  c => c.charCodeAt(0),
);

describe('diagram-io', () => {
  it('base64 en UTF-8 y lector de XML', () => {
    expect(base64ToUtf8(utf8ToBase64('Año ñandú → ✓'))).toBe('Año ñandú → ✓');
    const root = parseXml('<a x="1 &amp; 2"><b/><c>hola &lt;mundo&gt;</c></a>');
    expect(root.children[0].tag).toBe('a');
    expect(root.children[0].attrs.x).toBe('1 & 2');
    expect(root.children[0].children[1].text).toContain('hola <mundo>');
  });

  it('estilos de draw.io', () => {
    expect(parseDrawioStyle('ellipse;whiteSpace=wrap;fillColor=#fff;')).toEqual({ ellipse: '1', whiteSpace: 'wrap', fillColor: '#fff' });
    expect(parseDrawioStyle('')).toEqual({});
  });

  it('draw.io: exporta figuras y flechas enganchadas y vuelve igual', async () => {
    const xml = toDrawio(BOARD, { name: 'Flujo' });
    expect(looksLikeDrawio(xml)).toBe(true);
    expect(xml).toContain('<mxfile');
    expect(xml).toContain('rhombus;');
    expect(xml).toContain('edgeStyle=orthogonalEdgeStyle');
    expect(xml).toContain('value="Enviar &amp; cobrar"');
    const back = await fromDrawio(xml, ids());
    expect(back.map(e => e.type)).toEqual(['rect', 'diamond', 'ellipse', 'arrow', 'arrow']);
    const [a, b, c, x, y] = back;
    expect(a.text).toBe('Pedido');
    expect(c.text).toBe('Enviar & cobrar');
    expect([b.x, b.y, b.w, b.h]).toEqual([220, -10, 120, 80]);
    expect(x.start).toBe(a.id);
    expect(x.end).toBe(b.id);
    expect(x.route).toBe('elbow');
    expect(y.route).toBe('curve');
    expect(y.dash).toBe('dashed');
    expect(y.text).toBe('Sí');
    expect(y.endAt).toEqual([0, 0.5]);
  });

  it('draw.io: objetos con etiqueta, padres con desplazamiento y etiquetas de flecha', async () => {
    const xml = `<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>
      <mxCell id="g" value="Grupo" style="swimlane;" vertex="1" parent="1"><mxGeometry x="100" y="100" width="300" height="200" as="geometry"/></mxCell>
      <object label="Dentro" id="n1"><mxCell style="rounded=1;" vertex="1" parent="g"><mxGeometry x="20" y="40" width="80" height="40" as="geometry"/></mxCell></object>
      <mxCell id="n2" value="Fuera" style="ellipse;" vertex="1" parent="1"><mxGeometry x="500" y="100" width="80" height="40" as="geometry"/></mxCell>
      <mxCell id="e1" style="endArrow=classic;" edge="1" parent="1" source="n1" target="n2"><mxGeometry relative="1" as="geometry"/></mxCell>
      <mxCell id="l1" value="sigue" style="edgeLabel;" vertex="1" connectable="0" parent="e1"><mxGeometry relative="1" as="geometry"/></mxCell>
    </root></mxGraphModel>`;
    const els = await fromDrawio(xml, ids());
    expect(els[0].type).toBe('frame');
    const inside = els.find(e => e.text === 'Dentro')!;
    expect([inside.x, inside.y]).toEqual([120, 140]);
    const edge = els.find(e => e.type === 'arrow')!;
    expect(edge.start).toBe(inside.id);
    expect(edge.text).toBe('sigue');
  });

  it('Excalidraw: figuras, texto dentro de su contenedor y flechas enlazadas', () => {
    const data = {
      type: 'excalidraw',
      elements: [
        { id: 'r', type: 'rectangle', x: 0, y: 0, width: 100, height: 50, strokeColor: '#1e1e1e', backgroundColor: '#a5d8ff' },
        { id: 't', type: 'text', x: 5, y: 10, width: 90, height: 20, text: 'Inicio', containerId: 'r' },
        { id: 'e', type: 'ellipse', x: 200, y: 0, width: 100, height: 50, strokeColor: '#1e1e1e', backgroundColor: 'transparent' },
        { id: 'a', type: 'arrow', x: 100, y: 25, width: 100, height: 0, points: [[0, 0], [100, 0]], startBinding: { elementId: 'r' }, endBinding: { elementId: 'e' } },
        { id: 'z', type: 'rectangle', x: 0, y: 0, width: 10, height: 10, isDeleted: true },
      ],
    };
    expect(looksLikeExcalidraw(data)).toBe(true);
    expect(looksLikeExcalidraw({ elements: [{ id: 'a', type: 'rect' }] })).toBe(false);
    const els = fromExcalidraw(data, ids());
    expect(els.length).toBe(3);
    expect(els[0].text).toBe('Inicio');
    expect(els[0].fill).toBe('#a5d8ff');
    expect(els[1].fill).toBe('none');
    expect(els[2].start).toBe(els[0].id);
    expect(els[2].end).toBe(els[1].id);
  });

  it('el PNG y el SVG exportados llevan la pizarra dentro', () => {
    const png = embedInPng(PNG, BOARD);
    // sigue siendo un PNG (misma firma) y termina en IEND
    expect(Array.from(png.slice(0, 8))).toEqual(Array.from(PNG.slice(0, 8)));
    expect(String.fromCharCode(...Array.from(png.slice(-8, -4)))).toBe('IEND');
    expect(readPngState(png)).toEqual(BOARD);
    expect(readPngState(PNG)).toBeNull();
    const svg = embedInSvg('<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>', BOARD);
    expect(svg).toContain('<metadata');
    expect(readSvgState(svg)).toEqual(BOARD);
    expect(readSvgState('<svg/>')).toBeNull();
  });

  it('Mermaid de salida: nodos con su forma y flechas con texto', () => {
    const mmd = toMermaid(BOARD);
    expect(mmd.split('\n')[0]).toBe('flowchart LR');
    expect(mmd).toContain('n2{"¿Pagado?"}');
    expect(mmd).toContain('n3(("Enviar & cobrar"))');
    expect(mmd).toMatch(/n1 --> n2/);
    expect(mmd).toMatch(/n2 -\.->\|"?Sí"?\| n3/);
  });
});
