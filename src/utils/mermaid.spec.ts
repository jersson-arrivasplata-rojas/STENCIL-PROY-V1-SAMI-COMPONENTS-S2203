import { extractMermaid, looksLikeMermaid, MermaidError, mermaidToElements, parseMermaid } from './mermaid';

const ids = () => {
  let n = 0;
  return () => `m${++n}`;
};

describe('mermaid', () => {
  it('reconoce el código, también dentro de un bloque ```mermaid', () => {
    expect(looksLikeMermaid('graph TD\n A-->B')).toBe(true);
    expect(looksLikeMermaid('stateDiagram-v2\n [*] --> A')).toBe(true);
    expect(looksLikeMermaid('sequenceDiagram\n A->>B: hola')).toBe(true);
    expect(looksLikeMermaid('{"a":1}')).toBe(false);
    expect(extractMermaid('Texto\n```mermaid\ngraph LR\nA-->B\n```\nmás').trim()).toBe('graph LR\nA-->B');
  });

  it('flowchart: formas, cadenas, &, etiquetas y tipos de línea', () => {
    const g = parseMermaid('flowchart LR\n  A[Pedido] --> B{¿Pagado?}\n  B -- Sí --> C([Enviar]) & D[(Stock)]\n  B -.->|No| E((Avisar))\n  C ==> F>Bandera]\n  A ~~~ F');
    const shape = (id: string) => g.nodes.get(id)!;
    expect(g.dir).toBe('LR');
    expect(shape('A').type).toBe('rect');
    expect(shape('B').type).toBe('diamond');
    expect(shape('B').text).toBe('¿Pagado?');
    expect(shape('E').type).toBe('ellipse');
    expect(g.edges.filter(e => e.from === 'B').map(e => e.to)).toEqual(['C', 'D', 'E']);
    expect(g.edges.find(e => e.to === 'C')!.text).toBe('Sí');
    const dotted = g.edges.find(e => e.to === 'E')!;
    expect(dotted.dash).toBe('dashed');
    expect(dotted.text).toBe('No');
    expect(g.edges.find(e => e.to === 'F' && e.from === 'C')!.width).toBeGreaterThan(2);
    expect(g.edges.find(e => e.from === 'A' && e.to === 'F')!.hidden).toBe(true);
  });

  it('subgraph → marco y classDef / style → colores', () => {
    const els = mermaidToElements('graph TB\n  subgraph Almacén\n    A[Stock] --> B[Envío]\n  end\n  C[Cliente] --> A\n  classDef alerta fill:#fee,stroke:#c00\n  class C alerta', { newId: ids() });
    const frame = els.find(e => e.type === 'frame')!;
    expect(frame.text).toBe('Almacén');
    const a = els.find(e => e.text === 'Stock')!;
    const b = els.find(e => e.text === 'Envío')!;
    [a, b].forEach(n => {
      expect(n.x).toBeGreaterThanOrEqual(frame.x);
      expect(n.y + n.h).toBeLessThanOrEqual(frame.y + frame.h);
    });
    expect(els.find(e => e.text === 'Cliente')!.fill).toBe('#fee');
  });

  it('coloca por rangos según la dirección y engancha las flechas', () => {
    const lr = mermaidToElements('graph LR\n A-->B-->C', { newId: ids() });
    const [a, b, c] = ['A', 'B', 'C'].map(t => lr.find(e => e.text === t)!);
    expect(a.x).toBeLessThan(b.x);
    expect(b.x).toBeLessThan(c.x);
    expect(a.y).toBe(b.y);
    const arrows = lr.filter(e => e.type === 'arrow');
    expect(arrows.length).toBe(2);
    expect(arrows.every(e => e.start && e.end && e.route === 'elbow')).toBe(true);
    const tb = mermaidToElements('graph BT\n A-->B', { newId: ids() });
    expect(tb.find(e => e.text === 'A')!.y).toBeGreaterThan(tb.find(e => e.text === 'B')!.y);
  });

  it('las flechas de vuelta rodean por fuera en lugar de pisar la de ida', () => {
    const els = mermaidToElements('graph LR\n A-->B\n B-->A', { newId: ids() });
    const [go, back] = els.filter(e => e.type === 'arrow');
    expect(go.startAt).toBeUndefined();
    expect(back.startAt).toEqual([0.5, 1]);
    expect(back.endAt).toEqual([0.5, 1]);
  });

  it('stateDiagram: inicio y fin, estados con nombre y compuestos', () => {
    const els = mermaidToElements('stateDiagram-v2\n  [*] --> Borrador\n  state "En revisión" as R\n  Borrador --> R : enviar\n  R --> [*]\n  state Pago {\n    Cobro --> Recibo\n  }', { newId: ids() });
    expect(els.filter(e => e.type === 'ellipse' && !e.text).length).toBe(2);
    expect(els.some(e => e.text === 'En revisión')).toBe(true);
    expect(els.find(e => e.type === 'arrow' && e.text === 'enviar')).toBeTruthy();
    expect(els.find(e => e.type === 'frame')!.text).toBe('Pago');
  });

  it('errores claros: vacío o tipo no admitido', () => {
    expect(() => mermaidToElements('')).toThrow(MermaidError);
    try {
      mermaidToElements('sequenceDiagram\n A->>B: hola');
    } catch (e) {
      expect((e as MermaidError).code).toBe('unsupported');
      expect((e as MermaidError).kind).toBe('sequenceDiagram');
    }
  });
});
