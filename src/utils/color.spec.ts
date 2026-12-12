import { contrastRatio, hexToHsv, hsvToHex, normalizeHex, readableInk } from './color';

describe('utils/color', () => {
  it('normaliza códigos hexadecimales', () => {
    expect(normalizeHex('#F0A')).toBe('#ff00aa');
    expect(normalizeHex('2563EB')).toBe('#2563eb');
    expect(normalizeHex('azul')).toBeNull();
    expect(normalizeHex('#12345')).toBeNull();
  });

  it('elige la tinta de mayor contraste', () => {
    expect(readableInk('#1e3a8a')).toBe('#ffffff');
    expect(readableInk('#fde047')).toBe('#111827');
  });

  it('contraste WCAG: negro sobre blanco es 21:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });

  it('HSV ida y vuelta conserva el color', () => {
    ['#0652dd', '#ff00aa', '#12b886', '#000000', '#ffffff'].forEach(hex => expect(hsvToHex(hexToHsv(hex))).toBe(hex));
    expect(hexToHsv('#ff0000')).toEqual(expect.objectContaining({ h: 0, s: 1, v: 1 }));
  });
});
