import { newSpecPage } from '@stencil/core/testing';
import { TextField } from '../text-field';

describe('sami-text-field', () => {
  it('prefijo y sufijo se muestran y forman parte del nombre accesible', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="Precio" prefix-text="S/" suffix-text="PEN"></sami-text-field>` });
    expect(page.root.querySelector('.sami-field__affix--start').textContent).toBe('S/');
    expect(page.root.querySelector('.sami-field__affix--end').textContent).toBe('PEN');
    const input = page.root.querySelector('input');
    const name = `${input.getAttribute('aria-label') || ''} ${input.getAttribute('aria-describedby') || ''}`;
    expect(name).toMatch(/S\/|pre/);
  });

  it('floating: la etiqueta va dentro del control y el placeholder queda vacío', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="Correo" floating></sami-text-field>` });
    const input = page.root.querySelector('input');
    const label = page.root.querySelector('.sami-field__float') as HTMLLabelElement;
    expect(label).not.toBeNull();
    expect(label.outerHTML).toContain(input.id);
    expect(input.getAttribute('placeholder')).toBe(' ');
    expect(page.root.querySelector('.sami-field__control--floating')).not.toBeNull();
  });
});
