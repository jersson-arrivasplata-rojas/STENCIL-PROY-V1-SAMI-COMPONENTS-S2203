import { newSpecPage } from '@stencil/core/testing';
import { EventCard } from '../event-card';

describe('sami-event-card', () => {
  it('pinta fecha, lugar y estado', async () => {
    const page = await newSpecPage({ components: [EventCard], html: `<sami-event-card heading="Concierto Norte" date="2027-05-08T21:00:00" venue="Arena Sur" status="few" price-from="120" href="#e"></sami-event-card>` });
    expect(page.root.querySelector('.sami-ev__title').textContent).toContain('Concierto Norte');
    expect(page.root.querySelector('.sami-ev__day').textContent).toContain('8');
    expect(page.root.textContent).toContain('Últimas entradas');
    expect(page.root.querySelector('.sami-ev__date').getAttribute('datetime')).toContain('2027-05-08');
  });
});
