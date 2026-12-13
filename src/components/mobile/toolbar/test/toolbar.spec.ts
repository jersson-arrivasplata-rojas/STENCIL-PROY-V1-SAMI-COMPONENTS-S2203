import { newSpecPage } from '@stencil/core/testing';
import { Toolbar } from '../toolbar';

describe('sami-toolbar', () => {
  it('pinta el título como h1 y el botón atrás con nombre accesible', async () => {
    const page = await newSpecPage({ components: [Toolbar], html: `<sami-toolbar heading="Pedido 0042" back><button slot="end" aria-label="Compartir">C</button></sami-toolbar>` });
    expect(page.root.querySelector('h1.sami-toolbar__title').textContent).toBe('Pedido 0042');
    expect(page.root.querySelector('.sami-toolbar__back').getAttribute('aria-label')).toBe('Volver');
    expect(page.root.querySelector('.sami-toolbar__end button').getAttribute('aria-label')).toBe('Compartir');
    expect(page.root.getAttribute('sticky')).not.toBeNull();
  });

  it('heading-level cambia el nivel; sin back no hay botón', async () => {
    const page = await newSpecPage({ components: [Toolbar], html: `<sami-toolbar heading="Ajustes" heading-level="2"></sami-toolbar>` });
    expect(page.root.querySelector('h2.sami-toolbar__title').textContent).toBe('Ajustes');
    expect(page.root.querySelector('.sami-toolbar__back')).toBeNull();
  });

  it('samiBack se puede cancelar; si no, vuelve en el historial', async () => {
    const page = await newSpecPage({ components: [Toolbar], html: `<sami-toolbar heading="Detalle" back back-label="Volver a la bandeja"></sami-toolbar>` });
    const btn = page.root.querySelector('.sami-toolbar__back') as HTMLElement;
    expect(btn.getAttribute('aria-label')).toBe('Volver a la bandeja');
    const back = jest.spyOn(page.win.history, 'back').mockImplementation(() => undefined);
    const stop = (ev: Event) => ev.preventDefault();
    page.root.addEventListener('samiBack', stop);
    btn.click();
    expect(back).not.toHaveBeenCalled();
    page.root.removeEventListener('samiBack', stop);
    btn.click();
    expect(back).toHaveBeenCalledTimes(1);
  });
});
