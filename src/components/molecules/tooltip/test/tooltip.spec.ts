import { newSpecPage } from '@stencil/core/testing';
import { Tooltip } from '../tooltip';

describe('sami-tooltip', () => {
  it('enlaza la pista al control con aria-describedby', async () => {
    const page = await newSpecPage({ components: [Tooltip], html: `<sami-tooltip text="Exportar CSV"><button aria-describedby="otro">Exportar</button></sami-tooltip>` });
    const tip = page.root.querySelector('[role="tooltip"]');
    const ids = page.root.querySelector('button').getAttribute('aria-describedby').split(' ');
    expect(ids).toContain('otro');
    expect(ids).toContain(tip.id);
  });

  it('se muestra al enfocar y se oculta con Escape', async () => {
    const page = await newSpecPage({ components: [Tooltip], html: `<sami-tooltip text="Ayuda"><button>?</button></sami-tooltip>` });
    page.root.dispatchEvent(new Event('focusin'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tooltip').classList.contains('is-visible')).toBe(true);
    page.doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tooltip').classList.contains('is-visible')).toBe(false);
  });
});
