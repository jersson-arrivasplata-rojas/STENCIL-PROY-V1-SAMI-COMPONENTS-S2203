import { newSpecPage } from '@stencil/core/testing';
import { Loader } from '../loader';

describe('sami-loader', () => {
  it('empieza oculto y show()/close() lo alternan', async () => {
    const page = await newSpecPage({ components: [Loader], html: `<sami-loader type="page"></sami-loader>` });
    const box = () => page.root.querySelector('.sami-loader');
    expect(box().classList.contains('sami-loader___active')).toBe(false);
    expect(box().classList.contains('sami-loader___page')).toBe(true);

    await page.root.show();
    await page.waitForChanges();
    expect(box().classList.contains('sami-loader___active')).toBe(true);

    await page.root.close();
    await page.waitForChanges();
    expect(box().classList.contains('sami-loader___active')).toBe(false);
  });
});
