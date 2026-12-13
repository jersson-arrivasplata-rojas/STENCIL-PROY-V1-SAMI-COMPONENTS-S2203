import { newSpecPage } from '@stencil/core/testing';
import { SearchButton } from '../search-button';

describe('sami-search-button', () => {
  it('es un botón con nombre, atajo anunciado y evento al pulsarlo', async () => {
    const page = await newSpecPage({
      components: [SearchButton],
      html: `<sami-search-button label="Buscar en la guía"></sami-search-button>`,
    });
    const host = page.body.querySelector('sami-search-button');
    const btn = host.querySelector('button');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.getAttribute('aria-label')).toBe('Buscar en la guía');
    expect(btn.getAttribute('aria-keyshortcuts')).toBe('Meta+K Control+K');
    expect(host.querySelector('.sami-search-button__label').textContent).toBe('Buscar en la guía');
    expect(host.querySelector('sami-kbd').getAttribute('shortcut')).toBe('mod+k');
    const spy = jest.fn();
    host.addEventListener('samiSearchOpen', spy);
    btn.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('sin atajo no muestra teclas y usa «Buscar» por defecto', async () => {
    const page = await newSpecPage({ components: [SearchButton], html: `<sami-search-button shortcut="" compact></sami-search-button>` });
    const btn = page.body.querySelector('button');
    expect(btn.getAttribute('aria-label')).toBe('Buscar');
    expect(btn.hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(page.body.querySelector('sami-kbd')).toBeNull();
    expect(btn.getAttribute('title')).toBe('Buscar');
  });
});
