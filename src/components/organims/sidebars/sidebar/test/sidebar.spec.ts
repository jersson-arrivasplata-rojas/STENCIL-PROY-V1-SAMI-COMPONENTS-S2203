import { newSpecPage } from '@stencil/core/testing';
import { Sidebar } from '../sidebar';

describe('sami-sidebar', () => {
  const html = `<sami-sidebar><div part="menu">M</div><div part="header">H</div><div part="body">B</div><div part="footer">F</div></sami-sidebar>`;

  it('asigna slots y clases según part', async () => {
    const page = await newSpecPage({ components: [Sidebar], html });
    ['menu', 'header', 'body', 'footer'].forEach(part => {
      const el = page.root.querySelector(`[part="${part}"]`);
      expect(el.getAttribute('slot')).toBe(part);
      expect(el.classList.contains(`sami-sidebar___${part}`)).toBe(true);
    });
  });

  it('se abre al cargar y show() lo alterna', async () => {
    const page = await newSpecPage({ components: [Sidebar], html });
    await page.waitForChanges();
    const box = () => page.root.querySelector('.sami-sidebar');
    expect(box().classList.contains('sami-sidebar___active')).toBe(true);
    await (page.root as any).show();
    await page.waitForChanges();
    expect(box().classList.contains('sami-sidebar___active')).toBe(false);
  });
});
