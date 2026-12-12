import { newSpecPage } from '@stencil/core/testing';
import { AccountButton } from '../account-button';

describe('sami-account-button', () => {
  it('botón con nombre accesible, avatar y textos', async () => {
    const page = await newSpecPage({ components: [AccountButton], html: `<sami-account-button name="Ana Torres" description="Directora de Finanzas" status="online"></sami-account-button>` });
    const b = page.root.querySelector('button');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('aria-label')).toBe('Cuenta de Ana Torres');
    expect(page.root.querySelector('sami-avatar').getAttribute('name')).toBe('Ana Torres');
    expect(page.root.querySelector('.sami-account__desc').textContent).toBe('Directora de Finanzas');
  });
});
