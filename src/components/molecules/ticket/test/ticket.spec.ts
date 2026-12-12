import { newSpecPage } from '@stencil/core/testing';
import { Ticket } from '../ticket';

describe('sami-ticket', () => {
  it('pinta evento, zona y asiento', async () => {
    const page = await newSpecPage({
      components: [Ticket],
      html: `<sami-ticket heading="Festival Norte" date="2027-03-20T20:00:00" venue="Explanada Sur" zone="Platea" row="F" seat="12" code="NT-7781" holder="Ana Pérez"></sami-ticket>`,
    });
    expect(page.root.querySelector('.sami-ticket__title').textContent).toContain('Festival Norte');
    const fields = page.root.querySelector('.sami-ticket__fields').textContent;
    expect(fields).toContain('Platea');
    expect(fields).toContain('F');
    expect(fields).toContain('12');
    expect(page.root.querySelector('.sami-ticket__code').textContent).toContain('NT-7781');
  });

  it('anulada muestra su estado', async () => {
    const page = await newSpecPage({ components: [Ticket], html: `<sami-ticket heading="X" code="A1" status="cancelled"></sami-ticket>` });
    expect(page.root.textContent).toContain('Anulada');
  });
});
