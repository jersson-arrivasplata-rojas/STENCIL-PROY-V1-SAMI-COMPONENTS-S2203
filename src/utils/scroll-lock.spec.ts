import { isScrollLocked, lockScroll, SCROLL_LOCK_CLASS, unlockScroll } from './scroll-lock';

describe('scroll-lock', () => {
  const root = () => document.documentElement;

  afterEach(() => {
    root().style.overflow = '';
    root().classList.remove(SCROLL_LOCK_CLASS);
  });

  it('bloquea y desbloquea la página', () => {
    const a = {};
    lockScroll(a);
    expect(isScrollLocked()).toBe(true);
    expect(root().style.overflow).toBe('hidden');
    expect(root().classList.contains(SCROLL_LOCK_CLASS)).toBe(true);
    unlockScroll(a);
    expect(isScrollLocked()).toBe(false);
    expect(root().style.overflow).toBe('');
    expect(root().classList.contains(SCROLL_LOCK_CLASS)).toBe(false);
  });

  it('con capas anidadas sigue bloqueada hasta cerrar la última', () => {
    const drawer = {};
    const dialog = {};
    lockScroll(drawer);
    lockScroll(dialog);
    unlockScroll(dialog);
    expect(root().style.overflow).toBe('hidden');
    unlockScroll(drawer);
    expect(root().style.overflow).toBe('');
  });

  it('repetir el bloqueo o liberar algo que no bloqueó no altera el contador', () => {
    const a = {};
    lockScroll(a);
    lockScroll(a);
    unlockScroll({});
    expect(isScrollLocked()).toBe(true);
    unlockScroll(a);
    expect(isScrollLocked()).toBe(false);
  });

  it('respeta el overflow que tenía la página', () => {
    root().style.overflow = 'clip';
    const a = {};
    lockScroll(a);
    unlockScroll(a);
    expect(root().style.overflow).toBe('clip');
  });
});
