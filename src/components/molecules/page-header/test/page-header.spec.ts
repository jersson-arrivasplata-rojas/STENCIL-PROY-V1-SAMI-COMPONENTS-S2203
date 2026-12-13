import { newSpecPage } from '@stencil/core/testing';
import { PageHeader } from '../page-header';

describe('sami-page-header', () => {
  it('pinta un solo h1 con su id, antetítulo, descripción y acciones', async () => {
    const page = await newSpecPage({
      components: [PageHeader],
      html: `<sami-page-header heading="Facturas" heading-id="facturas-h" eyebrow="Facturación" eyebrow-icon="receipt" description="Emitidas por Norte Labs."><sami-button slot="actions">Nueva</sami-button></sami-page-header>`,
    });
    const h1s = page.root.querySelectorAll('h1');
    expect(h1s.length).toBe(1);
    expect(h1s[0].id).toBe('facturas-h');
    expect(h1s[0].textContent).toBe('Facturas');
    expect(page.root.querySelector('.sami-page-header__eyebrow').textContent).toBe('Facturación');
    expect(page.root.querySelector('.sami-page-header__eyebrow sami-icon').getAttribute('name')).toBe('receipt');
    expect(page.root.querySelector('.sami-page-header__desc').textContent).toBe('Emitidas por Norte Labs.');
    expect(page.root.querySelector('.sami-page-header__actions sami-button')).not.toBeNull();
  });

  it('sin antetítulo ni id no pinta nada de más', async () => {
    const page = await newSpecPage({ components: [PageHeader], html: `<sami-page-header heading="Inicio"></sami-page-header>` });
    expect(page.root.querySelector('.sami-page-header__eyebrow')).toBeNull();
    expect(page.root.querySelector('h1').hasAttribute('id')).toBe(false);
    expect(page.root.getAttribute('size')).toBe('lg');
  });

  it('las migas van en su slot, sobre el título', async () => {
    const page = await newSpecPage({
      components: [PageHeader],
      html: `<sami-page-header heading="Botón"><nav slot="breadcrumbs" class="migas">Componentes</nav><p>Texto con <code>código</code>.</p></sami-page-header>`,
    });
    expect(page.root.querySelector('.sami-page-header__crumbs .migas')).not.toBeNull();
    expect(page.root.querySelector('.sami-page-header__extra code').textContent).toBe('código');
  });
});
