import { newSpecPage } from '@stencil/core/testing';
import { InfiniteScroll } from '../infinite-scroll';

describe('sami-infinite-scroll', () => {
  it('loadMore() emite samiInfinite una vez hasta que se llama a complete()', async () => {
    const page = await newSpecPage({ components: [InfiniteScroll], html: `<sami-infinite-scroll></sami-infinite-scroll>` });
    const spy = jest.fn();
    page.root.addEventListener('samiInfinite', spy);
    await page.root.loadMore();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(page.root.querySelector('.sami-infinite__loading')).not.toBeNull();
    await page.root.loadMore();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mock.calls[0][0].detail.complete();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-infinite__loading')).toBeNull();
    await page.root.loadMore();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('disabled no carga y muestra el texto final', async () => {
    const page = await newSpecPage({ components: [InfiniteScroll], html: `<sami-infinite-scroll disabled end-text="No hay más mensajes"></sami-infinite-scroll>` });
    const spy = jest.fn();
    page.root.addEventListener('samiInfinite', spy);
    await page.root.loadMore();
    expect(spy).not.toHaveBeenCalled();
    expect(page.root.querySelector('.sami-infinite__end').textContent).toBe('No hay más mensajes');
  });

  it('el botón «Cargar más» también pide la página siguiente', async () => {
    const page = await newSpecPage({ components: [InfiniteScroll], html: `<sami-infinite-scroll></sami-infinite-scroll>` });
    const spy = jest.fn();
    page.root.addEventListener('samiInfinite', spy);
    (page.root.querySelector('.sami-infinite__more') as HTMLElement).click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
