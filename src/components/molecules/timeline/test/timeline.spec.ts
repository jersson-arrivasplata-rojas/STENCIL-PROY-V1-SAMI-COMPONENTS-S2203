import { newSpecPage } from '@stencil/core/testing';
import { Timeline } from '../timeline';

describe('sami-timeline', () => {
  it('muestra el estado vacío', async () => {
    const page = await newSpecPage({ components: [Timeline], html: `<html lang="es"><body><sami-timeline></sami-timeline></body></html>` });
    expect(page.root.querySelector('.sami-timeline__empty').textContent).toBe('Sin actividad todavía');
  });

  it('dibuja eventos con tono, avatar y fecha legible por máquina', async () => {
    const items = JSON.stringify([
      { title: 'Pedido enviado', tone: 'success', icon: 'check', time: '2026-03-02T10:00:00Z' },
      { title: 'Comentario', user: 'Ana Torres', description: 'Revisado', time: 'ayer' },
      { title: 'Creado' },
    ]);
    const page = await newSpecPage({ components: [Timeline], html: `<sami-timeline items='${items}'></sami-timeline>` });
    const li = page.root.querySelectorAll('li');
    expect(li.length).toBe(3);
    expect(li[0].classList.contains('sami-timeline__item--success')).toBe(true);
    expect(li[0].querySelector('time').getAttribute('datetime')).toBe('2026-03-02T10:00:00.000Z');
    expect(li[1].querySelector('sami-avatar').getAttribute('name')).toBe('Ana Torres');
    // Texto no fechable: se muestra tal cual y sin datetime
    expect(li[1].querySelector('time').textContent).toBe('ayer');
    expect(li[1].querySelector('time').hasAttribute('datetime')).toBe(false);
    expect(li[2].querySelector('time')).toBeNull();
    expect(li[2].querySelector('.sami-timeline__dot')).not.toBeNull();
  });
});
