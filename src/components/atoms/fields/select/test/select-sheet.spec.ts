import { newSpecPage } from '@stencil/core/testing';
import { Select } from '../select';
import { ActionSheet } from '../../../../mobile/action-sheet/action-sheet';

const OPTS = JSON.stringify([
  { value: 'pe', label: 'Perú' },
  { value: 'cl', label: 'Chile' },
  { value: 'co', label: 'Colombia', disabled: true },
]);

const tick = () => new Promise(r => setTimeout(r, 0));

describe('sami-select interface="action-sheet"', () => {
  it('abre una hoja de acciones con la elegida marcada y guarda la nueva', async () => {
    const page = await newSpecPage({ components: [Select, ActionSheet], html: `<sami-select label="País" value="pe" interface="action-sheet" options='${OPTS}'></sami-select>` });
    const trigger = page.root.querySelector('.sami-select__trigger') as HTMLElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    const spy = jest.fn();
    page.root.addEventListener('samiChange', spy);
    trigger.click();
    await page.waitForChanges();
    await tick();
    await page.waitForChanges();
    const sheet = page.body.querySelector('sami-action-sheet');
    expect(sheet).not.toBeNull();
    expect(sheet.querySelector('.sami-action-sheet__title').textContent).toBe('País');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    // La lista propia no se abre
    expect(page.root.querySelector('[role="listbox"]').getAttribute('data-open')).toBe('false');
    const btns = sheet.querySelectorAll('.sami-action-sheet__group:not(.is-cancel) .sami-action-sheet__btn');
    expect(btns.length).toBe(3);
    expect(btns[2].hasAttribute('disabled')).toBe(true);
    (btns[1] as HTMLElement).click();
    await page.waitForChanges();
    sheet.querySelector('dialog').dispatchEvent(new Event('close'));
    await tick();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toBe('cl');
    expect(trigger.textContent).toBe('Chile');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('el placeholder no sale como opción de la hoja y el índice sigue cuadrando', async () => {
    const page = await newSpecPage({ components: [Select, ActionSheet], html: `<sami-select label="País" placeholder="Elige un país" interface="action-sheet" options='${OPTS}'></sami-select>` });
    (page.root.querySelector('.sami-select__trigger') as HTMLElement).click();
    await page.waitForChanges();
    await tick();
    await page.waitForChanges();
    const sheet = page.body.querySelector('sami-action-sheet');
    const btns = sheet.querySelectorAll('.sami-action-sheet__group:not(.is-cancel) .sami-action-sheet__btn');
    expect(Array.from(btns).map(b => b.textContent)).toEqual(['Perú', 'Chile', 'Colombia']);
    (btns[0] as HTMLElement).click();
    await page.waitForChanges();
    sheet.querySelector('dialog').dispatchEvent(new Event('close'));
    await tick();
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('pe');
  });
});
