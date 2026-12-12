import { newSpecPage } from '@stencil/core/testing';
import { Footer } from '../footer';

describe('sami-footer', () => {
  it('renderiza <footer>, pasa las clases del host y asigna el párrafo al slot', async () => {
    const page = await newSpecPage({ components: [Footer], html: `<sami-footer class="pie"><sami-paragraph>© 2026</sami-paragraph></sami-footer>` });
    const footer = page.root.querySelector('footer');
    expect(footer.classList.contains('sami-footer')).toBe(true);
    expect(footer.classList.contains('pie')).toBe(true);
    expect(page.root.className).toBe('');
    expect(page.root.querySelector('sami-paragraph').getAttribute('slot')).toBe('footer');
  });
});
