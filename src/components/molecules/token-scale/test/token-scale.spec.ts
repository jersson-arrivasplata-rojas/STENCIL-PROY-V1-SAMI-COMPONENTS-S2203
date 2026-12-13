import { newSpecPage } from '@stencil/core/testing';
import { TokenScale } from '../token-scale';

describe('sami-token-scale', () => {
  it('sin tokens dibuja la escala de SAMI del tipo pedido', async () => {
    const page = await newSpecPage({ components: [TokenScale], html: `<sami-token-scale kind="text" sample="Norte Labs"></sami-token-scale>` });
    const rows = page.body.querySelectorAll('.sami-token-scale__row');
    expect(rows.length).toBe(8);
    expect(rows[0].querySelector('code').textContent).toContain('--sami-text-xs');
    const sample = rows[0].querySelector('.sami-token-scale__sample') as HTMLElement;
    expect(sample.textContent).toBe('Norte Labs');
    expect(sample.style.fontSize).toBe('var(--sami-text-xs)');
  });

  it('radios y sombras como casillas; tokens propios', async () => {
    const page = await newSpecPage({ components: [TokenScale], html: `<sami-token-scale kind="radius" tokens="--mi-radio-1, --mi-radio-2"></sami-token-scale>` });
    const tiles = page.body.querySelectorAll('.sami-token-scale__tile');
    expect(tiles.length).toBe(2);
    expect((tiles[1] as HTMLElement).style.borderRadius).toBe('var(--mi-radio-2)');
    expect(tiles[0].textContent).toBe('mi-radio-1');
  });
});
