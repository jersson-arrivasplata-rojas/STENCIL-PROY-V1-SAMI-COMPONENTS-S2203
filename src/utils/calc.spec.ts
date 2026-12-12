import { evaluate, press, shuffled, toNum, CalcToken, CALC_MAX_DIGITS } from './calc';

const type = (keys: string[], start: CalcToken[] = []) => keys.reduce((acc, k) => press(acc, k), start);

describe('calc', () => {
  it('respeta la precedencia (× ÷ antes que + −)', () => {
    expect(evaluate(type(['2', '+', '3', '*', '4']))).toBe(14);
    expect(evaluate(type(['1', '0', '-', '6', '/', '3']))).toBe(8);
  });

  it('quita el ruido de coma flotante', () => {
    expect(evaluate(type(['0', '.', '1', '+', '0', '.', '2']))).toBe(0.3);
  });

  it('dividir entre cero devuelve NaN y sin números devuelve null', () => {
    expect(isNaN(evaluate(type(['5', '/', '0'])) as number)).toBe(true);
    expect(evaluate([])).toBeNull();
  });

  it('ignora el operador final y reemplaza operadores seguidos', () => {
    const t = type(['8', '+', '*']);
    expect(t.length).toBe(2);
    expect(t[1]).toEqual({ t: 'op', v: '*' });
    expect(evaluate(t)).toBe(8);
  });

  it('porcentaje, signo, retroceso y borrar', () => {
    expect(evaluate(type(['5', '0', '%']))).toBe(0.5);
    expect(evaluate(type(['7', 'neg']))).toBe(-7);
    expect(evaluate(type(['1', '2', '3', 'back']))).toBe(12);
    expect(type(['1', '+', '2', 'clear'])).toEqual([]);
  });

  it('un solo punto decimal y límite de dígitos', () => {
    expect(evaluate(type(['1', '.', '.', '5']))).toBe(1.5);
    const many = type(new Array(CALC_MAX_DIGITS + 5).fill('9'));
    expect((many[0] as any).v.length).toBe(CALC_MAX_DIGITS);
  });

  it('press no muta la lista de entrada', () => {
    const a = type(['4']);
    const b = press(a, '2');
    expect((a[0] as any).v).toBe('4');
    expect((b[0] as any).v).toBe('42');
  });

  it('toNum convierte resultados negativos y pequeños', () => {
    expect(toNum(-2.5)).toEqual({ t: 'num', v: '2.5', neg: true });
    expect(toNum(1e-7).v).toBe('0.0000001');
  });

  it('shuffled conserva los elementos y usa el azar dado', () => {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const out = shuffled(digits);
    expect(out.slice().sort()).toEqual(digits);
    expect(digits[0]).toBe('0');
    expect(shuffled([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
  });
});
