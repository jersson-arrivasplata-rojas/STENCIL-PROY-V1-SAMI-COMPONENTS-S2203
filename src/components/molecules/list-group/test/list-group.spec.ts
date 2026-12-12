import { newSpecPage } from '@stencil/core/testing';
import { ListGroup } from '../list-group';

const ITEMS = JSON.stringify([
  { id: 'a', label: 'Ventas' },
  { id: 'b', label: 'Soporte' },
  { id: 'c', label: 'Archivo', disabled: true },
]);

describe('sami-list-group', () => {
  it('modo single usa radios dentro de un fieldset', async () => {
    const page = await newSpecPage({ components: [ListGroup], html: `<sami-list-group mode="single" label="Equipo" value="b" items='${ITEMS}'></sami-list-group>` });
    const radios = page.root.querySelectorAll('input[type="radio"]');
    expect(radios.length).toBe(3);
    expect(page.root.querySelector('legend').textContent).toBe('Equipo');
    expect((radios[1] as HTMLInputElement).checked).toBe(true);
    expect((radios[2] as HTMLInputElement).disabled).toBe(true);
  });

  it('modo action marca la opción actual y emite samiSelect', async () => {
    const page = await newSpecPage({ components: [ListGroup], html: `<sami-list-group mode="action" items='${ITEMS}'></sami-list-group>` });
    const spy = jest.fn();
    page.root.addEventListener('samiSelect', (e: CustomEvent) => spy(e.detail.id));
    const btns = page.root.querySelectorAll('button.sami-lg__row');
    (btns[0] as HTMLButtonElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('a');
    expect(btns[0].getAttribute('aria-current')).toBe('true');
  });
});
