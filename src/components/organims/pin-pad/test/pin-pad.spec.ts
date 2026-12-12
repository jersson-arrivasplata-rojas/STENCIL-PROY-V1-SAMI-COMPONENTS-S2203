import { newSpecPage } from '@stencil/core/testing';
import { PinPad } from '../pin-pad';

const click = async (page: any, key: string) => {
  (page.root.querySelector(`[data-key="${key}"]`) as HTMLButtonElement).click();
  await page.waitForChanges();
};
const keys = (page: any) => Array.from(page.root.querySelectorAll('.sami-pin__key')).map((b: any) => b.getAttribute('data-key'));

describe('sami-pin-pad', () => {
  it('ordenado: 1-2-3 arriba, 0 abajo entre borrar y retroceso', async () => {
    const page = await newSpecPage({ components: [PinPad], html: `<sami-pin-pad></sami-pin-pad>` });
    expect(keys(page)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back']);
    expect(page.root.querySelectorAll('.sami-pin__dot').length).toBe(4);
    expect(page.root.querySelector('.sami-pin__reshuffle')).toBeNull();
    expect(page.root.querySelector('[role="group"]').getAttribute('aria-label')).toBe('Clave');
  });

  it('no escribe la clave en el DOM; samiInput solo da la cantidad; samiComplete al completar', async () => {
    const page = await newSpecPage({ components: [PinPad], html: `<sami-pin-pad length="4"></sami-pin-pad>` });
    const inputs: any[] = [];
    const done = jest.fn();
    page.root.addEventListener('samiInput', (e: any) => inputs.push(e.detail));
    page.root.addEventListener('samiComplete', (e: any) => done(e.detail));
    for (const k of ['7', '3', '0']) await click(page, k);
    expect(page.root.querySelectorAll('.sami-pin__dot.is-filled').length).toBe(3);
    expect(page.root.querySelector('.sami-pin__dots').textContent).toBe('');
    expect(inputs[2]).toEqual({ length: 3, complete: false });
    await click(page, '1');
    expect(done).toHaveBeenCalledWith({ value: '7301' });
    expect(await page.root.getValue()).toBe('7301');
    // Al completar no admite más dígitos
    await click(page, '9');
    expect(await page.root.getValue()).toBe('7301');
    await click(page, 'back');
    expect(await page.root.getValue()).toBe('730');
    await click(page, 'clear');
    expect(await page.root.getValue()).toBe('');
  });

  it('shuffle="press" cambia el orden tras cada dígito y mantiene los 10 números', async () => {
    const page = await newSpecPage({ components: [PinPad], html: `<sami-pin-pad shuffle="press" length="6"></sami-pin-pad>` });
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) {
      const order = keys(page).filter(k => /^\d$/.test(k));
      expect(order.slice().sort()).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
      seen.add(order.join(''));
      await click(page, order[0]);
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(page.root.querySelector('.sami-pin__hint')).not.toBeNull();
  });

  it('sin auto-submit muestra Confirmar; el error borra la clave y se anuncia', async () => {
    const page = await newSpecPage({ components: [PinPad], html: `<sami-pin-pad auto-submit="false" length="4"></sami-pin-pad>` });
    const done = jest.fn();
    page.root.addEventListener('samiComplete', done);
    for (const k of ['1', '2', '3', '4']) await click(page, k);
    expect(done).not.toHaveBeenCalled();
    expect(page.root.querySelector('.sami-pin__submit')).not.toBeNull();
    page.root.error = 'Clave incorrecta';
    await page.waitForChanges();
    expect(await page.root.getValue()).toBe('');
    expect(page.root.querySelector('.sami-pin__error').textContent).toBe('Clave incorrecta');
    expect(page.root.querySelector('.sami-pin').classList.contains('has-error')).toBe(true);
  });

  it('teclado físico y botón para ver la clave', async () => {
    const page = await newSpecPage({ components: [PinPad], html: `<sami-pin-pad revealable></sami-pin-pad>` });
    const group = page.root.querySelector('.sami-pin');
    for (const key of ['4', '2', 'Backspace', '5']) group.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await page.waitForChanges();
    expect(await page.root.getValue()).toBe('45');
    const reveal = page.root.querySelector('.sami-pin__reveal') as HTMLButtonElement;
    expect(reveal.getAttribute('aria-pressed')).toBe('false');
    reveal.click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-pin__dots').textContent).toBe('45');
  });
});
