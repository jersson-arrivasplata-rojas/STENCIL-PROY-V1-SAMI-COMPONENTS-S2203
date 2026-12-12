import { newSpecPage } from '@stencil/core/testing';
import { Card } from '../card';

describe('sami-card', () => {
  it('asigna slots y clases según part="header|body|footer"', async () => {
    const page = await newSpecPage({
      components: [Card],
      html: `<sami-card><div part="header">H</div><div part="body">B</div><div part="footer">F</div></sami-card>`,
    });
    const [header, body, footer] = Array.from(page.root.querySelectorAll('[part]'));
    expect(header.getAttribute('slot')).toBe('header');
    expect(header.classList.contains('sami-card___header')).toBe(true);
    expect(body.getAttribute('slot')).toBe('body');
    expect(body.classList.contains('sami-card___body')).toBe(true);
    expect(footer.getAttribute('slot')).toBe('footer');
    expect(footer.classList.contains('sami-card___footer')).toBe(true);
    expect(page.root.querySelector('.sami-card')).not.toBeNull();
  });
});
