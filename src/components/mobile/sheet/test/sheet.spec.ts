import { newSpecPage } from '@stencil/core/testing';
import { Sheet } from '../sheet';

describe('sami-sheet', () => {
  it('pinta título, cierre, asa con alturas y pie solo si hay slot footer', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet heading="Filtros"><p>Contenido</p><div slot="footer">Aplicar</div></sami-sheet>` });
    const dlg = page.root.querySelector('dialog');
    expect(dlg.getAttribute('aria-labelledby')).toBe(page.root.querySelector('.sami-sheet__title').id);
    expect(page.root.querySelector('.sami-sheet__title').textContent).toBe('Filtros');
    expect(page.root.querySelector('.sami-sheet__close').getAttribute('aria-label')).toBe('Cerrar');
    expect(page.root.querySelector('button.sami-sheet__handle').getAttribute('aria-label')).toBe('Cambiar altura de la hoja (ahora 50 %)');
    expect(page.root.querySelector('.sami-sheet__panel').classList.contains('has-foot')).toBe(true);
    expect(page.root.querySelector('.sami-sheet__foot').hasAttribute('hidden')).toBe(false);
  });

  it('sin título usa un nombre accesible; sin footer oculta el pie', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet><p>Hola</p></sami-sheet>` });
    expect(page.root.querySelector('dialog').getAttribute('aria-label')).toBe('Hoja');
    expect(page.root.querySelector('.sami-sheet__foot').hasAttribute('hidden')).toBe(true);
  });

  it('breakpoints="auto" no ofrece alturas: asa decorativa', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet breakpoints="auto"><p>Hola</p></sami-sheet>` });
    expect(page.root.querySelector('button.sami-sheet__handle')).toBeNull();
    expect(page.root.querySelector('.sami-sheet__handle.is-static').getAttribute('aria-hidden')).toBe('true');
  });

  it('el asa cambia de altura con clic y flechas y emite samiBreakpoint', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet breakpoints="[0.25, 0.5, 1]" initial-breakpoint="0.5"></sami-sheet>` });
    const spy = jest.fn();
    page.root.addEventListener('samiBreakpoint', spy);
    expect(await page.root.getBreakpoint()).toBe(0.5);
    const handle = page.root.querySelector('button.sami-sheet__handle') as HTMLElement;
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    await page.waitForChanges();
    expect(await page.root.getBreakpoint()).toBe(1);
    expect(page.root.querySelector('.sami-sheet__panel').classList.contains('is-full')).toBe(true);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await page.waitForChanges();
    expect(await page.root.getBreakpoint()).toBe(0.5);
    await page.root.setBreakpoint(0.3);
    await page.waitForChanges();
    expect(await page.root.getBreakpoint()).toBe(0.25);
    expect(spy.mock.calls.map(c => c[0].detail.value)).toEqual([1, 0.5, 0.25]);
  });

  it('present y dismiss abren y cierran con eventos', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet heading="Filtros"></sami-sheet>` });
    const opened = jest.fn();
    const closed = jest.fn();
    page.root.addEventListener('samiOpen', opened);
    page.root.addEventListener('samiClose', closed);
    await page.root.present();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(true);
    expect(opened).toHaveBeenCalledTimes(1);
    (page.root.querySelector('.sami-sheet__close') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('dismissible=false quita el botón de cierre', async () => {
    const page = await newSpecPage({ components: [Sheet], html: `<sami-sheet heading="Firmar" dismissible="false"></sami-sheet>` });
    expect(page.root.querySelector('.sami-sheet__close')).toBeNull();
  });
});
