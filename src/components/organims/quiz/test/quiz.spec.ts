import { newSpecPage } from '@stencil/core/testing';
import { Quiz } from '../quiz';

const questions = [
  { id: 'q1', text: '¿2 + 2?', type: 'single', options: ['3', '4'], answer: 1 },
  { id: 'q2', text: 'El cielo es verde', type: 'boolean', answer: false },
];

describe('sami-quiz', () => {
  it('pinta la primera pregunta y el progreso', async () => {
    const page = await newSpecPage({ components: [Quiz], html: `<sami-quiz heading="Repaso"></sami-quiz>` });
    page.root.questions = questions;
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-quiz__q').textContent).toContain('2 + 2');
    expect(page.root.textContent).toContain('Pregunta 1 de 2');
  });

  it('getResult() empieza sin respuestas', async () => {
    const page = await newSpecPage({ components: [Quiz], html: `<sami-quiz></sami-quiz>` });
    page.root.questions = questions;
    await page.waitForChanges();
    const r = await page.root.getResult();
    expect(r.total).toBe(2);
    expect(r.correct).toBe(0);
  });
});
