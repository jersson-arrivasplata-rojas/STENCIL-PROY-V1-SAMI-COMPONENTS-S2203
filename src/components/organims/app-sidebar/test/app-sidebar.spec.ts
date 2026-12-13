import { newSpecPage } from '@stencil/core/testing';
import { AppSidebar } from '../app-sidebar';
import { AppShell } from '../../app-shell/app-shell';
import { safeUrl, relFor } from '../../../../utils/sanitize';

const spaces = JSON.stringify([
  { value: 'a', label: 'Norte Labs', description: 'Plan Growth' },
  { value: 'b', label: 'Norte Retail', description: 'Plan Pro' },
]);

describe('sami-app-sidebar', () => {
  it('pinta cabecera, cuerpo, extra y pie con su nombre accesible', async () => {
    const page = await newSpecPage({
      components: [AppSidebar],
      html: `<sami-app-sidebar heading="SAMI" subheading="Norte Labs" footer-heading="Ayuda" footer-menu='[{"label":"Centro de ayuda","href":"#/ayuda"},{"label":"Malo","href":"javascript:alert(1)"}]'>
        <nav>Menú</nav><div slot="extra">Uso</div></sami-app-sidebar>`,
    });
    const aside = page.root.querySelector('aside');
    expect(aside.getAttribute('aria-label')).toBe('Barra lateral');
    expect(page.root.querySelector('.sami-app-sidebar__header').textContent).toContain('SAMI');
    expect(page.root.querySelector('.sami-app-sidebar__body').textContent).toContain('Menú');
    expect(page.root.querySelector('.sami-app-sidebar__extra.is-empty')).toBeNull();
    const items = page.root.querySelectorAll('.sami-app-sidebar__footer sami-menu-item');
    expect(items.length).toBe(2);
    expect(items[0].getAttribute('href')).toBe('#/ayuda');
    // Las URL peligrosas no llegan al enlace
    expect(items[1].getAttribute('href')).toBeNull();
  });

  it('pie con foto: footer-avatar-src pasa a sami-avatar (y bloquea URL peligrosas)', async () => {
    const page = await newSpecPage({
      components: [AppSidebar],
      html: `<sami-app-sidebar heading="SAMI" footer-heading="Ana Pérez" footer-avatar-src="img/ana.jpg"><nav>Menú</nav></sami-app-sidebar>`,
    });
    const avatar = page.root.querySelector('.sami-app-sidebar__footer sami-avatar');
    expect(avatar).not.toBeNull();
    expect(avatar.getAttribute('src')).toBe('img/ana.jpg');
    expect(avatar.getAttribute('name')).toBe('Ana Pérez');

    page.root.setAttribute('footer-avatar-src', 'javascript:alert(1)');
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-app-sidebar__footer sami-avatar').getAttribute('src')).toBeNull();
  });

  it('anchos por tamaño y en píxeles (con límites)', async () => {
    const page = await newSpecPage({ components: [AppSidebar], html: `<sami-app-sidebar width="lg"></sami-app-sidebar>` });
    expect(await page.root.getWidth()).toBe(312);
    page.root.width = 'sm';
    await page.waitForChanges();
    expect(await page.root.getWidth()).toBe(232);
    page.root.width = 999;
    await page.waitForChanges();
    expect(await page.root.getWidth()).toBe(440);
    await page.root.setWidth(250);
    await page.waitForChanges();
    expect(await page.root.getWidth()).toBe(250);
    expect(page.root.style.getPropertyValue('--sami-app-sidebar-width')).toBe('250px');
  });

  it('contrae: nav a iconos, tarjeta de uso compacta y evento', async () => {
    const page = await newSpecPage({
      components: [AppSidebar],
      html: `<sami-app-sidebar heading="SAMI"><sami-nav></sami-nav><sami-usage-card slot="extra"></sami-usage-card></sami-app-sidebar>`,
    });
    const spy = jest.fn();
    page.root.addEventListener('samiCollapse', spy);
    const btn = page.root.querySelector('.sami-app-sidebar__icon-btn') as HTMLElement;
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    btn.click();
    await page.waitForChanges();
    expect(page.root.collapsed).toBe(true);
    expect(page.root.querySelector('aside').classList.contains('is-collapsed')).toBe(true);
    expect((page.root.querySelector('sami-nav') as any).collapsed).toBe(true);
    expect((page.root.querySelector('sami-usage-card') as any).compact).toBe(true);
    expect(page.root.querySelector('.sami-app-sidebar__icon-btn').getAttribute('aria-label')).toBe('Expandir barra lateral');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(page.root.style.getPropertyValue('--sami-app-sidebar-width')).toBe('64px');
  });

  it('en modo panel (drawer) no se contrae ni muestra el botón', async () => {
    const page = await newSpecPage({ components: [AppSidebar], html: `<sami-app-sidebar collapsed drawer resizable></sami-app-sidebar>` });
    expect(page.root.querySelector('.sami-app-sidebar__icon-btn')).toBeNull();
    expect(page.root.querySelector('.sami-app-sidebar__resizer')).toBeNull();
    expect(page.root.querySelector('aside').classList.contains('is-collapsed')).toBe(false);
  });

  it('el asa de ancho responde al teclado', async () => {
    const page = await newSpecPage({ components: [AppSidebar], html: `<sami-app-sidebar resizable></sami-app-sidebar>` });
    const spy = jest.fn();
    page.root.addEventListener('samiResize', spy);
    const handle = page.root.querySelector('.sami-app-sidebar__resizer') as HTMLElement;
    expect(handle.getAttribute('role')).toBe('separator');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await page.waitForChanges();
    expect(await page.root.getWidth()).toBe(288);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    await page.waitForChanges();
    expect(await page.root.getWidth()).toBe(200);
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('selector de espacio: cambia el espacio y emite el evento', async () => {
    const page = await newSpecPage({ components: [AppSidebar], html: `<sami-app-sidebar workspace="a" workspaces='${spaces}'></sami-app-sidebar>` });
    expect(page.root.querySelector('.sami-app-sidebar__header').textContent).toContain('Norte Labs');
    const spy = jest.fn();
    page.root.addEventListener('samiWorkspaceChange', spy);
    const pop = page.root.querySelector('sami-popover');
    pop.dispatchEvent(new CustomEvent('samiSelect', { detail: { value: 'b', type: 'radio', checked: true }, bubbles: true }));
    await page.waitForChanges();
    expect(page.root.workspace).toBe('b');
    expect(spy.mock.calls[0][0].detail).toEqual({ value: 'b' });
    expect(page.root.querySelector('.sami-app-sidebar__header').textContent).toContain('Norte Retail');
  });

  it('dentro de sami-app-shell, el shell sigue su ancho y su estado', async () => {
    const page = await newSpecPage({
      components: [AppShell, AppSidebar],
      html: `<sami-app-shell><sami-app-sidebar slot="sidebar" width="xl" variant="light"><sami-nav></sami-nav></sami-app-sidebar><p>Hola</p></sami-app-shell>`,
    });
    const shell = page.root;
    expect(shell.style.getPropertyValue('--sami-rail-width')).toBe('352px');
    expect(shell.querySelector('.sami-shell__rail.has-sidebar.is-light')).not.toBeNull();
    const side = shell.querySelector('sami-app-sidebar') as any;
    await side.toggle(true);
    await page.waitForChanges();
    expect(shell.collapsed).toBe(true);
    expect(shell.querySelector('.sami-shell').classList.contains('is-collapsed')).toBe(true);
    await shell.toggleCollapsed(false);
    await page.waitForChanges();
    expect(side.collapsed).toBe(false);
  });
});

describe('sami-app-sidebar: colores', () => {
  const html = (v: string) => `<sami-app-sidebar variant="${v}"><sami-nav></sami-nav></sami-app-sidebar>`;

  it.each([
    ['dark', 'rail'],
    ['light', 'light'],
    ['muted', 'light'],
    ['tinted', 'light'],
    ['accent', 'rail'],
    ['inverse', 'rail'],
  ])('variant="%s" pinta su clase y pasa "%s" a sami-nav', async (variant, nav) => {
    const page = await newSpecPage({ components: [AppSidebar], html: html(variant) });
    expect(page.root.querySelector('aside').classList.contains(`sami-app-sidebar--${variant}`)).toBe(true);
    expect((page.root.querySelector('sami-nav') as any).variant).toBe(nav);
  });

  it('un valor desconocido usa la variante oscura', async () => {
    const page = await newSpecPage({ components: [AppSidebar], html: html('rosa') });
    expect(page.root.querySelector('aside').classList.contains('sami-app-sidebar--dark')).toBe(true);
  });

  it('el shell quita la textura del rail con otro color', async () => {
    const page = await newSpecPage({
      components: [AppShell, AppSidebar],
      html: `<sami-app-shell><sami-app-sidebar slot="sidebar" variant="muted"></sami-app-sidebar></sami-app-shell>`,
    });
    await page.waitForChanges();
    const rail = page.root.querySelector('.sami-shell__rail');
    expect(rail.classList.contains('is-light')).toBe(true);
    expect(rail.classList.contains('sami-texture-grain')).toBe(false);
  });
});

describe('safeUrl / relFor', () => {
  it('bloquea esquemas peligrosos y deja los seguros', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl(' JaVa\tScRiPt:alert(1)')).toBeUndefined();
    expect(safeUrl('vbscript:msgbox')).toBeUndefined();
    expect(safeUrl('data:text/html,<b>x</b>')).toBeUndefined();
    expect(safeUrl('data:image/png;base64,AAA')).toBeUndefined();
    expect(safeUrl('data:image/png;base64,AAA', { images: true })).toBe('data:image/png;base64,AAA');
    expect(safeUrl('#/ayuda')).toBe('#/ayuda');
    expect(safeUrl('demo/components.html')).toBe('demo/components.html');
    expect(safeUrl('https://example.com')).toBe('https://example.com');
    expect(safeUrl('mailto:hola@example.com')).toBe('mailto:hola@example.com');
    expect(safeUrl('')).toBeUndefined();
  });

  it('añade noopener noreferrer a _blank', () => {
    expect(relFor('_blank')).toBe('noopener noreferrer');
    expect(relFor('_blank', 'external')).toBe('external noopener noreferrer');
    expect(relFor(undefined, 'me')).toBe('me');
  });
});
