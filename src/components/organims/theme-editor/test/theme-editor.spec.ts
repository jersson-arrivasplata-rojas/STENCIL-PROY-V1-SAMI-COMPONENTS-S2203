import { newSpecPage } from '@stencil/core/testing';
import { ThemeEditor } from '../theme-editor';

describe('sami-theme-editor', () => {
  afterEach(() => {
    const el = document.getElementById('sami-theme');
    if (el) el.remove();
  });

  it('muestra los grupos, los temas de partida y la exportación', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor heading="Tema"></sami-theme-editor>` });
    const root = page.root!;
    // Temas de partida, colores, estados, tipografía, forma y espacio, avanzado
    expect(root.querySelectorAll('fieldset').length).toBe(6);
    expect(root.querySelector('.sami-theme-editor__preview')).toBeNull();
    expect(root.querySelectorAll('.sami-theme-editor__preset').length).toBe(7);
    expect(root.querySelector('.sami-theme-editor__preset.is-active')!.textContent).toContain('SAMI');
    expect(root.querySelector('sami-code-snippet')).not.toBeNull();
    expect(root.querySelector('.sami-theme-editor__changes')!.textContent).toContain('Aún no has cambiado nada');
  });

  it('un tema de partida cambia la configuración, aplica el CSS y emite el evento', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor></sami-theme-editor>` });
    const spy = jest.fn();
    page.root!.addEventListener('samiThemeChange', spy);
    const btns = page.root!.querySelectorAll<HTMLButtonElement>('.sami-theme-editor__preset');
    btns[6].click(); // Compacto
    await page.waitForChanges();
    const cfg = await page.root!.getConfig();
    expect(cfg).toEqual({ fontSize: 13, density: 0.85, radius: 6, leading: 1.4 });
    expect(spy).toHaveBeenCalled();
    expect(page.doc.getElementById('sami-theme')!.textContent).toContain('--sami-radius-md: 6px');
    expect(page.root!.querySelector('.sami-theme-editor__changes')!.textContent).toContain('Tamaño base');
  });

  it('value inicial, CSS completo y volver a SAMI', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor value='{"brand":"#7c3aed"}' live="false"></sami-theme-editor>` });
    expect(page.doc.getElementById('sami-theme')).toBeNull(); // live=false no aplica
    const full = await page.root!.getCss(true);
    expect(full).toContain('--sami-radius-md: 10px');
    expect(full).toContain('--sami-accent: #7c3aed');
    await page.root!.reset();
    expect(await page.root!.getConfig()).toEqual({});
  });

  it('target aplica solo a un bloque', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor target=".zona" value='{"radius":3}'></sami-theme-editor>` });
    const style = Array.from(page.doc.querySelectorAll('style')).find(s => /^\.zona[, ]/m.test(s.textContent || ''));
    expect(style).toBeTruthy();
    expect(page.doc.getElementById('sami-theme')).toBeNull();
  });

  it('preview: pantalla de ejemplo en claro u oscuro', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor preview></sami-theme-editor>` });
    const stage = page.root!.querySelector('.sami-theme-editor__stage')!;
    expect(stage.getAttribute('data-theme')).toBe('light');
    expect(stage.querySelectorAll('sami-badge').length).toBe(7);
    const seg = page.root!.querySelector('.sami-theme-editor__preview-head sami-segmented')!;
    seg.dispatchEvent(new CustomEvent('samiChange', { detail: 'dark' }));
    await page.waitForChanges();
    expect(stage.getAttribute('data-theme')).toBe('dark');
  });

  it('animaciones y tokens sueltos entran en el CSS', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor live="false"></sami-theme-editor>` });
    const ta = page.root!.querySelector('.sami-theme-editor__tokens')!;
    ta.dispatchEvent(new CustomEvent('samiChange', { detail: '--sami-topbar-height: 64px;\nesto no es un token\n--sami-radius-full: 12px' }));
    await page.waitForChanges();
    const segs = page.root!.querySelectorAll('.sami-theme-editor__group sami-segmented');
    segs[segs.length - 1].dispatchEvent(new CustomEvent('samiChange', { detail: 'slow' }));
    await page.waitForChanges();
    expect(await page.root!.getConfig()).toEqual({ tokens: { '--sami-topbar-height': '64px', '--sami-radius-full': '12px' }, motion: 'slow' });
    const css = await page.root!.getCss();
    expect(css).toContain('--sami-duration-3: 360ms');
    expect(css).toContain('--sami-topbar-height: 64px');
  });

  it('color del texto: automático por defecto, propio al elegirlo y vuelta al automático', async () => {
    const page = await newSpecPage({ components: [ThemeEditor], html: `<sami-theme-editor live="false"></sami-theme-editor>` });
    const picker = () => page.root!.querySelector('.sami-theme-editor__ink sami-color-picker')!;
    expect(picker().getAttribute('label')).toBe('Color del texto');
    expect(page.root!.querySelector('.sami-theme-editor__ink sami-button')).toBeNull();
    picker().dispatchEvent(new CustomEvent('samiChange', { detail: '#3b0764' }));
    await page.waitForChanges();
    expect(await page.root!.getConfig()).toEqual({ ink: '#3b0764' });
    expect(await page.root!.getCss()).toContain('--sami-ink: #3b0764');
    const reset = page.root!.querySelector<HTMLElement>('.sami-theme-editor__ink sami-button')!;
    expect(reset.getAttribute('label')).toBe('Volver al color automático');
    reset.click();
    await page.waitForChanges();
    expect(await page.root!.getConfig()).toEqual({});
  });
});
