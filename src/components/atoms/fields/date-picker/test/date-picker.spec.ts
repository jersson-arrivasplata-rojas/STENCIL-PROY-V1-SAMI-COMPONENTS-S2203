import { newSpecPage } from '@stencil/core/testing';
import { DatePicker } from '../date-picker';

describe('sami-date-picker', () => {
  it('abre un calendario de 6 semanas con el día elegido marcado', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker label="Fecha" value="2025-03-14"></sami-date-picker>` });
    const trigger = page.root.querySelector('.sami-datepicker__trigger') as HTMLButtonElement;
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    trigger.click();
    await page.waitForChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(page.root.querySelectorAll('.sami-datepicker__grid tbody tr').length).toBe(6);
    const sel = page.root.querySelector('td[aria-selected="true"] button');
    expect(sel.getAttribute('data-date')).toBe('2025-03-14');
    // Solo el día con foco entra en el orden de tabulación
    expect(page.root.querySelectorAll('.sami-datepicker__day[tabindex="0"]').length).toBe(1);
  });

  it('elige un día y emite la fecha ISO', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker label="Fecha" value="2025-03-14"></sami-date-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-datepicker__trigger') as HTMLElement).click();
    await page.waitForChanges();
    (page.root.querySelector('[data-date="2025-03-20"]') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('2025-03-20');
    expect(page.root.getAttribute('value')).toBe('2025-03-20');
  });

  it('las flechas mueven el día y Re Pág cambia de mes', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker label="Fecha" value="2025-03-14"></sami-date-picker>` });
    (page.root.querySelector('.sami-datepicker__trigger') as HTMLElement).click();
    await page.waitForChanges();
    const grid = page.root.querySelector('[role="grid"]');
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-datepicker__day[tabindex="0"]').getAttribute('data-date')).toBe('2025-03-21');
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp' }));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-datepicker__day[tabindex="0"]').getAttribute('data-date')).toBe('2025-02-21');
  });

  it('en modo rango emite inicio/fin ordenados y respeta min', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker range label="Periodo" min="2025-03-05" value="2025-03-10/2025-03-12"></sami-date-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    (page.root.querySelector('.sami-datepicker__trigger') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelector('[data-date="2025-03-04"]').hasAttribute('disabled')).toBe(true);
    (page.root.querySelector('[data-date="2025-03-20"]') as HTMLElement).click();
    await page.waitForChanges();
    (page.root.querySelector('[data-date="2025-03-08"]') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('2025-03-08/2025-03-20');
  });

  it('type="month": rejilla de 12 meses, respeta min/max y emite YYYY-MM', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker label="Desde" type="month" min="2025-10" max="2026-11" value="2026-01"></sami-date-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const trigger = page.root.querySelector('.sami-datepicker__trigger') as HTMLElement;
    expect(trigger.textContent).toBe('Enero de 2026');
    trigger.click();
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-datepicker__month').textContent).toBe('2026');
    const months = page.root.querySelectorAll('.sami-datepicker__mon');
    expect(months.length).toBe(12);
    expect(page.root.querySelector('td[aria-selected="true"] button').getAttribute('data-month')).toBe('2026-01');
    // Diciembre de 2026 queda fuera de max
    expect(page.root.querySelector('[data-month="2026-12"]').hasAttribute('disabled')).toBe(true);
    // Las flechas mueven de mes; ↑ sube una fila (4 meses)
    const grid = page.root.querySelector('[role="grid"]');
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-datepicker__mon[tabindex="0"]').getAttribute('data-month')).toBe('2026-06');
    (page.root.querySelector('[data-month="2026-03"]') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('2026-03');
    expect(page.root.getAttribute('value')).toBe('2026-03');
  });

  it('type="month" con range elige dos meses', async () => {
    const page = await newSpecPage({ components: [DatePicker], html: `<sami-date-picker label="Periodo" type="month" range value="2026-01/2026-03"></sami-date-picker>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    expect(page.root.querySelector('.sami-datepicker__trigger').textContent).toBe('Ene 2026 – Mar 2026');
    (page.root.querySelector('.sami-datepicker__trigger') as HTMLElement).click();
    await page.waitForChanges();
    expect(page.root.querySelectorAll('td.is-in-range').length).toBe(1);
    (page.root.querySelector('[data-month="2026-08"]') as HTMLElement).click();
    await page.waitForChanges();
    (page.root.querySelector('[data-month="2026-05"]') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('2026-05/2026-08');
  });
});
