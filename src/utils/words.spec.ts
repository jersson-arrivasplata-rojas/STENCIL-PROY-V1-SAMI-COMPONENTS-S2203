import { amountInWords, numberToWords } from './words';

describe('numberToWords', () => {
  it('escribe números en español', () => {
    expect(numberToWords(0)).toBe('CERO');
    expect(numberToWords(21)).toBe('VEINTIUNO');
    expect(numberToWords(100)).toBe('CIEN');
    expect(numberToWords(101)).toBe('CIENTO UNO');
    expect(numberToWords(1000)).toBe('MIL');
    expect(numberToWords(1000000)).toBe('UN MILLÓN');
  });

  it('escribe números en inglés', () => {
    expect(numberToWords(42, 'en')).toBe('FORTY-TWO');
  });
});

describe('amountInWords', () => {
  it('importe con céntimos en fracción', () => {
    expect(amountInWords(3068, 'SOLES')).toBe('TRES MIL SESENTA Y OCHO CON 00/100 SOLES');
    expect(amountInWords(12.5, 'SOLES')).toBe('DOCE CON 50/100 SOLES');
  });

  it('redondea los céntimos sin pasar de 99', () => {
    expect(amountInWords(9.999, 'SOLES')).toBe('DIEZ CON 00/100 SOLES');
  });
});
