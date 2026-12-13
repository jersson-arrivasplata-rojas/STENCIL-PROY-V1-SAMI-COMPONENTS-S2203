/**
 * Dispositivo y preferencias del usuario.
 *
 *   import { isMobile, deviceInfo, onMedia } from '@jersson-arrivasplata-rojas/sami';
 *   if (isMobile()) …
 *   const stop = onMedia('(max-width: 768px)', narrow => …);
 *
 * Para decidir el diseño usa CSS (media queries); esto sirve para lo que el CSS
 * no hace: abrir otra app, cambiar un atajo de teclado, mostrar «Toca» o «Haz clic»…
 * Todas aceptan un user agent para probarlas sin navegador.
 */

/** Teléfonos y tabletas por user agent. Se puede ampliar con `registerMobilePattern()`. */
const MOBILE_PATTERNS: RegExp[] = [/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Silk|Kindle/i];

/** Añade un patrón de user agent que también cuenta como móvil (p. ej. un quiosco o una TV). */
export function registerMobilePattern(pattern: RegExp): void {
  MOBILE_PATTERNS.push(pattern);
}

const nav = (): any => (typeof navigator !== 'undefined' ? navigator : null);
const agent = (ua?: string): string => (ua !== undefined ? ua : (nav() && nav().userAgent) || '');

/** `matchMedia` seguro (false si no existe). */
export function matches(query: string): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  } catch (e) {
    return false;
  }
}

/** iPhone, iPad o iPod (también el iPad que se presenta como Mac). */
export function isIOS(ua?: string): boolean {
  const s = agent(ua);
  if (/iPhone|iPad|iPod/i.test(s)) return true;
  // iPadOS 13+ dice «Macintosh» pero tiene pantalla táctil
  return ua === undefined && /Macintosh/i.test(s) && !!nav() && nav().maxTouchPoints > 1;
}

/** Android. */
export function isAndroid(ua?: string): boolean {
  return /Android/i.test(agent(ua));
}

/** Mac, iPhone o iPad: los atajos usan ⌘ en vez de Ctrl. */
export function isApple(ua?: string): boolean {
  const n = nav();
  const s = ua !== undefined ? ua : (n && (n.platform || n.userAgent)) || '';
  return /Mac|iPhone|iPad|iPod/.test(s);
}

/** Pantalla táctil (dedo como puntero principal o puntos táctiles). */
export function isTouch(): boolean {
  if (matches('(pointer: coarse)')) return true;
  const n = nav();
  return !!n && (n.maxTouchPoints > 0 || (typeof window !== 'undefined' && 'ontouchstart' in window));
}

/**
 * Teléfono o tableta. Con `ua` solo mira el user agent; sin él, además cuenta
 * un puntero grueso sin «hover» (táctil puro), útil cuando el navegador oculta el modelo.
 */
export function isMobile(ua?: string): boolean {
  const s = agent(ua);
  if (MOBILE_PATTERNS.some(p => p.test(s))) return true;
  if (ua !== undefined) return false;
  return isIOS() || (matches('(pointer: coarse)') && matches('(hover: none)'));
}

/** El usuario pidió menos animaciones. */
export function prefersReducedMotion(): boolean {
  return matches('(prefers-reduced-motion: reduce)');
}

/** El sistema usa tema oscuro. */
export function prefersDark(): boolean {
  return matches('(prefers-color-scheme: dark)');
}

/** La web está instalada (abierta como app, sin barra del navegador). */
export function isStandalone(): boolean {
  return matches('(display-mode: standalone)') || !!(nav() && nav().standalone);
}

export interface DeviceInfo {
  mobile: boolean;
  touch: boolean;
  ios: boolean;
  android: boolean;
  apple: boolean;
  standalone: boolean;
  reducedMotion: boolean;
  dark: boolean;
  online: boolean;
  width: number;
  height: number;
  pixelRatio: number;
  /** Resultados de las comprobaciones registradas con `registerDeviceCheck()`. */
  [check: string]: boolean | number | string | unknown;
}

const CHECKS: Record<string, () => unknown> = {};

/** Añade un dato propio a `deviceInfo()` (p. ej. `registerDeviceCheck('kiosk', () => location.search.includes('kiosk'))`). */
export function registerDeviceCheck(name: string, check: () => unknown): void {
  CHECKS[name] = check;
}

/** Foto del dispositivo en este momento. */
export function deviceInfo(): DeviceInfo {
  const w: any = typeof window !== 'undefined' ? window : {};
  const info: DeviceInfo = {
    mobile: isMobile(),
    touch: isTouch(),
    ios: isIOS(),
    android: isAndroid(),
    apple: isApple(),
    standalone: isStandalone(),
    reducedMotion: prefersReducedMotion(),
    dark: prefersDark(),
    online: !nav() || nav().onLine !== false,
    width: w.innerWidth || 0,
    height: w.innerHeight || 0,
    pixelRatio: w.devicePixelRatio || 1,
  };
  Object.keys(CHECKS).forEach(k => {
    try {
      info[k] = CHECKS[k]();
    } catch (e) {
      info[k] = undefined;
    }
  });
  return info;
}

/**
 * Avisa cada vez que cambia una media query (y una vez al empezar).
 * Devuelve la función para dejar de escuchar.
 */
export function onMedia(query: string, callback: (matches: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    callback(false);
    return () => undefined;
  }
  const mq = window.matchMedia(query);
  const handler = () => callback(mq.matches);
  const m: any = mq;
  if (typeof m.addEventListener === 'function') m.addEventListener('change', handler);
  else if (typeof m.addListener === 'function') m.addListener(handler);
  handler();
  return () => {
    if (typeof m.removeEventListener === 'function') m.removeEventListener('change', handler);
    else if (typeof m.removeListener === 'function') m.removeListener(handler);
  };
}

/** Navegador a partir del agente de usuario («Edge 131»). Devuelve '' si no lo reconoce. */
export function browserName(ua: string): string {
  const s = String(ua || '');
  const rules: Array<[RegExp, string]> = [
    [/Edg(?:e|A|iOS)?\/(\d+)/, 'Edge'],
    [/OPR\/(\d+)/, 'Opera'],
    [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
    [/Firefox\/(\d+)/, 'Firefox'],
    [/FxiOS\/(\d+)/, 'Firefox'],
    [/CriOS\/(\d+)/, 'Chrome'],
    [/Chrome\/(\d+)/, 'Chrome'],
    [/Version\/(\d+)[\d.]* (?:Mobile\/\S+ )?Safari/, 'Safari'],
  ];
  for (let i = 0; i < rules.length; i++) {
    const m = s.match(rules[i][0]);
    if (m) return `${rules[i][1]} ${m[1]}`;
  }
  return '';
}

/** Sistema operativo a partir del agente de usuario. */
export function osName(ua: string): string {
  const s = String(ua || '');
  if (/Windows/.test(s)) return 'Windows';
  if (/iPhone|iPad|iPod/.test(s)) return 'iOS';
  if (/Android/.test(s)) return 'Android';
  if (/CrOS/.test(s)) return 'ChromeOS';
  if (/Mac OS X|Macintosh/.test(s)) return 'macOS';
  if (/Linux/.test(s)) return 'Linux';
  return '';
}
