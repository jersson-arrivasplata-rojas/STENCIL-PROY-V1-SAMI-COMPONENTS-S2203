import { newSpecPage } from '@stencil/core/testing';
import { TokenSwatches } from '../token-swatches';

describe('sami-token-swatches', () => {
  it('una muestra por token, con el valor claro y el oscuro', async () => {
    const page = await newSpecPage({
      components: [TokenSwatches],
      html: `<sami-token-swatches heading="Acento" tokens="--sami-accent, --sami-focus"></sami-token-swatches>`,
    });
    const items = page.body.querySelectorAll('.sami-token-swatches__item');
    expect(items.length).toBe(2);
    expect(items[0].querySelector('code').textContent).toBe('--sami-accent');
    expect(items[0].querySelectorAll('.sami-token-swatches__chips > span').length).toBe(2);
    expect(page.body.querySelector('.sami-token-swatches__heading').textContent).toBe('Acento');
    expect(page.body.querySelector('[data-theme="dark"][hidden]')).not.toBeNull();
    expect(items[0].textContent).toContain('Claro');
    expect(items[0].textContent).toContain('Oscuro');
  });

  it('themes="false": solo el tema actual', async () => {
    const page = await newSpecPage({ components: [TokenSwatches], html: `<sami-token-swatches themes="false" tokens='["--sami-bg"]'></sami-token-swatches>` });
    const item = page.body.querySelector('.sami-token-swatches__item');
    expect(item.querySelectorAll('.sami-token-swatches__chips > span').length).toBe(1);
    expect(item.textContent).not.toContain('Claro');
  });
});
