/**
 * Fuerza orientativa de una contraseña (0–4), sin diccionarios externos.
 * Premia la longitud por encima de la variedad (recomendación NIST 800-63B)
 * y penaliza patrones fáciles: repeticiones, secuencias y contraseñas comunes.
 * No sustituye la validación del servidor.
 */
export interface PasswordRule {
  id: string;
  label: string;
  test: (v: string) => boolean;
}

const COMMON = ['123456', 'password', 'contraseña', 'contrasena', 'qwerty', '111111', 'abc123', 'admin', 'letmein', 'welcome', 'iloveyou', '12345678', '123456789', 'bienvenido', 'secreto'];

export function passwordStrength(value: string): number {
  const v = value || '';
  if (!v) return 0;
  const lower = v.toLowerCase();
  if (COMMON.some(c => lower.indexOf(c) >= 0) && v.length < 14) return 0;
  let classes = 0;
  if (/[a-z]/.test(v)) classes++;
  if (/[A-Z]/.test(v)) classes++;
  if (/\d/.test(v)) classes++;
  if (/[^A-Za-z0-9]/.test(v)) classes++;
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (v.length >= 16) score++;
  if (classes >= 3) score++;
  if (classes >= 2 && v.length >= 10) score += 0.5;
  // Penalizaciones: un solo carácter repetido, secuencias
  if (/(.)\1{2,}/.test(v)) score -= 1;
  if (/(?:abc|bcd|cde|def|123|234|345|456|567|678|789|890|qwe|asd|zxc)/i.test(v)) score -= 0.5;
  if (new Set(v.split('')).size <= 3) score = Math.min(score, 1);
  return Math.max(0, Math.min(4, Math.floor(score)));
}
