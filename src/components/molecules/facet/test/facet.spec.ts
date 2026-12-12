import { newSpecPage } from '@stencil/core/testing';
import { Facet } from '../facet';

const opts = Array.from({ length: 7 }, (_, i) => ({ value: `o${i}`, label: `Opción ${i}`, count: i }));

describe('sami-facet', () => {
  it('muestra `limit` opciones y «Ver N más»', async () => {
    const page = await newSpecPage({ components: [Facet], html: `<sami-facet heading="Tipo" limit="5"></sami-facet>` });
    page.root.options = opts;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('input').length).toBe(5);
    expect(page.root.textContent).toContain('Ver 2 más');
  });

  it('marcar emite la lista de valores y clear la vacía', async () => {
    const page = await newSpecPage({ components: [Facet], html: `<sami-facet heading="Tipo"></sami-facet>` });
    page.root.options = opts.slice(0, 3);
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const box = page.root.querySelectorAll('input')[1] as HTMLInputElement;
    box.checked = true;
    box.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(['o1']);
    await page.root.clear();
    expect(page.root.value).toEqual([]);
  });
});
