import { newSpecPage } from '@stencil/core/testing';
import { Chart } from '../chart';

async function render(html: string) {
  const page = await newSpecPage({ components: [Chart], html });
  (page.rootInstance as any).width = 600;
  await page.waitForChanges();
  return page;
}

describe('sami-chart: radar y mapa de calor', () => {
  it('radar: un polígono por serie y una etiqueta por eje', async () => {
    const data = JSON.stringify({ labels: ['Precio', 'Calidad', 'Plazo', 'Soporte'], series: [{ name: 'A', values: [8, 6, 7, 9] }, { name: 'B', values: [6, 9, 5, 6] }] });
    const page = await render(`<sami-chart type="radar" label="Proveedores" data='${data}'></sami-chart>`);
    expect(page.root.querySelectorAll('.sami-chart__radar-area').length).toBe(2);
    const cats = Array.from(page.root.querySelectorAll('.sami-chart__tick--cat')).map(t => t.textContent);
    expect(cats).toEqual(['Precio', 'Calidad', 'Plazo', 'Soporte']);
    expect(page.root.querySelector('svg.sami-chart__svg').getAttribute('aria-label')).toContain('radar');
    // Leyenda con las dos series
    expect(page.root.querySelectorAll('.sami-chart__legend li').length).toBe(2);
  });

  it('mapa de calor: una celda por valor, escala de un solo tono y tabla por filas', async () => {
    const data = JSON.stringify({ labels: ['8h', '10h', '12h'], series: [{ name: 'Lun', values: [1, 5, 9] }, { name: 'Mar', values: [3, null, 7] }] });
    const page = await render(`<sami-chart type="heatmap" label="Tickets" data='${data}'></sami-chart>`);
    const cells = Array.from(page.root.querySelectorAll('.sami-chart__heat-cell')) as SVGElement[];
    expect(cells.length).toBe(6);
    expect(cells[4].classList.contains('is-empty')).toBe(true);
    // El mínimo es el más claro y el máximo el más oscuro
    expect(Number((cells[0] as any).style.fillOpacity)).toBeLessThan(Number((cells[2] as any).style.fillOpacity));
    expect(page.root.querySelector('.sami-chart__heat-legend').textContent).toContain('9');
    expect(page.root.querySelector('.sami-chart__legend')).toBeNull();
    (page.rootInstance as any).view = 'table';
    await page.waitForChanges();
    const rows = Array.from(page.root.querySelectorAll('.sami-chart__table tbody th')).map(t => t.textContent);
    expect(rows).toEqual(['Lun', 'Mar']);
  });

  it('mapa de calor con show-values: valor en cada celda y tinta clara en el paso más oscuro', async () => {
    const data = JSON.stringify({ labels: ['L', 'M', 'X'], series: [{ name: 'Mañana', values: [1, 5, 9] }, { name: 'Tarde', values: [2, null, 10] }] });
    const page = await render(`<sami-chart type="heatmap" label="Actividad" show-values data='${data}'></sami-chart>`);
    const vals = page.root.querySelectorAll('.sami-chart__heat-value');
    expect(vals.length).toBe(5);
    expect(page.root.querySelectorAll('.sami-chart__heat-value.is-strong').length).toBeGreaterThanOrEqual(1);
  });

  it('pasar por la leyenda atenúa las demás series', async () => {
    const data = JSON.stringify({ labels: ['Precio', 'Calidad', 'Plazo'], series: [{ name: 'A', values: [8, 6, 7] }, { name: 'B', values: [6, 9, 5] }] });
    const page = await render(`<sami-chart type="radar" label="Proveedores" data='${data}'></sami-chart>`);
    const items = page.root.querySelectorAll('.sami-chart__legend li');
    items[1].dispatchEvent(new Event('pointerenter'));
    await page.waitForChanges();
    const areas = page.root.querySelectorAll('.sami-chart__radar-area');
    expect(areas[0].classList.contains('is-faded')).toBe(true);
    expect(areas[1].classList.contains('is-focus')).toBe(true);
  });
});
