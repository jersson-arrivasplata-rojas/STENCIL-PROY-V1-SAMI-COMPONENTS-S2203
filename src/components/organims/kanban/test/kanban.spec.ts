import { newSpecPage } from '@stencil/core/testing';
import { Kanban } from '../kanban';

const COLS = JSON.stringify([
  { id: 'new', title: 'Nuevo' },
  { id: 'won', title: 'Ganado', tone: 'success', limit: 1 },
]);
const CARDS = JSON.stringify([
  { id: '1', column: 'new', title: 'Norte Labs', value: 1200, priority: 'high' },
  { id: '2', column: 'new', title: 'Río Café', value: 800 },
  { id: '3', column: 'won', title: 'Delta SAC', value: 500 },
]);

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k }));

describe('sami-kanban', () => {
  it('dibuja columnas con recuento y total', async () => {
    const page = await newSpecPage({ components: [Kanban], html: `<sami-kanban label="Embudo" columns='${COLS}' cards='${CARDS}'></sami-kanban>` });
    const cols = page.root.querySelectorAll('.sami-kanban__column');
    expect(cols.length).toBe(2);
    expect(cols[0].querySelector('h3').textContent).toBe('Nuevo');
    expect(cols[0].querySelector('.sami-kanban__count').textContent).toBe('2');
    expect(cols[0].querySelector('.sami-kanban__total').textContent).toContain('2000');
    expect(cols[1].querySelector('.sami-kanban__count').textContent).toBe('1/1');
    expect(cols[0].querySelectorAll('.sami-kanban__card').length).toBe(2);
  });

  it('con teclado mueve una tarjeta a la columna siguiente', async () => {
    const page = await newSpecPage({ components: [Kanban], html: `<sami-kanban label="Embudo" columns='${COLS}' cards='${CARDS}'></sami-kanban>` });
    const spy = jest.fn();
    page.root.addEventListener('samiCardMove', (e: CustomEvent) => spy(e.detail));
    const handle = page.root.querySelector('[data-card="2"] .sami-kanban__handle');
    key(handle, ' ');
    await page.waitForChanges();
    key(page.root.querySelector('[data-card="2"] .sami-kanban__handle'), 'ArrowRight');
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    const d = spy.mock.calls[0][0];
    expect(d.from).toBe('new');
    expect(d.to).toBe('won');
    const won = page.root.querySelectorAll('.sami-kanban__column')[1];
    expect(won.querySelectorAll('.sami-kanban__card').length).toBe(2);
    // Por encima del límite de la columna
    expect(won.querySelector('.sami-kanban__count').classList.contains('is-over')).toBe(true);
    expect(page.root.querySelector('[role="status"]').textContent).toContain('Ganado');
  });

  it('el clic en el título emite samiCardClick', async () => {
    const page = await newSpecPage({ components: [Kanban], html: `<sami-kanban columns='${COLS}' cards='${CARDS}'></sami-kanban>` });
    const spy = jest.fn();
    page.root.addEventListener('samiCardClick', (e: CustomEvent) => spy(e.detail.id));
    (page.root.querySelector('[data-card="3"] .sami-kanban__title') as HTMLElement).click();
    expect(spy).toHaveBeenCalledWith('3');
  });
});
