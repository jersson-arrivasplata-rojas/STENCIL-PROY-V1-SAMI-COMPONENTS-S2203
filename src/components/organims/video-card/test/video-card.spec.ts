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

  it('short: insignia de la red y botón de reproducir decorativo', async () => {
    const page = await newSpecPage({ components: [VideoCard], html: `<sami-video-card layout="short" heading="¿Qué llevar a la audiencia?" badge="Instagram" href="#v1"></sami-video-card>` });
    expect(page.root.getAttribute('layout')).toBe('short');
    expect(page.root.querySelector('.sami-vcard__badge').textContent).toBe('Instagram');
    expect(page.root.querySelector('.sami-vcard__play').getAttribute('aria-hidden')).toBe('true');
    expect(page.root.querySelector('.sami-vcard__link').getAttribute('href')).toBe('#v1');
  });
});
