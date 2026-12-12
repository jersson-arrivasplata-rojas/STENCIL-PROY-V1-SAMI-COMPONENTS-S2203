import { newSpecPage } from '@stencil/core/testing';
import { GuestPicker } from '../guest-picker';

describe('sami-guest-picker', () => {
  it('resume adultos y niños con singular y plural', async () => {
    const page = await newSpecPage({ components: [GuestPicker], html: `<sami-guest-picker value='{"adults":2,"children":1}'></sami-guest-picker>` });
    expect(await page.root.getSummary()).toBe('2 adultos · 1 niño');
  });

  it('los botones + y − respetan el mínimo y emiten el resumen', async () => {
    const page = await newSpecPage({ components: [GuestPicker], html: `<sami-guest-picker></sami-guest-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const rows = page.root.querySelectorAll('.sami-guests__row');
    const less = rows[0].querySelectorAll<HTMLButtonElement>('.sami-guests__btn')[0];
    expect(less.hasAttribute('disabled')).toBe(true); // 1 adulto como mínimo
    rows[1].querySelectorAll<HTMLButtonElement>('.sami-guests__btn')[1].click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.calls[0][0].value.children).toBe(1);
  });
});
