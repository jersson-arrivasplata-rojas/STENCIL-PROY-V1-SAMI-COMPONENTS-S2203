/**
 * Bloqueo del scroll de la página mientras hay una capa abierta (modal, drawer, sheet, visor…).
 *
 * Una sola pieza para todos los componentes, con un contador de propietarios: si se abren dos
 * capas (un alert-dialog encima de un drawer) y se cierra una, la página sigue bloqueada hasta
 * que se cierra la última. Antes cada componente ponía y quitaba la clase por su cuenta, y cerrar
 * la capa de arriba desbloqueaba la página con la otra aún abierta.
 *
 * El bloqueo va en línea (overflow: hidden en <html>) para no depender de que la hoja de estilos
 * de un componente concreto esté cargada; la clase `sami-modal-open` se mantiene para quien la use
 * en su CSS.
 */

export const SCROLL_LOCK_CLASS = 'sami-modal-open';

const owners = new Set<object>();
let previousOverflow = '';

/** Bloquea el scroll en nombre de `owner` (normalmente `this` del componente). Repetirlo no suma. */
export function lockScroll(owner: object): void {
  if (typeof document === 'undefined' || !owner) return;
  const root = document.documentElement;
  if (!owners.size) {
    previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    root.classList.add(SCROLL_LOCK_CLASS);
  }
  owners.add(owner);
}

/** Libera el bloqueo de `owner`; la página solo se desbloquea cuando no queda ningún propietario. */
export function unlockScroll(owner: object): void {
  if (typeof document === 'undefined' || !owners.delete(owner) || owners.size) return;
  const root = document.documentElement;
  root.style.overflow = previousOverflow;
  previousOverflow = '';
  root.classList.remove(SCROLL_LOCK_CLASS);
}

export function isScrollLocked(): boolean {
  return owners.size > 0;
}
