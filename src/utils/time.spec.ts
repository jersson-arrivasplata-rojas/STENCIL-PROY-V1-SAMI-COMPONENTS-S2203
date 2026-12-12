import { fromTimeValue, parseTime, toTimeValue } from './time';

describe('utils/time', () => {
  it('interpreta las formas habituales de escribir una hora', () => {
    expect(parseTime('9')).toBe(9 * 60);
    expect(parseTime('930')).toBe(9 * 60 + 30);
    expect(parseTime('9:30')).toBe(9 * 60 + 30);
    expect(parseTime('9.30')).toBe(9 * 60 + 30);
    expect(parseTime('21h')).toBe(21 * 60);
    expect(parseTime('9:30 pm')).toBe(21 * 60 + 30);
    expect(parseTime('9 p. m.')).toBe(21 * 60);
    expect(parseTime('12 am')).toBe(0);
    expect(parseTime('12 pm')).toBe(12 * 60);
  });

  it('rechaza horas imposibles', () => {
    expect(parseTime('25:00')).toBeNull();
    expect(parseTime('9:75')).toBeNull();
    expect(parseTime('13 pm')).toBeNull();
    expect(parseTime('mañana')).toBeNull();
    expect(parseTime('')).toBeNull();
  });

  it('convierte entre minutos y "HH:MM"', () => {
    expect(toTimeValue(8 * 60 + 5)).toBe('08:05');
    expect(fromTimeValue('08:05')).toBe(485);
    expect(fromTimeValue('24:00')).toBeNull();
  });
});
