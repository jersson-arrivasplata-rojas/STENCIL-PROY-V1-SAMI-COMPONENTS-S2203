import { amountInWords, numberToWords } from './words';

describe('numberToWords (pt)', () => {
  it('escribe números en portugués', () => {
    expect(numberToWords(0, 'pt')).toBe('ZERO');
    expect(numberToWords(21, 'pt')).toBe('VINTE E UM');
    expect(numberToWords(100, 'pt')).toBe('CEM');
    expect(numberToWords(101, 'pt')).toBe('CENTO E UM');
    expect(numberToWords(345, 'pt')).toBe('TREZENTOS E QUARENTA E CINCO');
    expect(numberToWords(1000, 'pt')).toBe('MIL');
    expect(numberToWords(1200, 'pt')).toBe('MIL E DUZENTOS');
    expect(numberToWords(1005, 'pt')).toBe('MIL E CINCO');
    expect(numberToWords(3068, 'pt')).toBe('TRÊS MIL E SESSENTA E OITO');
    expect(numberToWords(2000000, 'pt')).toBe('DOIS MILHÕES');
    expect(numberToWords(1000000, 'pt')).toBe('UM MILHÃO');
  });
  it('importe con centavos', () => {
    expect(amountInWords(1250.5, 'REAIS', 'pt-BR')).toBe('MIL DUZENTOS E CINQUENTA E 50/100 REAIS');
  });
});
