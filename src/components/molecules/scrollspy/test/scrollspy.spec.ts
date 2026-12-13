import { newSpecPage } from '@stencil/core/testing';
import { Scrollspy } from '../scrollspy';

const ITEMS = JSON.stringify([
  { id: 'sectores', label: 'Para quién trabajamos' },
  { id: 'servicios', label: 'Servicios' },
]);

describe('sami-scrollspy', () => {
  it('lista: un enlace por sección', async () => {
    const page = await newSpecPage({ components: [Scrollspy], html: `<sami-scrollspy items='${ITEMS}'></sami-scrollspy>` });
    expect(page.root.querySelector('nav').getAttribute('aria-label')).toBe('En esta página');
    expect(page.root.querySelectorAll('.sami-spy__link').length).toBe(2);
    expect(page.root.querySelector('details')).toBeNull();
  });

  it('compact: barra con la sección actual que despliega el índice', async () => {
    const page = await newSpecPage({
      components: [Scrollspy],
      html: `<sami-scrollspy variant="compact" sticky label="Índice del catálogo" active="servicios" items='${ITEMS}'><a slot="actions" href="#pdf">PDF</a></sami-scrollspy>`,
    });
    expect(page.root.hasAttribute('sticky')).toBe(true);
    expect(page.root.querySelector('nav').getAttribute('aria-label')).toBe('Índice del catálogo');
    expect(page.root.querySelector('.sami-spy__summary-label').textContent).toBe('Índice del catálogo');
    expect(page.root.querySelector('.sami-spy__current').textContent).toBe('Servicios');
    expect(page.root.querySelectorAll('details .sami-spy__link').length).toBe(2);
    expect(page.root.querySelector('.sami-spy__link[aria-current="location"]').textContent).toBe('Servicios');
    expect(page.root.querySelector('.sami-spy__actions a').getAttribute('href')).toBe('#pdf');
  });
});
