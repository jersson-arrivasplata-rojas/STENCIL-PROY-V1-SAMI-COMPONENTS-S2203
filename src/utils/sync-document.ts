/**
 * Idioma y tema compartidos entre microfrontends.
 *
 * Cada app (en la misma página, en un iframe conectado con `connectFrame` o en otra
 * pestaña con `crossTab`) llama a `syncDocument(bus)`. Cuando una cambia
 * `<html lang>` (setLocale) o `<html data-theme>` (sami-theme-toggle), las demás
 * lo aplican en su documento:
 *
 *   const bus = createBus('suite', { source: 'pagos', crossTab: true });
 *   const stop = syncDocument(bus);
 *
 * La app contenedora (el «shell») usa `{ announce: true }`: contesta a las apps que
 * llegan tarde, también las de un iframe, con su idioma y su tema. Las demás lo
 * piden al arrancar (`request('sami:document')`) y siguen los cambios.
 *
 * Temas del bus: `sami:lang` ({ lang }), `sami:theme` ({ theme }) y la petición
 * `sami:document`. No hay bucles: solo se emite cuando el valor del documento
 * cambia de verdad, y lo que llega del bus no se vuelve a emitir.
 */
import type { SamiBus } from './bus';
import { setLocale } from './i18n';

export interface SyncDocumentOptions {
  /** Sincroniza `<html lang>` con setLocale (por defecto, sí). */
  lang?: boolean;
  /** Sincroniza `<html data-theme>` (por defecto, sí). */
  theme?: boolean;
  /** Esta app manda al arrancar (el shell): contesta con su idioma y su tema a quien lo pida. */
  announce?: boolean;
  /** Espera de la petición inicial de las apps que no anuncian, en ms (2000). */
  timeout?: number;
  /** Avisa de cada cambio que llega de otra app (p. ej. para tu router o tu i18n). */
  onChange?: (kind: 'lang' | 'theme', value: string) => void;
}

export const LANG_TOPIC = 'sami:lang';
export const THEME_TOPIC = 'sami:theme';
export const DOCUMENT_TOPIC = 'sami:document';

/** Une el idioma y el tema de este documento a los de las demás apps del bus. Devuelve la función para dejar de hacerlo. */
export function syncDocument(bus: SamiBus, options: SyncDocumentOptions = {}): () => void {
  if (typeof document === 'undefined') return () => undefined;
  const html = document.documentElement;
  const useLang = options.lang !== false;
  const useTheme = options.theme !== false;
  const offs: Array<() => void> = [];
  // Último valor visto de cada atributo: si no cambia, no se emite
  const seen = { lang: html.getAttribute('lang') || '', theme: html.getAttribute('data-theme') || '' };

  const apply = (kind: 'lang' | 'theme', value: string) => {
    if (!value || value === seen[kind]) return;
    seen[kind] = value;
    if (kind === 'lang') setLocale(value);
    else html.setAttribute('data-theme', value);
    if (options.onChange) options.onChange(kind, value);
  };

  if (useLang) offs.push(bus.on(LANG_TOPIC, (d: any) => apply('lang', d && d.lang), { replay: true, ignoreSelf: true }));
  if (useTheme) offs.push(bus.on(THEME_TOPIC, (d: any) => apply('theme', d && d.theme), { replay: true, ignoreSelf: true }));

  if (options.announce) {
    // El shell contesta con su estado actual a las apps que llegan (iframes incluidos)
    offs.push(bus.reply(DOCUMENT_TOPIC, () => ({ lang: useLang ? html.getAttribute('lang') || '' : '', theme: useTheme ? html.getAttribute('data-theme') || '' : '' })));
  } else {
    let stopped = false;
    offs.push(() => (stopped = true));
    bus.request(DOCUMENT_TOPIC, null, { timeout: options.timeout == null ? 2000 : options.timeout }).then(
      (d: any) => {
        if (stopped || !d) return;
        if (useLang) apply('lang', d.lang);
        if (useTheme) apply('theme', d.theme);
      },
      () => undefined, // sin shell que conteste: cada app sigue con lo suyo
    );
  }

  if (typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(() => {
      const lang = html.getAttribute('lang') || '';
      const theme = html.getAttribute('data-theme') || '';
      if (useLang && lang && lang !== seen.lang) {
        seen.lang = lang;
        bus.emit(LANG_TOPIC, { lang });
      }
      if (useTheme && theme && theme !== seen.theme) {
        seen.theme = theme;
        bus.emit(THEME_TOPIC, { theme });
      }
    });
    const attributeFilter = [useLang ? 'lang' : '', useTheme ? 'data-theme' : ''].filter(Boolean);
    if (attributeFilter.length) mo.observe(html, { attributes: true, attributeFilter });
    offs.push(() => mo.disconnect());
  }
  return () => offs.splice(0).forEach(f => f());
}
