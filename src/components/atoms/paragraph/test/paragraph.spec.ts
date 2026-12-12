import { newSpecPage } from '@stencil/core/testing';
import { Paragraph } from '../paragraph';

describe('sami-paragraph', () => {
  it('renderiza <p> con la variante y el encabezado', async () => {
    const page = await newSpecPage({ components: [Paragraph], html: `<sami-paragraph type="title" heading="h2">Informes</sami-paragraph>` });
    const p = page.root.querySelector('p');
    expect(p.classList.contains('sami-paragraph')).toBe(true);
    expect(p.classList.contains('sami-paragraph___title')).toBe(true);
    expect(p.classList.contains('sami-h2')).toBe(true);
    expect(p.textContent).toContain('Informes');
  });

  it('subtitle usa su propia clase', async () => {
    const page = await newSpecPage({ components: [Paragraph], html: `<sami-paragraph type="subtitle">x</sami-paragraph>` });
    expect(page.root.querySelector('p').classList.contains('sami-paragraph___subtitle')).toBe(true);
  });
});
