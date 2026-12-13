import { formatDelta, formatValue, initials, moneyFormat, numberFormat, parseJson, plural, relativeTime } from './format';

const strip = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('formatValue', () => {
  it('usa separadores del locale', () => {
    expect(strip(formatValue(1284, 'number', { locale: 'en' }))).toBe('1,284');
  });

  it('formatea porcentajes que llegan en puntos', () => {
    expect(strip(formatValue(12.5, 'percent', { locale: 'en' }))).toBe('12.5%');
  });

  it('compacta monedas grandes', () => {
    expect(strip(formatValue(268400, 'currency', { locale: 'en' }))).toBe('$268.4K');
  });

  it('devuelve una raya para valores vacíos', () => {
    expect(formatValue(NaN)).toBe('—');
    expect(formatValue(undefined as any)).toBe('—');
  });
});

describe('formatDelta', () => {
  it('usa + y el signo menos tipográfico', () => {
    expect(strip(formatDelta(12.4, '%', 'en'))).toBe('+12.4 %');
    expect(strip(formatDelta(-3.14, '%', 'en'))).toBe('−3.1 %');
  });

  it('cero va sin signo', () => {
    expect(strip(formatDelta(0, 'pp', 'en'))).toBe('0.0 pp');
  });
});

describe('initials', () => {
  it('toma la primera y la última palabra', () => {
    expect(initials('Ana María Torres')).toBe('AT');
    expect(initials('  ana ')).toBe('AN');
    expect(initials('')).toBe('');
  });
});

describe('plural', () => {
  it('elige la forma con Intl.PluralRules', () => {
    expect(plural(1, 'informe', 'informes', 'es')).toBe('1 informe');
    expect(plural(3, 'informe', 'informes', 'es')).toBe('3 informes');
  });
});

describe('relativeTime', () => {
  const now = new Date('2026-12-11T12:00:00Z');

  it('es relativo dentro de la semana', () => {
    expect(relativeTime(new Date('2026-12-11T09:00:00Z'), now, 'en')).toBe('3 hours ago');
  });

  it('pasa a fecha absoluta después de una semana', () => {
    expect(relativeTime(new Date('2026-11-01T12:00:00Z'), now, 'en')).toBe('Nov 1');
  });
});

describe('parseJson', () => {
  it('acepta JSON en string, objetos y valores inválidos', () => {
    expect(parseJson('[1,2]', [])).toEqual([1, 2]);
    expect(parseJson([3], [])).toEqual([3]);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(parseJson('{oops', ['x'])).toEqual(['x']);
    warn.mockRestore();
  });
});

describe('moneyFormat', () => {
  it('usa el símbolo local de la moneda con el idioma de la interfaz', () => {
    expect(moneyFormat('PEN', { maximumFractionDigits: 0 }, 'es').format(180).replace(/[\s\u00a0\u202f]/g, ' ')).toBe('S/ 180');
  });
  it('con un locale regional explícito lo respeta', () => {
    expect(moneyFormat('USD', { maximumFractionDigits: 0 }, 'en-US').format(1200)).toBe('$1,200');
  });
});

describe('numberFormat', () => {
  it('reutiliza el mismo formateador para el mismo idioma y opciones', () => {
    expect(numberFormat({ maximumFractionDigits: 1 }, 'es')).toBe(numberFormat({ maximumFractionDigits: 1 }, 'es'));
    expect(numberFormat({ maximumFractionDigits: 1 }, 'es')).not.toBe(numberFormat({ maximumFractionDigits: 2 }, 'es'));
    expect(numberFormat({}, 'es')).not.toBe(numberFormat({}, 'en'));
  });
  it('da formato con el idioma pedido', () => {
    expect(numberFormat({}, 'en').format(1284)).toBe('1,284');
    expect(numberFormat({ maximumFractionDigits: 1 }, 'en').format(4.25)).toBe('4.3');
    expect(numberFormat({ style: 'percent' }, 'en').format(0.5)).toBe('50%');
  });
  it('sin idioma usa el de la interfaz', () => {
    expect(numberFormat().resolvedOptions().locale).toBeTruthy();
  });
});
