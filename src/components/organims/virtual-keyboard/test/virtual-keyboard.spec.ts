import { newSpecPage } from '@stencil/core/testing';
import { VirtualKeyboard } from '../virtual-keyboard';

const click = async (page: any, key: string, root: any = page.root) => {
  (root.querySelector(`[data-key="${key}"]`) as HTMLButtonElement).click();
  await page.waitForChanges();
};

describe('sami-virtual-keyboard', () => {
  it('texto: QWERTY con ñ, mayúscula de una pulsación y bloqueo', async () => {
    const page = await newSpecPage({ components: [VirtualKeyboard], html: `<sami-virtual-keyboard></sami-virtual-keyboard>` });
    const first = Array.from(page.root.querySelectorAll('.sami-vk__row')[0].querySelectorAll('[data-key]')).map((b: any) => b.getAttribute('data-key'));
    expect(first.join('')).toBe('qwertyuiop');
    expect(page.root.querySelector('[data-key="ñ"]')).not.toBeNull();
    await click(page, 'shift');
    await click(page, 'h');
    await click(page, 'o');
    await click(page, 'l');
    await click(page, 'a');
    expect(page.root.value).toBe('Hola');
    await click(page, 'shift');
    await click(page, 'shift');
    expect(page.root.querySelector('[data-key="shift"]').getAttribute('aria-pressed')).toBe('true');
    await click(page, 'ñ');
    await click(page, 'u');
    expect(page.root.value).toBe('HolaÑU');
    await click(page, 'Backspace');
    expect(page.root.value).toBe('HolaÑ');
  });

  it('página de números y símbolos', async () => {
    const page = await newSpecPage({ components: [VirtualKeyboard], html: `<sami-virtual-keyboard></sami-virtual-keyboard>` });
    await click(page, 'mode');
    expect(page.root.querySelector('[data-key="@"]')).not.toBeNull();
    expect(page.root.querySelector('[data-key="shift"]')).toBeNull();
    await click(page, '@');
    await click(page, '7');
    expect(page.root.value).toBe('@7');
    await click(page, 'mode');
    expect(page.root.querySelector('[data-key="q"]')).not.toBeNull();
  });

  it('numérico: 1-2-3 arriba, decimal opcional, Intro', async () => {
    const page = await newSpecPage({ components: [VirtualKeyboard], html: `<sami-virtual-keyboard layout="numeric" decimal maxlength="4"></sami-virtual-keyboard>` });
    const ks = Array.from(page.root.querySelectorAll('.sami-vk__grid [data-key]')).map((b: any) => b.getAttribute('data-key'));
    expect(ks.slice(0, 3)).toEqual(['1', '2', '3']);
    expect(ks).toContain(',');
    const enter = jest.fn();
    page.root.addEventListener('samiEnter', (e: any) => enter(e.detail));
    for (const k of ['1', ',', '5', '0', '9']) await click(page, k);
    expect(page.root.value).toBe('1,50');
    await click(page, 'Enter');
    expect(enter).toHaveBeenCalledWith({ value: '1,50' });
  });

  it('escribe en el campo target donde está el cursor y lanza input', async () => {
    const page = await newSpecPage({
      components: [VirtualKeyboard],
      html: `<input id="campo" value="ac" /><sami-virtual-keyboard target="campo"></sami-virtual-keyboard>`,
    });
    const vk = page.body.querySelector('sami-virtual-keyboard');
    const input = page.body.querySelector('#campo') as HTMLInputElement;
    const onInput = jest.fn();
    input.addEventListener('input', onInput);
    // mock-doc no tiene selección: el cursor va tras la «a»
    (input as any).selectionStart = 1;
    (input as any).selectionEnd = 1;
    await click(page, 'b', vk);
    expect(input.value).toBe('abc');
    expect(onInput).toHaveBeenCalled();
    expect(vk.querySelector('.sami-vk__value')).toBeNull();
    expect(await (vk as any).getValue()).toBe('abc');
  });

  it('shuffle="press" mezcla las letras y conserva todas', async () => {
    const page = await newSpecPage({ components: [VirtualKeyboard], html: `<sami-virtual-keyboard shuffle="press" masked></sami-virtual-keyboard>` });
    const letters = () => Array.from(page.root.querySelectorAll('.sami-vk__key--char')).map((b: any) => b.getAttribute('data-key')).filter(k => /[a-zñ]/.test(k));
    const before = letters();
    expect(before.slice().sort().join('')).toBe('abcdefghijklmnopqrstuvwxyzñ'.split('').sort().join(''));
    await click(page, before[0]);
    await click(page, letters()[0]);
    expect(page.root.querySelector('.sami-vk__value').textContent).toBe('••');
    expect(page.root.querySelector('.sami-vk__hint')).not.toBeNull();
  });
});
