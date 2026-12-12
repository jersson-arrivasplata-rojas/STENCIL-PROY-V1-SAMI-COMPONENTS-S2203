import { newSpecPage } from '@stencil/core/testing';
import { ListItem } from '../list-item';

describe('sami-list-item', () => {
  it('renderiza <li> con el contenido y las clases del host', async () => {
    const page = await newSpecPage({ components: [ListItem], html: `<sami-list-item class="activo">Inicio</sami-list-item>` });
    const li = page.root.querySelector('li');
    expect(li.classList.contains('sami-list-item')).toBe(true);
    expect(li.classList.contains('activo')).toBe(true);
    expect(li.textContent).toContain('Inicio');
  });
});
