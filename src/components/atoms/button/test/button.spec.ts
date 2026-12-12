import { newSpecPage } from '@stencil/core/testing';
import { Button } from '../button';

describe('sami-button', () => {
  it('muestra el slot como texto y usa type=button por defecto', async () => {
    const page = await newSpecPage({ components: [Button], html: `<sami-button>Guardar</sami-button>` });
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.textContent).toContain('Guardar');
  });

  it('label es texto visible y cambiarlo no rompe el botón interno', async () => {
    const page = await newSpecPage({ components: [Button], html: `<sami-button variant="primary" label="Guardar"></sami-button>` });
    expect(page.root.querySelector('.sami-btn--primary').textContent).toContain('Guardar');
    page.root.label = 'Guardar cambios';
    await page.waitForChanges();
    expect(page.root.querySelector('button').textContent).toContain('Guardar cambios');
  });

  it('solo-icono: label queda oculto visualmente y como tooltip', async () => {
    const page = await newSpecPage({ components: [Button], html: `<sami-button icon="x" icon-only label="Cerrar"></sami-button>` });
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('title')).toBe('Cerrar');
    expect(page.root.querySelector('.sami-btn__label').classList.contains('sami-visually-hidden')).toBe(true);
  });

  it('loading anuncia aria-busy', async () => {
    const page = await newSpecPage({ components: [Button], html: `<sami-button loading>Enviar</sami-button>` });
    expect(page.root.querySelector('button').getAttribute('aria-busy')).toBe('true');
  });

  it('con href renderiza un enlace seguro', async () => {
    const page = await newSpecPage({ components: [Button], html: `<sami-button href="/x" target="_blank">Abrir</sami-button>` });
    const a = page.root.querySelector('a');
    expect(a.getAttribute('href')).toBe('/x');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
