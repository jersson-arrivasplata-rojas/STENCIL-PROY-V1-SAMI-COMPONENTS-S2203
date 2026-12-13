import { newSpecPage } from '@stencil/core/testing';
import { Loading } from '../loading';
import { loading } from '../../../../utils/loading';

describe('sami-loading', () => {
  it('pinta el mensaje como estado y el indicador oculto al lector', async () => {
    const page = await newSpecPage({ components: [Loading], html: `<sami-loading message="Enviando pedido…"></sami-loading>` });
    const dlg = page.root.querySelector('dialog');
    expect(dlg.getAttribute('aria-label')).toBe('Enviando pedido…');
    expect(dlg.getAttribute('aria-busy')).toBe('true');
    expect(page.root.querySelector('.sami-loading__msg').getAttribute('role')).toBe('status');
    expect(page.root.querySelector('.sami-loading__spin').getAttribute('aria-hidden')).toBe('true');
  });

  it('sin mensaje usa el texto de carga; Esc no la cierra', async () => {
    const page = await newSpecPage({ components: [Loading], html: `<sami-loading open></sami-loading>` });
    expect(page.root.querySelector('.sami-loading__msg').textContent).toBe('Cargando…');
    const cancel = new Event('cancel', { cancelable: true });
    page.root.querySelector('dialog').dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);
  });

  it('dismiss cierra y emite samiClose', async () => {
    const page = await newSpecPage({ components: [Loading], html: `<sami-loading open></sami-loading>` });
    const spy = jest.fn();
    page.root.addEventListener('samiClose', spy);
    await page.root.dismiss();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('loading() crea el elemento, cambia el mensaje y lo quita', async () => {
    const page = await newSpecPage({ components: [Loading], html: `<main></main>` });
    const ctl = loading('Subiendo fotos…');
    await page.waitForChanges();
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    const el = page.body.querySelector('sami-loading');
    expect(el).not.toBeNull();
    expect(el.querySelector('.sami-loading__msg').textContent).toBe('Subiendo fotos…');
    ctl.update('Casi listo…');
    await page.waitForChanges();
    expect(el.querySelector('.sami-loading__msg').textContent).toBe('Casi listo…');
    ctl.dismiss();
    await ctl.closed;
    await new Promise(r => setTimeout(r, 0));
    expect(page.body.querySelector('sami-loading')).toBeNull();
  });
});
