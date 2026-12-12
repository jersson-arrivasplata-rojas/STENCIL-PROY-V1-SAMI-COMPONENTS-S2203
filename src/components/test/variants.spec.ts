import { newSpecPage } from '@stencil/core/testing';
import { Progress } from '../atoms/progress/progress';
import { Alert } from '../molecules/alert/alert';
import { TabsNav } from '../molecules/tabs-nav/tabs-nav';
import { Tooltip } from '../molecules/tooltip/tooltip';
import { Breadcrumbs } from '../molecules/breadcrumbs/breadcrumbs';
import { Drawer } from '../organims/drawer/drawer';
import { Button } from '../atoms/button/button';
import { Badge } from '../atoms/badge/badge';

/** Variantes añadidas a componentes existentes (alineadas con un dashboard completo). */
describe('variantes de componentes existentes', () => {
  it('progress: rayas, animación e indeterminado', async () => {
    const page = await newSpecPage({ components: [Progress], html: `<sami-progress label="Subida" value="40" striped animated size="lg"></sami-progress>` });
    const root = page.root.querySelector('.sami-progress');
    expect(root.classList.contains('sami-progress--striped')).toBe(true);
    expect(root.classList.contains('sami-progress--animated')).toBe(true);
    expect(root.classList.contains('sami-progress--lg')).toBe(true);
    const ind = await newSpecPage({ components: [Progress], html: `<sami-progress label="Cargando" indeterminate></sami-progress>` });
    const bar = ind.root.querySelector('[role="progressbar"]');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.getAttribute('aria-busy')).toBe('true');
  });

  it('progress: tramos con leyenda y nombre accesible', async () => {
    const segs = JSON.stringify([{ label: 'Fotos', value: 30 }, { label: 'Vídeo', value: 20 }]);
    const page = await newSpecPage({ components: [Progress], html: `<sami-progress label="Almacenamiento" max="100" segments='${segs}'></sami-progress>` });
    expect(page.root.querySelectorAll('.sami-progress__seg').length).toBe(2);
    expect(page.root.querySelectorAll('.sami-progress__legend li').length).toBe(2);
    expect(page.root.querySelector('[role="img"]').getAttribute('aria-label')).toContain('Fotos 30');
  });

  it('alert: variantes outline y solid', async () => {
    const page = await newSpecPage({ components: [Alert], html: `<sami-alert tone="danger" variant="solid">Error</sami-alert>` });
    expect(page.root.querySelector('.sami-alert').classList.contains('sami-alert--solid')).toBe(true);
  });

  it('tabs: vertical usa ↑/↓ y aria-orientation', async () => {
    const items = JSON.stringify([{ value: 'a', label: 'General' }, { value: 'b', label: 'Seguridad' }]);
    const page = await newSpecPage({ components: [TabsNav], html: `<sami-tabs orientation="vertical" label="Ajustes" items='${items}'></sami-tabs>` });
    const list = page.root.querySelector('[role="tablist"]');
    expect(list.getAttribute('aria-orientation')).toBe('vertical');
    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('b');
  });

  it('tooltip: placement right', async () => {
    const page = await newSpecPage({ components: [Tooltip], html: `<sami-tooltip text="Ayuda" placement="right"><button>?</button></sami-tooltip>` });
    page.root.dispatchEvent(new Event('focusin'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-tooltip').classList.contains('sami-tooltip--right')).toBe(true);
  });

  it('breadcrumbs: separador de texto oculto a lectores', async () => {
    const items = JSON.stringify([{ label: 'Inicio', href: '#/' }, { label: 'Informes' }]);
    const page = await newSpecPage({ components: [Breadcrumbs], html: `<sami-breadcrumbs separator="slash" items='${items}'></sami-breadcrumbs>` });
    const sep = page.root.querySelector('.sami-crumbs__sep--text');
    expect(sep.textContent).toBe('/');
    expect(sep.getAttribute('aria-hidden')).toBe('true');
  });

  it('drawer: lado inferior', async () => {
    const page = await newSpecPage({ components: [Drawer], html: `<sami-drawer side="bottom" heading="Filtros"></sami-drawer>` });
    expect(page.root.querySelector('dialog').classList.contains('sami-drawer--bottom')).toBe(true);
  });

  it('button y badge: formas', async () => {
    const page = await newSpecPage({ components: [Button, Badge], html: `<sami-button shape="circle" icon-only icon="plus" label="Añadir"></sami-button><sami-badge shape="square">Beta</sami-badge>` });
    expect(page.body.querySelector('.sami-btn').classList.contains('sami-btn--circle')).toBe(true);
    expect(page.body.querySelector('.sami-badge').classList.contains('sami-badge--square')).toBe(true);
  });
});
