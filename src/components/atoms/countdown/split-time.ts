/** Utilidades de sami-countdown (fuera del módulo del componente para el empaquetado de Stencil). */
export type CountdownUnit = 'days' | 'hours' | 'minutes' | 'seconds';
export const SECS: Record<CountdownUnit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

/** Reparte segundos en las unidades pedidas (la mayor acumula lo que sobra). */
export function splitTime(total: number, units: CountdownUnit[]): Record<CountdownUnit, number> {
  let rest = Math.max(0, Math.floor(total));
  const out = { days: 0, hours: 0, minutes: 0, seconds: 0 };
  (['days', 'hours', 'minutes', 'seconds'] as CountdownUnit[])
    .filter(u => units.includes(u))
    .forEach(u => {
      out[u] = Math.floor(rest / SECS[u]);
      rest -= out[u] * SECS[u];
    });
  return out;
}
