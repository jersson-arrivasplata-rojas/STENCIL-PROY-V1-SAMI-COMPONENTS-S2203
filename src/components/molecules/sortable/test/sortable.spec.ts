import { newSpecPage } from '@stencil/core/testing';
import { Sortable } from '../sortable';

const ITEMS = JSON.stringify([
  { id: 'a', label: 'Investigar' },
  { id: 'b', label: 'Diseñar' },
  { id: 'c', label: 'Construir' },
]);

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k }));

describe('sami-sortable', () => {
  it('cada elemento tiene un asa con instrucciones de teclado', async () => {
    const page = await newSpecPage({ components: [Sortable], html: `<sami-sortable label="Tareas" items='${ITEMS}'></sami-sortable>` });
    const handles = page.root.querySelectorAll('.sami-sortable__handle');
    expect(handles.length).toBe(3);
    expect(handles[0].getAttribute('aria-label')).toContain('Investigar');
    expect(page.root.querySelector('ul').getAttribute('aria-label')).toBe('Tareas');
  });

  it('Espacio levanta, ↓ mueve y anuncia, Espacio suelta', async () => {
    const page = await newSpecPage({ components: [Sortable], html: `<sami-sortable label="Tareas" items='${ITEMS}'></sami-sortable>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail.items.map((i: any) => i.id)));
    let handle = page.root.querySelectorAll('.sami-sortable__handle')[0];
    key(handle, ' ');
    await page.waitForChanges();
    expect(handle.getAttribute('aria-pressed')).toBe('true');
    key(handle, 'ArrowDown');
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(['b', 'a', 'c']);
    expect(page.root.querySelector('[role="status"]').textContent).toContain('2 de 3');
    handle = page.root.querySelectorAll('.sami-sortable__handle')[1];
    key(handle, ' ');
    await page.waitForChanges();
    expect(page.root.querySelector('[aria-pressed="true"]')).toBeNull();
  });

  it('Esc cancela y devuelve el orden original', async () => {
    const page = await newSpecPage({ components: [Sortable], html: `<sami-sortable label="Tareas" items='${ITEMS}'></sami-sortable>` });
    key(page.root.querySelectorAll('.sami-sortable__handle')[2], ' ');
    await page.waitForChanges();
    key(page.root.querySelectorAll('.sami-sortable__handle')[2], 'ArrowUp');
    await page.waitForChanges();
    key(page.root.querySelectorAll('.sami-sortable__handle')[1], 'Escape');
    await page.waitForChanges();
    const labels = Array.from(page.root.querySelectorAll('.sami-sortable__label')).map(l => l.textContent);
    expect(labels).toEqual(['Investigar', 'Diseñar', 'Construir']);
  });
});
