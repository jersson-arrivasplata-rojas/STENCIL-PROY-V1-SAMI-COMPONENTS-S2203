import { newSpecPage } from '@stencil/core/testing';
import { Pagination } from '../pagination';

describe('sami-pagination', () => {
  it('muestra el rango y marca la página actual', async () => {
    const page = await newSpecPage({ components: [Pagination], html: `<html lang="es"><body><sami-pagination total="12" page-size="6"></sami-pagination></body></html>` });
    expect(page.root.querySelector('.sami-pagination__range').textContent).toContain('1–6');
    expect(page.root.querySelector('[aria-current="page"]').textContent).toBe('1');
  });

  it('emite samiPageChange al avanzar y no pasa del final', async () => {
    const page = await newSpecPage({ components: [Pagination], html: `<sami-pagination total="12" page-size="6"></sami-pagination>` });
    const spy = jest.fn();
    page.root.addEventListener('samiPageChange', (e: CustomEvent) => spy(e.detail));
    const buttons = page.root.querySelectorAll('button');
    const next = buttons[buttons.length - 1] as HTMLButtonElement;
    next.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(2);
    expect(page.root.querySelectorAll('button')[buttons.length - 1].hasAttribute('disabled')).toBe(true);
  });

  it('abrevia con elipsis cuando hay muchas páginas', async () => {
    const page = await newSpecPage({ components: [Pagination], html: `<sami-pagination total="200" page-size="10" page="10"></sami-pagination>` });
    expect(page.root.querySelectorAll('.sami-pagination__gap').length).toBe(2);
  });

  it('sin páginas extra no dibuja controles', async () => {
    const page = await newSpecPage({ components: [Pagination], html: `<sami-pagination total="3" page-size="10"></sami-pagination>` });
    expect(page.root.querySelector('.sami-pagination__list')).toBeNull();
  });
});
