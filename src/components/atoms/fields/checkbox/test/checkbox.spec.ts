import { newSpecPage } from '@stencil/core/testing';
import { Checkbox } from '../checkbox';

/** El navegador refleja htmlFor en el atributo for; el DOM de pruebas lo guarda como atributo htmlfor. */
const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-checkbox', () => {
  it('asocia la etiqueta, la ayuda y el error al input nativo', async () => {
    const page = await newSpecPage({ components: [Checkbox], html: `<sami-checkbox label="Acepto" hint="Obligatorio" error="Marca la casilla" required></sami-checkbox>` });
    const input = page.root.querySelector('input');
    const label = page.root.querySelector('label');
    expect(input.getAttribute('type')).toBe('checkbox');
    expect(labelFor(label)).toBe(input.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const ids = input.getAttribute('aria-describedby').split(' ');
    expect(ids.length).toBe(2);
    ids.forEach(id => expect(page.root.querySelector(`#${id}`)).not.toBeNull());
  });

  it('emite samiChange y refleja checked', async () => {
    const page = await newSpecPage({ components: [Checkbox], html: `<sami-checkbox label="Notificar"></sami-checkbox>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.checked = true;
    input.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(true);
    expect(page.root.hasAttribute('checked')).toBe(true);
  });

  it('muestra el guion cuando está indeterminado', async () => {
    const page = await newSpecPage({ components: [Checkbox], html: `<sami-checkbox label="Todos" indeterminate></sami-checkbox>` });
    expect(page.root.querySelector('.sami-check__mark').getAttribute('name')).toBe('minus');
  });

  it('required: sin marcar no es válida; proactiva, al marcarla se quita el error', async () => {
    const page = await newSpecPage({ components: [Checkbox], html: `<sami-checkbox label="Acepto" required></sami-checkbox>` });
    expect(await (page.root as any).checkValidity()).toBe(false);
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-check__error').textContent).toContain('Marca esta casilla');
    (page.root as any).checked = true;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-check__error')).toBeNull();
  });
});
