import { barPath, extent, labelStride, niceStep, niceTicks, scaleLinear } from './chart';

describe('niceStep / niceTicks', () => {
  it('elige pasos 1-2-2.5-5-10', () => {
    expect(niceStep(100, 5)).toBe(20);
    expect(niceStep(7, 5)).toBe(2);
    expect(niceStep(0)).toBe(1);
  });

  it('incluye el cero y cubre el máximo', () => {
    expect(niceTicks(12, 284000, 4)).toEqual([0, 100000, 200000, 300000]);
    const t = niceTicks(-5, 5, 4);
    expect(t[0]).toBeLessThanOrEqual(-5);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(5);
    expect(t).toContain(0);
  });
});

describe('scaleLinear', () => {
  it('mapea dominio a rango (también invertido)', () => {
    const y = scaleLinear(0, 100, 200, 0);
    expect(y(0)).toBe(200);
    expect(y(50)).toBe(100);
    expect(y(100)).toBe(0);
  });
});

describe('barPath', () => {
  it('no dibuja barras de altura ~0', () => {
    expect(barPath(0, 100, 20, 100)).toBe('');
  });

  it('redondea solo el extremo de datos, anclado a la base', () => {
    const d = barPath(10, 40, 20, 100);
    expect(d.startsWith('M10,100V44')).toBe(true);
    expect(d.endsWith('V100Z')).toBe(true);
  });
});

describe('labelStride', () => {
  it('salta etiquetas cuando no caben', () => {
    expect(labelStride(12, 600)).toBe(2);
    expect(labelStride(6, 600)).toBe(1);
  });
});

describe('extent', () => {
  const data = {
    labels: ['a', 'b'],
    series: [
      { name: 'x', values: [1, 4] },
      { name: 'y', values: [2, null as any] },
    ],
  };
  it('ignora nulos', () => {
    expect(extent(data)).toEqual([1, 4]);
  });
  it('suma por categoría al apilar', () => {
    expect(extent(data, true)[1]).toBe(4);
    expect(extent({ labels: ['a'], series: [{ name: 'x', values: [3] }, { name: 'y', values: [5] }] }, true)[1]).toBe(8);
  });
});
