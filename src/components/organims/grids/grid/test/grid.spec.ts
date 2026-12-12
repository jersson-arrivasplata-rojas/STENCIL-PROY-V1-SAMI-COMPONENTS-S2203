import { newSpecPage } from '@stencil/core/testing';
import { Grid } from '../grid';

describe('sami-grid', () => {
  it('por defecto es una rejilla de tarjetas centrada', async () => {
    const page = await newSpecPage({ components: [Grid], html: `<sami-grid></sami-grid>` });
    const grid = page.root.querySelector('.sami-grid');
    expect(grid.classList.contains('sami-grid___card')).toBe(true);
    expect(grid.classList.contains('sami-justify-items-center')).toBe(true);
  });

  it('type="slider" y padding', async () => {
    const page = await newSpecPage({ components: [Grid], html: `<sami-grid type="slider" padding="16px"></sami-grid>` });
    const grid = page.root.querySelector('.sami-grid') as HTMLElement;
    expect(grid.classList.contains('sami-grid___slider')).toBe(true);
    expect(grid.style.padding).toBe('16px');
  });
});
