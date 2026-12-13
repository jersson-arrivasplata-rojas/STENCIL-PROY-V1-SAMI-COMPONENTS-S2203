import { fieldError, shouldValidate, validationMode } from './validation';

describe('fieldError', () => {
  it('obligatorio: mensaje según el tipo de campo y mensaje propio', () => {
    expect(fieldError({ value: '', required: true })).toBe('Completa este campo.');
    expect(fieldError({ value: '  ', required: true })).toBe('Completa este campo.');
    expect(fieldError({ value: '', required: true, kind: 'choice' })).toBe('Elige una opción.');
    expect(fieldError({ checked: false, required: true, kind: 'check' })).toBe('Marca esta casilla para continuar.');
    expect(fieldError({ value: '', required: true, requiredMessage: 'Falta el nombre.' })).toBe('Falta el nombre.');
    expect(fieldError({ value: '', required: false })).toBeUndefined();
    expect(fieldError({ checked: true, required: true })).toBeUndefined();
  });

  it('correo, dirección, longitud mínima y patrón', () => {
    expect(fieldError({ value: 'ana', type: 'email' })).toMatch(/correo válido/);
    expect(fieldError({ value: 'ana@norte.pe', type: 'email' })).toBeUndefined();
    expect(fieldError({ value: 'norte.pe', type: 'url' })).toMatch(/https:\/\//);
    expect(fieldError({ value: 'https://norte.pe', type: 'url' })).toBeUndefined();
    expect(fieldError({ value: 'ab', minlength: 3 })).toBe('Escribe al menos 3 caracteres.');
    expect(fieldError({ value: '123', pattern: '[0-9]{8}', patternMessage: 'El DNI tiene 8 dígitos.' })).toBe('El DNI tiene 8 dígitos.');
    expect(fieldError({ value: '70000123', pattern: '[0-9]{8}' })).toBeUndefined();
  });

  it('rangos numéricos y de fecha', () => {
    expect(fieldError({ value: 0, type: 'number', min: 1 })).toBe('El valor mínimo es 1.');
    expect(fieldError({ value: '12', type: 'number', max: 10 })).toBe('El valor máximo es 10.');
    expect(fieldError({ value: 'abc', type: 'number' })).toBe('Escribe un número.');
    expect(fieldError({ value: '2026-01-05', type: 'date', min: '2026-02-01' })).toBe('El valor mínimo es 2026-02-01.');
    expect(fieldError({ value: '2026-03-05', type: 'date', min: '2026-02-01' })).toBeUndefined();
  });
});

describe('shouldValidate', () => {
  it('proactiva: al salir del campo siempre; al escribir, solo tras el primer intento', () => {
    expect(shouldValidate('proactive', 'change', false)).toBe(true);
    expect(shouldValidate('proactive', 'input', false)).toBe(false);
    expect(shouldValidate('proactive', 'input', true)).toBe(true);
  });

  it('reactiva: nunca por su cuenta', () => {
    expect(shouldValidate('reactive', 'change', true)).toBe(false);
    expect(shouldValidate('reactive', 'input', true)).toBe(false);
  });
});

describe('validationMode', () => {
  it('el campo manda; si no, el contenedor con validation; si no, proactiva', () => {
    document.body.innerHTML = `<div validation="reactive"><span id="a"></span><span id="b"></span></div><span id="c"></span>`;
    expect(validationMode(document.getElementById('a'))).toBe('reactive');
    expect(validationMode(document.getElementById('b'), 'proactive')).toBe('proactive');
    expect(validationMode(document.getElementById('c'))).toBe('proactive');
  });
});
