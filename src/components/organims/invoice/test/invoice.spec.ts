import { newSpecPage } from '@stencil/core/testing';
import { Invoice } from '../invoice';

const issuer = { name: 'NORTE LABS S.A.C.', idType: 'RUC', id: '20999000123', address: 'Jr. Los Cedros 450, Lima' };
const customer = { name: 'CASA NORTE S.A.C.', idType: 'RUC', id: '20999000456' };
const items = [
  { code: 'P-01', description: 'Licencia anual', quantity: 2, price: 1180 },
  { code: 'P-02', description: 'Capacitación', quantity: 1, price: 708 },
];

async function make(format = 'a4', extra: Record<string, unknown> = {}) {
  const page = await newSpecPage({ components: [Invoice], html: `<sami-invoice document-title="Factura electrónica" number="F001-00000001"></sami-invoice>` });
  Object.assign(page.root, { issuer, customer, items, format, ...extra });
  await page.waitForChanges();
  return page;
}

describe('sami-invoice', () => {
  it('calcula base, impuesto y total con precios que incluyen el impuesto', async () => {
    const page = await make();
    const t = await page.root.getTotals();
    expect(t.total).toBe(3068);
    expect(t.taxable).toBeCloseTo(2600, 2);
    expect(t.tax).toBeCloseTo(468, 2);
    expect(t.words).toBe('TRES MIL SESENTA Y OCHO CON 00/100 SOLES');
  });

  it('calcula el impuesto encima con prices-include-tax=false y respeta los exonerados', async () => {
    const page = await make('a4', { pricesIncludeTax: false, items: [{ description: 'Servicio', quantity: 1, price: 100 }, { description: 'Libro', quantity: 1, price: 50, exempt: true }] });
    const t = await page.root.getTotals();
    expect(t.taxable).toBe(100);
    expect(t.exempt).toBe(50);
    expect(t.tax).toBe(18);
    expect(t.total).toBe(168);
  });

  it('A4: cabecera con número, partes, tabla de líneas e importe en letras', async () => {
    const page = await make();
    expect(page.root.querySelector('.sami-invoice--a4')).not.toBeNull();
    expect(page.root.querySelector('.sami-invoice__box-number').textContent).toContain('F001-00000001');
    expect(page.root.querySelectorAll('.sami-invoice__table tbody tr').length).toBe(2);
    expect(page.root.querySelector('.sami-invoice__words').textContent).toContain('TRES MIL SESENTA Y OCHO');
  });

  it('ticket y marca de agua de anulado', async () => {
    const page = await make('ticket', { status: 'void' });
    expect(page.root.querySelector('.sami-invoice--ticket')).not.toBeNull();
    expect(page.root.getAttribute('format')).toBe('ticket');
    expect(page.root.querySelector('.sami-invoice__watermark')).not.toBeNull();
  });

  it('muestra el QR solo si hay qr-value', async () => {
    const page = await make();
    expect(page.root.querySelector('sami-qr-code')).toBeNull();
    page.root.qrValue = '20999000123|01|F001|1|468.00|3068.00';
    await page.waitForChanges();
    expect(page.root.querySelector('sami-qr-code')).not.toBeNull();
  });
});
