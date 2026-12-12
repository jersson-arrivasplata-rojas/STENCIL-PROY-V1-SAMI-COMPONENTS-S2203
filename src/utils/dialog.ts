/**
 * Apertura/cierre de <dialog> con alternativa para navegadores sin HTMLDialogElement
 * (Safari < 15.4, Firefox < 98, Chrome < 37, Edge antiguo).
 *
 * Con soporte nativo usa showModal()/close(). Sin él emula lo esencial: capa de fondo,
 * cierre con Esc (evento `cancel` cancelable), foco atrapado con Tab, devolución del
 * foco al cerrar y eventos `close`, para que los componentes no distingan un caso del otro.
 */

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/** Elementos enfocables con Tab; el filtro va en JS para no depender de :not() en el selector. */
function focusables(root: HTMLElement): HTMLElement[] {
  const all = Array.prototype.slice.call(root.querySelectorAll(FOCUSABLE)) as HTMLElement[];
  return all.filter(el => !el.hasAttribute('disabled') && el.getAttribute('tabindex') !== '-1');
}

interface FallbackState {
  backdrop: HTMLElement;
  onKey: (ev: KeyboardEvent) => void;
  returnFocus: Element | null;
}

const states = new WeakMap<HTMLElement, FallbackState>();

export function supportsDialog(dlg?: HTMLElement): boolean {
  return !!dlg && typeof (dlg as any).showModal === 'function';
}

export function isDialogOpen(dlg?: HTMLElement): boolean {
  if (!dlg) return false;
  return supportsDialog(dlg) ? !!(dlg as HTMLDialogElement).open : dlg.hasAttribute('open');
}

/**
 * Abre el diálogo en modo modal.
 * @param onBackdrop clic en el fondo (solo en el modo alternativo; con soporte nativo
 *   el componente recibe el clic en el propio <dialog>).
 */
export function openDialog(dlg: HTMLElement, onBackdrop?: () => void): void {
  if (!dlg || isDialogOpen(dlg)) return;
  if (supportsDialog(dlg)) {
    (dlg as HTMLDialogElement).showModal();
    return;
  }

  const returnFocus = document.activeElement;
  const backdrop = document.createElement('div');
  backdrop.className = 'sami-dialog-backdrop';
  backdrop.addEventListener('click', () => onBackdrop && onBackdrop());
  dlg.parentNode.insertBefore(backdrop, dlg);

  const onKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' || ev.key === 'Esc') {
      const cancel = createEvent('cancel', true);
      dlg.dispatchEvent(cancel);
      if (!cancel.defaultPrevented) closeDialog(dlg);
      ev.preventDefault();
    } else if (ev.key === 'Tab') {
      trapTab(dlg, ev);
    }
  };
  document.addEventListener('keydown', onKey, true);
  states.set(dlg, { backdrop, onKey, returnFocus });

  dlg.classList.add('sami-dialog-fallback');
  dlg.setAttribute('open', '');
  dlg.setAttribute('role', dlg.getAttribute('role') || 'dialog');
  dlg.setAttribute('aria-modal', 'true');
  const first = focusables(dlg)[0];
  if (first) first.focus();
}

export function closeDialog(dlg: HTMLElement): void {
  if (!dlg || !isDialogOpen(dlg)) return;
  if (supportsDialog(dlg)) {
    (dlg as HTMLDialogElement).close();
    return;
  }
  const state = states.get(dlg);
  dlg.removeAttribute('open');
  dlg.classList.remove('sami-dialog-fallback');
  if (state) {
    document.removeEventListener('keydown', state.onKey, true);
    if (state.backdrop.parentNode) state.backdrop.parentNode.removeChild(state.backdrop);
    if (state.returnFocus && (state.returnFocus as HTMLElement).focus) (state.returnFocus as HTMLElement).focus();
    states.delete(dlg);
  }
  dlg.dispatchEvent(createEvent('close', false));
}

function trapTab(dlg: HTMLElement, ev: KeyboardEvent) {
  const items = focusables(dlg);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (ev.shiftKey && document.activeElement === first) {
    last.focus();
    ev.preventDefault();
  } else if (!ev.shiftKey && document.activeElement === last) {
    first.focus();
    ev.preventDefault();
  }
}

/** new Event() no existe en navegadores muy antiguos: se usa createEvent como respaldo. */
function createEvent(type: string, cancelable: boolean): Event {
  try {
    return new Event(type, { bubbles: false, cancelable });
  } catch (e) {
    const ev = document.createEvent('Event');
    ev.initEvent(type, false, cancelable);
    return ev;
  }
}
