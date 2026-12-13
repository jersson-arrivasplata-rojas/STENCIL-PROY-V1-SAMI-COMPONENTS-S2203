import { tokenList } from './tokens-list';

describe('tokenList', () => {
  it('acepta array, JSON y texto con comas', () => {
    expect(tokenList(['--sami-bg', '', '--sami-ink'])).toEqual(['--sami-bg', '--sami-ink']);
    expect(tokenList('["--sami-accent","--sami-focus"]')).toEqual(['--sami-accent', '--sami-focus']);
    expect(tokenList(' --sami-line , --sami-line-strong ')).toEqual(['--sami-line', '--sami-line-strong']);
    expect(tokenList('')).toEqual([]);
    expect(tokenList(undefined)).toEqual([]);
  });
});
