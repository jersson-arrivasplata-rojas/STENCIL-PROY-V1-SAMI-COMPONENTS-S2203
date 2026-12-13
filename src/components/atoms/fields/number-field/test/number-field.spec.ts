import { newSpecPage } from '@stencil/core/testing';
import { NumberField } from '../number-field';

/** El navegador refleja htmlFor en el atributo for; el DOM de pruebas lo guarda como htmlfor. */
const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');
const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

describe('sami-number-field', () => {
  it('spinbutton con etiqueta, límites y botones sin foco', async () => {
    const page = await newSpecPage({ components: [NumberField], html: `<sami-number-field label="Personas" value="2" min="1" max="8"></sami-number-field>` });
    const input = page.root.querySelector('input');
    expect(input.getAttribute('role')).toBe('spinbutton');
    expect(input.getAttribute('aria-valuenow')).toBe('2');
    expect(input.getAttribute('aria-valuemin')).toBe('1');
    expect(input.getAttribute('aria-valuemax')).toBe('8');
    expect(labelFor(page.root.querySelector('label'))).toBe(input.id);
    const btns = page.root.querySelectorAll('button');
    expect(btns.length).toBe(2);
    expect(btns[0].getAttribute('tabindex')).toBe('-1');
    expect(btns[0].getAttribute('aria-label')).toBe('Disminuir Personas');
  });

  it('flechas, RePág y Fin respetan paso y límites', async () => {
    const page = await newSpecPage({ components: [NumberField], html: `<sami-number-field label="Min" value="10" min="0" max="60" step="5"></sami-number-field>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input');
    key(input, 'ArrowUp');
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(15);
    key(input, 'PageUp');
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(60);
    key(input, 'Home');
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(0);
  });

  it('lee la coma decimal y redondea al paso al salir', async () => {
    const page = await newSpecPage({ components: [NumberField], html: `<sami-number-field label="Peso" step="0.5"></sami-number-field>` });
    const input = page.root.querySelector('input');
    input.value = '2,7';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await page.waitForChanges();
    expect(page.root.value).toBe(2.5);
    expect(input.value).toBe('2,5');
  });

  it('el botón − se desactiva en el mínimo y aria-valuetext usa el formato', async () => {
    const page = await newSpecPage({ components: [NumberField], html: `<sami-number-field label="Duración" value="0" min="0" step="15" value-format="duration"></sami-number-field>` });
    const btns = page.root.querySelectorAll('button');
    expect(btns[0].hasAttribute('disabled')).toBe(true);
    expect(btns[1].hasAttribute('disabled')).toBe(false);
    page.root.value = 90;
    await page.waitForChanges();
    expect(page.root.querySelector('input').getAttribute('aria-valuetext')).toBe('1 h 30 min');
  });

  it('required y rango: checkValidity muestra el error y resetValidation lo quita', async () => {
    const page = await newSpecPage({ components: [NumberField], html: `<sami-number-field label="Personas" required></sami-number-field>` });
    expect(await (page.root as any).checkValidity()).toBe(false);
    await page.waitForChanges();
    expect(page.root.textContent).toContain('Completa este campo.');
    await (page.root as any).resetValidation();
    await page.waitForChanges();
    expect(page.root.textContent).not.toContain('Completa este campo.');
  });
});
