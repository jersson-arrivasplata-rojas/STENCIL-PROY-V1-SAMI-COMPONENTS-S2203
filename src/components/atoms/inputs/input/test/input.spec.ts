import { newSpecPage } from '@stencil/core/testing';
import { Input } from '../input';

describe('sami-input', () => {
  it('copia los atributos nativos al <input>', async () => {
    const page = await newSpecPage({ components: [Input], html: `<sami-input type="email" name="correo" placeholder="Tu correo" value="a@b.co"></sami-input>` });
    const input = page.root.querySelector('input');
    expect(input.getAttribute('type')).toBe('email');
    expect(input.getAttribute('name')).toBe('correo');
    expect(input.getAttribute('placeholder')).toBe('Tu correo');
    expect(input.getAttribute('value')).toBe('a@b.co');
  });

  it('aplica la variante visual', async () => {
    const page = await newSpecPage({ components: [Input], html: `<sami-input input-type="subscribe"></sami-input>` });
    expect(page.root.querySelector('input').classList.contains('sami-input-subscribe')).toBe(true);
  });
});
