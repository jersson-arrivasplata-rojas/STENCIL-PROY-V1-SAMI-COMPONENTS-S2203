import { newSpecPage } from '@stencil/core/testing';
import { DatetimeButton } from '../datetime-button';
import { Sheet } from '../../sheet/sheet';
import { WheelPicker } from '../../wheel-picker/wheel-picker';

const labelFor = (l: Element) => l.getAttribute('for') || l.getAttribute('htmlfor');

describe('sami-datetime-button', () => {
  it('pinta un campo con etiqueta y el valor en el idioma de la página', async () => {
    const page = await newSpecPage({ components: [DatetimeButton, Sheet, WheelPicker], html: `<sami-datetime-button label="Entrega" value="2026-03-09" name="entrega"></sami-datetime-button>` });
    const btn = page.root.querySelector('.sami-dtb__trigger');
    expect(labelFor(page.root.querySelector('label'))).toBe(btn.id);
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.textContent).toContain('2026');
    expect(btn.textContent).toContain('9');
    expect((page.root.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe('2026-03-09');
  });

  it('sin valor muestra el texto para elegir', async () => {
    const page = await newSpecPage({ components: [DatetimeButton, Sheet, WheelPicker], html: `<sami-datetime-button type="time"></sami-datetime-button>` });
    expect(page.root.querySelector('.sami-dtb__value').textContent).toBe('Elegir hora');
    expect(page.root.querySelector('.sami-dtb__trigger').classList.contains('is-placeholder')).toBe(true);
  });

  it('al abrir pinta día, mes y año; Listo guarda y emite samiChange', async () => {
    const page = await newSpecPage({ components: [DatetimeButton, Sheet, WheelPicker], html: `<sami-datetime-button label="Entrega" value="2026-03-09" min-year="2025" max-year="2027"></sami-datetime-button>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', spy);
    await page.root.open();
    await page.waitForChanges();
    const cols = page.root.querySelectorAll('sami-wheel-picker [role="listbox"]');
    expect(Array.from(cols).map(c => c.getAttribute('aria-label'))).toEqual(['Día', 'Mes', 'Año']);
    expect(cols[0].querySelectorAll('[role="option"]').length).toBe(31);
    expect(cols[2].querySelectorAll('[role="option"]').length).toBe(3);
    expect(page.root.querySelector('.sami-dtb__trigger').getAttribute('aria-expanded')).toBe('true');
    cols[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await page.waitForChanges();
    const done = page.root.querySelectorAll('.sami-dtb__actions sami-button')[1] as HTMLElement;
    done.click();
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('2026-03-10');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toBe('2026-03-10');
  });

  it('type="time" con minute-step pinta horas y minutos de 15 en 15', async () => {
    const page = await newSpecPage({ components: [DatetimeButton, Sheet, WheelPicker], html: `<sami-datetime-button type="time" value="09:30" minute-step="15"></sami-datetime-button>` });
    await page.root.open();
    await page.waitForChanges();
    const cols = page.root.querySelectorAll('sami-wheel-picker [role="listbox"]');
    expect(cols.length).toBe(2);
    expect(Array.from(cols[1].querySelectorAll('[role="option"]')).map(o => o.textContent)).toEqual(['00', '15', '30', '45']);
    expect(cols[1].querySelector('[aria-selected="true"]').textContent).toBe('30');
  });
});
