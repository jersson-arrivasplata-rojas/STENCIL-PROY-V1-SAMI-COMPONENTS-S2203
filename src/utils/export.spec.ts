import { columnTotals, fileName, htmlToBlocks, toCsv, toJson, toMarkdown, toXlsx, utf8, zipStore, ExportColumn } from './export';

const cols: ExportColumn[] = [
  { key: 'name', label: 'Producto' },
  { key: 'qty', label: 'Unidades', type: 'integer', total: 'sum' },
  { key: 'price', label: 'Precio', type: 'currency' },
];
const rows = [
  { name: 'Taza; cerámica', qty: 3, price: 15.3 },
  { name: 'Mochila "Ruta"', qty: 2, price: 129 },
];
const text = (u: Uint8Array) => Array.from(u, c => String.fromCharCode(c)).join('');

describe('export', () => {
  it('fileName limpia acentos, espacios y puntos sueltos', () => {
    expect(fileName('Presupuesto Casa Norte S.A.C.', 'csv')).toBe('presupuesto-casa-norte-s.a.c.csv');
    expect(fileName('Informe de ventas — diciembre', 'pdf')).toBe('informe-de-ventas-diciembre.pdf');
    expect(fileName('', 'xlsx')).toBe('exportacion.xlsx');
  });

  it('toCsv escapa separadores y comillas, con BOM opcional', () => {
    const csv = toCsv(cols, rows, { separator: ';', bom: false });
    const lines = csv.trim().split(/\r?\n/);
    expect(lines[0]).toBe('Producto;Unidades;Precio');
    expect(lines[1].startsWith('"Taza; cerámica";3;')).toBe(true);
    expect(lines[2].startsWith('"Mochila ""Ruta""";2;')).toBe(true);
    expect(toCsv(cols, rows, { bom: true }).charCodeAt(0)).toBe(0xfeff);
  });

  it('toJson usa las claves de las columnas', () => {
    expect(JSON.parse(toJson(cols, rows))[1]).toEqual({ name: 'Mochila "Ruta"', qty: 2, price: 129 });
  });

  it('columnTotals suma solo las columnas con total', () => {
    expect(columnTotals(cols, rows)).toEqual({ qty: 5 });
  });

  it('toMarkdown crea título y tabla alineada', () => {
    const md = toMarkdown({ title: 'Ventas', blocks: [{ type: 'table', columns: cols, rows }] });
    expect(md.startsWith('# Ventas')).toBe(true);
    expect(md).toContain('| Producto | Unidades | Precio |');
    expect(md).toContain('| --- | ---: | ---: |');
  });

  it('htmlToBlocks convierte títulos, listas y negritas', () => {
    const b = htmlToBlocks('<h2>Decisiones</h2><p>Mantener el <strong>envío gratis</strong>.</p><ol><li>Uno</li><li>Dos</li></ol>');
    expect(b[0]).toEqual({ type: 'heading', text: 'Decisiones', level: 2 });
    expect(b[1].type).toBe('paragraph');
    expect(JSON.stringify(b[1])).toContain('"bold":true');
    expect(b[2]).toMatchObject({ type: 'list', ordered: true });
  });

  it('zipStore y toXlsx producen un ZIP con fórmulas', () => {
    const z = zipStore([{ name: 'a.txt', data: 'hola' }]);
    expect(text(z.slice(0, 4))).toBe('PK\u0003\u0004');
    const x = text(toXlsx([{ name: 'Ventas', columns: cols, rows, title: 'Ventas', totals: true }]));
    expect(x).toContain('xl/worksheets/sheet1.xml');
    expect(x).toContain('SUM(B4:B5)');
    expect(utf8('ñ').length).toBe(2);
  });
});
