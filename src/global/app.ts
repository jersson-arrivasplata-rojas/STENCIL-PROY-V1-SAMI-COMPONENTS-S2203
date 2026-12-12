import { toast } from '../utils/toast';
import { iconNames, registerIcons } from '../utils/icons';
import { alertDialog, confirmDialog } from '../utils/dialogs';
import { formatDelta, formatValue, initials, plural, relativeTime } from '../utils/format';
import { passwordStrength } from '../utils/password';
import { sanitizeHtml } from '../utils/sanitize';
import { parseTime } from '../utils/time';
import { contrastRatio, readableInk } from '../utils/color';
import { getLocale } from '../utils/i18n';
import { amountInWords, numberToWords } from '../utils/words';
import { encodeQr } from '../utils/qr';

/**
 * Script global de SAMI: se ejecuta una vez al cargar la librería.
 * - Aplica el tema guardado antes de que se pinten los componentes.
 * - Marca <html> con clases de compatibilidad para navegadores antiguos.
 * - Expone helpers para HTML plano: window.samiToast, window.samiConfirm, window.samiAlert y window.samiRegisterIcons,
 *   y todas las funciones juntas en window.sami (toast, confirm, alert, formatValue, relativeTime, passwordStrength…),
 *   más exportación (exportTable, exportDocument, toXlsx, toDocx, toPdf…), importes en letras y codificación QR.
 */
export default async () => {
  if (typeof window === 'undefined') return;

  try {
    const stored = localStorage.getItem('sami-theme');
    if ((stored === 'dark' || stored === 'light') && !document.documentElement.hasAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch (e) {
    /* almacenamiento no disponible */
  }

  markCompat(document.documentElement);

  const w = window as any;
  w.samiToast = toast;
  w.samiRegisterIcons = registerIcons;
  w.samiConfirm = confirmDialog;
  w.samiAlert = alertDialog;
  w.sami = Object.assign(w.sami || {}, {
    toast,
    confirm: confirmDialog,
    alert: alertDialog,
    registerIcons,
    iconNames,
    formatValue,
    formatDelta,
    initials,
    plural,
    relativeTime,
    passwordStrength,
    sanitizeHtml,
    parseTime,
    contrastRatio,
    readableInk,
    getLocale,
    // Exportación: se carga al primer uso para no engordar el script global (devuelven promesas)
    exportTable: lazyExport('exportTable'),
    exportDocument: lazyExport('exportDocument'),
    toXlsx: lazyExport('toXlsx'),
    toDocx: lazyExport('toDocx'),
    toPdf: lazyExport('toPdf'),
    toCsv: lazyExport('toCsv'),
    toJson: lazyExport('toJson'),
    toHtml: lazyExport('toHtml'),
    toMarkdown: lazyExport('toMarkdown'),
    htmlToBlocks: lazyExport('htmlToBlocks'),
    fileName: lazyExport('fileName'),
    downloadBlob: lazyExport('downloadBlob'),
    amountInWords,
    numberToWords,
    encodeQr,
  });
};

/** Envuelve una función de utils/export en una llamada asíncrona que importa el módulo al usarse. */
function lazyExport(name: string) {
  return (...args: unknown[]) => import('../utils/export').then(m => (m as any)[name](...args));
}

/**
 * Clases de compatibilidad en <html>:
 * - sami-no-focus-visible: el navegador no entiende :focus-visible (Safari < 15.4,
 *   Chrome < 86). foundation.scss usa entonces :focus para que el foco siga visible.
 */
function markCompat(root: HTMLElement) {
  try {
    document.querySelector(':focus-visible');
  } catch (e) {
    root.classList.add('sami-no-focus-visible');
  }
}
