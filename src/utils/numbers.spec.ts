import { clock, compactNumber, loanInstallment } from './numbers';

describe('numbers', () => {
  it('cuota francesa', () => {
    expect(loanInstallment(1200, 0, 12)).toBe(100);
    const c = loanInstallment(100000, 12, 12);
    expect(c).toBeGreaterThan(8800);
    expect(c).toBeLessThan(8900);
    expect(loanInstallment(1000, 10, 0)).toBe(0);
  });

  it('reloj de duración', () => {
    expect(clock(754)).toBe('12:34');
    expect(clock(3723)).toBe('1:02:03');
    expect(clock(-5)).toBe('0:00');
  });

  it('número compacto', () => {
    expect(typeof compactNumber(12400, 'en')).toBe('string');
    expect(compactNumber(754, 'en')).toBe('754');
  });
});
