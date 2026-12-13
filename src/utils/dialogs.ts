/**
 * Diálogos imperativos sobre <sami-modal>, para confirmar o avisar sin
 * maquetar el diálogo a mano:
 *
 *   import { confirmDialog } from '@jersson-arrivasplata-rojas/sami';
 *   if (await confirmDialog({ title: '¿Eliminar el informe?', message: 'No se puede deshacer.', confirmLabel: 'Eliminar', tone: 'danger' })) borrar();
 *
 * En HTML plano: window.samiConfirm(...) y window.samiAlert(...).
 * El foco vuelve al elemento que lo tenía; Esc o el fondo equivalen a cancelar.
 */
import { t } from './i18n';

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger`: botón rojo, icono de aviso y role="alertdialog". */
  /** `danger` o `critical` para acciones destructivas; acepta también los estados de utils/status. */
  tone?: 'default' | 'danger' | 'warning' | 'critical' | (string & {});
  /** Icono propio junto al título. */
  icon?: string;
}

function build(opts: ConfirmOptions, withCancel: boolean): Promise<boolean> {
  return new Promise(resolve => {
    if (typeof document === 'undefined') {
      resolve(false);
      return;
    }
    const returnFocus = document.activeElement as HTMLElement | null;
    const modal = document.createElement('sami-modal') as any;
    modal.heading = opts.title;
    modal.size = 'sm';
    modal.tone = opts.tone || 'default';
    if (opts.icon) modal.icon = opts.icon;
    modal.setAttribute('data-sami-dialog', '');

    if (opts.message) {
      const p = document.createElement('p');
      p.className = 'sami-modal__message';
      p.textContent = opts.message;
      modal.appendChild(p);
    }

    let result = false;
    const mk = (label: string, variant: string, value: boolean) => {
      const b = document.createElement('sami-button') as any;
      b.setAttribute('slot', 'footer');
      b.label = label;
      b.variant = variant;
      b.addEventListener('click', () => {
        result = value;
        modal.open = false;
      });
      return b;
    };
    if (withCancel) modal.appendChild(mk(opts.cancelLabel || t('cancel'), 'secondary', false));
    const ok = mk(opts.confirmLabel || (withCancel ? t('confirm') : t('understood')), opts.tone === 'danger' || opts.tone === 'critical' ? 'danger' : 'primary', true);
    modal.appendChild(ok);

    modal.addEventListener('samiClose', () => {
      resolve(withCancel ? result : true);
      setTimeout(() => {
        if (modal.parentNode) modal.parentNode.removeChild(modal);
        if (returnFocus && typeof returnFocus.focus === 'function' && document.contains(returnFocus)) returnFocus.focus();
      }, 0);
    });

    document.body.appendChild(modal);
    const open = () => {
      modal.open = true;
      // Foco en la acción segura (cancelar) en diálogos destructivos; si no, en la principal
      requestAnimationFrame(() => {
        const btns = modal.querySelectorAll('[slot="footer"] button, [slot="footer"] .sami-btn');
        const target = ((opts.tone === 'danger' || opts.tone === 'critical') && withCancel ? btns[0] : btns[btns.length - 1]) as HTMLElement | undefined;
        if (target) target.focus();
      });
    };
    if (typeof modal.componentOnReady === 'function') modal.componentOnReady().then(open);
    else customElements.whenDefined('sami-modal').then(() => requestAnimationFrame(open));
  });
}

/** Pide confirmación. Resuelve true si se acepta, false si se cancela o se cierra. */
export function confirmDialog(opts: ConfirmOptions): Promise<boolean> {
  return build(opts, true);
}

/** Aviso con un solo botón. Resuelve al cerrarse. */
export function alertDialog(opts: Omit<ConfirmOptions, 'cancelLabel'>): Promise<boolean> {
  return build(opts, false);
}
