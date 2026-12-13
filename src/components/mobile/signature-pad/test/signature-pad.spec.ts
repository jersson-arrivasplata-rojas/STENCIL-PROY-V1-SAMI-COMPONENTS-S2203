import { newSpecPage } from '@stencil/core/testing';
import { SignaturePad } from '../signature-pad';

const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-signature-pad', () => {
  beforeEach(() => {
    (window as any).requestAnimationFrame = (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0);
  });

  it('pinta la zona como imagen con nombre, vacía al empezar', async () => {
    const page = await newSpecPage({ components: [SignaturePad], html: `<sami-signature-pad label="Firma del cliente" required name="firma"></sami-signature-pad>` });
    const canvas = page.root.querySelector('canvas');
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.getAttribute('aria-labelledby')).toBe(page.root.querySelector('.sami-field__label').id);
    expect(page.root.querySelector('[role="status"]').textContent).toBe('Sin firma');
    expect(page.root.querySelector('.sami-sign__placeholder')).not.toBeNull();
    expect(await page.root.isEmpty()).toBe(true);
    expect(await page.root.toDataUrl()).toBe('');
    expect(page.root.querySelector('input[type="hidden"]').hasAttribute('required')).toBe(true);
  });

  it('se puede firmar escribiendo el nombre; deshacer y borrar lo quitan', async () => {
    const page = await newSpecPage({ components: [SignaturePad], html: `<sami-signature-pad></sami-signature-pad>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', spy);
    const tools = page.root.querySelectorAll('.sami-sign__tools sami-button');
    expect(tools[0].hasAttribute('disabled')).toBe(true);
    (tools[2] as HTMLElement).click();
    await page.waitForChanges();
    const input = page.root.querySelector('.sami-sign__typed input') as HTMLInputElement;
    expect(labelFor(page.root.querySelector('.sami-sign__typed label'))).toBe(input.id);
    input.value = 'Ana Díaz';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(await page.root.isEmpty()).toBe(false);
    expect(spy.mock.calls[spy.mock.calls.length - 1][0].detail).toEqual({ empty: false });
    expect(page.root.querySelector('[role="status"]').textContent).toBe('Firmado');
    expect(await page.root.toSvg()).toContain('>Ana Díaz</text>');
    await page.root.undo();
    await page.waitForChanges();
    expect(await page.root.isEmpty()).toBe(true);
    expect(spy.mock.calls[spy.mock.calls.length - 1][0].detail).toEqual({ empty: true });
  });

  it('el nombre escrito se escapa en el SVG', async () => {
    const page = await newSpecPage({ components: [SignaturePad], html: `<sami-signature-pad></sami-signature-pad>` });
    (page.root.querySelectorAll('.sami-sign__tools sami-button')[2] as HTMLElement).click();
    await page.waitForChanges();
    const input = page.root.querySelector('.sami-sign__typed input') as HTMLInputElement;
    input.value = '<b>&"x';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    const svg = await page.root.toSvg();
    expect(svg).toContain('&lt;b>&amp;&quot;x');
    expect(svg).not.toContain('<b>');
  });

  it('con required, checkValidity() falla sin firma y muestra el error (para sami-form)', async () => {
    const page = await newSpecPage({ components: [SignaturePad], html: `<sami-signature-pad label="Firma" required name="firma"></sami-signature-pad>` });
    expect(await page.root.checkValidity()).toBe(false);
    await page.waitForChanges();
    const err = page.root.querySelector('.sami-field__error');
    expect(err.textContent).toBe('Firma para continuar.');
    expect(page.root.querySelector('canvas').getAttribute('aria-describedby')).toBe(err.id);
    expect(page.root.querySelector('.sami-field--invalid')).not.toBeNull();
    // Al firmar (proactivo) el error se va
    (page.root.querySelectorAll('.sami-sign__tools sami-button')[2] as HTMLElement).click();
    await page.waitForChanges();
    const input = page.root.querySelector('.sami-sign__typed input') as HTMLInputElement;
    input.value = 'Ana Díaz';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error')).toBeNull();
    expect(await page.root.checkValidity()).toBe(true);
    await page.root.resetValidation();
  });
});
