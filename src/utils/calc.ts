/**
 * Motor de `sami-calculator`: expresión como lista de piezas (números y operadores),
 * evaluación con precedencia (× ÷ antes que + −) y sin `eval`, y redondeo que
 * quita el ruido de coma flotante (0,1 + 0,2 = 0,3). Funciones puras.
 */

export type CalcOp = '+' | '-' | '*' | '/';

export interface CalcNum {
  t: 'num';
  /** Dígitos tal como se escribieron («12.5», «0.»). */
  v: string;
  neg?: boolean;
  /** Porcentaje: el número vale v / 100. */
  pct?: boolean;
}
export interface CalcOperator {
  t: 'op';
  v: CalcOp;
}
export type CalcToken = CalcNum | CalcOperator;

/** Máximo de dígitos por número (como una calculadora de bolsillo). */
export const CALC_MAX_DIGITS = 15;

export function numValue(n: CalcNum): number {
  const raw = n.v === '' || n.v === '.' ? 0 : parseFloat(n.v);
  let v = isFinite(raw) ? raw : 0;
  if (n.neg) v = -v;
  if (n.pct) v = v / 100;
  return v;
}

/** Quita el ruido de coma flotante: 12 cifras significativas. */
export function tidy(v: number): number {
  if (!isFinite(v) || v === 0) return v === 0 ? 0 : v;
  return Number(v.toPrecision(12));
}

/**
 * Evalúa la expresión. Un operador al final se ignora. Devuelve `null` si no hay
 * números y `NaN` en errores (división por cero).
 */
export function evaluate(tokens: CalcToken[]): number | null {
  const list = tokens.slice();
  while (list.length && list[list.length - 1].t === 'op') list.pop();
  if (!list.length) return null;
  // Primera pasada: × y ÷
  const terms: number[] = [];
  const ops: CalcOp[] = [];
  let acc = numValue(list[0] as CalcNum);
  for (let i = 1; i < list.length; i += 2) {
    const op = list[i] as CalcOperator;
    const next = list[i + 1] as CalcNum;
    if (!next || next.t !== 'num') break;
    const b = numValue(next);
    if (op.v === '*') acc = acc * b;
    else if (op.v === '/') {
      if (b === 0) return NaN;
      acc = acc / b;
    } else {
      terms.push(acc);
      ops.push(op.v);
      acc = b;
    }
  }
  terms.push(acc);
  // Segunda pasada: + y −
  let out = terms[0];
  for (let i = 0; i < ops.length; i++) out = ops[i] === '+' ? out + terms[i + 1] : out - terms[i + 1];
  return tidy(out);
}

/** Convierte un resultado en una pieza numérica (para seguir operando con él). */
export function toNum(v: number): CalcNum {
  const abs = Math.abs(v);
  let s = String(abs);
  if (s.indexOf('e') >= 0) s = abs.toFixed(abs < 1 ? 12 : 0).replace(/\.?0+$/, '');
  return { t: 'num', v: s, neg: v < 0 };
}

/** Aplica una tecla a la expresión. Devuelve la lista nueva (no muta la de entrada). */
export function press(tokens: CalcToken[], key: string): CalcToken[] {
  const list: CalcToken[] = tokens.map(t => (t.t === 'num' ? { t: 'num', v: t.v, neg: t.neg, pct: t.pct } : { t: 'op', v: t.v })) as CalcToken[];
  const last = list[list.length - 1];
  const lastNum = last && last.t === 'num' ? (last as CalcNum) : null;
  if (/^[0-9]$/.test(key)) {
    if (lastNum && !lastNum.pct) {
      if (lastNum.v.replace('.', '').length >= CALC_MAX_DIGITS) return list;
      lastNum.v = lastNum.v === '0' ? key : lastNum.v + key;
    } else if (!lastNum) list.push({ t: 'num', v: key });
    return list;
  }
  if (key === '.') {
    if (lastNum && !lastNum.pct) {
      if (lastNum.v.indexOf('.') < 0) lastNum.v = (lastNum.v || '0') + '.';
    } else if (!lastNum) list.push({ t: 'num', v: '0.' });
    return list;
  }
  if (key === '+' || key === '-' || key === '*' || key === '/') {
    if (!last) list.push({ t: 'num', v: '0' });
    else if (last.t === 'op') list.pop();
    list.push({ t: 'op', v: key });
    return list;
  }
  if (key === '%') {
    if (lastNum) lastNum.pct = !lastNum.pct;
    return list;
  }
  if (key === 'neg') {
    if (lastNum) lastNum.neg = !lastNum.neg;
    else list.push({ t: 'num', v: '0', neg: true });
    return list;
  }
  if (key === 'back') {
    if (!last) return list;
    if (last.t === 'op') list.pop();
    else if (lastNum.pct) lastNum.pct = false;
    else {
      lastNum.v = lastNum.v.slice(0, -1);
      if (!lastNum.v) list.pop();
    }
    return list;
  }
  if (key === 'clear') return [];
  return list;
}

/**
 * Mezcla Fisher–Yates con `crypto.getRandomValues` si existe (más difícil de
 * predecir que Math.random), para el teclado aleatorio.
 */
export function shuffled<T>(items: T[], random?: () => number): T[] {
  const out = items.slice();
  const rnd =
    random ||
    (() => {
      const c: Crypto | undefined = typeof window !== 'undefined' ? window.crypto || (window as any).msCrypto : undefined;
      if (c && c.getRandomValues) {
        const buf = new Uint32Array(1);
        c.getRandomValues(buf);
        return buf[0] / 4294967296;
      }
      return Math.random();
    });
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
