/**
 * Hoja de acciones desde código, sin maquetarla:
 *
 *   import { actionSheet } from '@jersson-arrivasplata-rojas/sami';
 *   const { value } = await actionSheet({
 *     heading: 'Factura F001-245',
 *     buttons: [{ label: 'Compartir', icon: 'share' }, { label: 'Eliminar', role: 'destructive', icon: 'trash' }],
 *   });
 *
 * En HTML plano: `await sami.actionSheet({...})`. Se resuelve con `{ role: 'cancel' }` si se cierra sin elegir.
 */
import type { ActionSheetButton, ActionSheetResult } from '../components/mobile/action-sheet/action-sheet';

export interface ActionSheetOptions {
  heading?: string;
  description?: string;
  buttons: ActionSheetButton[];
  /** Texto de Cancelar; vacío para quitarlo. */
  cancelLabel?: string;
}

export function actionSheet(opts: ActionSheetOptions): Promise<ActionSheetResult> {
  return new Promise(resolve => {
    if (typeof document === 'undefined') {
      resolve({ role: 'cancel' });
      return;
    }
    const returnFocus = document.activeElement as HTMLElement | null;
    const el = document.createElement('sami-action-sheet') as any;
    if (opts.heading) el.heading = opts.heading;
    if (opts.description) el.description = opts.description;
    if (opts.cancelLabel !== undefined) el.cancelLabel = opts.cancelLabel;
    el.buttons = opts.buttons || [];
    el.addEventListener('samiClose', (ev: CustomEvent<ActionSheetResult>) => {
      resolve(ev.detail || { role: 'cancel' });
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (returnFocus && typeof returnFocus.focus === 'function' && document.contains(returnFocus)) returnFocus.focus();
      }, 0);
    });
    document.body.appendChild(el);
    const open = () => {
      el.open = true;
    };
    if (typeof el.componentOnReady === 'function') el.componentOnReady().then(open);
    else requestAnimationFrame(open);
  });
}
