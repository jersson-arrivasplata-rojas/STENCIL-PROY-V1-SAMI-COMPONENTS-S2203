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

  const type = async (page: any, text: string, change = false) => {
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event(change ? 'change' : 'input'));
    await page.waitForChanges();
  };
  const errorText = (page: any) => {
    const p = page.root.querySelector('.sami-field__error');
    return p ? p.textContent : null;
  };

  it('proactiva (por defecto): tras checkValidity el error se quita solo al escribir un valor válido', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="Nombre" required></sami-text-field>` });
    expect(errorText(page)).toBeNull();
    expect(await page.root.checkValidity()).toBe(false);
    await page.waitForChanges();
    expect(errorText(page)).toBe('Completa este campo.');
    expect(page.root.querySelector('input').getAttribute('aria-invalid')).toBe('true');
    await type(page, 'Ana');
    expect(errorText(page)).toBeNull();
    await type(page, '');
    expect(errorText(page)).toBe('Completa este campo.');
  });

  it('reactiva: el error se queda al corregir y solo cambia con otro checkValidity', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="Correo" type="email" required validation="reactive"></sami-text-field>` });
    await page.root.checkValidity();
    await page.waitForChanges();
    expect(errorText(page)).toBe('Completa este campo.');
    await type(page, 'ana@norte.pe');
    await type(page, 'ana@norte.pe', true);
    expect(errorText(page)).toBe('Completa este campo.');
    expect(await page.root.checkValidity()).toBe(true);
    await page.waitForChanges();
    expect(errorText(page)).toBeNull();
  });

  it('hereda el modo del contenedor con validation y resetValidation quita el error', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<div validation="reactive"><sami-text-field label="Nombre" required minlength="3"></sami-text-field></div>` });
    const field = page.body.querySelector('sami-text-field') as any;
    await field.checkValidity();
    await page.waitForChanges();
    const input = field.querySelector('input');
    input.value = 'Ana';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(field.querySelector('.sami-field__error').textContent).toBe('Completa este campo.');
    await field.resetValidation();
    await page.waitForChanges();
    expect(field.querySelector('.sami-field__error')).toBeNull();
  });

  it('proactiva sin intento previo: al salir del campo valida tipo y longitud', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="Nombre" minlength="3"></sami-text-field>` });
    await type(page, 'An');
    expect(errorText(page)).toBeNull();
    await type(page, 'An', true);
    expect(errorText(page)).toBe('Escribe al menos 3 caracteres.');
    await type(page, 'Ana');
    expect(errorText(page)).toBeNull();
  });
});
