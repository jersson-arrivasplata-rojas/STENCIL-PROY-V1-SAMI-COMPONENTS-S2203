import { newSpecPage } from '@stencil/core/testing';
import { SidebarDashboard } from '../sidebar-dashboard';

describe('sami-sidebar-dashboard', () => {
  const html = `<sami-sidebar-dashboard><div part="menu">M</div><div part="body">B</div><div part="footer">F</div></sami-sidebar-dashboard>`;

  it('asigna slots y clases según part', async () => {
    const page = await newSpecPage({ components: [SidebarDashboard], html });
    ['menu', 'body', 'footer'].forEach(part => {
      const el = page.root.querySelector(`[part="${part}"]`);
      expect(el.getAttribute('slot')).toBe(part);
      expect(el.classList.contains(`sami-sidebar-dashboard___${part}`)).toBe(true);
    });
  });

  it('se abre al cargar y show() lo alterna', async () => {
    const page = await newSpecPage({ components: [SidebarDashboard], html });
    await page.waitForChanges();
    const box = () => page.root.querySelector('.sami-sidebar-dashboard');
    expect(box().classList.contains('sami-sidebar-dashboard___active')).toBe(true);
    await (page.root as any).show();
    await page.waitForChanges();
    expect(box().classList.contains('sami-sidebar-dashboard___active')).toBe(false);
  });
});
