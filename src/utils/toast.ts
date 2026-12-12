/**
 * API imperativa de avisos (inspirada en Sonner — Base/resources/sonner.md).
 *
 *   import { toast } from '@jersson-arrivasplata-rojas/sami';
 *   toast.success('Enlace copiado');
 *   toast.error('No se pudo guardar', { description: 'Revisa la conexión e inténtalo de nuevo.' });
 *
 * En HTML plano también existe window.samiToast (lo registra el script global).
 * Si no hay un <sami-toaster> en la página, se crea uno en <body>.
 */
export type ToastTone = 'neutral' | 'success' | 'danger' | 'warning' | 'info';

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** ms; 0 = no se cierra solo. Por defecto 4000 (6000 en errores). */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

function getToaster(): any {
  if (typeof document === 'undefined') return null;
  let el = document.querySelector('sami-toaster') as any;
  if (!el) {
    el = document.createElement('sami-toaster');
    document.body.appendChild(el);
  }
  return el;
}

export function showToast(opts: ToastOptions): void {
  const el = getToaster();
  if (!el) return;
  const run = () => el.present(opts);
  if (typeof el.componentOnReady === 'function') el.componentOnReady().then(run);
  else customElements.whenDefined('sami-toaster').then(run);
}

type Extra = Omit<ToastOptions, 'title' | 'tone'>;

export const toast = Object.assign((title: string, extra: Extra = {}) => showToast({ title, ...extra }), {
  success: (title: string, extra: Extra = {}) => showToast({ title, tone: 'success', ...extra }),
  error: (title: string, extra: Extra = {}) => showToast({ title, tone: 'danger', ...extra }),
  warning: (title: string, extra: Extra = {}) => showToast({ title, tone: 'warning', ...extra }),
  info: (title: string, extra: Extra = {}) => showToast({ title, tone: 'info', ...extra }),
});
