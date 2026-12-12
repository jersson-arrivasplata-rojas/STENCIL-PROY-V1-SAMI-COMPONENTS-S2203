import { newSpecPage } from '@stencil/core/testing';
import { RatingBreakdown } from '../rating-breakdown';

describe('sami-rating-breakdown', () => {
  it('acepta el reparto como objeto por estrellas', async () => {
    const page = await newSpecPage({ components: [RatingBreakdown], html: `<sami-rating-breakdown distribution='{"5":80,"4":15,"3":3,"2":1,"1":1}'></sami-rating-breakdown>` });
    expect(page.root.querySelector('.sami-rbd__total').textContent).toContain('100');
  });

  it('acepta el reparto como lista de 5 a 1 estrellas', async () => {
    const page = await newSpecPage({ components: [RatingBreakdown], html: `<sami-rating-breakdown average="4.8" distribution="[243, 47, 12, 6, 4]"></sami-rating-breakdown>` });
    expect(page.root.querySelector('.sami-rbd__total').textContent).toContain('312');
    const labels = Array.from(page.root.querySelectorAll('.sami-rbd__bars .sami-visually-hidden')).map(e => e.textContent);
    expect(labels[0]).toContain('5 estrellas: 243');
    expect(labels[4]).toContain('1 estrellas: 4');
  });
});
