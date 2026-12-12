import { newSpecPage } from '@stencil/core/testing';
import { Chart } from '../chart';

async function render(html: string) {
  const page = await newSpecPage({ components: [Chart], html });
  (page.rootInstance as any).width = 600;
  await page.waitForChanges();
  return page;
}

describe('sami-chart: área polar', () => {
  it('sectores iguales, radio por la raíz del valor y anillos de guía', async () => {
    const data = JSON.stringify({ labels: ['Web', 'Tienda', 'App'], series: [{ name: 'Pedidos', values: [100, 25, 0] }] });
    const page = await render(`<sami-chart type="polar" label="Canales" data='${data}' height="240"></sami-chart>`);
    const segs = page.root.querySelectorAll('path.sami-chart__seg');
    expect(segs.length).toBe(2); // el 0 no se dibuja
    expect(page.root.querySelectorAll('circle.sami-chart__grid').length).toBe(4);
    // leyenda como la dona: nombre, valor y porcentaje
    expect(page.root.querySelectorAll('.sami-chart__donut-legend li').length).toBe(3);
  });
});

describe('sami-chart: barras + línea', () => {
  const data = JSON.stringify({
    labels: ['Ene', 'Feb', 'Mar'],
    series: [
      { name: 'Ingresos', values: [10, 20, 30] },
      { name: 'Gastos', values: [5, 8, 12] },
      { name: 'Margen', values: [5, 12, 18], type: 'line' },
    ],
  });

  it('dibuja barras solo para las series de barras y una línea para la otra', async () => {
    const page = await render(`<sami-chart type="bar" label="Resultado" data='${data}'></sami-chart>`);
    expect(page.root.querySelectorAll('path.sami-chart__bar').length).toBe(6);
    expect(page.root.querySelectorAll('path.sami-chart__line--combo').length).toBe(1);
    const keys = page.root.querySelectorAll('.sami-chart__legend .sami-chart__key');
    expect(keys[2].classList.contains('sami-chart__key--line')).toBe(true);
    expect(keys[0].classList.contains('sami-chart__key--line')).toBe(false);
  });

  it('apiladas: la línea no se suma a la pila', async () => {
    const page = await render(`<sami-chart type="bar" stacked label="Resultado" data='${data}'></sami-chart>`);
    expect(page.root.querySelectorAll('path.sami-chart__bar').length).toBe(6);
    expect(page.root.querySelectorAll('path.sami-chart__line--combo').length).toBe(1);
  });
});
