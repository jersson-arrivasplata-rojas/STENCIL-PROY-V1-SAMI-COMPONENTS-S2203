/** Cálculos y formatos numéricos compartidos por varios componentes. */
import { getLocale } from './i18n';
import { numberFormat } from './format';

/** Cuota de un préstamo francés con tasa efectiva anual (TEA, %). */
export function loanInstallment(financed: number, teaPercent: number, months: number): number {
  if (months <= 0) return 0;
  const i = Math.pow(1 + teaPercent / 100, 1 / 12) - 1;
  if (i === 0) return financed / months;
  return (financed * i) / (1 - Math.pow(1 + i, -months));
}

/** «754» → «754», 12 400 → «12 k», 1 250 000 → «1,3 M» (según el idioma). */
export function compactNumber(n: number, locale = getLocale()): string {
  try {
    return numberFormat({ notation: 'compact', maximumFractionDigits: 1 } as any, locale).format(n);
  } catch (e) {
    return String(n);
  }
}

/** 754 s → «12:34»; 3 723 s → «1:02:03». */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const p = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`;
}
