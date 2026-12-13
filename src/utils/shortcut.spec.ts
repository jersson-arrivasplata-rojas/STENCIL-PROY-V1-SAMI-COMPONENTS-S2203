import { ariaShortcut } from './shortcut';

describe('ariaShortcut', () => {
  it('pasa mod a Meta y Control', () => {
    expect(ariaShortcut('mod+k')).toBe('Meta+K Control+K');
    expect(ariaShortcut('mod+shift+p')).toBe('Meta+Shift+P Control+Shift+P');
  });
  it('sin mod, una sola combinación', () => {
    expect(ariaShortcut('shift+/')).toBe('Shift+/');
    expect(ariaShortcut('esc')).toBe('Escape');
  });
  it('vacío: sin atributo', () => {
    expect(ariaShortcut('')).toBeUndefined();
    expect(ariaShortcut(undefined)).toBeUndefined();
    expect(ariaShortcut('+')).toBeUndefined();
  });
});
