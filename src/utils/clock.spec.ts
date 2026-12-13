import { dayOfYear, zoneOffset, daysInMonth, formatDuration, formatZoneDiff, isLeapYear, isNight, isoWeek, isTimeZone, periodProgress, zoneCity, zoneDiff, zoneParts, zoneTime } from './clock';

describe('utils/clock', () => {
  it('zonas horarias válidas y su ciudad', () => {
    expect(isTimeZone('Europe/Madrid')).toBe(true);
    expect(isTimeZone('Marte/Olympus')).toBe(false);
    expect(isTimeZone('')).toBe(false);
    expect(zoneCity('America/Sao_Paulo')).toBe('Sao Paulo');
    expect(zoneCity('America/Argentina/Buenos_Aires')).toBe('Buenos Aires');
  });

  it('partes, diferencia horaria y hora en otra zona', () => {
    const d = new Date('2026-07-01T10:30:00Z');
    expect(zoneParts(d, 'Asia/Tokyo')).toMatchObject({ year: 2026, month: 7, day: 1, hour: 19, minute: 30 });
    expect(zoneParts(d, 'America/Lima').hour).toBe(5);
    expect(zoneOffset(d, 'Asia/Tokyo')).toBe(540);
    expect(zoneOffset(d, 'Asia/Kolkata')).toBe(330);
    expect(zoneOffset(d, 'UTC')).toBe(0);
    expect(zoneDiff(d, 'Asia/Tokyo') - zoneDiff(d, 'UTC')).toBe(540);
    expect(formatZoneDiff(540, 'igual')).toBe('+9 h');
    expect(formatZoneDiff(-300, 'igual')).toBe('−5 h');
    expect(formatZoneDiff(330, 'igual')).toBe('+5 h 30 min');
    expect(formatZoneDiff(0, 'misma hora')).toBe('misma hora');
    expect(zoneTime(d, { zone: 'Asia/Tokyo', hour12: false, locale: 'es' })).toBe('19:30');
    expect(zoneTime(d, { zone: 'Asia/Tokyo', seconds: true, hour12: false, locale: 'es' })).toBe('19:30:00');
    expect(isNight(d, 'Asia/Tokyo')).toBe(true);
    expect(isNight(d, 'Europe/Madrid')).toBe(false);
  });

  it('semanas ISO, día del año y meses', () => {
    expect(isoWeek(new Date(2026, 0, 1))).toBe(1);
    expect(isoWeek(new Date(2027, 0, 1))).toBe(53);
    expect(isoWeek(new Date(2026, 11, 12))).toBe(50);
    expect(dayOfYear(new Date(2026, 11, 12))).toBe(346);
    expect(dayOfYear(new Date(2028, 11, 31))).toBe(366);
    expect(isLeapYear(2028)).toBe(true);
    expect(isLeapYear(2100)).toBe(false);
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2026, 3)).toBe(30);
  });

  it('periodProgress(): cuánto ha pasado de cada periodo', () => {
    const d = new Date(2026, 6, 1, 12, 0, 0);
    expect(periodProgress(d, 'day').value).toBeCloseTo(0.5, 5);
    const w = periodProgress(d, 'week'); // miércoles a mediodía
    expect(w.start.getDay()).toBe(1);
    expect(w.value).toBeCloseTo(2.5 / 7, 5);
    expect(periodProgress(d, 'month').value).toBeCloseTo(0.5 / 31, 5);
    expect(periodProgress(d, 'quarter').start.getMonth()).toBe(6);
    const y = periodProgress(d, 'year');
    expect(y.value).toBeGreaterThan(0.49);
    expect(y.value).toBeLessThan(0.5);
  });

  it('formatDuration(): minutos, horas y décimas', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65000)).toBe('01:05');
    expect(formatDuration(3723000)).toBe('1:02:03');
    expect(formatDuration(65430, true)).toBe('01:05.4');
    expect(formatDuration(-5)).toBe('00:00');
    expect(formatDuration(-61000)).toBe('−01:01');
  });
});
