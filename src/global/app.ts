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
import { copyFrom, copyText } from '../utils/clipboard';
import { browserName, deviceInfo, isAndroid, isIOS, isMobile, isTouch, onMedia, osName } from '../utils/device';
import { formatDuration, isoWeek, localTimeZone, periodProgress, zoneDate, zoneTime } from '../utils/clock';
import { byId, filterElements, normalizeText, qs, qsa } from '../utils/dom';
import { canvasToBlob, captureElement, downloadBlob, downloadCanvas, downloadDataUrl, downloadElementImage, downloadText, hasCaptureRenderer, registerCaptureRenderer } from '../utils/download';
import { nativeShare, openShare, registerShareNetwork, shareUrl } from '../utils/links';
import { highlight, highlightAll, registerLanguage } from '../utils/code';
import { applyTheme, resetTheme, restoreTheme, themeCss } from '../utils/theme';
import { registerStatus, resolveTone, statusDef, statusLabel, statusList } from '../utils/status';
import { applyPlatform, detectMode, handleBackButton, haptic, isNativeApp, nativePlatform, nativePlugin, onBackButton, platformInfo, watchKeyboard } from '../utils/platform';
import { actionSheet } from '../utils/action-sheet';
import { loading } from '../utils/loading';
import { rememberNav } from '../utils/nav-memory';

/**
 * Script global de SAMI: se ejecuta una vez al cargar la librería.
 * - Aplica el tema guardado antes de que se pinten los componentes.
 * - Marca <html> con clases de compatibilidad para navegadores antiguos.
 * - Expone helpers para HTML plano: window.samiToast, window.samiConfirm, window.samiAlert y window.samiRegisterIcons,
 *   y todas las funciones juntas en window.sami (toast, confirm, alert, formatValue, relativeTime, passwordStrength…),
 *   más exportación (exportTable, exportDocument, toXlsx, toDocx, toPdf…), importes en letras, codificación QR
 *   y utilidades del navegador (copyText, isMobile, filterElements, downloadCanvas, openShare, highlightAll…).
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

  // Modo móvil opt-in: <html data-mode="auto"> elige iOS o Material (Android) según el dispositivo
  // y prepara áreas seguras, teclado y botón atrás nativo. Sin el atributo no cambia nada.
  if (document.documentElement.getAttribute('data-mode') === 'auto') {
    try {
      applyPlatform();
    } catch (e) {
      /* entorno sin APIs del navegador */
    }
  }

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
    amountInWords,
    numberToWords,
    encodeQr,
    // Navegador: portapapeles, dispositivo, DOM, descargas, compartir y código
    copyText,
    copyFrom,
    isMobile,
    isTouch,
    isIOS,
    isAndroid,
    deviceInfo,
    browserName,
    osName,
    onMedia,
    // Hora y fechas (widgets)
    zoneTime,
    zoneDate,
    localTimeZone,
    isoWeek,
    periodProgress,
    formatDuration,
    byId,
    qs,
    qsa,
    normalizeText,
    filterElements,
    downloadBlob,
    downloadText,
    downloadDataUrl,
    canvasToBlob,
    downloadCanvas,
    captureElement,
    downloadElementImage,
    registerCaptureRenderer,
    hasCaptureRenderer,
    shareUrl,
    openShare,
    nativeShare,
    registerShareNetwork,
    highlight,
    highlightAll,
    registerLanguage,
    // Tema completo
    applyTheme,
    registerStatus,
    resolveTone,
    statusDef,
    statusLabel,
    statusList,
    resetTheme,
    restoreTheme,
    themeCss,
    // Móvil e híbridas (Capacitor, Cordova, PWA)
    applyPlatform,
    platformInfo,
    detectMode,
    nativePlatform,
    isNativeApp,
    nativePlugin,
    haptic,
    onBackButton,
    handleBackButton,
    watchKeyboard,
    actionSheet,
    loading,
    rememberNav,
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
