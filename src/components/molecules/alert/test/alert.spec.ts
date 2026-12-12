import { newSpecPage } from '@stencil/core/testing';
import { Alert } from '../alert';

describe('sami-alert', () => {
  it('danger usa role=alert y nombra el tono para lectores de pantalla', async () => {
    const page = await newSpecPage({ components: [Alert], html: `<html lang="es"><body><sami-alert tone="danger" heading="No se pudo guardar">Reintenta.</sami-alert></body></html>` });
    expect(page.root.querySelector('.sami-alert').getAttribute('role')).toBe('alert');
    expect(page.root.querySelector('.sami-visually-hidden').textContent).toContain('Error');
    expect(page.root.querySelector('.sami-alert__icon').getAttribute('name')).toBe('x-circle');
  });

  it('los demás tonos usan role=status', async () => {
    const page = await newSpecPage({ components: [Alert], html: `<sami-alert tone="success">Listo</sami-alert>` });
    expect(page.root.querySelector('.sami-alert').getAttribute('role')).toBe('status');
  });

  it('icon="none" quita el icono', async () => {
    const page = await newSpecPage({ components: [Alert], html: `<sami-alert icon="none">Hola</sami-alert>` });
    expect(page.root.querySelector('.sami-alert__icon')).toBeNull();
  });

  it('se descarta y emite samiDismiss', async () => {
    const page = await newSpecPage({ components: [Alert], html: `<sami-alert dismissible>Aviso</sami-alert>` });
    const spy = jest.fn();
    page.root.addEventListener('samiDismiss', spy);
    (page.root.querySelector('.sami-alert__close') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    expect(page.root.hasAttribute('hidden')).toBe(true);
  });
});
