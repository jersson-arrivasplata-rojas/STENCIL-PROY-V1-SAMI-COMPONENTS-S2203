/**
 * Plataforma para apps móviles e híbridas (Capacitor, Cordova, PWA o navegador móvil).
 *
 * - `applyPlatform()` marca <html> con `data-mode="ios|md"` y `data-platform="ios|android|web"`:
 *   los componentes móviles ajustan alturas, títulos, radios y animaciones con esos tokens.
 *   Es opcional: también se activa poniendo `<html data-mode="auto">`.
 * - `haptic()` vibra con el plugin Haptics de Capacitor si está, o con `navigator.vibrate`.
 * - `onBackButton()` atiende el botón «atrás» de Android (plugin App de Capacitor): la capa abierta
 *   más reciente se cierra primero; si nadie lo atiende, se vuelve atrás en el historial o se sale.
 * - `watchKeyboard()` publica la altura del teclado en pantalla en `--sami-keyboard-height`.
 *
 * No depende de Capacitor: si no está instalado, todo funciona igual en el navegador.
 */
import { isAndroid, isIOS, isStandalone } from './device';

export type SamiMode = 'ios' | 'md';
export type SamiPlatform = 'ios' | 'android' | 'web';
export type HapticKind = 'light' | 'medium' | 'heavy' | 'selection' | 'success' | 'warning' | 'error';

export interface PlatformInfo {
  /** Estilo: `ios` (iPhone, iPad) o `md` (Android y el resto). */
  mode: SamiMode;
  /** Sistema donde corre: `ios`, `android` o `web` (escritorio u otro). */
  platform: SamiPlatform;
  /** Dentro de una app nativa (Capacitor o Cordova). */
  native: boolean;
  /** Instalada como PWA (pantalla de inicio). */
  standalone: boolean;
}

const win = (): any => (typeof window === 'undefined' ? undefined : window);

/** El objeto `Capacitor` si la página corre dentro de una app de Capacitor. */
function capacitor(): any {
  const c = win() && win().Capacitor;
  return c && (typeof c.isNativePlatform === 'function' ? c.isNativePlatform() : !!c.isNative) ? c : undefined;
}

/** Un plugin de Capacitor (Haptics, App, Keyboard…) si está instalado. */
export function nativePlugin(name: string): any {
  const c = capacitor();
  return c && c.Plugins ? c.Plugins[name] : undefined;
}

/** Dentro de una app nativa: Capacitor o Cordova. */
export function isNativeApp(): boolean {
  return !!capacitor() || !!(win() && win().cordova);
}

/** Sistema donde corre la página. */
export function nativePlatform(ua?: string): SamiPlatform {
  const c = ua === undefined ? capacitor() : undefined;
  if (c && typeof c.getPlatform === 'function') {
    const p = c.getPlatform();
    if (p === 'ios' || p === 'android') return p;
  }
  if (isIOS(ua)) return 'ios';
  if (isAndroid(ua)) return 'android';
  return 'web';
}

/** Modo de estilo que corresponde al sistema: `ios` en iPhone y iPad, `md` en el resto. */
export function detectMode(ua?: string): SamiMode {
  return nativePlatform(ua) === 'ios' ? 'ios' : 'md';
}

/** Modo pedido en la URL (`?mode=ios` o `?mode=md`), útil para probar los dos estilos. */
function modeFromUrl(): SamiMode | undefined {
  const m = win() && /[?&]mode=(ios|md)\b/.exec(win().location.search || '');
  return m ? (m[1] as SamiMode) : undefined;
}

/** Estado actual de la plataforma. */
export function platformInfo(): PlatformInfo {
  const el = typeof document !== 'undefined' ? document.documentElement : undefined;
  const attr = el && el.getAttribute('data-mode');
  const mode: SamiMode = attr === 'ios' || attr === 'md' ? attr : detectMode();
  return { mode, platform: nativePlatform(), native: isNativeApp(), standalone: isStandalone() };
}

/**
 * Marca <html> con el modo y la plataforma, y vigila el teclado. Devuelve lo aplicado.
 * `mode`: `'auto'` (por defecto: según el sistema o `?mode=` en la URL), `'ios'` o `'md'`.
 */
export function applyPlatform(opts: { mode?: SamiMode | 'auto'; root?: HTMLElement; keyboard?: boolean } = {}): PlatformInfo {
  const root = opts.root || (typeof document !== 'undefined' ? document.documentElement : undefined);
  const mode: SamiMode = opts.mode && opts.mode !== 'auto' ? opts.mode : modeFromUrl() || detectMode();
  const info: PlatformInfo = { mode, platform: nativePlatform(), native: isNativeApp(), standalone: isStandalone() };
  if (root) {
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-platform', info.platform);
    root.classList.toggle('sami-native', info.native);
    root.classList.toggle('sami-standalone', info.standalone);
  }
  if (opts.keyboard !== false) watchKeyboard(root);
  return info;
}

/** Patrones de vibración (ms) cuando no hay plugin nativo. */
const VIBRATE: Record<HapticKind, number | number[]> = {
  light: 8,
  medium: 14,
  heavy: 22,
  selection: 5,
  success: [10, 40, 10],
  warning: [18, 60, 18],
  error: [24, 50, 24, 50, 24],
};

/**
 * Respuesta táctil breve. Usa Haptics de Capacitor si está; si no, `navigator.vibrate`
 * (Android). En iOS Safari no hay vibración web: no hace nada.
 * Se desactiva con `<html data-haptics="off">`.
 */
export function haptic(kind: HapticKind = 'light'): void {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-haptics') === 'off') return;
  const h = nativePlugin('Haptics');
  try {
    if (h) {
      if (kind === 'selection') {
        if (h.selectionStart) h.selectionStart();
        if (h.selectionChanged) h.selectionChanged();
        if (h.selectionEnd) h.selectionEnd();
      } else if (kind === 'success' || kind === 'warning' || kind === 'error') {
        h.notification({ type: kind.toUpperCase() });
      } else {
        h.impact({ style: kind.toUpperCase() });
      }
      return;
    }
    const nav = win() && win().navigator;
    if (nav && typeof nav.vibrate === 'function') nav.vibrate(VIBRATE[kind]);
  } catch (e) {
    /* sin vibración disponible */
  }
}

// --------------------------------------------------------- botón atrás (Android)

interface BackHandler {
  handler: () => boolean | void;
  priority: number;
  order: number;
}

let handlers: BackHandler[] = [];
let order = 0;
let nativeListener: any;

/**
 * Atiende el botón «atrás». Los manejadores con más prioridad (y, a igual prioridad, el más
 * reciente) van primero; si uno devuelve `false`, pasa al siguiente. Devuelve la función para quitarlo.
 * Prioridades sugeridas: 100 capas (hojas, modales), 50 menús, 10 navegación.
 */
export function onBackButton(handler: () => boolean | void, priority = 0): () => void {
  const entry = { handler, priority, order: ++order };
  handlers.push(entry);
  listenNativeBack();
  return () => {
    handlers = handlers.filter(h => h !== entry);
  };
}

/** Ejecuta el «atrás» (lo llama el plugin nativo; útil también en pruebas). Devuelve si alguien lo atendió. */
export function handleBackButton(): boolean {
  const list = handlers.slice().sort((a, b) => b.priority - a.priority || b.order - a.order);
  for (const h of list) {
    if (h.handler() !== false) return true;
  }
  return false;
}

function listenNativeBack() {
  if (nativeListener) return;
  const app = nativePlugin('App');
  if (!app || typeof app.addListener !== 'function') return;
  nativeListener = app.addListener('backButton', (ev: { canGoBack?: boolean }) => {
    if (handleBackButton()) return;
    if (ev && ev.canGoBack) win().history.back();
    else if (app.exitApp) app.exitApp();
  });
}

// --------------------------------------------------------- teclado en pantalla

let keyboardOff: (() => void) | undefined;

/**
 * Publica la altura del teclado en pantalla en `--sami-keyboard-height` y añade la clase
 * `sami-keyboard-open` a <html> mientras está abierto (con `visualViewport`).
 * Los pies fijos y las hojas inferiores la usan para no quedar tapados.
 */
export function watchKeyboard(root?: HTMLElement): () => void {
  const w = win();
  const el = root || (typeof document !== 'undefined' ? document.documentElement : undefined);
  if (!w || !el || !w.visualViewport) return () => undefined;
  if (keyboardOff) return keyboardOff;
  const vv = w.visualViewport;
  const update = () => {
    const h = Math.max(0, Math.round(w.innerHeight - vv.height - (vv.offsetTop || 0)));
    // Menos de 80 px suele ser la barra del navegador, no el teclado
    const kb = h > 80 ? h : 0;
    el.style.setProperty('--sami-keyboard-height', kb + 'px');
    el.classList.toggle('sami-keyboard-open', kb > 0);
  };
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
  update();
  keyboardOff = () => {
    vv.removeEventListener('resize', update);
    vv.removeEventListener('scroll', update);
    keyboardOff = undefined;
  };
  return keyboardOff;
}

/** Para pruebas: olvida los manejadores del botón atrás. */
export function resetPlatform(): void {
  handlers = [];
  nativeListener = undefined;
  if (keyboardOff) keyboardOff();
}
