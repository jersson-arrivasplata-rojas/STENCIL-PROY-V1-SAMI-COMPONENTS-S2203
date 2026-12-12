import { newSpecPage } from '@stencil/core/testing';
import { Dropdown } from '../dropdown';

describe('sami-dropdown', () => {
  it('sin data solo dibuja el contenedor', async () => {
    const page = await newSpecPage({ components: [Dropdown], html: `<sami-dropdown></sami-dropdown>` });
    expect(page.root.querySelector('.sami-dropdown')).not.toBeNull();
    expect(page.root.querySelector('.sami-dropdown___content')).toBeNull();
    expect(page.root.querySelector('.sami-dropdown___border')).toBeNull();
  });

  it('con data (JSON) y border dibuja el contenido desplazado', async () => {
    const page = await newSpecPage({ components: [Dropdown], html: `<sami-dropdown border right="12px" data='[{"text":"Uno"}]'></sami-dropdown>` });
    expect(page.root.querySelector('.sami-dropdown___border')).not.toBeNull();
    const content = page.root.querySelector('.sami-dropdown___content') as HTMLElement;
    expect(content).not.toBeNull();
    expect(content.style.right).toBe('12px');
  });
});
