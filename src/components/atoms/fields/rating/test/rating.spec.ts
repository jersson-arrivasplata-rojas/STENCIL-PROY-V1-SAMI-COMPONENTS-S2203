import { newSpecPage } from '@stencil/core/testing';
import { Rating } from '../rating';

describe('sami-rating', () => {
  it('editable: un radio por estrella dentro de un fieldset con leyenda', async () => {
    const page = await newSpecPage({ components: [Rating], html: `<sami-rating label="Atención" value="3"></sami-rating>` });
    const radios = page.root.querySelectorAll('input[type="radio"]');
    expect(radios.length).toBe(5);
    expect((radios[2] as HTMLInputElement).checked).toBe(true);
    expect(page.root.querySelector('legend').textContent).toBe('Atención');
    expect(radios[0].getAttribute('aria-label')).toBe('1 estrella');
  });

  it('cambia y se puede quitar con Supr', async () => {
    const page = await newSpecPage({ components: [Rating], html: `<sami-rating label="Atención" value="3"></sami-rating>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (e: CustomEvent) => spy(e.detail));
    const radios = page.root.querySelectorAll('input[type="radio"]');
    radios[4].dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(5);
    radios[4].dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
    await page.waitForChanges();
    expect(spy).toHaveBeenLastCalledWith(0);
  });

  it('solo lectura: imagen con texto alternativo y media estrella', async () => {
    const page = await newSpecPage({ components: [Rating], html: `<sami-rating readonly value="4.5" label="Media"></sami-rating>` });
    const img = page.root.querySelector('[role="img"]');
    expect(img.getAttribute('aria-label')).toBe('Media: 4,5 de 5');
    const fills = Array.from(page.root.querySelectorAll('.sami-rating__fill')) as HTMLElement[];
    expect(fills.length).toBe(5);
    expect(fills[4].style.width).toBe('50%');
    expect(page.root.querySelector('input')).toBeNull();
  });

  it('precision 0.5: dos radios por estrella y etiquetas de nivel', async () => {
    const page = await newSpecPage({ components: [Rating], html: `<sami-rating label="Servicio" precision="0.5" value="3.5" labels="Malo,Regular,Bueno,Muy bueno,Excelente"></sami-rating>` });
    const radios = page.root.querySelectorAll('input[type="radio"]');
    expect(radios.length).toBe(10);
    const checked = Array.from(radios).find(r => (r as HTMLInputElement).checked) as HTMLInputElement;
    expect(checked.value).toBe('3.5');
    expect(radios[5].getAttribute('aria-label')).toContain('Bueno');
  });
});
