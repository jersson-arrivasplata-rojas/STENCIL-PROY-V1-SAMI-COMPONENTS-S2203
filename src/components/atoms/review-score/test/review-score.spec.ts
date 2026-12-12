import { newSpecPage } from '@stencil/core/testing';
import { ReviewScore } from '../review-score';

describe('sami-review-score', () => {
  it('pone la palabra según la nota sobre 10 y el número de reseñas', async () => {
    const page = await newSpecPage({ components: [ReviewScore], html: `<sami-review-score score="9.6" scale="10" reviews="312"></sami-review-score>` });
    expect(page.root.querySelector('.sami-score__word').textContent).toBe('Excepcional');
    expect(page.root.querySelector('.sami-score__count').textContent).toContain('312');
    expect(page.root.querySelector('[role="img"]').getAttribute('aria-label')).toContain('de 10');
  });

  it('en escala 5 convierte la nota para elegir la palabra', async () => {
    const page = await newSpecPage({ components: [ReviewScore], html: `<sami-review-score score="4.1" scale="5"></sami-review-score>` });
    expect(page.root.querySelector('.sami-score__word').textContent).toBe('Muy bueno');
  });
});
