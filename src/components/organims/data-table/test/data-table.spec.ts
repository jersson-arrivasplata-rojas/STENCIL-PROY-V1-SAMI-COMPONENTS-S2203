import { newSpecPage } from '@stencil/core/testing';
import { DataTable } from '../data-table';

const COLS = JSON.stringify([
  { key: 'name', label: 'Cliente' },
  { key: 'mrr', label: 'MRR', type: 'currency' },
]);
const ROWS = JSON.stringify([
  { id: 1, name: 'Norte Labs', mrr: 1200 },
  { id: 2, name: 'Río Café', mrr: 300 },
  { id: 3, name: 'Delta SAC', mrr: 900 },
]);

describe('sami-data-table: variantes', () => {
  it('aplica las clases de rayas y bordes', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table striped bordered searchable="false" columns='${COLS}' rows='${ROWS}'></sami-data-table>` });
    const t = page.root.querySelector('.sami-table');
    expect(t.classList.contains('sami-table--striped')).toBe(true);
    expect(t.classList.contains('sami-table--bordered')).toBe(true);
  });

  it('selectable añade casillas y emite la selección', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table selectable searchable="false" columns='${COLS}' rows='${ROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSelectionChange', (e: CustomEvent) => spy(e.detail));
    const boxes = page.root.querySelectorAll('sami-checkbox');
    expect(boxes.length).toBe(4); // cabecera + 3 filas
    expect(boxes[1].getAttribute('label')).toContain('Norte Labs');
    boxes[2].dispatchEvent(new CustomEvent('samiChange', { detail: true }));
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith([2]);
    expect(page.root.querySelectorAll('tbody tr')[1].getAttribute('aria-selected')).toBe('true');
    // Seleccionar todo desde la cabecera
    boxes[0].dispatchEvent(new CustomEvent('samiChange', { detail: true }));
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith([1, 2, 3]);
  });

  it('resizable: asa por columna y ancho con el teclado', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table resizable searchable="false" columns='${COLS}' rows='${ROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiColumnResize', (e: CustomEvent) => spy(e.detail));
    const handles = page.root.querySelectorAll('.sami-table__resizer[role="separator"]');
    expect(handles.length).toBe(2);
    expect(handles[0].getAttribute('aria-label')).toBe('Cambiar ancho de la columna Cliente');
    handles[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    expect(spy.mock.calls[0][0].key).toBe('name');
    expect(page.root.querySelector('table').classList.contains('is-fixed')).toBe(true);
  });

  it('column-toggle oculta columnas y persist-key lo recuerda', async () => {
    localStorage.removeItem('sami-table:clientes');
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table column-toggle persist-key="clientes" columns='${COLS}' rows='${ROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiColumnsChange', (e: CustomEvent) => spy(e.detail));
    const boxes = page.root.querySelectorAll('.sami-table__colmenu sami-checkbox');
    expect(boxes.length).toBe(2);
    boxes[1].dispatchEvent(new CustomEvent('samiChange', { detail: false }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(['mrr']);
    expect(page.root.querySelectorAll('thead th[data-key]').length).toBe(1);
    expect(JSON.parse(localStorage.getItem('sami-table:clientes')).h).toEqual(['mrr']);
    // La última visible no se puede ocultar
    const again = page.root.querySelectorAll('.sami-table__colmenu sami-checkbox');
    expect(again[0].hasAttribute('disabled') || (again[0] as any).disabled).toBeTruthy();

    // Una tabla nueva con la misma clave recupera columnas ocultas y anchos
    const page2 = await newSpecPage({ components: [DataTable], html: `<div></div>` });
    page2.win.localStorage.setItem('sami-table:clientes', JSON.stringify({ w: { name: 240 }, h: ['mrr'] }));
    await page2.setContent(`<sami-data-table resizable persist-key="clientes" columns='${COLS}' rows='${ROWS}'></sami-data-table>`);
    const th = page2.doc.querySelectorAll('thead th[data-key]');
    expect(th.length).toBe(1);
    expect((th[0] as HTMLElement).style.width).toBe('240px');
  });
});
