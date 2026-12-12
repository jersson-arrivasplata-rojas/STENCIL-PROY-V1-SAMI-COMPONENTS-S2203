import { newSpecPage } from '@stencil/core/testing';
import { OtpInput } from '../otp-input';

describe('sami-otp-input', () => {
  it('dibuja una casilla por dígito con nombre accesible', async () => {
    const page = await newSpecPage({ components: [OtpInput], html: `<sami-otp-input label="Código" length="4"></sami-otp-input>` });
    const boxes = page.root.querySelectorAll('.sami-otp__box');
    expect(boxes.length).toBe(4);
    expect(boxes[0].getAttribute('autocomplete')).toBe('one-time-code');
    expect(boxes[0].getAttribute('inputmode')).toBe('numeric');
    expect(boxes[2].getAttribute('aria-label')).toContain('3');
    expect(page.root.querySelector('[role="group"]').getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('reparte un código completo y emite samiComplete', async () => {
    const page = await newSpecPage({ components: [OtpInput], html: `<sami-otp-input label="Código" length="6"></sami-otp-input>` });
    const done = jest.fn();
    page.root.addEventListener('samiComplete', (e: CustomEvent) => done(e.detail));
    const first = page.root.querySelector('.sami-otp__box') as HTMLInputElement;
    // Autocompletado del sistema: llega todo el código en la primera casilla
    first.value = '12a3456';
    first.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(done).toHaveBeenCalledWith('123456');
    expect(page.root.getAttribute('value')).toBe('123456');
  });

  it('Retroceso borra y compacta', async () => {
    const page = await newSpecPage({ components: [OtpInput], html: `<sami-otp-input label="Código" length="4" value="123"></sami-otp-input>` });
    const boxes = page.root.querySelectorAll('.sami-otp__box');
    boxes[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    await page.waitForChanges();
    expect(page.root.getAttribute('value')).toBe('13');
  });
});
