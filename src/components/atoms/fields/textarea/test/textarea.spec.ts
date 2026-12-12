import { newSpecPage } from '@stencil/core/testing';
import { Textarea } from '../textarea';

/** El navegador refleja htmlFor en el atributo for; el DOM de pruebas lo guarda como atributo htmlfor. */
const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-textarea', () => {
  it('asocia etiqueta y muestra el contador de caracteres', async () => {
    const page = await newSpecPage({ components: [Textarea], html: `<html lang="es"><body><sami-textarea label="Notas" maxlength="10" value="hola"></sami-textarea></body></html>` });
    const ta = page.root.querySelector('textarea');
    expect(labelFor(page.root.querySelector('label'))).toBe(ta.id);
    expect(page.root.querySelector('.sami-textarea__count').textContent).toBe('4 de 10 caracteres');
    expect(ta.getAttribute('aria-describedby')).toContain(page.root.querySelector('.sami-textarea__count').id);
  });

  it('emite samiInput con el texto', async () => {
    const page = await newSpecPage({ components: [Textarea], html: `<sami-textarea label="Notas"></sami-textarea>` });
    const spy = jest.fn();
    page.root.addEventListener('samiInput', (e: CustomEvent) => spy(e.detail));
    const ta = page.root.querySelector('textarea') as HTMLTextAreaElement;
    ta.value = 'Revisar informe';
    ta.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('Revisar informe');
  });

  it('marca el error como inválido', async () => {
    const page = await newSpecPage({ components: [Textarea], html: `<sami-textarea label="Notas" error="Escribe algo"></sami-textarea>` });
    expect(page.root.querySelector('textarea').getAttribute('aria-invalid')).toBe('true');
    expect(page.root.querySelector('.sami-field__error').textContent).toContain('Escribe algo');
  });
});
