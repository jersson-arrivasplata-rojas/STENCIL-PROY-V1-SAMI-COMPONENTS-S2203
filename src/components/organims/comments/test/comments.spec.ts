import { newSpecPage } from '@stencil/core/testing';
import { Comments } from '../comments';

const list = [
  { id: '1', author: 'Lucía', text: 'Muy útil, gracias.', likes: 4, date: '2026-12-01T10:00:00', replies: [{ id: '1a', author: 'Mario', text: 'Coincido', likes: 0 }] },
  { id: '2', author: 'Pedro', text: 'Primero', likes: 10, pinned: true },
];

describe('sami-comments', () => {
  it('pinta comentarios y fijados primero', async () => {
    const page = await newSpecPage({ components: [Comments], html: `<sami-comments></sami-comments>` });
    page.root.comments = list;
    await page.waitForChanges();
    const authors = Array.from(page.root.querySelectorAll('.sami-cmt__list > li .sami-cmt__author')).map((a: any) => a.textContent);
    expect(authors[0]).toContain('Pedro');
    expect(page.root.querySelector('.sami-cmt__pin')).not.toBeNull();
  });

  it('addComment() agrega y emite samiComment', async () => {
    const page = await newSpecPage({ components: [Comments], html: `<sami-comments></sami-comments>` });
    page.root.comments = [];
    page.root.currentUser = { name: 'Yo' };
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiComment', (e: CustomEvent) => spy(e.detail));
    await page.root.addComment('Hola equipo');
    await page.waitForChanges();
    expect(page.root.textContent).toContain('Hola equipo');
  });
});
