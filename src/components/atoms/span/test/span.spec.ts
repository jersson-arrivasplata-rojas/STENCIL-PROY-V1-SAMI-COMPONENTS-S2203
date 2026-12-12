import { newSpecPage } from '@stencil/core/testing';
import { Span } from '../span';

describe('sami-span', () => {
  it('pasa las clases del host al <span>', async () => {
    const page = await newSpecPage({ components: [Span], html: `<sami-span class="etiqueta">Nuevo</sami-span>` });
    const span = page.root.querySelector('span');
    expect(span.classList.contains('sami-span')).toBe(true);
    expect(span.classList.contains('etiqueta')).toBe(true);
    expect(span.textContent).toContain('Nuevo');
    expect(page.root.className).toBe('');
  });
});
