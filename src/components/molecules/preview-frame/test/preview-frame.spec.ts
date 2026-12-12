import { newSpecPage } from '@stencil/core/testing';
import { PreviewFrame } from '../preview-frame';

describe('sami-preview-frame', () => {
  it('escritorio: barra con dirección y región con nombre', async () => {
    const page = await newSpecPage({
      components: [PreviewFrame],
      html: `<sami-preview-frame url="app.ejemplo/acceso" label="Vista previa: acceso"><p id="c">Hola</p></sami-preview-frame>`,
    });
    const sec = page.root.querySelector('section');
    expect(sec.getAttribute('aria-label')).toBe('Vista previa: acceso');
    expect(sec.classList.contains('sami-frame--desktop')).toBe(true);
    expect(page.root.querySelector('.sami-frame__url').textContent).toBe('app.ejemplo/acceso');
    expect(page.root.querySelectorAll('.sami-frame__bar i').length).toBe(3);
    expect(page.root.querySelector('.sami-frame__view #c')).not.toBeNull();
  });

  it('móvil: sin dirección y con muesca', async () => {
    const page = await newSpecPage({ components: [PreviewFrame], html: `<sami-preview-frame device="mobile" url="x"></sami-preview-frame>` });
    expect(page.root.querySelector('.sami-frame--mobile')).not.toBeNull();
    expect(page.root.querySelector('.sami-frame__url')).toBeNull();
    expect(page.root.querySelector('.sami-frame__notch')).not.toBeNull();
  });
});
