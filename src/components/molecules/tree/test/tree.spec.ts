import { newSpecPage } from '@stencil/core/testing';
import { Tree } from '../tree';

const ITEMS = JSON.stringify([
  { id: 'a', label: 'Informes', children: [{ id: 'a1', label: 'Q1' }, { id: 'a2', label: 'Q2' }] },
  { id: 'b', label: 'Contratos', children: [{ id: 'b1', label: 'Norte' }] },
  { id: 'c', label: 'Léeme' },
]);

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));

describe('sami-tree', () => {
  it('expone el patrón treeview con nivel, posición y estado', async () => {
    const page = await newSpecPage({ components: [Tree], html: `<sami-tree label="Docs" items='${ITEMS}' expanded='["a"]'></sami-tree>` });
    const items = page.root.querySelectorAll('[role="treeitem"]');
    expect(page.root.querySelector('[role="tree"]').getAttribute('aria-label')).toBe('Docs');
    expect(items.length).toBe(5); // a, a1, a2, b, c
    expect(items[0].getAttribute('aria-expanded')).toBe('true');
    expect(items[1].getAttribute('aria-level')).toBe('2');
    expect(items[1].getAttribute('aria-posinset')).toBe('1');
    expect(items[4].getAttribute('aria-expanded')).toBeNull();
    // Un solo nodo en el orden de tabulación
    expect(page.root.querySelectorAll('[role="treeitem"][tabindex="0"]').length).toBe(1);
  });

  it('→ abre, ← cierra y Enter elige', async () => {
    const page = await newSpecPage({ components: [Tree], html: `<sami-tree label="Docs" items='${ITEMS}'></sami-tree>` });
    const toggles = jest.fn();
    const sel = jest.fn();
    page.root.addEventListener('samiToggle', (e: CustomEvent) => toggles(e.detail));
    page.root.addEventListener('samiSelect', (e: CustomEvent) => sel(e.detail.id));
    const first = page.root.querySelector('[data-id="b"]');
    key(page.root.querySelector('[data-id="a"]'), 'ArrowDown');
    await page.waitForChanges();
    key(first, 'ArrowRight');
    await page.waitForChanges();
    expect(toggles).toHaveBeenCalledWith({ id: 'b', expanded: true });
    expect(page.root.querySelector('[data-id="b1"]')).not.toBeNull();
    key(first, 'ArrowLeft');
    await page.waitForChanges();
    expect(page.root.querySelector('[data-id="b1"]')).toBeNull();
    key(first, 'Enter');
    await page.waitForChanges();
    expect(sel).toHaveBeenCalledWith('b');
    expect(page.root.getAttribute('selected')).toBe('b');
  });
});
