import { newSpecPage } from '@stencil/core/testing';
import { AppShell } from '../app-shell';

const html = `<sami-app-shell>
  <aside slot="sidebar" class="sami-sidebar">
    <div class="sami-sidebar__header"><button type="button" data-shell-collapse><sami-icon name="panel-left-close"></sami-icon></button></div>
    <div class="sami-sidebar__body"><sami-nav></sami-nav></div>
  </aside>
  <p>Contenido</p>
</sami-app-shell>`;

describe('sami-app-shell', () => {
  it('pinta el rail, el salto al contenido y el contenido', async () => {
    const page = await newSpecPage({ components: [AppShell], html });
    expect(page.root.querySelector('.sami-shell__skip')).not.toBeNull();
    expect(page.root.querySelector('.sami-shell__rail.has-sidebar')).not.toBeNull();
    expect(page.root.querySelector('main').textContent).toContain('Contenido');
  });

  it('el botón data-shell-collapse contrae el rail y la barra lateral', async () => {
    const page = await newSpecPage({ components: [AppShell], html });
    const spy = jest.fn();
    page.root.addEventListener('samiCollapse', spy);
    (page.root.querySelector('[data-shell-collapse]') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.collapsed).toBe(true);
    expect(page.root.querySelector('.sami-shell').classList.contains('is-collapsed')).toBe(true);
    expect(page.root.querySelector('.sami-sidebar').classList.contains('is-collapsed')).toBe(true);
    expect((page.root.querySelector('sami-nav') as any).collapsed).toBe(true);
    const btn = page.root.querySelector('[data-shell-collapse]');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.getAttribute('aria-label')).toBe('Expandir barra lateral');
    expect(spy).toHaveBeenCalled();
    await page.root.toggleCollapsed(false);
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-sidebar').classList.contains('is-collapsed')).toBe(false);
  });
});
