import { newSpecPage } from '@stencil/core/testing';
import { QrCode } from '../qr-code';

describe('sami-qr-code', () => {
  it('dibuja un SVG accesible con el tamaño del código más el margen', async () => {
    const page = await newSpecPage({ components: [QrCode], html: `<sami-qr-code value="HOLA" margin="2" label="Código de prueba"></sami-qr-code>` });
    const svg = page.root.querySelector('svg.sami-qr__svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 25 25');
    expect(page.root.querySelector('[role="img"]').getAttribute('aria-label')).toBe('Código de prueba');
    expect(svg.querySelector('path').getAttribute('d')).toMatch(/^M2 2/);
  });

  it('muestra el texto bajo el código con show-value', async () => {
    const page = await newSpecPage({ components: [QrCode], html: `<sami-qr-code value="20999000123" show-value></sami-qr-code>` });
    expect(page.root.querySelector('.sami-qr__value').textContent).toBe('20999000123');
  });
});
