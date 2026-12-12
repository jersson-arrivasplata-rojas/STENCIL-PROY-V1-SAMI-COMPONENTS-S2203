import { closeDialog, isDialogOpen, openDialog, supportsDialog } from './dialog';

/** El DOM de pruebas no implementa showModal(): ejercita el modo alternativo para navegadores antiguos. */
describe('utils/dialog (modo alternativo)', () => {
  let dlg: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '<button id="origen">Abrir</button><dialog id="d"><button id="a">A</button><button id="b" disabled>B</button><button id="c">C</button></dialog>';
    dlg = document.getElementById('d');
  });

  it('detecta la falta de soporte nativo', () => {
    expect(supportsDialog(dlg)).toBe(false);
  });

  it('abre con fondo, rol y aria-modal, y cierra limpiando todo', () => {
    const onClose = jest.fn();
    dlg.addEventListener('close', onClose);
    openDialog(dlg);
    expect(isDialogOpen(dlg)).toBe(true);
    expect(dlg.getAttribute('role')).toBe('dialog');
    expect(dlg.getAttribute('aria-modal')).toBe('true');
    expect(dlg.classList.contains('sami-dialog-fallback')).toBe(true);
    expect(document.querySelector('.sami-dialog-backdrop')).not.toBeNull();
    closeDialog(dlg);
    expect(isDialogOpen(dlg)).toBe(false);
    expect(document.querySelector('.sami-dialog-backdrop')).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('Esc cierra el diálogo', () => {
    openDialog(dlg);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(isDialogOpen(dlg)).toBe(false);
  });

  it('Esc no cierra si se cancela el evento cancel', () => {
    dlg.addEventListener('cancel', e => e.preventDefault());
    openDialog(dlg);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(isDialogOpen(dlg)).toBe(true);
    closeDialog(dlg);
  });

  it('enfoca el primer control habilitado', () => {
    const a = jest.fn();
    const b = jest.fn();
    document.getElementById('a').focus = a;
    document.getElementById('b').focus = b;
    openDialog(dlg);
    expect(a).toHaveBeenCalled();
    expect(b).not.toHaveBeenCalled();
    closeDialog(dlg);
  });

  it('el clic en el fondo avisa al componente', () => {
    const onBackdrop = jest.fn();
    openDialog(dlg, onBackdrop);
    (document.querySelector('.sami-dialog-backdrop') as HTMLElement).click();
    expect(onBackdrop).toHaveBeenCalled();
    closeDialog(dlg);
  });
});
