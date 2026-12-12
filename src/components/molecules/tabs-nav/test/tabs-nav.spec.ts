import { newSpecPage } from '@stencil/core/testing';
import { TabsNav } from '../tabs-nav';

const ITEMS = JSON.stringify([
  { value: 'res', label: 'Resumen' },
  { value: 'det', label: 'Detalle', badge: 3 },
  { value: 'off', label: 'Archivo', disabled: true },
]);

const html = (value = '') => `<sami-tabs label="Secciones" ${value ? `value="${value}"` : ''} items='${ITEMS}'>
  <div data-tab="res">Panel resumen</div>
  <div data-tab="det" id="panel-propio">Panel detalle</div>
</sami-tabs>`;

describe('sami-tabs', () => {
  it('selecciona la primera pestaña y oculta los demás paneles', async () => {
    const page = await newSpecPage({ components: [TabsNav], html: html() });
    const tabs = page.root.querySelectorAll('[role="tab"]');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');
    const panels = page.root.querySelectorAll('[data-tab]');
    expect(panels[0].hasAttribute('hidden')).toBe(false);
    expect(panels[1].hasAttribute('hidden')).toBe(true);
    expect(panels[0].getAttribute('role')).toBe('tabpanel');
  });

  it('respeta el id del autor en aria-controls', async () => {
    const page = await newSpecPage({ components: [TabsNav], html: html() });
    expect(page.root.querySelectorAll('[role="tab"]')[1].getAttribute('aria-controls')).toBe('panel-propio');
  });

  it('cambia con flechas saltando las deshabilitadas', async () => {
    const page = await newSpecPage({ components: [TabsNav], html: html('det') });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const list = page.root.querySelector('[role="tablist"]');
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('res');
    expect(page.root.querySelectorAll('[data-tab]')[0].hasAttribute('hidden')).toBe(false);
  });
});
