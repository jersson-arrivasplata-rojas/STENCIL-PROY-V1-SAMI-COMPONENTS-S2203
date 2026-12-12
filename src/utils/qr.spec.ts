import { encodeQr, qrPath, utf8Bytes } from './qr';

describe('encodeQr', () => {
  it('elige la versión mínima y respeta el tamaño 17 + 4·v', () => {
    const q = encodeQr('HOLA');
    expect(q.version).toBe(1);
    expect(q.size).toBe(21);
    expect(q.modules.length).toBe(21);
    expect(q.modules[0].length).toBe(21);
  });

  it('dibuja los tres patrones de posición', () => {
    const q = encodeQr('https://nortelabs.example', { level: 'Q' });
    const finder = (x0: number, y0: number) => q.modules[y0][x0] && q.modules[y0 + 6][x0 + 6] && !q.modules[y0 + 1][x0 + 1] && q.modules[y0 + 3][x0 + 3];
    expect(finder(0, 0)).toBe(true);
    expect(finder(q.size - 7, 0)).toBe(true);
    expect(finder(0, q.size - 7)).toBe(true);
  });

  it('crece de versión con más datos y con mayor corrección', () => {
    const text = 'x'.repeat(60);
    expect(encodeQr(text, { level: 'H' }).version).toBeGreaterThan(encodeQr(text, { level: 'L' }).version);
  });

  it('codifica UTF-8 y rechaza textos que no caben', () => {
    expect(utf8Bytes('ñ')).toEqual([0xc3, 0xb1]);
    expect(() => encodeQr('x'.repeat(4000), { level: 'H' })).toThrow(RangeError);
  });

  it('qrPath genera un trazo con margen', () => {
    const d = qrPath(encodeQr('A'), 4);
    expect(d.startsWith('M4 4')).toBe(true);
  });
});
