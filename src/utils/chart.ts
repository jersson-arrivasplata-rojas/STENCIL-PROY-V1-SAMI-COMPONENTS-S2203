/**
 * Geometría de gráficos (sin dependencias). Probada en utils/test/chart.spec.ts.
 */

export interface ChartSeries {
  name: string;
  values: Array<number | null>;
  /** Fuerza el color de la serie: índice de slot 1–8 (el color sigue a la entidad, no a su posición). */
  slot?: number;
  /** Serie de comparación (periodo anterior): línea discontinua en tono neutro. */
  comparison?: boolean;
  /** Solo type="scatter": pares [x, y]. */
  points?: Array<[number, number]>;
  /** Solo type="bar": `line` dibuja esta serie como línea sobre las barras, en el mismo eje (gráfico combinado). */
  type?: 'bar' | 'line';
}

export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}

/** Paso "bonito" (1, 2, 2.5, 5, 10 × 10^n) para un rango y número de ticks. */
export function niceStep(range: number, targetTicks = 5): number {
  if (range <= 0 || !isFinite(range)) return 1;
  const rough = range / Math.max(1, targetTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  let nice: number;
  if (frac <= 1) nice = 1;
  else if (frac <= 2) nice = 2;
  else if (frac <= 2.5) nice = 2.5;
  else if (frac <= 5) nice = 5;
  else nice = 10;
  return nice * pow;
}

/** Ticks limpios que incluyen el 0 y cubren [min, max]. */
export function niceTicks(min: number, max: number, targetTicks = 5): number[] {
  let lo = Math.min(0, min);
  let hi = Math.max(0, max);
  if (lo === hi) hi = lo + 1;
  const step = niceStep(hi - lo, targetTicks);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) {
    ticks.push(Math.round(v / step) * step);
  }
  return ticks;
}

export function scaleLinear(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

export interface Point {
  x: number;
  y: number;
}

/** Línea recta entre puntos; los null cortan el trazo. */
export function linePath(points: Array<Point | null>): string {
  let d = '';
  let pen = false;
  points.forEach(p => {
    if (!p) {
      pen = false;
      return;
    }
    d += `${pen ? 'L' : 'M'}${round(p.x)},${round(p.y)}`;
    pen = true;
  });
  return d;
}

/** Área cerrada contra la línea base (solo tramos continuos). */
export function areaPath(points: Array<Point | null>, baseY: number): string {
  const segments: Point[][] = [];
  let current: Point[] = [];
  points.forEach(p => {
    if (!p) {
      if (current.length) segments.push(current);
      current = [];
    } else current.push(p);
  });
  if (current.length) segments.push(current);
  return segments
    .map(seg => {
      const top = seg.map((p, i) => `${i === 0 ? 'M' : 'L'}${round(p.x)},${round(p.y)}`).join('');
      return `${top}L${round(seg[seg.length - 1].x)},${round(baseY)}L${round(seg[0].x)},${round(baseY)}Z`;
    })
    .join('');
}

/**
 * Barra con extremo de dato redondeado (4px) y esquina recta en la línea base.
 * Si el valor es negativo (y > baseY) el redondeo va abajo.
 */
export function barPath(x: number, yValue: number, w: number, baseY: number, r = 4): string {
  const h = Math.abs(baseY - yValue);
  if (h < 0.5) return '';
  const rr = Math.min(r, w / 2, h);
  if (yValue <= baseY) {
    const top = yValue;
    return `M${round(x)},${round(baseY)}V${round(top + rr)}Q${round(x)},${round(top)} ${round(x + rr)},${round(top)}H${round(x + w - rr)}Q${round(x + w)},${round(top)} ${round(x + w)},${round(top + rr)}V${round(baseY)}Z`;
  }
  const bottom = yValue;
  return `M${round(x)},${round(baseY)}V${round(bottom - rr)}Q${round(x)},${round(bottom)} ${round(x + rr)},${round(bottom)}H${round(x + w - rr)}Q${round(x + w)},${round(bottom)} ${round(x + w)},${round(bottom - rr)}V${round(baseY)}Z`;
}

/** Sector de anillo entre ángulos (radianes, 0 = arriba, sentido horario). */
export function arcPath(cx: number, cy: number, rOuter: number, rInner: number, a0: number, a1: number): string {
  const sweep = a1 - a0;
  if (sweep >= Math.PI * 2 - 1e-6) {
    // anillo completo: dos medias vueltas
    const mid = a0 + Math.PI;
    return arcPath(cx, cy, rOuter, rInner, a0, mid) + arcPath(cx, cy, rOuter, rInner, mid, a0 + Math.PI * 2 - 1e-6);
  }
  const large = sweep > Math.PI ? 1 : 0;
  const p = (r: number, a: number) => `${round(cx + r * Math.sin(a))},${round(cy - r * Math.cos(a))}`;
  return `M${p(rOuter, a0)}A${rOuter},${rOuter} 0 ${large} 1 ${p(rOuter, a1)}L${p(rInner, a1)}A${rInner},${rInner} 0 ${large} 0 ${p(rInner, a0)}Z`;
}

/** Cuántas etiquetas del eje X caben sin chocar: devuelve el salto entre etiquetas. */
export function labelStride(count: number, plotWidth: number, minGap = 56): number {
  if (count <= 1) return 1;
  const per = plotWidth / count;
  return Math.max(1, Math.ceil(minGap / Math.max(per, 1)));
}

/** Extremos de todos los valores no nulos (barras apiladas: suma por categoría). */
export function extent(data: ChartData, stacked = false): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  if (stacked) {
    data.labels.forEach((_, i) => {
      let pos = 0;
      let neg = 0;
      data.series.forEach(s => {
        const v = s.values[i];
        if (v === null || v === undefined) return;
        // las series de línea de un combinado no se apilan: cuentan por su propio valor
        if (s.type === 'line') {
          min = Math.min(min, v);
          max = Math.max(max, v);
          return;
        }
        if (v >= 0) pos += v;
        else neg += v;
      });
      min = Math.min(min, neg);
      max = Math.max(max, pos);
    });
  } else {
    data.series.forEach(s =>
      s.values.forEach(v => {
        if (v === null || v === undefined) return;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }),
    );
  }
  if (!isFinite(min) || !isFinite(max)) return [0, 1];
  return [min, max];
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
