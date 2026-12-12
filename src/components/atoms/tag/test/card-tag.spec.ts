import { newSpecPage } from '@stencil/core/testing';
import { Tag } from '../tag';

describe('sami-tag', () => {
  it('aplica posición y estilos en línea', async () => {
    const page = await newSpecPage({ components: [Tag], html: `<sami-tag position="absolute" color="#fff" background="#0652dd" top="8px" border-radius="15px">1</sami-tag>` });
    const span = page.root.querySelector('span');
    expect(span.classList.contains('sami-position-absolute')).toBe(true);
    expect(span.style.color).toBe('#fff');
    expect(span.style.background).toBe('#0652dd');
    expect(span.style.top).toBe('8px');
    expect(span.style.borderRadius).toBe('15px');
    expect(span.textContent).toContain('1');
  });

  it('no escribe estilos vacíos', async () => {
    const page = await newSpecPage({ components: [Tag], html: `<sami-tag>1</sami-tag>` });
    const span = page.root.querySelector('span');
    expect(span.style.color).toBe('');
    expect(span.style.top).toBe('');
  });
});
