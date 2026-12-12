import { newSpecPage } from '@stencil/core/testing';
import { Modal } from '../modal';

describe('sami-modal', () => {
  it('tone="danger" usa alertdialog e icono de aviso', async () => {
    const page = await newSpecPage({ components: [Modal], html: `<sami-modal heading="¿Eliminar?" tone="danger"></sami-modal>` });
    const dlg = page.root.querySelector('dialog');
    expect(dlg.getAttribute('role')).toBe('alertdialog');
    expect(page.root.querySelector('.sami-modal__icon--danger')).not.toBeNull();
  });

  it('samiRequestClose puede impedir el cierre', async () => {
    const page = await newSpecPage({ components: [Modal], html: `<sami-modal heading="Borrador" open></sami-modal>` });
    const reasons: string[] = [];
    page.root.addEventListener('samiRequestClose', (e: CustomEvent) => {
      reasons.push(e.detail);
      e.preventDefault();
    });
    page.root.querySelector('.sami-modal__close').dispatchEvent(new Event('click'));
    await page.waitForChanges();
    expect(reasons).toEqual(['close-button']);
    expect(page.root.open).toBe(true);
  });

  it('hide-close quita el botón de cerrar', async () => {
    const page = await newSpecPage({ components: [Modal], html: `<sami-modal heading="Paso obligatorio" hide-close></sami-modal>` });
    expect(page.root.querySelector('.sami-modal__close')).toBeNull();
  });
});
