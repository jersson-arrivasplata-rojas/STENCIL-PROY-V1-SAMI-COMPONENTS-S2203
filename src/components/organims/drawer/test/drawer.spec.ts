import { newSpecPage } from '@stencil/core/testing';
import { Drawer } from '../drawer';

describe('sami-drawer', () => {
  it('renderiza un dialog con título enlazado', async () => {
    const page = await newSpecPage({ components: [Drawer], html: `<sami-drawer heading="Filtros" side="left" size="lg"><p>Contenido</p></sami-drawer>` });
    const dlg = page.root.querySelector('dialog');
    expect(dlg.classList.contains('sami-drawer--left')).toBe(true);
    expect(dlg.classList.contains('sami-drawer--lg')).toBe(true);
    expect(page.root.querySelector(`#${dlg.getAttribute('aria-labelledby')}`).textContent).toBe('Filtros');
  });

  it('marca el pie vacío cuando no hay slot footer', async () => {
    const page = await newSpecPage({ components: [Drawer], html: `<sami-drawer heading="X"></sami-drawer>` });
    expect(page.root.querySelector('.sami-drawer__foot').classList.contains('is-empty')).toBe(true);
    const withFoot = await newSpecPage({ components: [Drawer], html: `<sami-drawer heading="X"><div slot="footer">OK</div></sami-drawer>` });
    expect(withFoot.root.querySelector('.sami-drawer__foot').classList.contains('is-empty')).toBe(false);
  });

  it('se abre y se cierra (con o sin dialog nativo)', async () => {
    const page = await newSpecPage({ components: [Drawer], html: `<sami-drawer heading="X"></sami-drawer>` });
    const opened = jest.fn();
    const closed = jest.fn();
    page.root.addEventListener('samiOpen', opened);
    page.root.addEventListener('samiClose', closed);
    await (page.root as any).show();
    await page.waitForChanges();
    expect(opened).toHaveBeenCalled();
    expect(page.root.querySelector('dialog').hasAttribute('open')).toBe(true);
    await (page.root as any).close();
    await page.waitForChanges();
    expect(page.root.querySelector('dialog').hasAttribute('open')).toBe(false);
    expect(closed).toHaveBeenCalled();
  });
});
