import { newSpecPage } from '@stencil/core/testing';
import { ToggleButton } from '../toggle-button';

describe('sami-toggle-button', () => {
  it('alterna aria-pressed y emite samiChange', async () => {
    const page = await newSpecPage({ components: [ToggleButton], html: `<sami-toggle-button label="Negrita" icon="bold"></sami-toggle-button>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    btn.click();
    await page.waitForChanges();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('con etiqueta alternativa mantiene un nombre estable', async () => {
    const page = await newSpecPage({ components: [ToggleButton], html: `<sami-toggle-button label="Silenciar" label-pressed="Silenciado" pressed></sami-toggle-button>` });
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('aria-label')).toBe('Silenciar');
    expect(btn.textContent).toContain('Silenciado');
  });
});
