import { applyBrand, brandCss, brandTokens, ensureContrast, mixHex, resetBrand } from './brand';
import { contrastRatio } from './color';

describe('brand', () => {
  it('mixHex mezcla en sRGB', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#0652dd', '#0652dd', 0.3)).toBe('#0652dd');
  });

  it('ensureContrast alcanza el mínimo pedido', () => {
    const c = ensureContrast('#ffd400', ['#ffffff'], 4.5, 'dark');
    expect(contrastRatio(c, '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });

  it('los tokens cumplen contraste en claro y oscuro, incluso con colores difíciles', () => {
    for (const color of ['#0652dd', '#ffd400', '#10b981', '#7c3aed', '#111111', '#f0f']) {
      const tk = brandTokens(color);
      expect(contrastRatio(tk.light['--sami-accent-text'], '#ffffff')).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tk.light['--sami-accent-text'], tk.light['--sami-accent-soft'])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tk.light['--sami-accent-ink'], tk.light['--sami-accent'])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tk.dark['--sami-accent-text'], '#111723')).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(tk.dark['--sami-accent'], '#111723')).toBeGreaterThanOrEqual(3);
      // Sin sintaxis moderna: solo hex o rgba con comas
      const all = Object.values(tk.light).concat(Object.values(tk.dark)).join(' ');
      expect(all).not.toMatch(/color-mix|oklch|\/ /);
    }
  });

  it('rechaza colores y selectores no válidos', () => {
    expect(() => brandTokens('azul')).toThrow();
    expect(() => brandCss('#0652dd', { selector: '.a} body{display:none' })).toThrow();
  });

  it('brandCss global incluye claro, oscuro por sistema y por data-theme', () => {
    const css = brandCss('#0652dd');
    expect(css).toContain(':root {');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain('[data-theme="dark"]');
  });

  it('brandCss con selector solo afecta a ese bloque', () => {
    const css = brandCss('#e11d48', { selector: '.promo, .oferta' });
    expect(css).toContain('.promo, .oferta {');
    expect(css).toContain(':root:not([data-theme="light"]) .promo, :root:not([data-theme="light"]) .oferta');
    expect(css).toContain('[data-theme="dark"] .promo, .promo[data-theme="dark"]');
    expect(css).not.toMatch(/^:root \{/m);
    expect(brandCss('#e11d48', { selector: '.promo', dark: false })).not.toContain('dark');
  });

  it('applyBrand crea un único <style> y resetBrand lo quita', () => {
    applyBrand('#7c3aed');
    applyBrand('#0f766e');
    const els = document.querySelectorAll('#sami-brand');
    expect(els.length).toBe(1);
    expect(els[0].textContent).toContain('--sami-accent: #0f766e');
    resetBrand();
    expect(document.getElementById('sami-brand')).toBeNull();
  });
});
