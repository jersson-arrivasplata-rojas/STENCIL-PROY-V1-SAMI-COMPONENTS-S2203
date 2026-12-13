/**
 * Validación de campos con dos formas de trabajo:
 *
 * - **proactive** (por defecto): tras el primer intento (salir del campo o pulsar
 *   «Enviar»), el campo se vuelve a validar mientras se escribe. En cuanto el valor
 *   es correcto, el rojo desaparece solo.
 * - **reactive**: el campo solo se valida cuando se pide (`checkValidity()` o el
 *   envío de `<sami-form>`). Aunque se corrija el valor, el error se mantiene hasta
 *   volver a pulsar el botón.
 *
 * El modo se fija en el campo (`validation="reactive"`) o en un contenedor:
 * `<sami-form validation="reactive">` o cualquier elemento con el atributo `validation`.
 */
import { t } from './i18n';
import { PATTERNS, matchesPattern, patternError } from './pattern';

export type ValidationMode = 'proactive' | 'reactive';

/** Modo del campo: el suyo, el del contenedor más cercano con `validation` o proactivo. */
export function validationMode(host: Element, own?: string | null): ValidationMode {
  let v = own;
  if (!v && host) {
    const parent = host.parentElement;
    const box = parent && typeof parent.closest === 'function' ? parent.closest('[validation]') : null;
    v = box ? box.getAttribute('validation') : null;
  }
  return v === 'reactive' ? 'reactive' : 'proactive';
}

/**
 * ¿Hay que volver a validar ahora?
 * - `input`: al escribir (solo proactivo y si ya se validó antes);
 * - `change`: al salir del campo o confirmar (solo proactivo).
 */
export function shouldValidate(mode: ValidationMode, moment: 'input' | 'change', touched: boolean): boolean {
  if (mode === 'reactive') return false;
  return moment === 'change' ? true : touched;
}

export interface FieldRules {
  value?: string | number | null;
  /** Para casillas: si está marcada (sustituye a `value`). */
  checked?: boolean;
  required?: boolean;
  /** Mensaje si falta el valor. Por defecto, según el tipo de campo. */
  requiredMessage?: string;
  /** Tipo nativo: email, url, number, date, month, time… */
  type?: string;
  minlength?: number;
  min?: string | number | null;
  max?: string | number | null;
  pattern?: string;
  patternMessage?: string;
  /** Qué es el campo, para el mensaje por defecto de `required`. */
  kind?: 'text' | 'choice' | 'check';
}

const ORDERED = ['date', 'month', 'week', 'time', 'datetime-local'];

/** Primer error del valor según sus reglas, o `undefined` si es válido. */
export function fieldError(r: FieldRules): string | undefined {
  const v = r.value === null || r.value === undefined ? '' : String(r.value);
  const empty = r.checked !== undefined ? !r.checked : !v.trim();
  if (empty) {
    if (!r.required) return undefined;
    if (r.requiredMessage) return r.requiredMessage;
    return r.kind === 'check' ? t('fieldRequiredCheck') : r.kind === 'choice' ? t('fieldRequiredChoice') : t('fieldRequired');
  }
  if (r.checked !== undefined) return undefined;
  const type = (r.type || 'text').toLowerCase();
  if (type === 'email' && !matchesPattern(v.trim(), PATTERNS.email)) return t('fieldEmail');
  if (type === 'url' && !matchesPattern(v.trim(), '[a-zA-Z][a-zA-Z0-9+.-]*://\\S+')) return t('fieldUrl');
  if (r.minlength && v.length < r.minlength) return t('fieldMinLength', { n: r.minlength });
  const hasMin = r.min !== null && r.min !== undefined && r.min !== '';
  const hasMax = r.max !== null && r.max !== undefined && r.max !== '';
  if (ORDERED.indexOf(type) >= 0) {
    if (hasMin && v < String(r.min)) return t('fieldMin', { n: String(r.min) });
    if (hasMax && v > String(r.max)) return t('fieldMax', { n: String(r.max) });
  } else if (type === 'number' || hasMin || hasMax) {
    const n = Number(v.replace(',', '.'));
    if (type === 'number' && isNaN(n)) return t('fieldNumber');
    if (!isNaN(n)) {
      if (hasMin && !isNaN(Number(r.min)) && n < Number(r.min)) return t('fieldMin', { n: String(r.min) });
      if (hasMax && !isNaN(Number(r.max)) && n > Number(r.max)) return t('fieldMax', { n: String(r.max) });
    }
  }
  return patternError(v, r.pattern, r.patternMessage);
}

/** Campos SAMI dentro de `root` que se pueden validar (tienen `checkValidity()`). */
export function validatableFields(root: Element): HTMLElement[] {
  const all = Array.prototype.slice.call(root.querySelectorAll('*')) as HTMLElement[];
  return all.filter(el => el.tagName.indexOf('SAMI-') === 0 && typeof (el as any).checkValidity === 'function');
}

/**
 * Valida todos los campos SAMI de `root` y enfoca el primero con error.
 * Devuelve los campos que no son válidos (vacío si todo está bien).
 */
export async function invalidFields(root: Element, focusFirst = true): Promise<HTMLElement[]> {
  const fields = validatableFields(root);
  const results = await Promise.all(
    fields.map(f => {
      const ready = typeof (f as any).componentOnReady === 'function' ? (f as any).componentOnReady() : Promise.resolve();
      return ready.then(() => (f as any).checkValidity()).then((ok: any) => ok !== false, () => true);
    }),
  );
  const bad = fields.filter((_f, i) => !results[i]);
  const first = bad[0];
  if (first && focusFirst) {
    if (typeof (first as any).setFocus === 'function') (first as any).setFocus();
    else if (typeof first.focus === 'function') first.focus();
  }
  return bad;
}

/** Como `invalidFields`, pero devuelve si todos son válidos. */
export async function validateFields(root: Element, focusFirst = true): Promise<boolean> {
  return (await invalidFields(root, focusFirst)).length === 0;
}
