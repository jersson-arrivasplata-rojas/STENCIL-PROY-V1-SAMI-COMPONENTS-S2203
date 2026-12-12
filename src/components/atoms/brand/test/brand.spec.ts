import { newSpecPage } from '@stencil/core/testing';
import { Brand } from '../brand';

describe('sami-brand', () => {
  it('nombre, segunda línea, enlace e iniciales sin logotipo', async () => {
    const page = await newSpecPage({ components: [Brand], html: `<sami-brand name="Norte Labs" description="Plan Growth" href="#/" label="Norte Labs, inicio"></sami-brand>` });
    const a = page.root.querySelector('a.sami-brand');
    expect(a.getAttribute('href')).toBe('#/');
    expect(a.getAttribute('aria-label')).toBe('Norte Labs, inicio');
    expect(page.root.querySelector('.sami-brand__mark').textContent).toBe('NL');
    expect(page.root.querySelector('.sami-brand__desc').textContent).toBe('Plan Growth');
  });

  it('usa el logotipo del slot', async () => {
    const page = await newSpecPage({ components: [Brand], html: `<sami-brand name="SAMI"><svg slot="logo" id="lg"></svg></sami-brand>` });
    expect(page.root.querySelector('.sami-brand__logo #lg')).not.toBeNull();
    expect(page.root.querySelector('.sami-brand__mark')).toBeNull();
  });
});
