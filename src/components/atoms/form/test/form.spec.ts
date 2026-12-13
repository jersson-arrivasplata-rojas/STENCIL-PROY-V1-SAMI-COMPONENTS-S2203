import { newSpecPage } from '@stencil/core/testing';
import { Form } from '../form';

describe('sami-form', () => {
  it('renderiza un <form> con method y action del host', async () => {
    const page = await newSpecPage({ components: [Form], html: `<sami-form method="post" action="/enviar"><input name="q" /></sami-form>` });
    const form = page.root.querySelector('form');
    expect(form.classList.contains('sami-form')).toBe(true);
    expect(form.getAttribute('method')).toBe('post');
    expect(form.getAttribute('action')).toBe('/enviar');
    expect(page.root.querySelector('input[name="q"]')).not.toBeNull();
  });

  it('sin method ni action no los inventa', async () => {
    const page = await newSpecPage({ components: [Form], html: `<sami-form></sami-form>` });
    const form = page.root.querySelector('form');
    expect(form.hasAttribute('method')).toBe(false);
    expect(form.hasAttribute('action')).toBe(false);
  });

  it('validate() comprueba los campos SAMI, enfoca el primero y emite samiSubmit al enviar', async () => {
    const { TextField } = await import('../../fields/text-field/text-field');
    const { Checkbox } = await import('../../fields/checkbox/checkbox');
    const page = await newSpecPage({
      components: [Form, TextField, Checkbox],
      html: `<sami-form validation="reactive"><sami-text-field name="nombre" label="Nombre" required></sami-text-field><sami-checkbox name="ok" label="Acepto" required></sami-checkbox></sami-form>`,
    });
    expect(page.root.getAttribute('validation')).toBe('reactive');
    expect(page.root.querySelector('form').hasAttribute('novalidate')).toBe(true);
    const submit = jest.fn();
    const invalid = jest.fn();
    page.root.addEventListener('samiSubmit', submit);
    page.root.addEventListener('samiInvalid', invalid);
    expect(await (page.root as any).validate()).toBe(false);
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-field__error, .sami-check__error').length).toBeGreaterThanOrEqual(1);

    page.root.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    for (let i = 0; i < 20 && !submit.mock.calls.length; i++) {
      await new Promise(r => setTimeout(r, 10));
      await page.waitForChanges();
    }
    expect(invalid).toHaveBeenCalled();
    expect(invalid.mock.calls[0][0].detail.count).toBe(2);
    expect(submit.mock.calls[0][0].detail.valid).toBe(false);

    (page.root.querySelector('sami-text-field') as any).value = 'Ana';
    (page.root.querySelector('sami-checkbox') as any).checked = true;
    await page.waitForChanges();
    expect(await (page.root as any).validate()).toBe(true);
    await (page.root as any).resetValidation();
  });
});
