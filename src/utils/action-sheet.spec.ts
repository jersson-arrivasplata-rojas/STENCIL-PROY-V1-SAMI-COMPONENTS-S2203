import { newSpecPage } from '@stencil/core/testing';
import { ActionSheet } from '../components/mobile/action-sheet/action-sheet';
import { actionSheet } from './action-sheet';

describe('utils/action-sheet', () => {
  it('crea la hoja, resuelve con lo elegido y la quita', async () => {
    const page = await newSpecPage({ components: [ActionSheet], html: `<main></main>` });
    const pending = actionSheet({ heading: 'Factura F001-120', buttons: [{ label: 'Descargar PDF', value: 'pdf' }, { label: 'Anular', value: 'void', role: 'destructive' }] });
    await page.waitForChanges();
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    const el = page.body.querySelector('sami-action-sheet') as HTMLSamiActionSheetElement;
    expect(el).not.toBeNull();
    expect(el.querySelector('.sami-action-sheet__title').textContent).toBe('Factura F001-120');
    (el.querySelectorAll('.sami-action-sheet__btn')[0] as HTMLElement).click();
    await page.waitForChanges();
    // El cierre nativo del <dialog> dispara «close»
    el.querySelector('dialog').dispatchEvent(new Event('close'));
    await expect(pending).resolves.toEqual({ value: 'pdf', role: 'selected', index: 0 });
    await new Promise(r => setTimeout(r, 0));
    expect(page.body.querySelector('sami-action-sheet')).toBeNull();
  });
});
