import { newSpecPage } from '@stencil/core/testing';
import { SystemStatus } from '../system-status';
import { browserName, osName } from '../../../../utils/device';

describe('sami-system-status', () => {
  it('muestra los datos pedidos en su orden', async () => {
    const page = await newSpecPage({ components: [SystemStatus], html: `<sami-system-status items="zone,time,connection,scheme,nada,time"></sami-system-status>` });
    const rows = Array.from(page.root!.querySelectorAll('.sami-system-status__row'));
    expect(rows.map(r => r.querySelector('dt')!.textContent)).toEqual(['Zona horaria', 'Hora del sistema', 'Conexión', 'Tema del sistema']);
    expect(rows[1].querySelector('time')).not.toBeNull();
    expect(rows[2].classList.contains('is-success')).toBe(true);
    expect(rows[2].querySelector('dd')!.textContent).toContain('En línea');
    expect(page.root!.querySelector('section')!.getAttribute('aria-label')).toBe('Estado del sistema');
  });

  it('la batería solo aparece si el navegador la da a conocer', async () => {
    const page = await newSpecPage({ components: [SystemStatus], html: `<sami-system-status items="battery"></sami-system-status>` });
    expect(page.root!.querySelectorAll('.sami-system-status__row').length).toBe(0);
    (page.rootInstance as any).battery = { level: 0.15, charging: false };
    await page.waitForChanges();
    const row = page.root!.querySelector('.sami-system-status__row')!;
    expect(row.classList.contains('is-danger')).toBe(true);
    expect(row.querySelector('dd')!.textContent).toMatch(/^15\s%$/);
  });

  it('reconoce navegador y sistema por el agente de usuario', () => {
    const chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
    expect(browserName(chrome)).toBe('Chrome 131');
    expect(osName(chrome)).toBe('Windows');
    expect(browserName(chrome + ' Edg/131.0.2903.70')).toBe('Edge 131');
    expect(browserName('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1')).toBe('Safari 17');
    expect(osName('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)')).toBe('iOS');
    expect(browserName('Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0')).toBe('Firefox 133');
    expect(browserName('curl/8')).toBe('');
  });
});
