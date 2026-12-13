import { newSpecPage } from '@stencil/core/testing';
import { CoverCard } from '../cover-card';

describe('sami-cover-card', () => {
  it('con enlace: el nombre es el enlace y hay flecha decorativa', async () => {
    const page = await newSpecPage({ components: [CoverCard], html: `<sami-cover-card heading="Cusco" href="/destinos/cusco" image="cusco.jpg" icon="map-pin" description="36 servicios"></sami-cover-card>` });
    const a = page.root.querySelector('a.sami-cover__link');
    expect(a.textContent).toBe('Cusco');
    expect(a.getAttribute('href')).toBe('/destinos/cusco');
    expect(page.root.querySelector('h3')).not.toBeNull();
    expect(page.root.querySelector('img').getAttribute('alt')).toBe('');
    expect(page.root.querySelector('.sami-cover__arrow').getAttribute('aria-hidden')).toBe('true');
    expect(page.root.querySelector('.sami-cover__desc').textContent).toBe('36 servicios');
  });

  it('sin enlace no hay flecha ni enlace; bloquea javascript:', async () => {
    const page = await newSpecPage({ components: [CoverCard], html: `<sami-cover-card heading="Puno" level="2"></sami-cover-card>` });
    expect(page.root.querySelector('a')).toBeNull();
    expect(page.root.querySelector('.sami-cover__arrow')).toBeNull();
    expect(page.root.querySelector('h2').textContent).toBe('Puno');
    const bad = await newSpecPage({ components: [CoverCard], html: `<sami-cover-card heading="X" href="javascript:alert(1)"></sami-cover-card>` });
    const a = bad.root.querySelector('a');
    expect(a ? a.getAttribute('href') || '' : '').not.toContain('javascript');
  });
});
