import { newSpecPage } from '@stencil/core/testing';
import { BarcodeScanner } from '../barcode-scanner';

const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-barcode-scanner', () => {
  it('pinta la región, el estado y la entrada manual', async () => {
    const page = await newSpecPage({ components: [BarcodeScanner], html: `<sami-barcode-scanner label="Escanear guía"></sami-barcode-scanner>` });
    expect(page.root.querySelector('.sami-scan').getAttribute('aria-label')).toBe('Escanear guía');
    expect(page.root.querySelector('.sami-scan__status').getAttribute('role')).toBe('status');
    expect(page.root.querySelector('.sami-scan__status').textContent).toBe('Pulsa «Escanear» para usar la cámara.');
    const input = page.root.querySelector('.sami-scan__manual input');
    expect(labelFor(page.root.querySelector('.sami-scan__manual label'))).toBe(input.id);
  });

  it('sin BarcodeDetector ni cámara avisa y emite samiScanError', async () => {
    const page = await newSpecPage({ components: [BarcodeScanner], html: `<sami-barcode-scanner></sami-barcode-scanner>` });
    const spy = jest.fn();
    page.root.addEventListener('samiScanError', spy);
    await page.root.start();
    await page.waitForChanges();
    expect(spy.mock.calls[0][0].detail).toEqual({ reason: 'unsupported' });
    expect(page.root.querySelector('.sami-scan__status').textContent).toContain('no lee códigos');
  });

  it('el código escrito a mano se emite como samiScan', async () => {
    const page = await newSpecPage({ components: [BarcodeScanner], html: `<sami-barcode-scanner></sami-barcode-scanner>` });
    const spy = jest.fn();
    page.root.addEventListener('samiScan', spy);
    const input = page.root.querySelector('.sami-scan__manual input') as HTMLInputElement;
    input.value = ' 7750000123456 ';
    page.root.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
    await page.waitForChanges();
    expect(spy.mock.calls[0][0].detail).toEqual({ value: '7750000123456', format: 'manual', source: 'manual' });
    expect(page.root.querySelector('.sami-scan__status').textContent).toBe('Código leído: 7750000123456');
  });

  it('manual="false" quita la entrada manual', async () => {
    const page = await newSpecPage({ components: [BarcodeScanner], html: `<sami-barcode-scanner manual="false"></sami-barcode-scanner>` });
    expect(page.root.querySelector('.sami-scan__manual')).toBeNull();
  });
});
