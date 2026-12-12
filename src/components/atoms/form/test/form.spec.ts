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
});
