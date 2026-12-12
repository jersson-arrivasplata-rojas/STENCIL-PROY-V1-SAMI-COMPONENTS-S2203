import { newSpecPage } from '@stencil/core/testing';
import { AppShell } from '../app-shell';
import { Topbar } from '../../topbar/topbar';
import { Button } from '../../../atoms/button/button';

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

  it('breakpoint: por debajo el rail es un panel; el botón de la barra lleva aria-expanded', async () => {
    const page = await newSpecPage({
      components: [AppShell, Topbar, Button],
      html: `<sami-app-shell breakpoint="1100"><aside slot="sidebar"><a href="#perfil">Perfil</a></aside><sami-topbar slot="topbar" menu-label="Menú" menu-placement="end" mobile-only></sami-topbar></sami-app-shell>`,
      autoApplyChanges: false,
    });
    (page.win as any).innerWidth = 1050;
    page.win.dispatchEvent(new Event('resize'));
    await page.waitForChanges();
    const shell = page.root.querySelector('.sami-shell');
    expect(shell.classList.contains('is-mobile')).toBe(true);
    const topbar = page.root.querySelector('sami-topbar');
    expect(topbar.hasAttribute('mobile-only')).toBe(true);
    const menu = topbar.querySelector('.sami-topbar__menu') as any;
    expect(menu.classList.contains('sami-topbar__menu--end')).toBe(true);
    expect(menu.label).toBe('Menú');
    expect(menu.iconOnly).toBe(false);
    const toggles = jest.fn();
    page.root.addEventListener('samiDrawerToggle', toggles);
    await page.root.toggleSidebar(true);
    await page.waitForChanges();
    expect(shell.classList.contains('is-open')).toBe(true);
    const btn = menu.querySelector('button');
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(page.root.querySelector(`#${btn.getAttribute('aria-controls')}`).classList.contains('sami-shell__rail')).toBe(true);
    // Elegir un enlace del panel lo cierra
    (page.root.querySelector('aside a') as HTMLElement).click();
    await page.waitForChanges();
    expect(shell.classList.contains('is-open')).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(toggles.mock.calls.map(c => c[0].detail.open)).toEqual([true, false]);
    (page.win as any).innerWidth = 1280;
    page.win.dispatchEvent(new Event('resize'));
    await page.waitForChanges();
    expect(shell.classList.contains('is-mobile')).toBe(false);
  });
});
