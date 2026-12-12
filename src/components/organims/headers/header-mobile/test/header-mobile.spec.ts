import { newSpecPage } from '@stencil/core/testing';
import { HeaderMobile } from '../header-mobile';

describe('sami-header-mobile', () => {
  it('es fijo por defecto y acepta otra posición', async () => {
    let page = await newSpecPage({ components: [HeaderMobile], html: `<sami-header-mobile>Menú</sami-header-mobile>` });
    expect(page.root.querySelector('.sami-header-mobile').classList.contains('sami-position-fixed')).toBe(true);
    page = await newSpecPage({ components: [HeaderMobile], html: `<sami-header-mobile position="sticky"></sami-header-mobile>` });
    expect(page.root.querySelector('.sami-header-mobile').classList.contains('sami-position-sticky')).toBe(true);
  });
});
