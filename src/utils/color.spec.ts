import { normalizeHex, readableInk } from './color';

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
});
