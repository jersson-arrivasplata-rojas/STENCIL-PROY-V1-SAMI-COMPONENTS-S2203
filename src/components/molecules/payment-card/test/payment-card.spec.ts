import { newSpecPage } from '@stencil/core/testing';
import { PaymentCard } from '../payment-card';

describe('sami-payment-card', () => {
  it('es una imagen con marca, cifras, titular y vencimiento en el nombre', async () => {
    const page = await newSpecPage({ components: [PaymentCard], html: `<sami-payment-card brand="visa" last4="4242" holder="ANA TORRES" expiry="12/28"></sami-payment-card>` });
    const img = page.root.querySelector('[role="img"]');
    expect(img.getAttribute('aria-label')).toBe('Visa terminada en 4242, titular ANA TORRES, vence 12/28');
    expect(page.root.querySelector('.sami-pcard__num').textContent).toBe('•••• •••• •••• 4242');
    expect(page.root.querySelector('.sami-pcard__inner').getAttribute('aria-hidden')).toBe('true');
  });

  it('solo enseña el número completo con reveal', async () => {
    const page = await newSpecPage({ components: [PaymentCard], html: `<sami-payment-card last4="4242" number="4242 4242 4242 4242" reveal></sami-payment-card>` });
    expect(page.root.querySelector('.sami-pcard__num').textContent).toBe('4242 4242 4242 4242');
  });

  it('reverso con CVC enmascarado y estado congelada', async () => {
    const page = await newSpecPage({ components: [PaymentCard], html: `<sami-payment-card brand="amex" last4="0005" cvc="1234" flipped frozen theme="green"></sami-payment-card>` });
    expect(page.root.querySelector('.sami-pcard--flipped')).not.toBeNull();
    expect(page.root.querySelector('.sami-pcard__cvc').textContent).toBe('••••');
    expect(page.root.querySelector('.sami-pcard__face--front').classList.contains('sami-pcard--green')).toBe(true);
    expect(page.root.querySelector('[role="img"]').getAttribute('aria-label')).toContain('congelada');
    expect(page.root.querySelector('.sami-pcard__num').textContent).toBe('•••• •••••• •0005');
  });
});
