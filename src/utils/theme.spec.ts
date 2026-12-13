import { contrastRatio } from './color';
import { applyTheme, diffTheme, inkTokens, THEME_INKS, loadTheme, normalizeTheme, resetTheme, restoreTheme, themeCss, themeJs, themeTokens, THEME_FONTS, THEME_PRESETS } from './theme';

describe('theme', () => {
  it('sin cambios no genera CSS; con full genera todos los tokens con los valores de SAMI', () => {
    expect(themeCss({})).toBe('');
    const full = themeTokens({}, { full: true });
    expect(full.light['--sami-accent']).toBe('#0652dd');
    expect(full.dark['--sami-accent']).toBe('#2f6bea');
    expect(full.root['--sami-radius-md']).toBe('10px');
    expect(full.root['--sami-text-base']).toBe('14px');
    expect(full.light['--sami-bg']).toBe('#f5f7fa');
    expect(full.light['--sami-shadow-1']).toBeTruthy();
  });

  it('solo cambios: incluye únicamente los tokens afectados', () => {
    const tk = themeTokens({ radius: 20 });
    expect(Object.keys(tk.root)).toEqual(['--sami-radius-xs', '--sami-radius-sm', '--sami-radius-md', '--sami-radius-lg']);
    expect(tk.root['--sami-radius-md']).toBe('20px');
    expect(Object.keys(tk.light).length).toBe(0);
    const css = themeCss({ radius: 20 });
    expect(css).toContain(':root {');
    expect(css).not.toContain('data-theme="dark"');
  });

  it('diffTheme quita lo que es igual a SAMI', () => {
    expect(diffTheme({ brand: '#0652DD', radius: 10, density: 1, fontSize: 16 })).toEqual({ fontSize: 16 });
  });

  it('escala tipografía, espacios y controles', () => {
    const tk = themeTokens({ fontSize: 16, density: 0.8 });
    expect(tk.root['--sami-text-base']).toBe('16px');
    expect(tk.root['--sami-text-3xl']).toBe('37px');
    expect(tk.root['--sami-space-4']).toBe('13px');
    expect(tk.root['--sami-control-md']).toBe('29px');
  });

  it('colores de estado, neutros y barra lateral con contraste', () => {
    const tk = themeTokens({ success: '#22c55e', neutral: 'warm', rail: '#f1f4f8' });
    expect(contrastRatio(tk.light['--sami-success'], '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tk.dark['--sami-success'], '#111723')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tk.light['--sami-muted'], tk.light['--sami-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tk.dark['--sami-muted'], tk.dark['--sami-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(tk.light['--sami-rail-ink']).toBe('#0f1728'); // barra clara → tinta oscura
    expect(contrastRatio(tk.light['--sami-rail-muted'], '#f1f4f8')).toBeGreaterThanOrEqual(4.5);
    for (const n of ['neutral', 'cool'] as const) {
      const m = themeTokens({ neutral: n }, { full: true });
      expect(contrastRatio(m.light['--sami-muted'], m.light['--sami-bg'])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(m.dark['--sami-muted'], m.dark['--sami-bg'])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('limpia valores peligrosos y fuera de rango', () => {
    const c = normalizeTheme({ font: 'Arial; } body { display:none', radius: 999, brand: 'rojo', tokens: { '--ok': '1px', 'color': 'red' } } as any);
    expect(c.font).not.toMatch(/[;{}]/);
    expect(c.radius).toBe(32);
    expect(c.brand).toBeUndefined();
    expect(c.tokens).toEqual({ '--ok': '1px' });
    expect(() => themeCss({ radius: 4 }, { selector: 'a{}' })).toThrow();
  });

  it('selector propio y JS exportable', () => {
    const css = themeCss({ brand: '#7c3aed' }, { selector: '.zona' });
    expect(css).toContain('.zona, .zona [data-theme="light"] {');
    expect(css).toContain('[data-theme="dark"] .zona');
    // Las zonas de dentro con su propio modo (una vista previa en oscuro) también lo reciben
    expect(css).toContain('.zona [data-theme="dark"]');
    expect(themeJs({ radius: 4 })).toContain('applyTheme({\n  "radius": 4\n})');
  });

  it('aplica, guarda, recupera y quita', () => {
    const store: Record<string, string> = {};
    (global as any).localStorage = { getItem: (k: string) => store[k] || null, setItem: (k: string, v: string) => (store[k] = v), removeItem: (k: string) => delete store[k] };
    applyTheme({ radius: 2 }, { persist: 'tema' });
    expect(document.getElementById('sami-theme').textContent).toContain('--sami-radius-md: 2px');
    expect(JSON.parse(store.tema).css).toContain('2px');
    resetTheme('sami-theme');
    expect(document.getElementById('sami-theme')).toBeNull();
    expect(loadTheme('tema')).toEqual({ radius: 2 });
    expect(restoreTheme('tema')).toEqual({ radius: 2 });
    expect(document.getElementById('sami-theme')).not.toBeNull();
    resetTheme('sami-theme', 'tema');
    expect(loadTheme('tema')).toBeNull();
  });

  it('todos los temas de partida generan CSS válido', () => {
    Object.keys(THEME_PRESETS).forEach(k => expect(typeof themeCss(THEME_PRESETS[k], { full: true })).toBe('string'));
  });

  it('acepta la clave de THEME_FONTS como fuente', () => {
    expect(normalizeTheme({ font: 'humanist', fontHeading: 'serif' })).toEqual({ font: THEME_FONTS.humanist, fontHeading: THEME_FONTS.serif });
    expect(themeCss({ font: 'sami' })).toBe(themeCss({}));
  });

  it('velocidad de las animaciones', () => {
    expect(themeCss({ motion: 'none' })).toContain('--sami-duration-1: 1ms');
    expect(themeCss({ motion: 'fast' })).toContain('--sami-duration-2: 120ms');
    expect(themeCss({ motion: 'default' })).toBe('');
    expect(normalizeTheme({ motion: 'rapidisimo' as any })).toEqual({});
  });

  it('color de texto propio: legible en claro y en oscuro, con secundarios derivados', () => {
    expect(themeCss({ ink: '' })).toBe('');
    const base = themeTokens({}, { full: true });
    const t = themeTokens({ ink: '#3b0764' });
    expect(t.light['--sami-ink']).toBeDefined();
    expect(t.dark['--sami-ink']).toBeDefined();
    (['light', 'dark'] as const).forEach(mode => {
      const bg = base[mode]['--sami-bg'];
      const surface = base[mode]['--sami-surface'];
      expect(contrastRatio(t[mode]['--sami-ink'], bg)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(t[mode]['--sami-ink'], surface)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(t[mode]['--sami-ink-2'], surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t[mode]['--sami-muted'], surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(t[mode]['--sami-subtle'], surface)).toBeGreaterThanOrEqual(3);
    });
    // un color oscuro se usa tal cual en claro; en oscuro, su versión clara
    expect(t.light['--sami-ink']).toBe('#3b0764');
    expect(t.dark['--sami-ink']).not.toBe('#3b0764');
    // un color claro se oscurece en claro y se usa en oscuro
    const light = inkTokens('#fde68a', 'warm');
    expect(contrastRatio(light.light['--sami-ink'], '#ffffff')).toBeGreaterThanOrEqual(7);
    // valores no válidos se ignoran
    expect(normalizeTheme({ ink: 'url(x)' }).ink).toBeUndefined();
    expect(THEME_INKS.cool).toBe(base.light['--sami-ink']);
    // cambiar el fondo recalcula el texto propio
    expect(themeTokens({ ink: '#3b0764', neutral: 'warm' }).light['--sami-muted']).toBeDefined();
  });
});
