import { newSpecPage } from '@stencil/core/testing';
import { PostCard } from '../post-card';

describe('sami-post-card', () => {
  it('formatea la fecha, el tiempo de lectura y el autor', async () => {
    const page = await newSpecPage({
      components: [PostCard],
      html: `<sami-post-card heading="Componentes accesibles" href="/blog/accesibles" category="Frontend" date="2026-03-14" read-time="6" author="Norte Labs" tags='["Stencil"]'></sami-post-card>`,
    });
    const time = page.root.querySelector('time');
    expect(time.getAttribute('datetime')).toBe('2026-03-14');
    expect(time.textContent).toMatch(/2026/);
    expect(page.root.querySelector('.sami-post__meta').textContent).toContain('6 min de lectura');
    expect(page.root.querySelector('.sami-post__author').textContent).toBe('Por Norte Labs');
    expect(page.root.querySelectorAll('a').length).toBe(1);
  });

  it('sin fecha válida ni href no pinta time ni enlace', async () => {
    const page = await newSpecPage({ components: [PostCard], html: `<sami-post-card heading="Nota" date="no-es-fecha" href="javascript:alert(1)"></sami-post-card>` });
    expect(page.root.querySelector('time')).toBeNull();
    expect(page.root.querySelector('a')).toBeNull();
  });
});
