import { newSpecPage } from '@stencil/core/testing';
import { CourseCard } from '../course-card';

describe('sami-course-card', () => {
  it('pinta título, nivel y progreso', async () => {
    const page = await newSpecPage({ components: [CourseCard], html: `<sami-course-card heading="Diseño de interfaces" level="intermediate" progress="40" href="#c"></sami-course-card>` });
    expect(page.root.querySelector('.sami-course__title').textContent).toContain('Diseño de interfaces');
    expect(page.root.textContent).toContain('Intermedio');
    expect(page.root.querySelector('.sami-course__pct').textContent).toContain('40');
  });

  it('precio 0 se muestra como gratis', async () => {
    const page = await newSpecPage({ components: [CourseCard], html: `<sami-course-card heading="Intro" price="0"></sami-course-card>` });
    expect(page.root.querySelector('.sami-course__price').textContent).toContain('Gratis');
  });
});
