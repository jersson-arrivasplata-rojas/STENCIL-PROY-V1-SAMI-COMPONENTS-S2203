import { t } from './i18n';

const warned = new Set<string>();

/**
 * Avisa en la consola, una sola vez por etiqueta y página, de que un componente de la
 * primera versión (v0) está deprecado. `use` es la etiqueta que lo sustituye; sin ella,
 * el aviso recomienda el elemento HTML nativo con las clases de SAMI.
 * La misma información va en el JSDoc `@deprecated` del componente (docs.json, tipos).
 */
export function warnDeprecated(tag: string, use?: string): void {
  if (warned.has(tag) || typeof console === 'undefined') return;
  warned.add(tag);
  console.warn(use ? t('deprecatedUse', { tag, use }) : t('deprecatedNative', { tag }));
}
