import { newSpecPage } from '@stencil/core/testing';
import { PromoCode } from '../promo-code';

describe('sami-promo-code', () => {
  it('valida y aplica el código', async () => {
    const page = await newSpecPage({ components: [PromoCode], html: `<sami-promo-code></sami-promo-code>` });
    page.root.validate = (code: string) => ({ ok: code === 'NORTE10', message: '10 % menos' });
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiApply', (e: CustomEvent) => spy(e.detail));
    const input = page.root.querySelector('input') as HTMLInputElement;
    input.value = 'norte10';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    const form = page.root.querySelector('form');
    if (form) form.dispatchEvent(new Event('submit'));
    else (page.root.querySelector('.sami-promo__row button, .sami-promo__row sami-button') as HTMLElement).click();
    await page.waitForChanges();
    await page.waitForChanges();
    expect(page.root.status).toBe('applied');
    expect(page.root.querySelector('.sami-promo__applied')).not.toBeNull();
  });

  it('muestra el error de un código inválido', async () => {
    const page = await newSpecPage({ components: [PromoCode], html: `<sami-promo-code status="error" message="No existe"></sami-promo-code>` });
    expect(page.root.querySelector('.sami-field__error').textContent).toContain('No existe');
  });
});
