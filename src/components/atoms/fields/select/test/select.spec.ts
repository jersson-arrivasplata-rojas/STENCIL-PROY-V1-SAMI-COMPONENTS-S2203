import { newSpecPage } from '@stencil/core/testing';
import { Select } from '../select';

const OPTS = JSON.stringify([
  { value: 'previous', label: 'Periodo anterior' },
  { value: 'year', label: 'Mismo periodo del año pasado' },
  { value: 'off', label: 'Sin comparación', disabled: true },
  { value: 'avg', label: 'Media del año' },
]);

const key = (el: Element, k: string, extra: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, ...extra }));

describe('sami-select', () => {
  it('pinta un combobox con su lista propia, cerrada al empezar', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Comparar con" value="year" options='${OPTS}'></sami-select>` });
    const trigger = page.root.querySelector('.sami-select__trigger');
    expect(trigger.getAttribute('role')).toBe('combobox');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toBe('Mismo periodo del año pasado');
    const list = page.root.querySelector('[role="listbox"]');
    expect(list.getAttribute('data-open')).toBe('false');
    expect(list.getAttribute('aria-labelledby')).toBe(page.root.querySelector('label').id);
    expect(page.root.querySelectorAll('[role="option"]').length).toBe(4);
    expect(page.root.querySelector('[aria-selected="true"]').textContent).toBe('Mismo periodo del año pasado');
    expect(page.root.querySelector('select')).toBeNull();
  });

  it('se elige con el ratón y emite samiChange', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Comparar con" value="previous" options='${OPTS}'></sami-select>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-select__trigger') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-select__trigger').getAttribute('aria-expanded')).toBe('true');
    (page.root.querySelectorAll('[role="option"]')[3] as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('avg');
    expect(page.root.getAttribute('value')).toBe('avg');
    expect(page.root.querySelector('.sami-select__trigger').getAttribute('aria-expanded')).toBe('false');
  });

  it('teclado: ↓ abre, salta las opciones deshabilitadas, Enter elige y Esc cierra sin cambiar', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Comparar con" value="previous" options='${OPTS}'></sami-select>` });
    const trigger = page.root.querySelector('.sami-select__trigger');
    key(trigger, 'ArrowDown');
    await page.waitForChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toMatch(/-opt-0$/);
    key(trigger, 'ArrowDown');
    key(trigger, 'ArrowDown');
    await page.waitForChanges();
    // La 2 está deshabilitada: pasa de la 1 a la 3
    expect(trigger.getAttribute('aria-activedescendant')).toMatch(/-opt-3$/);
    key(trigger, 'Escape');
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('previous');
    key(trigger, 'End');
    await page.waitForChanges();
    key(trigger, 'Enter');
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('avg');
  });

  it('escribir salta a la opción que empieza así (sin mayúsculas ni tildes)', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Comparar con" value="previous" options='${OPTS}'></sami-select>` });
    const trigger = page.root.querySelector('.sami-select__trigger');
    key(trigger, 'm');
    await page.waitForChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toMatch(/-opt-1$/);
    key(trigger, 'm');
    await page.waitForChanges();
    // Repetir la letra recorre las que empiezan por ella
    expect(trigger.getAttribute('aria-activedescendant')).toMatch(/-opt-3$/);
  });

  it('placeholder como primera opción y name en un input oculto', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Plan" placeholder="Todos" name="plan" options='["Starter","Growth"]'></sami-select>` });
    expect(page.root.querySelector('.sami-select__trigger').textContent).toBe('Todos');
    expect(page.root.querySelector('.sami-select__trigger').classList.contains('is-placeholder')).toBe(true);
    expect(page.root.querySelectorAll('[role="option"]').length).toBe(3);
    const hidden = page.root.querySelector('input[type="hidden"]') as HTMLInputElement;
    expect(hidden.getAttribute('name')).toBe('plan');
  });

  it('con native usa el <select> del sistema', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Plan" native value="Growth" options='["Starter","Growth"]'></sami-select>` });
    const sel = page.root.querySelector('select');
    expect(sel).not.toBeNull();
    expect(page.root.querySelector('[role="listbox"]')).toBeNull();
    expect(sel.querySelectorAll('option').length).toBe(2);
  });

  it('required: checkValidity marca «Elige una opción» y, proactiva, se quita al elegir', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Plan" required placeholder="Elige" options='["Básico","Equipo"]'></sami-select>` });
    expect(page.root.querySelector('.sami-field__req')).not.toBeNull();
    expect(await (page.root as any).checkValidity()).toBe(false);
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error').textContent).toBe('Elige una opción.');
    (page.root as any).value = 'Equipo';
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error')).toBeNull();
  });

  it('reactiva: el error se queda al elegir hasta volver a validar', async () => {
    const page = await newSpecPage({ components: [Select], html: `<sami-select label="Plan" required validation="reactive" options='["Básico","Equipo"]'></sami-select>` });
    await (page.root as any).checkValidity();
    await page.waitForChanges();
    (page.root as any).value = 'Equipo';
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error')).not.toBeNull();
    expect(await (page.root as any).checkValidity()).toBe(true);
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error')).toBeNull();
  });
});
