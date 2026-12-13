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

  it('milestones: puntos sin número y el hito actual con aria-current', async () => {
    const items = JSON.stringify([
      { meta: '2016 – 2017', title: 'Sistemas de gestión' },
      { meta: '2024 – hoy', title: 'Liderazgo técnico', current: true },
    ]);
    const page = await newSpecPage({ components: [Process], html: `<sami-process variant="milestones" label="Trayectoria" items='${items}'></sami-process>` });
    expect(page.root.querySelector('ol.sami-process--milestones').getAttribute('aria-label')).toBe('Trayectoria');
    expect(Array.from(page.root.querySelectorAll('.sami-process__marker')).map(m => m.textContent)).toEqual(['', '']);
    const li = page.root.querySelectorAll('li.sami-process__item');
    expect(li[0].getAttribute('aria-current')).toBeNull();
    expect(li[1].getAttribute('aria-current')).toBe('step');
    expect(li[1].classList.contains('is-current')).toBe(true);
  });
});

describe('sami-process: flow', () => {
  const FLOW = JSON.stringify([
    { title: 'Usuario', image: 'turista.svg' },
    { title: 'Norte Viajes', badge: 'Intermediario', description: 'Intermedia la reserva y el pago', emphasis: true },
    { title: 'Pasarela de pagos', icon: 'credit-card' },
  ]);

  it('nodos unidos por flechas decorativas, con insignia y nodo destacado', async () => {
    const page = await newSpecPage({ components: [Process], html: `<sami-process variant="flow" items='${FLOW}'></sami-process>` });
    const ol = page.root.querySelector('ol');
    expect(ol.classList.contains('sami-process--flow')).toBe(true);
    const li = page.root.querySelectorAll('li.sami-process__item');
    expect(li.length).toBe(3);
    expect(page.root.querySelectorAll('.sami-process__link').length).toBe(2);
    expect(page.root.querySelector('.sami-process__link').getAttribute('aria-hidden')).toBe('true');
    expect(li[0].querySelector('img.sami-process__art').getAttribute('alt')).toBe('');
    expect(li[1].classList.contains('is-emphasis')).toBe(true);
    expect(li[1].querySelector('.sami-process__badge').textContent).toBe('Intermediario');
    expect(li[2].querySelector('.sami-process__icon sami-icon').getAttribute('name')).toBe('credit-card');
    expect(page.root.querySelector('.sami-process__marker')).toBeNull();
  });

  it('numbered y connector="chevron"', async () => {
    const page = await newSpecPage({ components: [Process], html: `<sami-process variant="flow" numbered connector="chevron" items='${FLOW}'></sami-process>` });
    expect(Array.from(page.root.querySelectorAll('.sami-process__marker')).map(m => m.textContent)).toEqual(['1', '2', '3']);
    expect(page.root.querySelector('.sami-process__link sami-icon').getAttribute('name')).toBe('chevron-right');
  });
});
