/**
 * Validación con `pattern` (expresión regular sin `/`, como el atributo HTML).
 * El patrón debe cubrir TODO el valor: «\d{8}» acepta 12345678 pero no 123456789.
 * Funciona igual en navegadores antiguos (sin la bandera `u` si no existe).
 */
import { t } from './i18n';

function compile(pattern: string): RegExp | null {
  const src = '^(?:' + pattern + ')$';
  try {
    return new RegExp(src, 'u');
  } catch (e) {
    try {
      return new RegExp(src);
    } catch (e2) {
      return null;
    }
  }
}

/** ¿El valor cumple el patrón? Un valor vacío o un patrón inválido no cuentan como error. */
export function matchesPattern(value: string | null | undefined, pattern?: string | null): boolean {
  if (!pattern || !value) return true;
  const rx = compile(pattern);
  return rx ? rx.test(value) : true;
}

/** Mensaje de error si `value` no cumple `pattern` (o `undefined`). */
export function patternError(value: string | null | undefined, pattern?: string | null, message?: string | null): string | undefined {
  return matchesPattern(value, pattern) ? undefined : message || t('fieldPattern');
}

/**
 * Patrones listos para usar: `pattern={PATTERNS.ruc}` o, en HTML, su valor literal.
 * Son orientativos: valida también en el servidor.
 */
export const PATTERNS = {
  digits: '[0-9]+',
  letters: "[A-Za-zÀ-ÖØ-öø-ÿ' -]+",
  alphanumeric: '[A-Za-z0-9]+',
  code: '[A-Z0-9-]+',
  phone: '\\+?[0-9 ()-]{6,20}',
  email: '[^@\\s]+@[^@\\s]+\\.[^@\\s]+',
  url: 'https?://.+',
  slug: '[a-z0-9]+(?:-[a-z0-9]+)*',
  hexColor: '#?(?:[0-9a-fA-F]{3}){1,2}',
  postalCode: '[0-9]{5}',
  dni: '[0-9]{8}',
  ruc: '(?:10|15|16|17|20)[0-9]{9}',
  time24: '(?:[01][0-9]|2[0-3]):[0-5][0-9]',
};
