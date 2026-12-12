import { newSpecPage } from '@stencil/core/testing';
import { CompareSlider } from '../compare-slider';

describe('sami-compare-slider', () => {
  it('pinta las dos imágenes, etiquetas y un control deslizante accesible', async () => {
    const page = await newSpecPage({
      components: [CompareSlider],
      html: `<sami-compare-slider before-src="a.jpg" after-src="b.jpg" before-label="Antes" after-label="Después" value="30" label="Comparar sala"></sami-compare-slider>`,
    });
    const imgs = page.root.querySelectorAll('img.sami-compare__img');
    expect(imgs.length).toBe(2);
    expect(page.root.querySelector('.sami-compare__tag--before').textContent).toBe('Antes');
    const range = page.root.querySelector('input.sami-compare__range') as HTMLInputElement;
    expect(range.getAttribute('aria-label')).toBe('Comparar sala');
    expect(range.getAttribute('value')).toBe('30');
    expect(range.getAttribute('aria-valuetext')).toContain('30');
  });

  it('limita el valor y emite samiChange al mover', async () => {
    const page = await newSpecPage({ components: [CompareSlider], html: `<sami-compare-slider before-src="a.jpg" after-src="b.jpg"></sami-compare-slider>` });
    const spy = jest.fn();
    page.root.addEventListener('samiChange', (ev: CustomEvent) => spy(ev.detail));
    const range = page.root.querySelector('input.sami-compare__range') as HTMLInputElement;
    range.value = '140';
    range.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(page.root.value).toBe(100);
    expect(spy).toHaveBeenCalledWith(100);
  });

  it('oculta las etiquetas con hide-labels', async () => {
    const page = await newSpecPage({ components: [CompareSlider], html: `<sami-compare-slider before-src="a.jpg" after-src="b.jpg" hide-labels></sami-compare-slider>` });
    expect(page.root.querySelector('.sami-compare__tag')).toBeNull();
  });
});
