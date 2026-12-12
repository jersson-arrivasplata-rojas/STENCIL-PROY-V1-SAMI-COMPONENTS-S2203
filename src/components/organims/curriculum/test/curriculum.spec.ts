import { newSpecPage } from '@stencil/core/testing';
import { Curriculum } from '../curriculum';

const modules = [
  { id: 'm1', title: 'Fundamentos', lessons: [{ id: 'l1', title: 'Bienvenida', duration: 5, status: 'done' }, { id: 'l2', title: 'Herramientas', duration: 12, status: 'current' }] },
  { id: 'm2', title: 'Proyecto', lessons: [{ id: 'l3', title: 'Entrega', type: 'project', status: 'locked' }] },
];

describe('sami-curriculum', () => {
  it('cuenta clases y progreso', async () => {
    const page = await newSpecPage({ components: [Curriculum], html: `<sami-curriculum show-summary></sami-curriculum>` });
    page.root.modules = modules;
    await page.waitForChanges();
    expect(page.root.querySelectorAll('.sami-curr__module').length).toBe(2);
    expect(page.root.textContent).toContain('1 de 3 clases');
  });

  it('una clase bloqueada emite samiLocked', async () => {
    const page = await newSpecPage({ components: [Curriculum], html: `<sami-curriculum expanded></sami-curriculum>` });
    page.root.modules = modules;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('samiLocked', (e: CustomEvent) => spy(e.detail));
    const lessons = Array.from(page.root.querySelectorAll('.sami-curr__lesson')) as HTMLElement[];
    const locked = lessons[lessons.length - 1];
    const btn = (locked.querySelector('button, a') as HTMLElement) || locked;
    btn.click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
  });
});
