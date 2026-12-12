import { matchesPattern, patternError, PATTERNS } from './pattern';
import { newSpecPage } from '@stencil/core/testing';
import { TextField } from '../components/atoms/fields/text-field/text-field';
import { ChipsInput } from '../components/molecules/chips-input/chips-input';
import { OtpInput } from '../components/atoms/fields/otp-input/otp-input';

describe('pattern', () => {
  it('el patrón cubre todo el valor; vacío y patrón inválido no son error', () => {
    expect(matchesPattern('12345678', PATTERNS.dni)).toBe(true);
    expect(matchesPattern('123456789', PATTERNS.dni)).toBe(false);
    expect(matchesPattern('', PATTERNS.dni)).toBe(true);
    expect(matchesPattern('abc', '(')).toBe(true);
    expect(matchesPattern('20999000123', PATTERNS.ruc)).toBe(true);
    expect(matchesPattern('30999000123', PATTERNS.ruc)).toBe(false);
  });

  it('patternError devuelve el mensaje propio o el traducido', () => {
    expect(patternError('x', '[0-9]+', 'Solo números')).toBe('Solo números');
    expect(patternError('x', '[0-9]+')).toBeTruthy();
    expect(patternError('7', '[0-9]+')).toBeUndefined();
  });

  it('sami-text-field muestra el error de formato al confirmar y lo quita al corregir', async () => {
    const page = await newSpecPage({ components: [TextField], html: `<sami-text-field label="DNI" pattern="[0-9]{8}" pattern-message="El DNI tiene 8 dígitos"></sami-text-field>` });
    const input = page.root.querySelector('input');
    input.value = '1234';
    input.dispatchEvent(new Event('change'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error').textContent).toContain('El DNI tiene 8 dígitos');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    input.value = '70000123';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(page.root.querySelector('.sami-field__error')).toBeNull();
    expect(await (page.root as any).checkValidity()).toBe(true);
  });

  it('sami-chips-input rechaza valores que no cumplen pattern', async () => {
    const page = await newSpecPage({ components: [ChipsInput], html: `<sami-chips-input label="Códigos" type="text" pattern="[A-Z]{3}-[0-9]{3}"></sami-chips-input>` });
    const input = page.root.querySelector('input');
    input.value = 'abc';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await page.waitForChanges();
    expect(page.root.textContent).toContain('abc');
    expect(page.root.querySelector('.sami-field__error')).not.toBeNull();
  });

  it('sami-otp-input con pattern filtra cada carácter', async () => {
    const page = await newSpecPage({ components: [OtpInput], html: `<sami-otp-input label="Código" length="4" type="alphanumeric" pattern="[0-9A-F]" value="1g2F"></sami-otp-input>` });
    const boxes = Array.from(page.root.querySelectorAll('.sami-otp__box')) as HTMLInputElement[];
    expect(boxes.map(b => b.value).join('')).toBe('12F');
  });
});
