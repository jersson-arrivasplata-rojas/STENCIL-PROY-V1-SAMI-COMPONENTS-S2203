import { newSpecPage } from '@stencil/core/testing';
import { PasswordField } from '../password-field';
import { passwordStrength } from '../../../../../utils/password';

describe('sami-password-field', () => {
  it('el botón mostrar alterna el tipo y es un toggle accesible', async () => {
    const page = await newSpecPage({ components: [PasswordField], html: `<sami-password-field label="Contraseña"></sami-password-field>` });
    const input = page.root.querySelector('input');
    const btn = page.root.querySelector('.sami-pw__reveal') as HTMLButtonElement;
    expect(input.getAttribute('type')).toBe('password');
    expect(btn.getAttribute('aria-controls')).toBe(input.id);
    btn.click();
    await page.waitForChanges();
    expect(input.getAttribute('type')).toBe('text');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  it('isValid respeta las reglas', async () => {
    const page = await newSpecPage({ components: [PasswordField], html: `<sami-password-field label="Contraseña"></sami-password-field>` });
    page.root.value = 'corta';
    await page.waitForChanges();
    expect(await page.root.isValid()).toBe(false);
    page.root.value = 'Una-Frase-Larga-2026';
    await page.waitForChanges();
    expect(await page.root.isValid()).toBe(true);
  });
});

describe('passwordStrength', () => {
  it('ordena de débil a fuerte y castiga las comunes', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('password1')).toBe(0);
    expect(passwordStrength('abcdefgh')).toBeLessThan(passwordStrength('Tr3n-Azul-Lima-2026'));
    expect(passwordStrength('Tr3n-Azul-Lima-2026')).toBe(4);
  });
});
