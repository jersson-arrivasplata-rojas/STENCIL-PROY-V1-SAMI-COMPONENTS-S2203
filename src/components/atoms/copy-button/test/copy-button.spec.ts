import { newSpecPage } from '@stencil/core/testing';
import { CopyButton } from '../copy-button';

describe('sami-copy-button', () => {
  it('copia el texto de otro campo y lo confirma', async () => {
    const page = await newSpecPage({
      components: [CopyButton],
      html: `<input id="key" value="sk_live_123"><sami-copy-button target="#key" label="Copiar clave"></sami-copy-button>`,
    });
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(page.win.navigator, 'clipboard', { value: { writeText }, configurable: true });
    Object.defineProperty(page.win, 'isSecureContext', { value: true, configurable: true });
    const spy = jest.fn();
    const host = page.body.querySelector('sami-copy-button');
    host.addEventListener('samiCopy', (e: CustomEvent) => spy(e.detail));
    host.querySelector('sami-button').dispatchEvent(new Event('click'));
    await new Promise(r => setTimeout(r, 0));
    await page.waitForChanges();
    expect(writeText).toHaveBeenCalledWith('sk_live_123');
    expect(spy).toHaveBeenCalledWith('sk_live_123');
    expect(host.classList.contains('is-copied')).toBe(true);
    expect(host.querySelector('[role="status"]').textContent).toBe('Copiado');
  });
});
