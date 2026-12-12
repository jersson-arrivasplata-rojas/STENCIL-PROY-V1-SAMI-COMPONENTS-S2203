import { newSpecPage } from '@stencil/core/testing';
import { AuthLayout } from '../auth-layout';

describe('sami-auth-layout', () => {
  it('tarjeta: titular h1, descripción y logotipo con las iniciales', async () => {
    const page = await newSpecPage({
      components: [AuthLayout],
      html: `<sami-auth-layout brand="Norte Labs" heading="Entra" description="Sigue con tu trabajo"><form id="f"></form></sami-auth-layout>`,
    });
    const h = page.root.querySelector('h1.sami-auth__title');
    expect(h.textContent).toBe('Entra');
    expect(page.root.querySelector('.sami-auth__desc').textContent).toBe('Sigue con tu trabajo');
    expect(page.root.querySelector('.sami-auth__head .sami-auth__mark').textContent).toBe('NL');
    expect(page.root.querySelector('.sami-auth__aside').hasAttribute('hidden')).toBe(true);
    expect(page.root.querySelector('.sami-auth__body #f')).not.toBeNull();
  });

  it('dividido: panel de marca visible con el contenido de «aside»', async () => {
    const page = await newSpecPage({
      components: [AuthLayout],
      html: `<sami-auth-layout variant="split" brand="SAMI Suite" heading="Entra"><p slot="aside" id="q">Cita</p><form></form></sami-auth-layout>`,
    });
    const aside = page.root.querySelector('.sami-auth__aside');
    expect(aside.hasAttribute('hidden')).toBe(false);
    expect(aside.querySelector('.sami-auth__brand').textContent).toContain('SAMI Suite');
    expect(aside.querySelector('#q')).not.toBeNull();
    // el logotipo va en el panel, no se repite sobre el titular
    expect(page.root.querySelector('.sami-auth__head .sami-auth__mark')).toBeNull();
  });

  it('icono de estado con tono y nivel de titular', async () => {
    const page = await newSpecPage({
      components: [AuthLayout],
      html: `<sami-auth-layout heading="Cuenta suspendida" icon="alert-triangle" tone="danger" heading-level="2"></sami-auth-layout>`,
    });
    expect(page.root.querySelector('.sami-auth__icon--danger')).not.toBeNull();
    expect(page.root.querySelector('h2.sami-auth__title')).not.toBeNull();
  });

  it('el pie solo se muestra si hay contenido', async () => {
    const page = await newSpecPage({ components: [AuthLayout], html: `<sami-auth-layout heading="x"></sami-auth-layout>` });
    expect(page.root.querySelector('.sami-auth__foot').hasAttribute('hidden')).toBe(true);
    const p2 = await newSpecPage({ components: [AuthLayout], html: `<sami-auth-layout heading="x"><nav slot="footer">Términos</nav></sami-auth-layout>` });
    expect(p2.root.querySelector('.sami-auth__foot').hasAttribute('hidden')).toBe(false);
  });
});
