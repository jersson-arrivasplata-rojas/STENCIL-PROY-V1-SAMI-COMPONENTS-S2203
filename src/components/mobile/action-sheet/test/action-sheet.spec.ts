import { newSpecPage } from '@stencil/core/testing';
import { ActionSheet } from '../action-sheet';

const BUTTONS = JSON.stringify([
  { label: 'Compartir', value: 'share', icon: 'share' },
  { label: 'Eliminar', value: 'delete', role: 'destructive' },
  { label: 'Bloqueado', disabled: true },
]);

describe('sami-action-sheet', () => {
  it('pinta título, acciones y Cancelar aparte', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet heading="Pedido 0042" description="Norte Labs S.A.C." buttons='${BUTTONS}'></sami-action-sheet>` });
    const dlg = page.root.querySelector('dialog');
    expect(dlg.getAttribute('aria-labelledby')).toBe(page.root.querySelector('.sami-action-sheet__title').id);
    expect(page.root.querySelector('.sami-action-sheet__desc').textContent).toBe('Norte Labs S.A.C.');
    const groups = page.root.querySelectorAll('.sami-action-sheet__group');
    expect(groups.length).toBe(2);
    expect(groups[0].querySelectorAll('button').length).toBe(3);
    expect(groups[1].textContent).toBe('Cancelar');
    expect(groups[0].querySelector('.is-destructive').textContent).toBe('Eliminar');
    expect(groups[0].querySelectorAll('button')[2].hasAttribute('disabled')).toBe(true);
  });

  it('sin título usa un nombre accesible; cancel-label vacío quita Cancelar', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet cancel-label="" buttons='${BUTTONS}'></sami-action-sheet>` });
    expect(page.root.querySelector('dialog').getAttribute('aria-label')).toBe('Acciones');
    expect(page.root.querySelector('.sami-action-sheet__group.is-cancel')).toBeNull();
  });

  it('un botón con role cancel propio sustituye al de serie', async () => {
    const own = JSON.stringify([{ label: 'Archivar' }, { label: 'Volver', role: 'cancel' }]);
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet buttons='${own}'></sami-action-sheet>` });
    expect(page.root.querySelector('.sami-action-sheet__group.is-cancel').textContent).toBe('Volver');
    expect(page.root.querySelectorAll('.sami-action-sheet__group')[0].querySelectorAll('button').length).toBe(1);
  });

  it('al elegir emite samiSelect con valor, rol e índice y se cierra', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet open buttons='${BUTTONS}'></sami-action-sheet>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSelect', spy);
    (page.root.querySelectorAll('.sami-action-sheet__btn')[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy.mock.calls[0][0].detail).toEqual({ value: 'delete', role: 'destructive', index: 1 });
    expect(page.root.open).toBe(false);
  });

  it('Cancelar y las acciones desactivadas no emiten samiSelect', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet open buttons='${BUTTONS}'></sami-action-sheet>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSelect', spy);
    (page.root.querySelectorAll('.sami-action-sheet__btn')[2] as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.open).toBe(true);
    (page.root.querySelector('.is-cancel .sami-action-sheet__btn') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).not.toHaveBeenCalled();
    expect(page.root.open).toBe(false);
  });

  it('present() y dismiss() cambian open', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<sami-action-sheet buttons='${BUTTONS}'></sami-action-sheet>` });
    await page.root.present();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(true);
    await page.root.dismiss();
    await page.waitForChanges();
    expect(page.root.hasAttribute('open')).toBe(false);
  });
});
