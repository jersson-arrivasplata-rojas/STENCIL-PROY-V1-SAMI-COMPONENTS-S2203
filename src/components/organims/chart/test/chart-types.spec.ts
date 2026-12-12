import { newSpecPage } from '@stencil/core/testing';
import { Chart } from '../chart';

/** El ancho se mide con ResizeObserver; en el DOM simulado se fija a mano. */
async function render(html: string) {
  const page = await newSpecPage({ components: [Chart], html });
  (page.rootInstance as any).width = 600;
  await page.waitForChanges();
  return page;
}

const CATS = JSON.stringify({ labels: ['Orgánico', 'Pago', 'Referidos'], series: [{ name: 'Visitas', values: [50, 30, 20] }] });

describe('sami-chart: tipos adicionales', () => {
  it('pie dibuja sectores sin hueco central', async () => {
    const page = await render(`<sami-chart type="pie" label="Canales" data='${CATS}'></sami-chart>`);
    expect(page.root.querySelectorAll('.sami-chart__seg').length).toBe(3);
    expect(page.root.querySelector('.sami-chart__center')).toBeNull();
    expect(page.root.querySelector('svg').getAttribute('aria-label')).toContain('circular');
  });

  it('barras horizontales: una banda por categoría con su etiqueta', async () => {
    const page = await render(`<sami-chart type="bar" horizontal label="Canales" data='${CATS}'></sami-chart>`);
    expect(page.root.querySelectorAll('.sami-chart__bar').length).toBe(3);
    const cats = Array.from(page.root.querySelectorAll('.sami-chart__tick--cat')).map(t => t.textContent);
    expect(cats).toEqual(['Orgánico', 'Pago', 'Referidos']);
  });

  it('barras horizontales estrechas: reduce las etiquetas del eje X para que no se pisen', async () => {
    const data = JSON.stringify({ labels: ['Lima', 'Cusco'], series: [{ name: 'Ventas', values: [184000, 42000] }] });
    const html = `<sami-chart type="bar" horizontal value-format="currency" currency="USD" label="Ventas" data='${data}'></sami-chart>`;
    const xTicks = (p: any) => Array.from(p.root.querySelectorAll('.sami-chart__tick')).filter((t: any) => !t.classList.contains('sami-chart__tick--cat'));
    const wide = await render(html);
    const narrow = await newSpecPage({ components: [Chart], html });
    (narrow.rootInstance as any).width = 300;
    await narrow.waitForChanges();
    expect(xTicks(narrow).length).toBeLessThan(xTicks(wide).length);
    expect(xTicks(narrow).length).toBeGreaterThanOrEqual(2);
  });

  it('scatter dibuja un punto por par [x, y] y lo lista en la tabla', async () => {
    const data = JSON.stringify({ labels: [], series: [{ name: 'Cuentas', points: [[10, 2], [20, 5], [35, 4]] }] });
    const page = await render(`<sami-chart type="scatter" x-label="Usuarios" y-label="Tickets" label="Relación" data='${data}'></sami-chart>`);
    expect(page.root.querySelectorAll('.sami-chart__scatter-dot').length).toBe(3);
    (page.rootInstance as any).view = 'table';
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-chart__table tbody tr').length).toBe(3);
    expect(page.root.querySelector('.sami-chart__table thead').textContent).toContain('Usuarios');
  });

  it('gauge muestra el valor sobre el máximo y la marca del objetivo', async () => {
    const data = JSON.stringify({ labels: ['Cuota'], series: [{ name: 'Cuota', values: [72] }] });
    const page = await render(`<sami-chart type="gauge" max="100" target="80" target-label="Meta" label="Cuota" data='${data}'></sami-chart>`);
    expect(page.root.querySelector('.sami-chart__gauge-fill')).not.toBeNull();
    expect(page.root.querySelector('.sami-chart__gauge-target')).not.toBeNull();
    expect(page.root.querySelector('svg').getAttribute('aria-label')).toContain('72');
    // Sin alternar a tabla: un solo valor no necesita vista de datos
    expect(page.root.querySelector('.sami-chart__view')).toBeNull();
  });
});
