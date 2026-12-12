import { newSpecPage } from '@stencil/core/testing';
import { CloseButton } from '../close-button';

describe('sami-close-button', () => {
  it('es un botón con nombre accesible', async () => {
    const page = await newSpecPage({ components: [CloseButton], html: `<sami-close-button label="Cerrar aviso"></sami-close-button>` });
    const btn = page.root.querySelector('button');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.getAttribute('aria-label')).toBe('Cerrar aviso');
  });
});
