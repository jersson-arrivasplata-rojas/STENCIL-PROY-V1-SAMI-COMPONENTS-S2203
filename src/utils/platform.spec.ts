import { applyPlatform, detectMode, handleBackButton, haptic, isNativeApp, nativePlatform, nativePlugin, onBackButton, platformInfo, resetPlatform } from './platform';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

describe('utils/platform', () => {
  afterEach(() => {
    resetPlatform();
    delete (window as any).Capacitor;
    document.documentElement.removeAttribute('data-mode');
    document.documentElement.removeAttribute('data-platform');
    document.documentElement.removeAttribute('data-haptics');
  });

  it('detecta sistema y modo por el agente de usuario', () => {
    expect(nativePlatform(IPHONE)).toBe('ios');
    expect(nativePlatform(ANDROID)).toBe('android');
    expect(nativePlatform(DESKTOP)).toBe('web');
    expect(detectMode(IPHONE)).toBe('ios');
    expect(detectMode(ANDROID)).toBe('md');
    expect(detectMode(DESKTOP)).toBe('md');
  });

  it('applyPlatform marca <html> con el modo pedido', () => {
    const info = applyPlatform({ mode: 'ios', keyboard: false });
    expect(info.mode).toBe('ios');
    expect(document.documentElement.getAttribute('data-mode')).toBe('ios');
    expect(document.documentElement.hasAttribute('data-platform')).toBe(true);
    expect(platformInfo().mode).toBe('ios');
    applyPlatform({ mode: 'md', keyboard: false });
    expect(platformInfo().mode).toBe('md');
  });

  it('reconoce Capacitor y sus plugins', () => {
    expect(isNativeApp()).toBe(false);
    expect(nativePlugin('Haptics')).toBeUndefined();
    const impact = jest.fn();
    (window as any).Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Haptics: { impact } } };
    expect(isNativeApp()).toBe(true);
    expect(nativePlatform()).toBe('android');
    haptic('heavy');
    expect(impact).toHaveBeenCalledWith({ style: 'HEAVY' });
  });

  it('sin plugin, haptic usa navigator.vibrate; data-haptics="off" lo apaga', () => {
    const vibrate = jest.fn();
    Object.defineProperty(window.navigator, 'vibrate', { value: vibrate, configurable: true });
    haptic('success');
    expect(vibrate).toHaveBeenCalledWith([10, 40, 10]);
    document.documentElement.setAttribute('data-haptics', 'off');
    haptic('light');
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('botón atrás: más prioridad primero, luego el más reciente; false pasa al siguiente', () => {
    const calls: string[] = [];
    onBackButton(() => void calls.push('nav'), 10);
    const offSheet = onBackButton(() => void calls.push('hoja'), 100);
    onBackButton(() => {
      calls.push('menu');
      return false;
    }, 100);
    expect(handleBackButton()).toBe(true);
    expect(calls).toEqual(['menu', 'hoja']);
    offSheet();
    calls.length = 0;
    handleBackButton();
    expect(calls).toEqual(['menu', 'nav']);
  });

  it('sin manejadores, handleBackButton devuelve false', () => {
    expect(handleBackButton()).toBe(false);
  });
});
