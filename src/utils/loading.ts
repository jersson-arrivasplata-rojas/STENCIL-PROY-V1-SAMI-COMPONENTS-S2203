/**
 * Carga a pantalla completa desde código:
 *
 *   const l = sami.loading('Enviando pedido…');
 *   await enviar();
 *   l.dismiss();
 *
 * `update(texto)` cambia el mensaje. Con `{ duration }` se quita sola.
 */
export interface LoadingController {
  /** Cambia el mensaje. */
  update(message: string): void;
  /** Quita la carga (y el elemento). */
  dismiss(): void;
  /** Se cumple al quitarse. */
  closed: Promise<void>;
}

export function loading(message?: string, opts: { duration?: number } = {}): LoadingController {
  if (typeof document === 'undefined') {
    return { update: () => undefined, dismiss: () => undefined, closed: Promise.resolve() };
  }
  const el = document.createElement('sami-loading') as any;
  if (message) el.message = message;
  if (opts.duration) el.duration = opts.duration;
  let done = false;
  let resolveClosed: () => void;
  const closed = new Promise<void>(r => (resolveClosed = r));
  el.addEventListener('samiClose', () => {
    if (done) return;
    done = true;
    window.setTimeout(() => el.parentNode && el.parentNode.removeChild(el), 0);
    resolveClosed();
  });
  document.body.appendChild(el);
  const show = () => {
    if (!done) el.open = true;
  };
  if (typeof el.componentOnReady === 'function') el.componentOnReady().then(show);
  else requestAnimationFrame(show);
  return {
    update: (msg: string) => {
      el.message = msg;
    },
    dismiss: () => {
      if (done) return;
      if (el.open) el.open = false;
      else {
        // Aún no se abrió: se quita sin más
        done = true;
        if (el.parentNode) el.parentNode.removeChild(el);
        resolveClosed();
      }
    },
    closed,
  };
}
