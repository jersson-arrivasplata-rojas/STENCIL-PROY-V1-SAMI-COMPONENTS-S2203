import { newSpecPage } from '@stencil/core/testing';
import { FileUpload } from '../file-upload';

const file = (name: string, size: number, type = '') => ({ name, size, type, lastModified: size } as any as File);

async function drop(page: any, files: File[]) {
  const ev: any = new Event('drop', { bubbles: true, cancelable: true });
  ev.dataTransfer = { files };
  page.root.querySelector('.sami-upload__zone').dispatchEvent(ev);
  await page.waitForChanges();
}

describe('sami-file-upload', () => {
  it('acepta archivos válidos y los lista con tamaño', async () => {
    const page = await newSpecPage({ components: [FileUpload], html: `<sami-file-upload label="Adjuntos" multiple accept=".pdf,image/*"></sami-file-upload>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail.length));
    await drop(page, [file('informe.pdf', 2048), file('foto.png', 500, 'image/png')]);
    expect(spy).toHaveBeenCalledWith(2);
    expect(page.root.querySelectorAll('.sami-upload__file').length).toBe(2);
    expect(page.root.querySelector('.sami-upload__size').textContent).toContain('KB');
  });

  it('rechaza tipo y tamaño con mensajes claros', async () => {
    const page = await newSpecPage({ components: [FileUpload], html: `<html lang="es"><body><sami-file-upload multiple accept=".csv" max-size-mb="1"></sami-file-upload></body></html>` });
    await drop(page, [file('datos.xlsx', 10), file('grande.csv', 3 * 1024 * 1024)]);
    const errors = page.root.querySelectorAll('.sami-upload__error');
    expect(errors.length).toBe(2);
    expect(errors[0].textContent).toContain('datos.xlsx');
    expect(errors[1].textContent).toContain('grande.csv');
    expect(page.root.querySelector('.sami-upload__file')).toBeNull();
  });

  it('respeta max-files y evita duplicados', async () => {
    const page = await newSpecPage({ components: [FileUpload], html: `<sami-file-upload multiple max-files="2"></sami-file-upload>` });
    const a = file('a.txt', 1);
    await drop(page, [a, a, file('b.txt', 2), file('c.txt', 3)]);
    expect(page.root.querySelectorAll('.sami-upload__file').length).toBe(2);
    expect(page.root.querySelector('.sami-upload__error')).not.toBeNull();
  });

  it('sin multiple reemplaza el archivo y se puede quitar', async () => {
    const page = await newSpecPage({ components: [FileUpload], html: `<sami-file-upload></sami-file-upload>` });
    await drop(page, [file('uno.txt', 1)]);
    await drop(page, [file('dos.txt', 2)]);
    expect(page.root.querySelectorAll('.sami-upload__file').length).toBe(1);
    expect(page.root.querySelector('.sami-upload__name').textContent).toBe('dos.txt');
    (page.root.querySelector('.sami-upload__file sami-button') as HTMLElement).click();
    await page.waitForChanges();
    expect(await (page.root as any).getFiles()).toEqual([]);
  });
});
