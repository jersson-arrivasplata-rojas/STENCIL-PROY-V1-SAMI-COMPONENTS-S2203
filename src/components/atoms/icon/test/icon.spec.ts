import { newSpecPage } from '@stencil/core/testing';
import { Icon } from '../icon';

describe('sami-icon', () => {
  it('con name renderiza un SVG decorativo', async () => {
    const page = await newSpecPage({ components: [Icon], html: `<sami-icon name="plus" size="20"></sami-icon>` });
    const svg = page.root.querySelector('svg');
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.innerHTML).toContain('path');
  });

  it('con label es una imagen accesible', async () => {
    const page = await newSpecPage({ components: [Icon], html: `<sami-icon name="plus" label="Añadir"></sami-icon>` });
    const svg = page.root.querySelector('svg');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Añadir');
  });

  it('sin name mantiene el modo anterior: <i> con las clases del host', async () => {
    const page = await newSpecPage({ components: [Icon], html: `<sami-icon class="fa fa-home"></sami-icon>` });
    const i = page.root.querySelector('i');
    expect(i.className).toBe('sami-icon fa fa-home');
    expect(page.root.className).toBe('');
  });
});
