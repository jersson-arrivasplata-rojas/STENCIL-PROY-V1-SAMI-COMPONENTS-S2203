import { newSpecPage } from '@stencil/core/testing';
import { FileConverter } from '../file-converter';

const file = (name: string, type: string, size = 12) => ({ name, type, size, lastModified: 1 }) as unknown as File;

describe('sami-file-converter', () => {
  it('pinta la zona con los formatos', async () => {
    const page = await newSpecPage({ components: [FileConverter], html: `<sami-file-converter heading="Convertir"></sami-file-converter>` });
    expect(page.root.querySelector('.sami-fc__zone')).not.toBeNull();
    expect(page.root.querySelectorAll('.sami-fc__formats li').length).toBeGreaterThan(5);
  });

  it('agrega archivos admitidos y rechaza los desconocidos', async () => {
    const page = await newSpecPage({ components: [FileConverter], html: `<sami-file-converter target="xlsx"></sami-file-converter>` });
    await page.root.addFiles([file('ventas.csv', 'text/csv'), file('app.exe', 'application/octet-stream')]);
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-fc__item').length).toBe(1);
    expect(page.root.querySelector('.sami-fc__rejected').textContent).toContain('app.exe');
    const sel = page.root.querySelector('.sami-fc__item sami-select');
    expect(sel.getAttribute('value') || (sel as any).value).toBe('xlsx');
  });
});
