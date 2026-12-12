import { newSpecPage } from '@stencil/core/testing';
import { List } from '../list';

describe('sami-list', () => {
  it('por defecto es una lista no ordenada', async () => {
    const page = await newSpecPage({ components: [List], html: `<sami-list><li>a</li></sami-list>` });
    expect(page.root.querySelector('ul.sami-list')).not.toBeNull();
  });

  it('type="order" renderiza <ol>', async () => {
    const page = await newSpecPage({ components: [List], html: `<sami-list type="order"><li>a</li></sami-list>` });
    expect(page.root.querySelector('ol.sami-list')).not.toBeNull();
  });
});
