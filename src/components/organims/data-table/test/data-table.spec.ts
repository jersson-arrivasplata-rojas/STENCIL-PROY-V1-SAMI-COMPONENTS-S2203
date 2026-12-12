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

describe('sami-data-table: edición en la celda', () => {
  const ECOLS = JSON.stringify([
    { key: 'name', label: 'Cliente', editable: 'text' },
    { key: 'mrr', label: 'MRR', type: 'currency', editable: 'number' },
    { key: 'plan', label: 'Plan', editable: 'select', options: ['Starter', 'Growth'] },
  ]);
  const EROWS = JSON.stringify([{ id: 1, name: 'Norte Labs', mrr: 1200, plan: 'Starter' }]);

  it('la celda es un botón con nombre accesible y Enter abre el editor', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table searchable="false" columns='${ECOLS}' rows='${EROWS}'></sami-data-table>` });
    const btn = page.root.querySelector('tbody .sami-table__edit');
    expect(btn.getAttribute('aria-label')).toBe('Editar Cliente: Norte Labs');
    btn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(page.root.querySelector('tbody input.sami-table__editor')).not.toBeNull();
  });

  it('guardar emite samiCellEdit con el número y muestra el valor nuevo', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table searchable="false" columns='${ECOLS}' rows='${EROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiCellEdit', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelectorAll('tbody .sami-table__edit')[1] as HTMLElement).click();
    await page.waitForChanges();
    const input = page.root.querySelector('tbody input.sami-table__editor') as HTMLInputElement;
    input.value = '1500,5';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].value).toBe(1500.5);
    expect(spy.mock.calls[0][0].previous).toBe(1200);
    expect(page.root.querySelector('tbody input')).toBeNull();
    expect(page.root.querySelector('[role="status"]').textContent).toContain('MRR actualizado');
  });

  it('Esc cancela sin emitir y el editor de lista usa las opciones', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table searchable="false" columns='${ECOLS}' rows='${EROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiCellEdit', spy);
    (page.root.querySelectorAll('tbody .sami-table__edit')[2] as HTMLElement).click();
    await page.waitForChanges();
    const sel = page.root.querySelector('tbody select.sami-table__editor');
    expect(sel.querySelectorAll('option').length).toBe(2);
    sel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await page.waitForChanges();
    expect(spy).not.toHaveBeenCalled();
    expect(page.root.querySelector('tbody select')).toBeNull();
  });
});

describe('sami-data-table: carga continua', () => {
  const many = JSON.stringify(Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: `Cliente ${i + 1}`, mrr: i * 10 })));

  it('muestra page-size filas, sin paginación, y «Cargar más» añade otro bloque', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table infinite page-size="10" searchable="false" columns='${COLS}' rows='${many}'></sami-data-table>` });
    expect(page.root.querySelectorAll('tbody tr').length).toBe(10);
    expect(page.root.querySelector('sami-pagination')).toBeNull();
    expect(page.root.querySelector('.sami-table__more-count').textContent).toBe('Mostrando 10 de 25');
    (page.root.querySelector('.sami-table__more sami-button') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('tbody tr').length).toBe(20);
  });

  it('con has-more pide filas al servidor al agotar las cargadas', async () => {
    const page = await newSpecPage({ components: [DataTable], html: `<sami-data-table infinite has-more page-size="10" searchable="false" columns='${COLS}' rows='${ROWS}'></sami-data-table>` });
    const spy = jest.fn();
    page.root.addEventListener('samiLoadMore', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-table__more sami-button') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith({ loaded: 3 });
    expect(page.root.querySelector('.sami-table__more sami-spinner')).not.toBeNull();
  });
});
