import { newSpecPage } from '@stencil/core/testing';
import { AlertDialog } from '../alert-dialog';

describe('sami-alert-dialog', () => {
  it('sin cancel-label es un aviso con «Aceptar»', async () => {
    const page = await newSpecPage({ components: [AlertDialog], html: `<sami-alert-dialog tone="success" heading="Listo"></sami-alert-dialog>` });
    expect(page.root.querySelector('.sami-adlg__confirm').getAttribute('label')).toBe('Aceptar');
    expect(page.root.querySelector('.sami-adlg__cancel')).toBeNull();
  });

  it('confirm-text deshabilita confirmar hasta escribir la palabra', async () => {
    const page = await newSpecPage({ components: [AlertDialog], html: `<sami-alert-dialog tone="danger" heading="¿Eliminar?" cancel-label="Cancelar" confirm-text="ELIMINAR"></sami-alert-dialog>` });
    const confirm = () => page.root.querySelector('.sami-adlg__confirm') as any;
    expect(confirm().hasAttribute('disabled')).toBe(true);
    const input = page.root.querySelector('input');
    input.value = 'ELIMINAR';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(confirm().hasAttribute('disabled')).toBe(false);
  });
});
