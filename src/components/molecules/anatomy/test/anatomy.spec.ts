import { newSpecPage } from '@stencil/core/testing';
import { Anatomy } from '../anatomy';

const SEGS = JSON.stringify([
  { text: 'ANGULAR', caption: 'Framework', tone: 'strong' },
  { text: 'PROY', caption: 'Tipo' },
  { text: 'V1', caption: 'Versión' },
]);

describe('sami-anatomy', () => {
  it('lista ordenada con cada parte y su significado', async () => {
    const page = await newSpecPage({ components: [Anatomy], html: `<sami-anatomy segments='${SEGS}'></sami-anatomy>` });
    const ol = page.root.querySelector('ol');
    expect(ol.getAttribute('aria-label')).toBe('Partes de ANGULAR-PROY-V1');
    expect(Array.from(page.root.querySelectorAll('code')).map(c => c.textContent)).toEqual(['ANGULAR', 'PROY', 'V1']);
    expect(page.root.querySelectorAll('.sami-anatomy__caption')[2].textContent).toBe('Versión');
    expect(page.root.querySelectorAll('.sami-anatomy__sep').length).toBe(2);
    expect(page.root.querySelector('.sami-anatomy__part--strong')).not.toBeNull();
  });

  it('sin separador y con nombre propio', async () => {
    const page = await newSpecPage({ components: [Anatomy], html: `<sami-anatomy separator="" label="Código de pedido" segments='${SEGS}'></sami-anatomy>` });
    expect(page.root.querySelectorAll('.sami-anatomy__sep').length).toBe(0);
    expect(page.root.querySelector('ol').getAttribute('aria-label')).toBe('Código de pedido');
  });
});
