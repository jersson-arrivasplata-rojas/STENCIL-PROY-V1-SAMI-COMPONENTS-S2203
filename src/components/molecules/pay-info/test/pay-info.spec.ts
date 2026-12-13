import { newSpecPage } from '@stencil/core/testing';
import { PayInfo } from '../pay-info';

const METHODS = JSON.stringify([
  { name: 'Yape', value: '+51 900 000 123', brands: ['Yape', 'Plin'], copyValue: '900000123' },
  { name: 'Transferencia · Banco Norte', value: '191-0000000-0-00', detail: 'Cuenta de ahorros en soles' },
  { name: 'Referencia', value: 'NL-2026', noCopy: true },
]);

describe('sami-pay-info', () => {
  it('cada medio con su dato y botón de copiar', async () => {
    const page = await newSpecPage({
      components: [PayInfo],
      html: `<sami-pay-info heading="Formas de pago" holder="A nombre de Norte Labs S.A.C." note="Envía la captura por WhatsApp." methods='${METHODS}'></sami-pay-info>`,
    });
    const sec = page.root.querySelector('section');
    const h = page.root.querySelector('.sami-pay__heading');
    expect(sec.getAttribute('aria-labelledby')).toBe(h.id);
    expect(page.root.querySelectorAll('.sami-pay__method').length).toBe(3);
    expect(Array.from(page.root.querySelectorAll('.sami-pay__brand')).map(b => b.textContent)).toEqual(['Yape', 'Plin']);
    const copies = page.root.querySelectorAll('sami-copy-button');
    expect(copies.length).toBe(2);
    expect(copies[0].getAttribute('text')).toBe('900000123');
    expect(copies[1].getAttribute('text')).toBe('191-0000000-0-00');
    expect(page.root.querySelector('.sami-pay__note').textContent).toBe('Envía la captura por WhatsApp.');
  });

  it('inline: sin título usa un nombre accesible genérico', async () => {
    const page = await newSpecPage({ components: [PayInfo], html: `<sami-pay-info layout="inline" methods='${METHODS}'></sami-pay-info>` });
    expect(page.root.querySelector('section').getAttribute('aria-label')).toBe('Datos de pago');
    expect(page.root.querySelector('.sami-pay--inline')).not.toBeNull();
  });
});
