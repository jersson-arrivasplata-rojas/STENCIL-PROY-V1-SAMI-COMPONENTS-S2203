/**
 * Portapapeles: copiar texto con o sin la Clipboard API.
 *
 *   import { copyText, copyFrom } from '@jersson-arrivasplata-rojas/sami';
 *   await copyText('20999000123', { toast: true });      // aviso «Copiado»
 *   await copyFrom('#api-key', { toast: 'Clave copiada' }); // valor de un campo o texto de un bloque
 *
 * En http o en navegadores antiguos usa un <textarea> temporal con execCommand('copy')
 * y devuelve el foco a donde estaba. La usan sami-copy-button y sami-share.
 */
import { t } from './i18n';

export interface CopyOptions {
  /** Aviso al copiar: `true` muestra «Copiado»; un texto, ese texto. */
  toast?: boolean | string;
  /** Aviso si falla: `true` muestra «No se pudo copiar»; un texto, ese texto. Por defecto, igual que `toast`. */
  errorToast?: boolean | string;
  /** Descripción del aviso (p. ej. el valor copiado). */
  description?: string;
}

/** Copia con el método antiguo (sirve en http y en navegadores sin Clipboard API). */
function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.setAttribute('aria-hidden', 'true');
  ta.style.position = 'fixed';
  ta.style.top = '-1000px';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  const prev = document.activeElement as HTMLElement | null;
  let ok = false;
  try {
    ta.select();
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(ta);
  if (prev && typeof prev.focus === 'function') prev.focus();
  return ok;
}

/** Copia `text` al portapapeles. Devuelve `true` si se copió. */
export async function copyText(text: string, opts: CopyOptions = {}): Promise<boolean> {
  const value = text === undefined || text === null ? '' : String(text);
  let ok = false;
  if (value) {
    try {
      const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
      if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function' && (typeof window === 'undefined' || window.isSecureContext !== false)) {
        await nav.clipboard.writeText(value);
        ok = true;
      }
    } catch (e) {
      ok = false;
    }
    if (!ok) ok = legacyCopy(value);
  }
  const notice = ok ? opts.toast : opts.errorToast !== undefined ? opts.errorToast : opts.toast;
  if (notice) {
    const title = typeof notice === 'string' ? notice : t(ok ? 'copied' : 'copyFailed');
    // Importación diferida: quien copia sin aviso (sami-copy-button) no carga sami-toaster
    const { toast } = await import('./toast');
    (ok ? toast.success : toast.error)(title, opts.description ? { description: opts.description } : {});
  }
  return ok;
}

/**
 * Texto que se copiaría de un elemento: el `value` si es un campo (también
 * dentro de sami-text-field o sami-textarea) o su texto visible.
 */
export function readCopySource(el: Element | null): string {
  if (!el) return '';
  const field = (el.matches && el.matches('input, textarea, select') ? el : el.querySelector('input, textarea, select')) as HTMLInputElement | null;
  if (field) return field.value || '';
  const node = el as HTMLElement;
  return (node.innerText || node.textContent || '').trim();
}

/** Copia el valor o el texto de un elemento (o de un selector CSS como `#api-key`). */
export async function copyFrom(source: string | Element, opts: CopyOptions = {}): Promise<boolean> {
  const el = typeof source === 'string' ? (typeof document !== 'undefined' ? document.querySelector(source) : null) : source;
  return copyText(readCopySource(el), opts);
}

/** Lee el texto del portapapeles (pide permiso al navegador). Devuelve '' si no se puede. */
export async function readClipboard(): Promise<string> {
  try {
    const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
    if (nav && nav.clipboard && typeof nav.clipboard.readText === 'function') return String(await nav.clipboard.readText());
  } catch (e) {
    /* sin permiso o sin soporte */
  }
  return '';
}
