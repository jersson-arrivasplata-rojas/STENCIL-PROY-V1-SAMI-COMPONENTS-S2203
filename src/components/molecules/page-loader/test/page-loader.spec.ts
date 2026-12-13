import { newSpecPage } from '@stencil/core/testing';
import { PageLoader } from '../page-loader';

describe('sami-page-loader', () => {
  it('se ve al empezar, marca la página como ocupada y se quita al cargar', async () => {
    const page = await newSpecPage({ components: [PageLoader], html: `<sami-page-loader message="Preparando Norte Labs" timeout="30"></sami-page-loader>` });
    const host = page.body.querySelector('sami-page-loader');
    const done = jest.fn();
    host.addEventListener('samiLoaded', done);
    expect(host.hasAttribute('open')).toBe(true);
    expect(host.classList.contains('is-done')).toBe(false);
    expect(page.doc.documentElement.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('[role="status"]').textContent).toBe('Preparando Norte Labs');
    // Se quita al cargar la página o, como muy tarde, al pasar `timeout`
    // (se espera al evento, no un tiempo fijo: con todas las pruebas a la vez el equipo va más lento)
    if (!done.mock.calls.length) await new Promise(r => host.addEventListener('samiLoaded', r, { once: true }));
    await page.waitForChanges();
    expect(host.classList.contains('is-done')).toBe(true);
    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(page.doc.documentElement.hasAttribute('aria-busy')).toBe(false);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('contained: cubre su contenedor, no se apaga al cargar y marca ocupado solo al contenedor', async () => {
    const page = await newSpecPage({
      components: [PageLoader],
      html: `<section id="panel"><sami-page-loader contained message="Cargando facturas…" timeout="10"></sami-page-loader></section>`,
    });
    const host = page.body.querySelector('sami-page-loader') as any;
    const panel = page.body.querySelector('#panel');
    expect(host.classList.contains('is-contained')).toBe(true);
    expect(panel.getAttribute('aria-busy')).toBe('true');
    expect(page.doc.documentElement.hasAttribute('aria-busy')).toBe(false);
    // Ni la carga de la página ni `timeout` lo quitan
    await new Promise(r => setTimeout(r, 30));
    await page.waitForChanges();
    expect(host.classList.contains('is-done')).toBe(false);
    await host.hide();
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    expect(host.classList.contains('is-done')).toBe(true);
    expect(panel.hasAttribute('aria-busy')).toBe(false);
  });

  it('show() y hide() para cambios de ruta', async () => {
    const page = await newSpecPage({ components: [PageLoader], html: `<sami-page-loader variant="bar" open="false"></sami-page-loader>` });
    const host = page.body.querySelector('sami-page-loader') as any;
    expect(host.classList.contains('is-done')).toBe(true);
    await host.show();
    await page.waitForChanges();
    expect(host.classList.contains('is-done')).toBe(false);
    // En la barra el mensaje es solo para lectores de pantalla
    expect(host.querySelector('.sami-page-loader__msg').classList.contains('sami-visually-hidden')).toBe(true);
    await host.hide();
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    expect(host.classList.contains('is-done')).toBe(true);
  });
});
