/**
 * API imperativa de avisos (inspirada en Sonner — Base/resources/sonner.md).
 *
 *   import { toast } from '@jersson-arrivasplata-rojas/sami';
 *   toast.success('Enlace copiado');
 *   toast.error('No se pudo guardar', { description: 'Revisa la conexión e inténtalo de nuevo.' });
 *
 *
 * `tone` acepta también cualquier estado de utils/status (`processing`,
 * `completed`, `degraded`, `forbidden`…). Los estados en curso no se cierran
 * solos: actualízalos al terminar.
 *
 *   const id = await toast.loading('Importando facturas…');
 *   toast.update(id, { title: '42 facturas importadas', tone: 'completed' });
 *
 * En HTML plano también existe window.samiToast (lo registra el script global).
 * Si no hay un <sami-toaster> en la página, se crea uno en <body>.
 */
import type { ToneOrStatus } from './status';

export type ToastTone = 'neutral' | 'success' | 'danger' | 'warning' | 'info' | 'critical' | ToneOrStatus;

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** ms; 0 = no se cierra solo. Por defecto 4000 (6000 en errores; 0 en estados en curso). */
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

function withToaster<T>(fn: (el: any) => Promise<T>): Promise<T | undefined> {
  const el = getToaster();
  if (!el) return Promise.resolve(undefined);
  const ready: Promise<any> = typeof el.componentOnReady === 'function' ? el.componentOnReady() : customElements.whenDefined('sami-toaster');
  return ready.then(() => fn(el));
}

/** Muestra un aviso; la promesa da su id (para `toast.update` o `toast.dismiss`). */
export function showToast(opts: ToastOptions): Promise<number | undefined> {
  return withToaster<number>(el => el.present(opts));
}

type Extra = Omit<ToastOptions, 'title' | 'tone'>;

export const toast = Object.assign((title: string, extra: Extra = {}) => showToast({ title, ...extra }), {
  success: (title: string, extra: Extra = {}) => showToast({ title, tone: 'success', ...extra }),
  error: (title: string, extra: Extra = {}) => showToast({ title, tone: 'danger', ...extra }),
  warning: (title: string, extra: Extra = {}) => showToast({ title, tone: 'warning', ...extra }),
  info: (title: string, extra: Extra = {}) => showToast({ title, tone: 'info', ...extra }),
  critical: (title: string, extra: Extra = {}) => showToast({ title, tone: 'critical', ...extra }),
  /** Aviso con un estado cualquiera: toast.status('degraded', 'Pagos lentos'). */
  status: (tone: ToastTone, title: string, extra: Extra = {}) => showToast({ title, tone, ...extra }),
  /** En curso: no se cierra solo. Devuelve el id para actualizarlo. */
  loading: (title: string, extra: Extra = {}) => showToast({ title, tone: 'processing', ...extra }),
  /** Cambia un aviso abierto (título, tono, descripción…); vuelve a contar su duración. */
  update: (id: number | undefined, opts: Partial<ToastOptions>) => withToaster(el => (id ? el.update(id, opts) : Promise.resolve())),
  dismiss: (id: number | undefined) => withToaster(el => (id ? el.dismiss(id) : Promise.resolve())),
});
