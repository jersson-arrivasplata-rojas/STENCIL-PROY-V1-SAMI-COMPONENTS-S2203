import { addMonths, monthGrid, outOfRange, parseISODate, toISODate, weekdayNames } from './date';

describe('utils/date', () => {
  it('parsea y serializa fechas ISO sin desfase horario', () => {
    expect(toISODate(parseISODate('2025-03-30'))).toBe('2025-03-30');
    expect(parseISODate('no-es-fecha')).toBeNull();
    expect(parseISODate('')).toBeNull();
  });

  it('addMonths no desborda el fin de mes', () => {
    expect(toISODate(addMonths(parseISODate('2025-01-31'), 1))).toBe('2025-02-28');
    expect(toISODate(addMonths(parseISODate('2024-01-31'), 1))).toBe('2024-02-29');
    expect(toISODate(addMonths(parseISODate('2025-03-15'), -12))).toBe('2024-03-15');
  });

  it('monthGrid da 42 días empezando en el primer día de la semana', () => {
    const grid = monthGrid(parseISODate('2025-03-10'), 1);
    expect(grid.length).toBe(42);
    expect(toISODate(grid[0])).toBe('2025-02-24'); // lunes
    const sunday = monthGrid(parseISODate('2025-03-10'), 0);
    expect(toISODate(sunday[0])).toBe('2025-02-23'); // domingo
  });

  it('weekdayNames respeta el primer día', () => {
    expect(weekdayNames(1, 'long', 'es')[0].toLowerCase()).toContain('lunes');
    expect(weekdayNames(0, 'long', 'en')[0]).toBe('Sunday');
  });

  it('outOfRange compara por día', () => {
    const min = parseISODate('2025-03-05');
    const max = parseISODate('2025-03-10');
    expect(outOfRange(parseISODate('2025-03-04'), min, max)).toBe(true);
    expect(outOfRange(parseISODate('2025-03-05'), min, max)).toBe(false);
    expect(outOfRange(parseISODate('2025-03-11'), min, max)).toBe(true);
  });
});
