import { newSpecPage } from '@stencil/core/testing';
import { ChipGroup } from '../chip-group';
import { ButtonGroup } from '../../button-group/button-group';
import { AvatarGroup } from '../../avatar-group/avatar-group';

const OPTS = JSON.stringify([
  { value: 'open', label: 'Abiertos', count: 12 },
  { value: 'won', label: 'Ganados', count: 4 },
  { value: 'lost', label: 'Perdidos' },
]);

describe('sami-chip-group', () => {
  it('alterna chips con aria-pressed (uno a la vez)', async () => {
    const page = await newSpecPage({ components: [ChipGroup], html: `<sami-chip-group label="Estado" value="open" options='${OPTS}'></sami-chip-group>` });
    const chips = page.root.querySelectorAll('.sami-chip');
    expect(page.root.querySelector('[role="group"]').getAttribute('aria-label')).toBe('Estado');
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(chips[0].querySelector('.sami-chip__count').textContent).toBe('12');
    (chips[1] as HTMLElement).click();
    await page.waitForChanges();
    expect(chips[0].getAttribute('aria-pressed')).toBe('false');
    expect(chips[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('con multiple acumula valores', async () => {
    const page = await newSpecPage({ components: [ChipGroup], html: `<sami-chip-group multiple label="Estado" options='${OPTS}'></sami-chip-group>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const chips = page.root.querySelectorAll('.sami-chip');
    (chips[0] as HTMLElement).click();
    await page.waitForChanges();
    (chips[2] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(['open', 'lost']);
  });
});

describe('sami-button-group', () => {
  it('es un role="group" con nombre', async () => {
    const page = await newSpecPage({ components: [ButtonGroup], html: `<sami-button-group label="Formato"><button>B</button><button>I</button></sami-button-group>` });
    expect(page.root.getAttribute('role')).toBe('group');
    expect(page.root.getAttribute('aria-label')).toBe('Formato');
  });
});

describe('sami-avatar-group', () => {
  it('muestra el máximo y resume el resto en «+N» con los nombres', async () => {
    const items = JSON.stringify(['Ana Torres', 'Luis Pérez', 'Marta Gil', 'Iván Ruiz', 'Eva Sol', 'Noa Lee'].map(name => ({ name })));
    const page = await newSpecPage({ components: [AvatarGroup], html: `<sami-avatar-group max="3" label="Equipo" items='${items}'></sami-avatar-group>` });
    expect(page.root.querySelectorAll('sami-avatar').length).toBe(3);
    const more = page.root.querySelector('.sami-avatar-group__more');
    expect(more.textContent).toBe('+3');
    expect(more.getAttribute('aria-label')).toContain('Iván Ruiz');
  });

  it('no muestra «+1»: si solo sobra uno, lo enseña', async () => {
    const items = JSON.stringify([{ name: 'A B' }, { name: 'C D' }, { name: 'E F' }]);
    const page = await newSpecPage({ components: [AvatarGroup], html: `<sami-avatar-group max="2" items='${items}'></sami-avatar-group>` });
    expect(page.root.querySelectorAll('sami-avatar').length).toBe(3);
    expect(page.root.querySelector('.sami-avatar-group__more')).toBeNull();
  });
});
