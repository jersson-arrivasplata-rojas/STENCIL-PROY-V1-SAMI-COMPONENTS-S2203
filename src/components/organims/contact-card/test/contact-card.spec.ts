import { newSpecPage } from '@stencil/core/testing';
import { ContactCard } from '../contact-card';

describe('sami-contact-card', () => {
  it('oculta el teléfono hasta «Ver teléfono»', async () => {
    const page = await newSpecPage({ components: [ContactCard], html: `<sami-contact-card name="Inmobiliaria Norte" phone="+51 900 000 123" mask-phone whatsapp="+51900000123"></sami-contact-card>` });
    expect(page.root.textContent).not.toContain('900 000 123');
    const spy = jest.fn();
    page.root.addEventListener('samiReveal', spy);
    (page.root.querySelector('.sami-contact__reveal') as HTMLElement).click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
    expect(page.root.querySelector('.sami-contact__phone').textContent).toContain('900 000 123');
    expect(page.root.querySelector('.sami-contact__wa').getAttribute('href')).toContain('https://wa.me/51900000123');
  });
});
