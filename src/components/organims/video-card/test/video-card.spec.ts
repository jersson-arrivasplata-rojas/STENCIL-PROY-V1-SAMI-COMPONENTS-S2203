import { newSpecPage } from '@stencil/core/testing';
import { VideoCard } from '../video-card';

describe('sami-video-card', () => {
  it('pinta duración, canal y vistas', async () => {
    const page = await newSpecPage({ components: [VideoCard], html: `<sami-video-card heading="Cómo hacer ceviche" duration="754" channel="Cocina Norte" views="12400" href="#v"></sami-video-card>` });
    expect(page.root.querySelector('.sami-vcard__title').textContent).toContain('ceviche');
    expect(page.root.querySelector('.sami-vcard__dur').textContent).toContain('12:34');
    expect(page.root.querySelector('.sami-vcard__channel').textContent).toContain('Cocina Norte');
  });

  it('en vivo reemplaza la duración', async () => {
    const page = await newSpecPage({ components: [VideoCard], html: `<sami-video-card heading="Directo" live></sami-video-card>` });
    expect(page.root.querySelector('.sami-vcard__live')).not.toBeNull();
    expect(page.root.querySelector('.sami-vcard__dur')).toBeNull();
  });
});
