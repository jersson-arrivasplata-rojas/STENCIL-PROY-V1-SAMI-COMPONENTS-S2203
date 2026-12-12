import { newSpecPage } from '@stencil/core/testing';
import { Process } from '../process';

const ITEMS = JSON.stringify([
  { title: 'Diagnóstico', description: 'Revisamos el caso.', meta: 'Semana 1' },
  { title: 'Propuesta', items: ['Alcance', 'Costo'] },
  { title: 'Ejecución', tags: ['Stencil', 'Accesibilidad'] },
]);

describe('sami-process', () => {
  it('steps: lista ordenada numerada', async () => {
    const page = await newSpecPage({ components: [Process], html: `<sami-process items='${ITEMS}'></sami-process>` });
    const ol = page.root.querySelector('ol.sami-process--steps');
    expect(ol.getAttribute('aria-label')).toBe('Pasos del proceso');
    const markers = Array.from(page.root.querySelectorAll('.sami-process__marker')).map(m => m.textContent);
    expect(markers).toEqual(['1', '2', '3']);
    expect(page.root.querySelector('.sami-process__meta').textContent).toBe('Semana 1');
    expect(page.root.querySelectorAll('.sami-process__list li').length).toBe(2);
    expect(page.root.querySelectorAll('.sami-process__tags li').length).toBe(2);
  });

  it('timeline: puntos sin número', async () => {
    const page = await newSpecPage({ components: [Process], html: `<sami-process variant="timeline" level="4" items='${ITEMS}'></sami-process>` });
    expect(page.root.querySelector('.sami-process--timeline')).not.toBeNull();
    expect(page.root.querySelector('.sami-process__marker').textContent).toBe('');
    expect(page.root.querySelectorAll('h4').length).toBe(3);
  });
});
