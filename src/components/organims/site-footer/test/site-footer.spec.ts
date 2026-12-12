import { newSpecPage } from '@stencil/core/testing';
import { SiteFooter } from '../site-footer';

describe('sami-site-footer', () => {
  it('pinta columnas, redes con nombre accesible y copyright', async () => {
    const cols = JSON.stringify([{ heading: 'Servicios', links: [{ label: 'Consultoría', href: '/consultoria' }] }]);
    const social = JSON.stringify([{ label: 'Correo', href: 'mailto:hola@norte.example', icon: 'mail' }, { label: 'Sitio', href: 'https://norte.example', icon: 'globe', external: true }]);
    const page = await newSpecPage({ components: [SiteFooter], html: `<sami-site-footer brand="Norte Labs" columns='${cols}' social='${social}' legal='[{"label":"Privacidad","href":"/privacidad"}]'></sami-site-footer>` });
    expect(page.root.querySelector('.sami-sfoot__head').textContent).toBe('Servicios');
    const icons = page.root.querySelectorAll('.sami-sfoot__sicon');
    expect(icons[0].getAttribute('aria-label')).toBe('Correo');
    expect(icons[1].getAttribute('rel')).toBe('noopener noreferrer');
    expect(page.root.querySelector('.sami-sfoot__copy').textContent).toBe(`© ${new Date().getFullYear()} Norte Labs`);
    expect(page.root.querySelector('.sami-sfoot__legal a').getAttribute('href')).toBe('/privacidad');
  });

  it('bloquea enlaces javascript:', async () => {
    const page = await newSpecPage({ components: [SiteFooter], html: `<sami-site-footer brand="N" copyright="Hecho en Lima" legal='[{"label":"X","href":"javascript:alert(1)"}]'></sami-site-footer>` });
    expect(page.root.querySelector('.sami-sfoot__legal a').getAttribute('href')).toBeNull();
    expect(page.root.querySelector('.sami-sfoot__copy').textContent).toBe('Hecho en Lima');
  });
});
