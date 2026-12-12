import { newSpecPage } from '@stencil/core/testing';
import { Transfer } from '../transfer';

const OPTS = [
  { value: 'a', label: 'Ana Torres', description: 'Finanzas' },
  { value: 'b', label: 'Mateo Quispe' },
  { value: 'c', label: 'Lucía Paredes' },
  { value: 'd', label: 'Diego Ramos', disabled: true },
];

const setup = async (value: string[] = []) => {
  const page = await newSpecPage({ components: [Transfer], html: `<sami-transfer label="Miembros"></sami-transfer>` });
  page.root.options = OPTS;
  page.root.value = value;
  await page.waitForChanges();
  return page;
};
const labels = (page, side: string) => Array.from(page.root.querySelectorAll(`.sami-transfer__pane--${side} .sami-transfer__label`)).map((e: Element) => e.textContent);

describe('sami-transfer', () => {
  it('reparte las opciones entre las dos listas según el valor', async () => {
    const page = await setup(['c']);
    expect(labels(page, 'source')).toEqual(['Ana Torres', 'Mateo Quispe', 'Diego Ramos']);
    expect(labels(page, 'target')).toEqual(['Lucía Paredes']);
    expect(page.root.querySelector('[role="group"]').getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('marca y pasa a la derecha con la flecha, y avisa', async () => {
    const page = await setup();
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const boxes = page.root.querySelectorAll('.sami-transfer__pane--source .sami-transfer__list input');
    (boxes[1] as HTMLInputElement).checked = true;
    boxes[1].dispatchEvent(new Event('change'));
    (boxes[0] as HTMLInputElement).checked = true;
    boxes[0].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    const right = page.root.querySelectorAll('.sami-transfer__actions sami-button')[0] as any;
    expect(right.getAttribute('label')).toContain('2');
    right.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(['b', 'a']);
    expect(labels(page, 'target')).toEqual(['Mateo Quispe', 'Ana Torres']);
    expect(page.root.querySelector('[aria-live]').textContent).toContain('Elegidos');
  });

  it('seleccionar todo ignora las desactivadas; doble clic pasa una suelta', async () => {
    const page = await setup();
    const all = page.root.querySelector('.sami-transfer__pane--source .sami-transfer__head input') as HTMLInputElement;
    all.checked = true;
    all.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    (page.root.querySelectorAll('.sami-transfer__actions sami-button')[0] as any).click();
    await page.waitForChanges();
    expect(page.root.value).toEqual(['a', 'b', 'c']);
    expect(labels(page, 'source')).toEqual(['Diego Ramos']);
    const item = page.root.querySelector('.sami-transfer__pane--target .sami-transfer__item');
    item.dispatchEvent(new Event('dblclick'));
    await page.waitForChanges();
    expect(page.root.value).toEqual(['b', 'c']);
  });

  it('filtra sin acentos y crea campos ocultos con name', async () => {
    const page = await setup(['a']);
    page.root.name = 'miembros';
    const q = page.root.querySelector('.sami-transfer__pane--source .sami-transfer__search') as HTMLInputElement;
    q.value = 'lucia';
    q.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(labels(page, 'source')).toEqual(['Lucía Paredes']);
    const hidden = page.root.querySelectorAll('input[type="hidden"][name="miembros"]');
    expect(hidden.length).toBe(1);
    expect(hidden[0].getAttribute('value')).toBe('a');
  });
});
