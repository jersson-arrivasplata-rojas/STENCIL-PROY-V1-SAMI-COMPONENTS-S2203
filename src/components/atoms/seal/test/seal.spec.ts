import { newSpecPage } from '@stencil/core/testing';
import { Seal } from '../seal';

describe('sami-seal', () => {
  it('es una imagen con la frase y el centro como nombre accesible', async () => {
    const page = await newSpecPage({ components: [Seal], html: `<sami-seal text="Conciliar es construir paz · Lima" label="KR"></sami-seal>` });
    const seal = page.root.querySelector('.sami-seal');
    expect(seal.getAttribute('role')).toBe('img');
    expect(seal.getAttribute('aria-label')).toBe('Conciliar es construir paz · Lima · KR');
    // El anillo termina en « · » (sin duplicar el separador final) y va en mayúsculas
    expect(page.root.querySelector('textPath').textContent).toBe('CONCILIAR ES CONSTRUIR PAZ · LIMA · ');
    expect(page.root.querySelector('.sami-seal__label').textContent).toBe('KR');
  });

  it('enlaza el texto con su propio trazado circular', async () => {
    const page = await newSpecPage({ components: [Seal], html: `<sami-seal text="Desde 2005" label="2005"></sami-seal>` });
    const id = page.root.querySelector('defs path').getAttribute('id');
    expect(page.root.querySelector('textPath').getAttribute('href')).toBe(`#${id}`);
  });

  it('decorativo: oculto a los lectores de pantalla', async () => {
    const page = await newSpecPage({ components: [Seal], html: `<sami-seal decorative text="Hecho en Lima"></sami-seal>` });
    const seal = page.root.querySelector('.sami-seal');
    expect(seal.getAttribute('role')).toBeNull();
    expect(seal.getAttribute('aria-hidden')).toBe('true');
  });

  it('alt, tamaño y variante', async () => {
    const page = await newSpecPage({ components: [Seal], html: `<sami-seal text="Calidad" alt="Sello de calidad" size="80" variant="accent"></sami-seal>` });
    expect(page.root.querySelector('.sami-seal').getAttribute('aria-label')).toBe('Sello de calidad');
    expect(page.root.getAttribute('style')).toContain('--sami-seal-size: 80px');
    expect(page.root.querySelector('.sami-seal--accent')).not.toBeNull();
  });

  it('con contenido propio lo pone al centro en lugar de label', async () => {
    const page = await newSpecPage({ components: [Seal], html: `<sami-seal text="Verificado" label="X"><b>OK</b></sami-seal>` });
    expect(page.root.querySelector('.sami-seal__center b')).not.toBeNull();
    expect(page.root.querySelector('.sami-seal__label')).toBeNull();
  });
});
