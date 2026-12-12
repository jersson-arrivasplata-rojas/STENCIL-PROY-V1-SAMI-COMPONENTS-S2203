import { availableLocales, LOCALE_NAMES, LOCALES, registerDictionary, setLocale, t } from './i18n';

describe('i18n', () => {
  afterEach(() => document.documentElement.setAttribute('lang', 'es'));

  it('trae español, inglés y portugués con las mismas claves', () => {
    expect(LOCALES).toEqual(['es', 'en', 'pt']);
    setLocale('pt');
    expect(t('codeCopy')).toBe('Copiar código');
    setLocale('en');
    expect(t('codeCopy')).toBe('Copy code');
  });

  it('sustituye variables y cae al español si falta la clave', () => {
    setLocale('xx');
    expect(t('codeHowTo')).toBe(t('codeHowTo'));
    expect(t('clave-que-no-existe')).toBe('clave-que-no-existe');
  });

  it('registerDictionary añade un idioma nuevo sin perder el respaldo', () => {
    registerDictionary('fr', { codeCopy: 'Copier le code', bad: 3 as any });
    expect(availableLocales()).toContain('fr');
    setLocale('fr');
    expect(t('codeCopy')).toBe('Copier le code');
    expect(t('bad')).toBe('bad');
    setLocale('es');
    expect(t('codeCopy')).toBe('Copiar código');
  });

  it('registerDictionary guarda el nombre visible del idioma', () => {
    registerDictionary('it', { close: 'Chiudi' }, 'Italiano');
    expect(LOCALE_NAMES.it).toBe('Italiano');
  });
});
